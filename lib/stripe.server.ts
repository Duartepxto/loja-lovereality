import "server-only";

import Stripe from "stripe";
import { getCommerceDatabase, serializeCommerce } from "./commerce.server";
import { validOrderId } from "./orders.server";
import { isStripeSandboxKey, paidStripeSessionMatches } from "./stripe-sandbox";

export function getStripeSandbox() {
  const key = process.env.STRIPE_TEST_SECRET_KEY;
  const signingSecret = process.env.STRIPE_TEST_WEBHOOK_SECRET;
  const site = process.env.BETTER_AUTH_URL;
  if (!key || !isStripeSandboxKey(key) || !signingSecret?.startsWith("whsec_") || !site) return null;
  try {
    const url = new URL(site);
    if (url.protocol !== "https:" &&
      !(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname))) return null;
    return { client: new Stripe(key, { maxNetworkRetries: 2, timeout: 10000 }), signingSecret, origin: url.origin };
  } catch {
    return null;
  }
}

export async function settleStripeSession(session: Stripe.Checkout.Session, outcome: "paid" | "expired") {
  const database = getCommerceDatabase();
  if (!database) throw new Error("Order database is unavailable");
  const orderId = session.metadata?.orderId;
  if (!orderId || !validOrderId(orderId) || session.livemode || !session.id.startsWith("cs_test_")) return;
  await serializeCommerce(database, async transaction => {
    const order = await transaction.storeOrder.findUnique({
      where: { id: orderId }, include: { items: { orderBy: { sku: "asc" } } },
    });
    if (!order || order.stripeSessionId !== session.id || order.status !== "PAYMENT_PENDING") return;
    if (outcome === "paid" && !paidStripeSessionMatches(session, order.totalCents)) {
      if (session.payment_status === "unpaid") return;
      throw new Error("Stripe session does not match the reserved order");
    }
    if (outcome === "expired" && (session.status !== "expired" || session.payment_status !== "unpaid")) return;
    const finalStatus = outcome === "paid" ? "PAID" : "CANCELLED";
    const changed = await transaction.storeOrder.updateMany({
      where: { id: order.id, status: "PAYMENT_PENDING" },
      data: { status: finalStatus, saveAddressOnPayment: false },
    });
    if (!changed.count) return;
    for (const item of order.items) {
      if (outcome === "expired") {
        await transaction.productVariant.update({ where: { sku: item.sku }, data: { stock: { increment: item.quantity } } });
      } else if (order.userId) {
        await transaction.customerCartLine.deleteMany({
          where: { userId: order.userId, variant: { sku: item.sku }, quantity: { lte: item.quantity } },
        });
        await transaction.customerCartLine.updateMany({
          where: { userId: order.userId, variant: { sku: item.sku }, quantity: { gt: item.quantity } },
          data: { quantity: { decrement: item.quantity } },
        });
      }
    }
    if (outcome === "paid" && order.userId && order.saveAddressOnPayment) {
      await transaction.customerAddress.create({
        data: {
          userId: order.userId, recipient: order.recipient, line: order.addressLine,
          postalCode: order.postalCode, city: order.city, country: order.country,
        },
      });
    }
  });
}
