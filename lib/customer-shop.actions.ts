"use server";

import { getSession } from "./auth.server";
import { getCommerceDatabase, readCustomerShop, serializeCommerce } from "./commerce.server";

type CartLine = { sku: string; qty: number };
type Change =
  | { kind: "favorite"; slug: string }
  | { kind: "quantity"; sku: string; difference: -1 | 1 | "remove" }
  | { kind: "merge"; cart: CartLine[]; favorites: string[] };

function validSku(value: unknown): value is string {
  return typeof value === "string" && /^[A-Z0-9][A-Z0-9-]{0,149}$/.test(value);
}

function validSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 100;
}

export async function changeCustomerShop(change: Change) {
  const session = await getSession();
  const database = getCommerceDatabase();
  if (!database || !session) return null;
  const userId = session.user.id;

  if (!change || typeof change !== "object") return null;
  if (change.kind === "quantity") {
    if (!validSku(change.sku) || ![-1, 1, "remove"].includes(change.difference)) return null;
    await serializeCommerce(database, async (transaction) => {
      const variant = await transaction.productVariant.findUnique({
        where: { sku: change.sku }, select: { id: true, active: true, stock: true, product: { select: { status: true } } },
      });
      if (!variant) return;
      const variantId = variant.id;
      const key = { userId, variantId };
      const existing = await transaction.customerCartLine.findUnique({ where: { userId_variantId: key } });
      const available = variant.active && variant.product.status === "PUBLISHED" ? variant.stock : 0;
      const quantity = change.difference === "remove" ? 0
        : Math.min(Math.min(existing?.quantity ?? 0, available) + change.difference, available);
      if (quantity <= 0) await transaction.customerCartLine.deleteMany({ where: key });
      else await transaction.customerCartLine.upsert({
        where: { userId_variantId: key }, create: { ...key, quantity }, update: { quantity },
      });
    });
  } else if (change.kind === "favorite") {
    if (!validSlug(change.slug)) return null;
    await serializeCommerce(database, async (transaction) => {
      const product = await transaction.product.findFirst({ where: { slug: change.slug, status: "PUBLISHED" } });
      if (!product) return;
      const key = { userId, productId: product.id };
      if (!(await transaction.customerFavorite.deleteMany({ where: key })).count) {
        await transaction.customerFavorite.create({ data: key });
      }
    });
  } else if (change.kind === "merge") {
    if (!Array.isArray(change.favorites) || !Array.isArray(change.cart)) return null;
    const savedSlugs = [...new Set(change.favorites.slice(0, 100).filter(validSlug))];
    const cart = new Map(change.cart.slice(0, 100).flatMap((line) => line && validSku(line.sku)
      && Number.isSafeInteger(line.qty) && line.qty > 0 ? [[line.sku, line.qty] as const] : []));
    await serializeCommerce(database, async (transaction) => {
      const products = await transaction.product.findMany({ where: { slug: { in: savedSlugs }, status: "PUBLISHED" }, select: { id: true } });
      if (products.length) await transaction.customerFavorite.createMany({
        data: products.map(({ id }) => ({ userId, productId: id })), skipDuplicates: true,
      });
      const variants = await transaction.productVariant.findMany({
        where: { sku: { in: [...cart.keys()] }, active: true, stock: { gt: 0 }, product: { status: "PUBLISHED" } },
        orderBy: { id: "asc" },
      });
      for (const variant of variants) {
        const key = { userId, variantId: variant.id };
        const existing = await transaction.customerCartLine.findUnique({ where: { userId_variantId: key } });
        const quantity = Math.min(variant.stock, Math.max(cart.get(variant.sku) ?? 0, existing?.quantity ?? 0));
        if (quantity) await transaction.customerCartLine.upsert({
          where: { userId_variantId: key }, create: { ...key, quantity }, update: { quantity },
        });
      }
    });
  } else return null;
  return readCustomerShop(userId);
}
