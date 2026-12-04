import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth.server";
import { canManageStore } from "@/lib/auth-rules";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { AdminTable } from "@/components/AdminTable";
import { deliveryStages, orderLabels } from "@/lib/order-labels";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AdminOrdersPage({ params, searchParams }) {
  const { locale } = await params;
  const session = await getSession();
  if (!session) redirect(localePath(locale, "/account"));
  if (!canManageStore(session.user.role)) notFound();
  const database = getCommerceDatabase();
  const t = (message) => translate(locale, message);
  const { q, status, queue } = await searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const reference = search.replace(/^#/, "");
  const path = localePath(locale, "/admin/orders");
  const selectedStatus = typeof status === "string" && Object.hasOwn(orderLabels, status) ? status : "";
  const selectedQueue = queue === "open" || queue === "returns" ? queue : "";
  const date = new Intl.DateTimeFormat(locale === "pt" ? "pt-PT" : locale, { dateStyle: "medium", timeZone: "Europe/Lisbon" });
  const money = new Intl.NumberFormat(locale === "pt" ? "pt-PT" : locale, { style: "currency", currency: "EUR" });
  const orders = database ? await database.storeOrder.findMany({
    where: {
      AND: [
        selectedStatus ? { status: selectedStatus } : {},
        selectedQueue === "open" ? { status: { in: deliveryStages.filter((stage) => stage !== "DELIVERED") } } : {},
        selectedQueue === "returns" ? { returns: { some: { status: { in: ["REQUESTED", "RECEIVED"] } } } } : {},
        search ? { OR: [
          ...(/^[a-f0-9][a-f0-9-]{0,35}$/i.test(reference) ? [{ id: { startsWith: reference } }] : []),
          { recipient: { contains: search } }, { email: { contains: search } }, { trackingCode: { contains: search } },
        ] } : {},
      ],
    },
    select: { id: true, recipient: true, createdAt: true, totalCents: true, status: true, trackingCode: true },
    orderBy: { createdAt: "desc" }, take: 100,
  }) : [];
  return (
    <main className="admin-page">
      <header className="admin-heading"><h1>{t("Orders")}</h1></header>
      <div className="admin-panel">
        <nav className="admin-queues" aria-label={t("Order queues")}>
          {[["", "All orders"], ["open", "In progress"], ["returns", "Open returns"]].map(([value, name]) =>
            <Link key={name} href={value ? path + "?queue=" + value : path} aria-current={value === selectedQueue ? "page" : undefined}>{t(name)}</Link>
          )}
        </nav>
        <form className="admin-filters" action={path}>
          {!!selectedQueue && <input type="hidden" name="queue" value={selectedQueue} />}
          <label>{t("Search orders")}<input name="q" type="search" defaultValue={search} maxLength={100} placeholder={t("Reference, name or tracking")} /></label>
          <label>{t("Status")}<select name="status" defaultValue={selectedStatus}>
            <option value="">{t("All statuses")}</option>
            {Object.entries(orderLabels).map(([value, label]) => <option key={value} value={value}>{t(label)}</option>)}
          </select></label>
          <button className="admin-button">{t("Filter")}</button>
        </form>
        <AdminTable columns={["Order", "Date", "Customer", "Status", "Total"].map(t)} rows={orders.map((order) => ({
          key: order.id,
          cells: [
            <Link className="admin-row-link" href={path + "/" + order.id}>#{order.id.slice(0, 8).toUpperCase()}</Link>,
            date.format(order.createdAt),
            <>{order.recipient}{order.trackingCode?.startsWith("LR-DEMO-") && <small>{t("Sample order")}</small>}</>,
            <span className="workspace-status" data-status={order.status}>{t(orderLabels[order.status])}</span>,
            money.format(order.totalCents / 100),
          ],
        }))} empty={t(database ? (search || selectedStatus || selectedQueue ? "No matching orders." : "No orders yet.") : "This feature is temporarily unavailable.")} />
      </div>
    </main>
  );
}
