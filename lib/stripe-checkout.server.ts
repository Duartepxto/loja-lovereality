import "server-only";

import type { Prisma } from "../generated/prisma/client";
import { simulatorShipping } from "./delivery";

export async function quoteStripeCart(
  database: Pick<Prisma.TransactionClient, "customerCartLine">,
  userId: string,
  locale: string,
  country: string,
  region: string,
) {
  const cart = await database.customerCartLine.findMany({
    where: { userId, variant: { active: true, stock: { gt: 0 }, product: { status: "PUBLISHED" } } },
    include: { variant: { include: { product: { include: { translations: true } } } } },
    orderBy: { variantId: "asc" },
  });
  if (!cart.length) throw new Error("EMPTY_CART");
  if (cart.length > 99) throw new Error("STOCK_CHANGED");
  const items = cart.map(({ variant, quantity }) => {
    if (!variant.active || variant.product.status !== "PUBLISHED" || quantity < 1
      || quantity > variant.stock || variant.product.priceCents < 1) throw new Error("STOCK_CHANGED");
    const translations = variant.product.translations;
    const productName = (translations.find(item => item.locale === locale)
      ?? translations.find(item => item.locale === "en") ?? translations[0])?.name ?? variant.product.slug;
    return {
      sku: variant.sku, productName, size: variant.size, color: variant.colorCode,
      quantity, priceCents: variant.product.priceCents,
    };
  });
  const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  const shipping = simulatorShipping(country, region, subtotalCents);
  if (shipping === null) throw new Error("INVALID_REGION");
  if (subtotalCents + shipping > 99_999_999) throw new Error("STOCK_CHANGED");
  return { items, subtotalCents, shippingCents: shipping, totalCents: subtotalCents + shipping };
}
