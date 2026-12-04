"use server";

import { revalidatePath } from "next/cache";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { requireStaffWrite } from "@/lib/staff-write.server";
import { validOrderId } from "@/lib/orders.server";
import { deliveryTransitions, isDeliveryTransition } from "@/lib/order-labels";

function refreshOrders() {
  revalidatePath("/[locale]/admin/orders", "page");
  revalidatePath("/[locale]/admin/orders/[id]", "page");
  revalidatePath("/[locale]/orders/[id]", "page");
  revalidatePath("/[locale]/account/orders", "page");
}

export async function fulfillOrder(orderId: string, _: { message: string }, form: FormData) {
  const database = getCommerceDatabase();
  if (!database || !validOrderId(orderId) || !await requireStaffWrite()) return { message: "This feature is temporarily unavailable." };
  const next = form.get("status");
  if (!isDeliveryTransition(next)) return { message: "This status change is not available." };
  const rawTracking = form.get("tracking");
  const tracking = typeof rawTracking === "string" ? rawTracking.trim().toUpperCase() : "";
  if (next === "SHIPPED" && !/^[A-Z0-9][A-Z0-9-]{2,99}$/.test(tracking)) {
    return { message: "Enter a demo tracking code." };
  }
  const now = new Date();
  const updated = await database.storeOrder.updateMany({
    where: { id: orderId, status: { in: deliveryTransitions[next] } },
    data: {
      status: next,
      ...(next === "SHIPPED" && { trackingCode: tracking, shippedAt: now }),
      ...(next === "IN_FLIGHT" && { flightAt: now }),
      ...(next === "DELIVERED" && { deliveredAt: now }),
    },
  });
  if (!updated.count) return { message: "This status change is not available." };
  refreshOrders();
  return { message: "Change saved." };
}

export async function processReturn(orderId: string, returnId: string, _: { message: string }, form: FormData) {
  const database = getCommerceDatabase();
  if (!database || !validOrderId(orderId) || !validOrderId(returnId) || !await requireStaffWrite()) {
    return { message: "This feature is temporarily unavailable." };
  }
  const next = form.get("status");
  if (next !== "RECEIVED" && next !== "DECLINED" && next !== "REFUNDED") {
    return { message: "This status change is not available." };
  }
  const allowed = next === "REFUNDED" ? ["RECEIVED"] as const
    : next === "RECEIVED" ? ["REQUESTED"] as const : ["REQUESTED", "RECEIVED"] as const;
  const updated = await database.orderReturn.updateMany({
    where: { id: returnId, orderId, status: { in: [...allowed] } }, data: { status: next },
  });
  if (!updated.count) return { message: "This status change is not available." };
  refreshOrders();
  return { message: "Change saved." };
}
