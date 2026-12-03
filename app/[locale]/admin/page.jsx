import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth.server";
import { canManageStore } from "@/lib/auth-rules";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Store management"), robots: { index: false, follow: false } };
}

export default async function AdminPage({ params }) {
  const { locale } = await params;
  const t = (message) => translate(locale, message);
  const session = await getSession();
  if (!session) redirect(localePath(locale, "/account"));
  if (!canManageStore(session.user.role)) notFound();

  return (
    <main className="section">
      <div className="wrap">
        <div className="account-panel">
          <h1>{t("Store management")}</h1>
          <p>{t(session.user.role === "OWNER" ? "Store owner" : "Administrator")}</p>
          <Link className="account-link" href={localePath(locale, "/admin/catalog")}>{t("Manage catalog")}</Link>
          <Link className="account-link" href={localePath(locale, "/admin/orders")}>{t("Manage orders")}</Link>
          {session.user.role === "OWNER" && (
            <Link className="account-link" href={localePath(locale, "/admin/team")}>{t("Manage team")}</Link>
          )}
          <Link className="account-link" href={localePath(locale, "/account")}>{t("Account")}</Link>
        </div>
      </div>
    </main>
  );
}
