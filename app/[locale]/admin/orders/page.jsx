import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth.server";
import { canManageStore } from "@/lib/auth-rules";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { WorkspaceOrders, workspaceOrderFields } from "@/components/WorkspaceOrders";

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
    select: workspaceOrderFields,
    orderBy: { createdAt: "desc" }, take: 100,
  }) : [];
  return (
    <main>
      <header className="workspace-heading"><h1>{t("Manage orders")}</h1></header>
      <WorkspaceOrders locale={locale} orders={orders} admin />
    </main>
  );
}
