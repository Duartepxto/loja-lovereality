import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogForm } from "@/components/CatalogForm";
import { OrderConfirmation } from "@/components/OrderConfirmation";
import { OrderJourney } from "@/components/OrderJourney";
import { OrderProgressRefresh } from "@/components/OrderProgressRefresh";
import { localePath } from "@/lib/locales.mjs";
import { translate } from "@/lib/dictionaries";
import { canRequestReturn, readAccessibleOrder } from "@/lib/orders.server";
import { deliveryStages, orderLabels, returnLabels } from "@/lib/order-labels";
import { requestReturn } from "./actions";
import { manageStripeCheckout } from "../../checkout/stripe-actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function OrderPage({ params, searchParams }) {
  const { locale, id } = await params;
  const { access, confirmation } = await searchParams;
  const key = typeof access === "string" ? access : "";
  const order = await readAccessibleOrder(id, key);
  if (!order) notFound();

  const t = (message) => translate(locale, message);
  const money = new Intl.NumberFormat(locale === "pt" ? "pt-PT" : locale, { style: "currency", currency: "EUR" });
  const requested = order.returns.filter(({ status }) => status !== "DECLINED").flatMap(({ items }) => items);
  const remainder = order.items.map((item) => ({
    ...item, available: item.quantity - requested.filter(({ orderItemId }) => orderItemId === item.id).reduce((sum, line) => sum + line.quantity, 0),
  })).filter((item) => item.available > 0);

  return (
    <main className="section section--tight">
      <div className="wrap catalog-admin order-page">
        {confirmation === "1" && deliveryStages.includes(order.status) && (
          <OrderConfirmation reference={order.id.slice(0, 8).toUpperCase()} />
        )}
        <header className="catalog-admin-heading">
          <h1>{t("Order details")}</h1>
          <p className="order-page__reference">{order.id}</p>
          {order.trackingCode?.startsWith("LR-DEMO-") && <span className="workspace-status">{t("Sample order")}</span>}
          {!order.userId && <p>{t("Save the private address of this page to track your guest order.")}</p>}
        </header>
        <OrderJourney order={order} locale={locale} t={t} />
        {order.status === "PAYMENT_PENDING" && (
          <section aria-label={t("Payment")}>
            <p role="status">{t("Test payment pending")}</p>
            <OrderProgressRefresh intervalMs={4_000} />
            {order.userId && <>
              <CatalogForm action={manageStripeCheckout.bind(null, locale, order.id, "resume")} submitLabel="Continue to Stripe test checkout" />
              <CatalogForm action={manageStripeCheckout.bind(null, locale, order.id, "cancel")} submitLabel="Cancel test payment" />
            </>}
          </section>
        )}
        {order.status !== "DELIVERED" && deliveryStages.includes(order.status) && <OrderProgressRefresh />}
        {(order.status === "PAYMENT_FAILED" || order.status === "CANCELLED") && <p role="status">{t(orderLabels[order.status])}</p>}
        {order.trackingCode && <dl className="order-page__tracking"><dt>{t("Demo tracking code")}</dt><dd>{order.trackingCode}</dd></dl>}
        <section className="order-page__summary" aria-label={t("Order summary")}>
          <h2>{t("Order summary")}</h2>
          <ul className="catalog-admin-variants">
            {order.items.map((item) => (
              <li key={item.id}>
                <p>{item.productName} · {item.size} · {t(item.color)} × {item.quantity}</p>
                <p>{money.format(item.priceCents * item.quantity / 100)}</p>
              </li>
            ))}
          </ul>
          <dl className="order-page__totals">
            <div><dt>{t("Demo shipping")}</dt><dd>{money.format(order.shippingCents / 100)}</dd></div>
            <div><dt>{t("Total")}</dt><dd>{money.format(order.totalCents / 100)}</dd></div>
          </dl>
        </section>
        {order.returns.length > 0 && (
          <section className="catalog-details-section" aria-live="polite">
            <h2>{t("Returns")}</h2>
            {order.returns.map((item) => (
              <p className="order-return__status" key={item.id + item.status}>{t(returnLabels[item.status])} · {item.items.reduce((sum, line) => sum + line.quantity, 0)} · {money.format(item.refundCents / 100)}</p>
            ))}
          </section>
        )}
        {canRequestReturn(order) && remainder.length > 0 && (
          <details className="catalog-details-section">
            <summary>{t("Start a return")}</summary>
            <CatalogForm action={requestReturn.bind(null, order.id, key)} submitLabel="Request return">
              <p>{t("Return requests are simulated within 30 days of delivery.")}</p>
              {remainder.map((item) => (
                <label key={item.id}>
                  {item.productName} · {item.size} · {t(item.color)}
                  <input name={"quantity-" + item.id} type="number" defaultValue="0" min="0" max={item.available} step="1" />
                </label>
              ))}
              <label>{t("Reason")}<textarea name="reason" maxLength={500} required /></label>
            </CatalogForm>
          </details>
        )}
        {(order.status === "PAYMENT_FAILED" || order.status === "CANCELLED") && (
          <Link className="account-link" href={localePath(locale, "/checkout")}>{t("Try checkout again")}</Link>
        )}
        {order.userId && <Link className="account-link" href={localePath(locale, "/account/orders")}>{t("Order history")}</Link>}
        <nav className="order-page__links" aria-label={t("Store policies")}>
          <Link className="account-link" href={localePath(locale, "/policies/delivery")}>{t("Shipping and tracking")}</Link>
          <Link className="account-link" href={localePath(locale, "/policies/returns")}>{t("Returns and refunds")}</Link>
        </nav>
      </div>
    </main>
  );
}
