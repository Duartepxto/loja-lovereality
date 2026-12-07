import { getStripeSandbox, settleStripeSession } from "@/lib/stripe.server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const stripe = getStripeSandbox();
  if (!stripe) return new Response(null, { status: 503 });
  const signature = request.headers.get("stripe-signature");
  if (!signature) return new Response(null, { status: 400 });
  let event;
  try {
    event = stripe.client.webhooks.constructEvent(await request.text(), signature, stripe.signingSecret);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (event.livemode) return new Response(null, { status: 400 });
  try {
    if (event.type === "checkout.session.completed") await settleStripeSession(event.data.object, "paid");
    if (event.type === "checkout.session.expired") await settleStripeSession(event.data.object, "expired");
  } catch (error) {
    console.error("Could not reconcile Stripe sandbox checkout", error instanceof Error ? error.name : "Unknown error");
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
