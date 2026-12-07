"use server";

import { getSession } from "@/lib/auth.server";
import { getCommerceDatabase, serializeCommerce } from "@/lib/commerce.server";
import { readDeliveryAddress } from "@/lib/delivery";
import { localePath } from "@/lib/locales.mjs";
import { validOrderId } from "@/lib/orders.server";
import { quoteStripeCart } from "@/lib/stripe-checkout.server";
import { stripeCheckoutUrl } from "@/lib/stripe-sandbox";
import { getStripeSandbox, settleStripeSession } from "@/lib/stripe.server";
import { redirect } from "next/navigation";

type CheckoutResult = { message: string; path?: string };

export async function startStripeCheckout(locale: string, customerId: string, attemptId: string, issuedAt: number, _: CheckoutResult, form: FormData): Promise<CheckoutResult> {
  const session = await getSession();
  if (!session || session.user.id !== customerId) return { message: "Sign in to continue to checkout." };
  const stripe = getStripeSandbox();
  const database = getCommerceDatabase();
  if (!stripe || !database || !validOrderId(attemptId)) return { message: "Test checkout is currently unavailable." };
  const userId = session.user.id;
  const address = readDeliveryAddress(form);
  const region = String(form.get("region") ?? "");
  const path = (id: string) => localePath(locale, "/orders/" + id);
  if (!address) return { message: "Check your delivery address." };

  try {
    const pending = await database.storeOrder.findFirst({ where: { userId, status: "PAYMENT_PENDING" }, select: { id: true } });
    if (pending) return { message: "", path: path(pending.id) };
    const prior = await database.storeOrder.findUnique({ where: { id: attemptId }, select: { id: true, userId: true } });
    if (prior?.userId === userId) return { message: "", path: path(prior.id) };
    if (Date.now() - issuedAt > 10 * 60_000) return { message: "Reload checkout and try again." };
    const quote = await quoteStripeCart(database, userId, locale, address.country, region);
    if (form.get("quotedTotal") !== String(quote.totalCents)) throw new Error("STOCK_CHANGED");
    const orderUrl = new URL(path(attemptId), stripe.origin);
    const returnUrl = new URL(orderUrl);
    returnUrl.searchParams.set("confirmation", "1");
    const stripeSession = await stripe.client.checkout.sessions.create({
      mode: "payment",
      allowed_payment_method_types: ["card"],
      locale: locale === "pt" || locale === "en" || locale === "es" ? locale : "auto",
      metadata: { orderId: attemptId },
      line_items: [
        ...quote.items.map(item => ({
          quantity: item.quantity,
          price_data: { currency: "eur", unit_amount: item.priceCents, product_data: { name: item.productName } },
        })),
        ...(quote.shippingCents ? [{
          quantity: 1, price_data: { currency: "eur", unit_amount: quote.shippingCents, product_data: { name: "LoveReality · Shipping" } },
        }] : []),
      ],
      expires_at: Math.floor(issuedAt / 1000) + 45 * 60,
      success_url: returnUrl.href,
      cancel_url: orderUrl.href,
    }, { idempotencyKey: "lovereality-checkout-" + attemptId });
    const paymentUrl = stripeCheckoutUrl(stripeSession.url);
    if (stripeSession.livemode || !stripeSession.id.startsWith("cs_test_") || !paymentUrl || stripeSession.status !== "open"
      || stripeSession.amount_total !== quote.totalCents || stripeSession.currency !== "eur") throw new Error("INVALID_TEST_SESSION");

    const reservedId = await serializeCommerce(database, async transaction => {
      const current = await transaction.storeOrder.findFirst({
        where: { userId, OR: [{ status: "PAYMENT_PENDING" }, { id: attemptId }] },
        select: { id: true, status: true },
      });
      if (current) return current.id === attemptId && current.status === "PAYMENT_PENDING" ? null : current.id;
      const latest = await quoteStripeCart(transaction, userId, locale, address.country, region);
      if (JSON.stringify(latest) !== JSON.stringify(quote)) throw new Error("STOCK_CHANGED");
      for (const item of quote.items) {
        const update = await transaction.productVariant.updateMany({
          where: { sku: item.sku, stock: { gte: item.quantity }, active: true },
          data: { stock: { decrement: item.quantity } },
        });
        if (update.count !== 1) throw new Error("STOCK_CHANGED");
      }
      await transaction.storeOrder.create({
        data: {
          id: attemptId, attemptId, userId, email: session.user.email, status: "PAYMENT_PENDING",
          stripeSessionId: stripeSession.id, saveAddressOnPayment: form.get("remember") === "on",
          recipient: address.recipient, addressLine: address.line, postalCode: address.postalCode,
          city: address.city, country: address.country, subtotalCents: quote.subtotalCents,
          shippingCents: quote.shippingCents, totalCents: quote.totalCents, items: { create: quote.items },
        },
      });
      return null;
    });
    return { message: "", path: reservedId ? path(reservedId) : paymentUrl };
  } catch (error) {
    if (error instanceof Error && error.message === "EMPTY_CART") return { message: "Your cart is empty." };
    if (error instanceof Error && error.message === "INVALID_REGION") return { message: "Choose an available delivery region." };
    if (error instanceof Error && error.message === "STOCK_CHANGED") return { message: "Your cart changed. Review it and try again." };
    console.error("Could not start Stripe sandbox checkout", error instanceof Error ? error.name : "Unknown error");
    return { message: "Could not open Stripe test checkout. Try again." };
  }
}

export async function manageStripeCheckout(locale: string, orderId: string, operation: "resume" | "cancel", _: CheckoutResult): Promise<CheckoutResult> {
  const session = await getSession();
  const stripe = getStripeSandbox();
  const database = getCommerceDatabase();
  if (!session || !stripe || !database || !validOrderId(orderId)) return { message: "Test checkout is currently unavailable." };
  const order = await database.storeOrder.findFirst({
    where: { id: orderId, userId: session.user.id, status: "PAYMENT_PENDING" },
    select: { stripeSessionId: true },
  });
  const orderPath = localePath(locale, "/orders/" + orderId);
  if (!order?.stripeSessionId?.startsWith("cs_test_")) return { message: "Test checkout is currently unavailable." };
  let destination = orderPath;
  try {
    let remote = await stripe.client.checkout.sessions.retrieve(order.stripeSessionId);
    if (remote.livemode || remote.metadata?.orderId !== orderId) return { message: "Test checkout is currently unavailable." };
    if (remote.status === "open" && operation === "cancel") {
      try {
        remote = await stripe.client.checkout.sessions.expire(remote.id);
      } catch {
        remote = await stripe.client.checkout.sessions.retrieve(remote.id);
        if (remote.status === "open") throw new Error("Could not expire checkout");
      }
    }
    if (remote.status === "expired") await settleStripeSession(remote, "expired");
    if (remote.status === "complete") destination += "?confirmation=1";
    if (remote.status === "open") {
      const paymentUrl = stripeCheckoutUrl(remote.url);
      if (!paymentUrl) return { message: "Could not open Stripe test checkout. Try again." };
      destination = paymentUrl;
    }
  } catch (error) {
    console.error("Could not manage Stripe sandbox checkout", error instanceof Error ? error.name : "Unknown error");
    return { message: "Could not open Stripe test checkout. Try again." };
  }
  redirect(destination);
}
