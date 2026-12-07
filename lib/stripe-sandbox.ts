export function isStripeSandboxKey(key: string | undefined) {
  return /^(sk|rk)_test_[A-Za-z0-9]+$/.test(key ?? "");
}

export function stripeCheckoutUrl(url: string | null) {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.origin === "https://checkout.stripe.com" && !parsed.username && !parsed.password
      && /^\/[cg]\/pay\/cs_test_[A-Za-z0-9_]+$/.test(parsed.pathname) ? parsed.href : null;
  } catch {
    return null;
  }
}

export function paidStripeSessionMatches(session: {
  livemode: boolean;
  mode: string | null;
  payment_status: string;
  status: string | null;
  currency: string | null;
  amount_total: number | null;
}, total: number) {
  return !session.livemode && session.mode === "payment" && session.status === "complete"
    && session.payment_status === "paid" && session.currency === "eur" && session.amount_total === total;
}
