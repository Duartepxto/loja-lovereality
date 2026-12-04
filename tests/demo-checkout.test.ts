import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDemoCart } from "../lib/demo-cart";
import { simulatorShipping } from "../lib/delivery";
import { deliveryStages, deliveryTransitions, isDeliveryTransition } from "../lib/order-labels";

test("the guest checkout accepts SKU and quantity, without trusting supplied prices", () => {
  const cart = parseDemoCart('[{"sku":"LR-CREAM-S","qty":2,"priceCents":1}]');
  assert.deepEqual([...cart!], [["LR-CREAM-S", 2]]);
});

test("the guest checkout rejects repeated SKUs, invalid quantities and forged SKU types", () => {
  for (const entries of [
    [{ sku: "LR-CREAM-S", qty: 1 }, { sku: "LR-CREAM-S", qty: 2 }],
    [{ sku: "LR-CREAM-S", qty: -1 }],
    [{ sku: "LR-CREAM-S", qty: 1.5 }],
    [{ sku: 22, qty: 1 }],
  ]) assert.equal(parseDemoCart(JSON.stringify(entries)), null);
});

test("the shipment simulator rejects unspecified Portuguese regions and unsupported countries", () => {
  assert.equal(simulatorShipping("PT", ""), null);
  assert.equal(simulatorShipping("PT", "mainland"), 395);
  assert.equal(simulatorShipping("PT", "madeira"), 695);
  assert.equal(simulatorShipping("PT", "azores"), 695);
  assert.equal(simulatorShipping("ES", "mainland"), 795);
  assert.equal(simulatorShipping("ZZ", "mainland"), null);
});

test("free demo shipping starts at €50 and applies only to mainland Portugal", () => {
  assert.equal(simulatorShipping("PT", "mainland", 4999), 395);
  assert.equal(simulatorShipping("PT", "mainland", 5000), 0);
  assert.equal(simulatorShipping("PT", "mainland", 5001), 0);
  assert.equal(simulatorShipping("PT", "madeira", 5000), 695);
  assert.equal(simulatorShipping("PT", "azores", 5000), 695);
  assert.equal(simulatorShipping("PT", "", 5000), null);
  assert.equal(simulatorShipping("ES", "mainland", 5000), 795);
});

test("delivery stages progress in order and bypass air travel on ground routes", () => {
  for (const [index, stage] of deliveryStages.entries()) {
    if (index === 0) continue;
    assert(isDeliveryTransition(stage));
    assert((deliveryTransitions[stage] as readonly string[]).includes(deliveryStages[index - 1]));
  }
  assert(deliveryTransitions.AT_HUB.includes("SHIPPED"));
  for (const prior of Object.values(deliveryTransitions).flat()) {
    assert(!["PAYMENT_FAILED", "CANCELLED", "DELIVERED"].includes(prior));
  }
  assert(!isDeliveryTransition("PAID"));
  assert(!isDeliveryTransition("toString"));
});
