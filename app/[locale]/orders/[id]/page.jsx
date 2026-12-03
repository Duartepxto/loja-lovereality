import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogForm } from "@/components/CatalogForm";
import { localePath } from "@/lib/locales.mjs";
import { translate } from "@/lib/dictionaries";
import { canRequestReturn, readAccessibleOrder } from "@/lib/orders.server";
import { orderLabels, returnLabels } from "@/lib/order-labels";
import { requestReturn } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function OrderPage({ params, searchParams }) {
  const { locale, id } = await params;
  const { access } = await searchParams;
  const key = typeof access === "string" ? access : "";
  const order = await readAccessibleOrder(id, key);
  if (!order) notFound();

  const t = (message) => translate(locale, message);
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" });
  const requested = order.returns.filter(({ status }) => status !== "DECLINED").flatMap(({ items }) => items);
  const remainder = order.items.map((item) => ({
    ...item, available: item.quantity - requested.filter(({ orderItemId }) => orderItemId === item.id).reduce((sum, line) => sum + line.quantity, 0),
  })).filter((item) => item.available > 0);

  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <h1>{t("Order details")}</h1>
        <p>{t(orderLabels[order.status])} · {order.id}</p>
        {!order.userId && <p>{t("Save the private address of this page to track your guest order.")}</p>}
        {order.trackingCode && <p>{t("Demo tracking code")} · {order.trackingCode}</p>}
        <ul className="catalog-admin-variants">
          {order.items.map((item) => (
            <li key={item.id}>
              <p>{item.productName} · {item.size} · {t(item.color)} × {item.quantity}</p>
              <p>{money.format(item.priceCents * item.quantity / 100)}</p>
            </li>
          ))}
        </ul>
        <p>{t("Demo shipping")} · {money.format(order.shippingCents / 100)}</p>
        <p><strong>{t("Total")} · {money.format(order.totalCents / 100)}</strong></p>
        {order.returns.length > 0 && (
          <section className="catalog-details-section">
            <h2>{t("Returns")}</h2>
            {order.returns.map((item) => (
              <p key={item.id}>{t(returnLabels[item.status])} · {item.items.reduce((sum, line) => sum + line.quantity, 0)} · {money.format(item.refundCents / 100)}</p>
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
      </div>
    </main>
  );
}
