import assert from "node:assert/strict";
import test from "node:test";
import Stripe from "stripe";
import { isStripeSandboxKey, paidStripeSessionMatches, stripeCheckoutUrl } from "../lib/stripe-sandbox";

test("Stripe setup permits only server-side sandbox keys", () => {
  for (const key of ["sk_live_test", "rk_live_test", "pk_test_example", "", undefined]) {
    assert.equal(isStripeSandboxKey(key), false);
  }
  assert.equal(isStripeSandboxKey("sk_test_example123"), true);
  assert.equal(isStripeSandboxKey("rk_test_example123"), true);
});

test("checkout redirects are kept on Stripe sandbox", () => {
  for (const route of ["c", "g"]) {
    const allowed = `https://checkout.stripe.com/${route}/pay/cs_test_example#checkout`;
    assert.equal(stripeCheckoutUrl(allowed), allowed);
  }
  for (const url of [null, "invalid", "https://stripe.com/c/pay/cs_test_x",
    "https://checkout.stripe.com/c/pay/cs_live_x", "https://checkout.stripe.com/g/pay/cs_live_x",
    "https://checkout.stripe.com/g/pay/cs_test_example/extra", "https://checkout.stripe.com@evil.example/c/pay/cs_test_x"]) {
    assert.equal(stripeCheckoutUrl(url), null);
  }
});

test("a paid event must match the order total, currency, mode and sandbox", () => {
  const session = { livemode: false, mode: "payment", status: "complete", payment_status: "paid", currency: "eur", amount_total: 12900 };
  assert.equal(paidStripeSessionMatches(session, 12900), true);
  assert.equal(paidStripeSessionMatches(session, 13000), false);
  assert.equal(paidStripeSessionMatches({ ...session, currency: "usd" }, 12900), false);
  assert.equal(paidStripeSessionMatches({ ...session, livemode: true }, 12900), false);
  assert.equal(paidStripeSessionMatches({ ...session, payment_status: "unpaid" }, 12900), false);
});

test("the Stripe SDK verifies signatures against the original request body", () => {
  const stripe = new Stripe("sk_test_placeholder");
  const secret = "whsec_test_only_for_unit_tests";
  const payload = JSON.stringify({ type: "checkout.session.completed", livemode: false, data: { object: {} } });
  const header = stripe.webhooks.generateTestHeaderString({ payload, secret });
  assert.equal(stripe.webhooks.constructEvent(payload, header, secret).type, "checkout.session.completed");
  assert.throws(() => stripe.webhooks.constructEvent(payload.replace("false", "true"), header, secret));
});
