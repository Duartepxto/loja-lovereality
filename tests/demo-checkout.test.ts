import { test } from "node:test";
import assert from "node:assert/strict";
import { parseDemoCart } from "../lib/demo-cart";
import { simulatorShipping } from "../lib/delivery";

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
