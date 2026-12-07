"use server";

import { getSession } from "@/lib/auth.server";
import { getCommerceDatabase, serializeCommerce } from "@/lib/commerce.server";
import { readDeliveryAddress, simulatorShipping } from "@/lib/delivery";
import { digestGuestAccess, matchesGuestAccess, validOrderId } from "@/lib/orders.server";
import { localePath } from "@/lib/locales.mjs";
import { Prisma } from "@/generated/prisma/client";
import { parseDemoCart } from "@/lib/demo-cart";
import { isMailEnabled, scheduleMail } from "@/lib/mail.server";

type CheckoutResult = { message: string; path?: string; clearGuest?: boolean };

export async function submitDemoOrder(
  locale: string,
  attemptId: string,
  access: string,
  _: CheckoutResult,
  form: FormData,
): Promise<CheckoutResult> {
  if (process.env.NODE_ENV === "production") return { message: "Test checkout is currently unavailable." };
  const database = getCommerceDatabase();
  if (!database || !validOrderId(attemptId) || !/^[\da-f]{64}$/.test(access)) {
    return { message: "This feature is temporarily unavailable." };
  }
  const session = await getSession();
  if (!session) return { message: "Sign in to continue to checkout." };
  const userId = session?.user.id ?? null;
  const email = session?.user.email ?? String(form.get("email") ?? "").trim().toLowerCase();
  const address = readDeliveryAddress(form);
  const status = form.get("payment");
  if (!address || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || (status !== "PAID" && status !== "PAYMENT_FAILED" && status !== "CANCELLED")) {
    return { message: "Check your delivery address and payment choice." };
  }
  const region = String(form.get("region") ?? "");
  if (simulatorShipping(address.country, region) === null) return { message: "Choose an available delivery region." };

  const guestCart = userId ? new Map<string, number>() : parseDemoCart(form.get("cart"));
  if (!guestCart) return { message: "Your cart changed. Review it and try again." };

  function result(order: { id: string; userId: string | null; guestAccessHash: string | null; status: string }) {
    if (userId ? order.userId !== userId : order.userId !== null || !matchesGuestAccess(access, order.guestAccessHash)) {
      return { message: "Your cart changed. Review it and try again." };
    }
    return {
      message: "",
      path: localePath(locale, "/orders/" + order.id) + (userId ? "" : "?access=" + access),
      clearGuest: !userId && order.status === "PAID",
    };
  }

  try {
    const outcome = await serializeCommerce(database, async (transaction) => {
      const previous = await transaction.storeOrder.findUnique({ where: { attemptId } });
      if (previous) return { order: previous, created: false };
      const requested = userId ? new Map((await transaction.customerCartLine.findMany({
        where: { userId, variant: { active: true, stock: { gt: 0 }, product: { status: "PUBLISHED" } } },
        select: { quantity: true, variant: { select: { sku: true } } },
      })).map(({ quantity, variant }) => [variant.sku, quantity])) : guestCart;
      if (!requested.size || requested.size > 100) throw new Error("EMPTY_CART");
      const variants = await transaction.productVariant.findMany({
        where: { sku: { in: [...requested.keys()] }, active: true, product: { status: "PUBLISHED" } },
        orderBy: { id: "asc" },
        include: { product: { include: { translations: true } } },
      });
      if (variants.length !== requested.size) throw new Error("STOCK_CHANGED");
      const items = variants.map((variant) => {
        const quantity = requested.get(variant.sku) ?? 0;
        if (quantity < 1 || variant.stock < quantity) throw new Error("STOCK_CHANGED");
        const translations = variant.product.translations;
        const productName = (translations.find((item) => item.locale === locale)
          ?? translations.find((item) => item.locale === "en") ?? translations[0])?.name ?? variant.product.slug;
        return { sku: variant.sku, productName, size: variant.size, color: variant.colorCode, quantity, priceCents: variant.product.priceCents };
      });
      const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
      const shipping = simulatorShipping(address.country, region, subtotalCents);
      if (shipping === null) throw new Error("INVALID_REGION");
      if (!subtotalCents || subtotalCents + shipping > 4294967295) throw new Error("STOCK_CHANGED");
      if (form.get("quotedTotal") !== String(subtotalCents + shipping)) throw new Error("STOCK_CHANGED");

      if (status === "PAID") {
        for (const variant of variants) {
          const quantity = requested.get(variant.sku)!;
          const update = await transaction.productVariant.updateMany({
            where: { id: variant.id, stock: { gte: quantity }, active: true },
            data: { stock: { decrement: quantity } },
          });
          if (update.count !== 1) throw new Error("STOCK_CHANGED");
        }
        if (userId) {
          await transaction.customerCartLine.deleteMany({ where: { userId } });
          if (form.get("remember") === "on") await transaction.customerAddress.create({ data: { ...address, userId } });
        }
      }

      const order = await transaction.storeOrder.create({
        data: {
          attemptId, userId, guestAccessHash: userId ? null : digestGuestAccess(access), email, status,
          recipient: address.recipient, addressLine: address.line, postalCode: address.postalCode,
          city: address.city, country: address.country, subtotalCents, shippingCents: shipping,
          totalCents: subtotalCents + shipping, items: { create: items },
        },
      });
      return { order, created: true };
    });
    const confirmation = result(outcome.order);
    if (outcome.created && status === "PAID" && confirmation.path && process.env.BETTER_AUTH_URL && isMailEnabled()) {
      const titles: Record<string, string> = {
        pt: "Encomenda de demonstração recebida",
        en: "Demo order received",
        es: "Pedido de demostración recibido",
      };
      const title = titles[locale] ?? titles.pt;
      scheduleMail(email, "LoveReality · " + title, title + "\n\n" + new URL(confirmation.path, process.env.BETTER_AUTH_URL));
    }
    return confirmation;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      const previous = await database.storeOrder.findUnique({ where: { attemptId } });
      if (previous) return result(previous);
    }
    if (error instanceof Error && error.message === "EMPTY_CART") return { message: "Your cart is empty." };
    if (error instanceof Error && error.message === "INVALID_REGION") return { message: "Choose an available delivery region." };
    if (error instanceof Error && error.message === "STOCK_CHANGED") {
      return { message: "Your cart changed. Review it and try again." };
    }
    console.error("Demo order failed", error instanceof Error ? error.name : "Unknown error");
    return { message: "Could not save the change. Try again." };
  }
}
