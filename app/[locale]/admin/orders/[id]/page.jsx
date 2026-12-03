import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CatalogForm } from "@/components/CatalogForm";
import { getSession } from "@/lib/auth.server";
import { canManageStore } from "@/lib/auth-rules";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { validOrderId } from "@/lib/orders.server";
import { orderLabels, returnLabels } from "@/lib/order-labels";
import { fulfillOrder, processReturn } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AdminOrderPage({ params }) {
  const { locale, id } = await params;
  const session = await getSession();
  if (!session) redirect(localePath(locale, "/account"));
  const database = getCommerceDatabase();
  if (!database || !validOrderId(id) || !canManageStore(session.user.role)) notFound();
  const order = await database.storeOrder.findUnique({
    where: { id }, include: { items: true, returns: { include: { items: true }, orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();
  const t = (message) => translate(locale, message);
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" });
  const country = new Intl.DisplayNames([locale], { type: "region" });

  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <Link className="account-link" href={localePath(locale, "/admin/orders")}>{t("Manage orders")}</Link>
        <h1>{t("Order details")}</h1>
        <p>{t(orderLabels[order.status])} · {order.id}</p>
        <p>{order.recipient} · {order.email}</p>
        <p>{order.addressLine} · {order.postalCode} {order.city} · {country.of(order.country)}</p>
        <ul className="catalog-admin-variants">
          {order.items.map((item) => <li key={item.id}><p>{item.productName} · {item.sku} × {item.quantity}</p><p>{money.format(item.priceCents * item.quantity / 100)}</p></li>)}
        </ul>
        <p><strong>{t("Total")} · {money.format(order.totalCents / 100)}</strong></p>
        {order.trackingCode && <p>{t("Demo tracking code")} · {order.trackingCode}</p>}
        {order.status === "PAID" && (
          <CatalogForm action={fulfillOrder.bind(null, order.id)} submitLabel="Mark as shipped">
            <input type="hidden" name="status" value="SHIPPED" />
            <label>{t("Demo tracking code")}<input name="tracking" maxLength={100} required /></label>
          </CatalogForm>
        )}
        {order.status === "SHIPPED" && (
          <CatalogForm action={fulfillOrder.bind(null, order.id)} submitLabel="Mark as delivered">
            <input type="hidden" name="status" value="DELIVERED" />
          </CatalogForm>
        )}
        <section className="catalog-details-section">
          <h2>{t("Returns")}</h2>
          {order.returns.map((request) => (
            <details key={request.id}>
              <summary>{t(returnLabels[request.status])} · {money.format(request.refundCents / 100)}</summary>
              <p>{request.reason}</p>
              <ul>
                {request.items.map((line) => <li key={line.orderItemId}>
                  {order.items.find(({ id }) => id === line.orderItemId)?.productName} × {line.quantity}
                </li>)}
              </ul>
              {(request.status === "REQUESTED" || request.status === "RECEIVED") && (
                <CatalogForm action={processReturn.bind(null, order.id, request.id)}>
                  <label>{t("Return status")}
                    <select name="status" aria-label={t("Return status")}>
                      {request.status === "REQUESTED"
                        ? <option value="RECEIVED">{t(returnLabels.RECEIVED)}</option>
                        : <option value="REFUNDED">{t(returnLabels.REFUNDED)}</option>}
                      <option value="DECLINED">{t(returnLabels.DECLINED)}</option>
                    </select>
                  </label>
                </CatalogForm>
              )}
            </details>
          ))}
          {!order.returns.length && <p>{t("No returns yet.")}</p>}
        </section>
      </div>
    </main>
  );
}
