import { randomUUID } from "node:crypto";
import Link from "next/link";
import { StripeCheckout } from "@/components/StripeCheckout";
import { getAuthServices, getSession } from "@/lib/auth.server";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { getStripeSandbox } from "@/lib/stripe.server";
import { startStripeCheckout } from "./stripe-actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function CheckoutPage({ params }) {
  const { locale } = await params;
  const t = (message) => translate(locale, message);
  const database = getCommerceDatabase();
  const stripe = getStripeSandbox();
  const ready = database && stripe && getAuthServices();
  const session = ready ? await getSession() : null;
  const [addresses, pending] = database && session ? await Promise.all([database.customerAddress.findMany({
    where: { userId: session.user.id },
    select: { id: true, recipient: true, line: true, postalCode: true, city: true, country: true },
    orderBy: { createdAt: "desc" },
  }), database.storeOrder.findFirst({
    where: { userId: session.user.id, status: "PAYMENT_PENDING" },
    select: { id: true },
  })]) : [[], null];
  return (
    <main className="section section--tight">
      <div className="wrap catalog-admin checkout-page">
        <h1>{t("Checkout")}</h1>
        {!ready ? (
          <div className="checkout-empty">
            <p>{t("Test checkout is currently unavailable.")}</p>
            <Link className="account-link" href={localePath(locale, "/catalog")}>{t("Back to shop")}</Link>
          </div>
        ) : !session ? (
          <div className="checkout-empty">
            <p>{t("Sign in to continue to checkout.")}</p>
            <Link className="btn btn--green" href={localePath(locale, "/account?next=checkout")}>{t("Sign in")}</Link>
          </div>
        ) : pending ? (
          <div className="checkout-empty">
            <p>{t("You have a test payment in progress.")}</p>
            <Link className="btn btn--green" href={localePath(locale, "/orders/" + pending.id)}>{t("View order")}</Link>
          </div>
        ) : <StripeCheckout addresses={addresses} email={session.user.email} customerName={session.user.name}
          action={startStripeCheckout.bind(null, locale, session.user.id, randomUUID(), Date.now())} />}
      </div>
    </main>
  );
}
