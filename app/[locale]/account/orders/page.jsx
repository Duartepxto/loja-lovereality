import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.server";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { WorkspaceOrders, workspaceOrderFields } from "@/components/WorkspaceOrders";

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
    select: workspaceOrderFields, orderBy: { createdAt: "desc" },
  }) : [];
  return (
    <main>
      <header className="workspace-heading"><h1>{t("Order history")}</h1></header>
      <WorkspaceOrders locale={locale} orders={orders} />
    </main>
  );
}
