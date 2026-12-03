"use server";

import { revalidatePath } from "next/cache";
import { getCommerceDatabase, serializeCommerce } from "@/lib/commerce.server";
import { canRequestReturn, readAccessibleOrder } from "@/lib/orders.server";

export async function requestReturn(orderId: string, access: string, _: { message: string }, form: FormData) {
  const database = getCommerceDatabase();
  const accessible = await readAccessibleOrder(orderId, access);
  if (!database || !accessible || !canRequestReturn(accessible)) return { message: "This order is not eligible for a return." };
  const reason = form.get("reason");
  if (typeof reason !== "string" || !reason.trim() || reason.trim().length > 500) {
    return { message: "Enter a reason for the return." };
  }
  const requested = new Map<string, number>();
  for (const item of accessible.items) {
    const raw = form.get("quantity-" + item.id);
    if (raw === null || raw === "" || raw === "0") continue;
    if (typeof raw !== "string" || !/^[1-9]\d{0,3}$/.test(raw)) return { message: "Check the return quantities." };
    requested.set(item.id, Number(raw));
  }
  if (!requested.size) return { message: "Select at least one item to return." };

  const created = await serializeCommerce(database, async (transaction) => {
    const order = await transaction.storeOrder.findUnique({
      where: { id: orderId },
      include: { items: true, returns: { where: { status: { not: "DECLINED" } }, include: { items: true } } },
    });
    if (!order || !canRequestReturn(order)) return false;
    const items = order.items.flatMap((item) => {
      const quantity = requested.get(item.id);
      if (!quantity) return [];
      const reserved = order.returns.flatMap((request) => request.items).reduce(
        (sum, line) => sum + (line.orderItemId === item.id ? line.quantity : 0), 0,
      );
      return quantity + reserved <= item.quantity ? [{ orderItemId: item.id, quantity, priceCents: item.priceCents }] : [];
    });
    if (items.length !== requested.size) return false;
    await transaction.orderReturn.create({
      data: {
        orderId, reason: reason.trim(),
        refundCents: items.reduce((sum, item) => sum + item.quantity * item.priceCents, 0),
        items: { create: items.map(({ orderItemId, quantity }) => ({ orderItemId, quantity })) },
      },
    });
    return true;
  });
  if (!created) return { message: "Check the return quantities." };
  revalidatePath("/[locale]/orders/[id]", "page");
  revalidatePath("/[locale]/admin/orders/[id]", "page");
  return { message: "Return requested" };
}
