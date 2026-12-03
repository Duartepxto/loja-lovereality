import "server-only";

import { createDatabase } from "./database";
import { Prisma } from "../generated/prisma/client";

const globalCommerce = globalThis as typeof globalThis & { commerceDatabase?: ReturnType<typeof createDatabase> };

export function getCommerceDatabase() {
  const url = process.env.COMMERCE_DATABASE_URL;
  if (!url) return null;
  globalCommerce.commerceDatabase ??= createDatabase(url);
  return globalCommerce.commerceDatabase;
}

export async function serializeCommerce<T>(
  database: NonNullable<ReturnType<typeof getCommerceDatabase>>,
  operation: (transaction: Prisma.TransactionClient) => Promise<T>,
) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await database.$transaction(operation, { isolationLevel: "Serializable" });
    } catch (error) {
      if (attempt >= 2 || !(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2034") throw error;
    }
  }
}

export async function readCustomerShop(userId: string) {
  const database = getCommerceDatabase();
  if (!database) return null;
  const [lines, favorites] = await Promise.all([
    database.customerCartLine.findMany({
      where: { userId, variant: { active: true, product: { status: "PUBLISHED" } } },
      select: { quantity: true, variant: { select: { sku: true, stock: true } } },
    }),
    database.customerFavorite.findMany({
      where: { userId, product: { status: "PUBLISHED" } },
      select: { product: { select: { slug: true } } },
    }),
  ]);
  return {
    cart: lines.flatMap(({ quantity, variant }) => variant.stock ? [{ sku: variant.sku, qty: Math.min(quantity, variant.stock) }] : []),
    favorites: favorites.map(({ product }) => product.slug),
  };
}
