import type { StoreOrderStatus } from "@/generated/prisma/enums";

export const orderLabels = {
  PAID: "Paid (simulated)",
  PAYMENT_FAILED: "Payment declined",
  CANCELLED: "Payment cancelled",
  PAYMENT_PENDING: "Test payment pending",
  SHIPPED: "Shipped",
  PACKED: "Packed",
  IN_FLIGHT: "In flight",
  AT_HUB: "At the delivery centre",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
};

export const deliveryStages = ["PAID", "PACKED", "SHIPPED", "IN_FLIGHT", "AT_HUB", "OUT_FOR_DELIVERY", "DELIVERED"] as const;

export const deliveryTransitions = {
  PACKED: ["PAID"],
  SHIPPED: ["PACKED", "PAID"],
  IN_FLIGHT: ["SHIPPED"],
  AT_HUB: ["SHIPPED", "IN_FLIGHT"],
  OUT_FOR_DELIVERY: ["AT_HUB"],
  DELIVERED: ["OUT_FOR_DELIVERY", "SHIPPED"],
} satisfies Partial<Record<StoreOrderStatus, StoreOrderStatus[]>>;

export function isDeliveryTransition(status: unknown): status is keyof typeof deliveryTransitions {
  return typeof status === "string" && Object.hasOwn(deliveryTransitions, status);
}

export const returnLabels = {
  REQUESTED: "Return requested",
  RECEIVED: "Return received",
  REFUNDED: "Refunded (simulated)",
  DECLINED: "Return declined",
};
