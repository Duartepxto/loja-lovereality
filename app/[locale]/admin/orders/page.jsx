import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth.server";
import { canManageStore } from "@/lib/auth-rules";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { orderLabels } from "@/lib/order-labels";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AdminOrdersPage({ params }) {
  const { locale } = await params;
  const session = await getSession();
  if (!session) redirect(localePath(locale, "/account"));
  if (!canManageStore(session.user.role)) notFound();
  const database = getCommerceDatabase();
  const t = (message) => translate(locale, message);
  const orders = database ? await database.storeOrder.findMany({
    select: { id: true, status: true, createdAt: true, totalCents: true },
    orderBy: { createdAt: "desc" }, take: 100,
  }) : [];
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Europe/Lisbon" });
  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <Link className="account-link" href={localePath(locale, "/admin")}>{t("Store management")}</Link>
        <h1>{t("Manage orders")}</h1>
        {orders.length ? <ul className="catalog-admin-list">
          {orders.map((order) => <li key={order.id}>
            <Link href={localePath(locale, "/admin/orders/" + order.id)}>
              <strong>{date.format(order.createdAt)} · {order.id.slice(0, 8)}</strong>
              <span>{t(orderLabels[order.status])}</span><span>{money.format(order.totalCents / 100)}</span>
            </Link>
          </li>)}
        </ul> : <p>{t("No orders yet.")}</p>}
      </div>
    </main>
  );
}
