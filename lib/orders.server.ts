import "server-only";

import { createHash, timingSafeEqual } from "node:crypto";
import { getCommerceDatabase } from "./commerce.server";
import { getSession } from "./auth.server";

export function digestGuestAccess(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export function validOrderId(id: string) {
  return /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(id);
}

export function matchesGuestAccess(key: string, stored: string | null) {
  return Boolean(stored && /^[\da-f]{64}$/.test(stored) && /^[\da-f]{64}$/.test(key)
    && timingSafeEqual(Buffer.from(digestGuestAccess(key), "hex"), Buffer.from(stored, "hex")));
}

export async function readAccessibleOrder(orderId: string, key: string) {
  const database = getCommerceDatabase();
  if (!database || !validOrderId(orderId)) return null;
  const session = await getSession();
  const order = await database.storeOrder.findUnique({
    where: { id: orderId },
    include: { items: true, returns: { include: { items: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!order) return null;
  if (order.userId !== null) return session?.user.id === order.userId ? order : null;
  return matchesGuestAccess(key, order.guestAccessHash) ? order : null;
}

export const returnWindowDays = 30;

export function canRequestReturn(order: { status: string; deliveredAt: Date | null }) {
  return order.status === "DELIVERED" && order.deliveredAt !== null
    && Date.now() <= order.deliveredAt.getTime() + returnWindowDays * 86400000;
}
