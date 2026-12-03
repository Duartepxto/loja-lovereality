import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.server";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { orderLabels } from "@/lib/order-labels";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AccountOrdersPage({ params }) {
  const { locale } = await params;
  const session = await getSession();
  if (!session) redirect(localePath(locale, "/account"));
  const t = (message) => translate(locale, message);
  const database = getCommerceDatabase();
  const orders = database ? await database.storeOrder.findMany({
    where: { userId: session.user.id },
    select: { id: true, createdAt: true, status: true, totalCents: true }, orderBy: { createdAt: "desc" },
  }) : [];
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EUR" });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "Europe/Lisbon" });
  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <Link className="account-link" href={localePath(locale, "/account")}>{t("Account")}</Link>
        <h1>{t("Order history")}</h1>
        {orders.length ? (
          <ul className="catalog-admin-list">
            {orders.map((order) => <li key={order.id}>
              <Link href={localePath(locale, "/orders/" + order.id)}>
                <strong>{date.format(order.createdAt)} · {order.id.slice(0, 8)}</strong>
                <span>{t(orderLabels[order.status])}</span><span>{money.format(order.totalCents / 100)}</span>
              </Link>
            </li>)}
          </ul>
        ) : <p>{t("No orders yet.")}</p>}
      </div>
    </main>
  );
}
