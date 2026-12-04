import Link from "next/link";
import { AdminNavigation } from "@/components/AdminNavigation";
import { canManageStore } from "@/lib/auth-rules";
import { getSession } from "@/lib/auth.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";

export default async function AdminLayout({ children, params }) {
  const { locale } = await params;
  const session = await getSession();
  if (!session || !canManageStore(session.user.role)) return children;

  const href = (path) => localePath(locale, "/admin" + path);
  const t = (message) => translate(locale, message);
  const links = [
    { href: href("/orders"), label: t("Orders"), icon: "orders" },
    { href: href("/catalog"), label: t("Products"), icon: "catalog" },
  ];
  if (session.user.role === "OWNER") links.push({ href: href("/team"), label: t("Team"), icon: "team" });
  const catalogLinks = [
    { href: href("/catalog"), label: t("Products") },
    { href: href("/catalog/collections"), label: t("Collections") },
    { href: href("/catalog/categories"), label: t("Product types") },
    { href: href("/catalog/inventory"), label: t("Inventory") },
  ];

  return (
    <div className="admin-shell">
      <header className="admin-bar">
        <Link href={href("/orders")} className="workspace-wordmark">LoveReality<sup>®</sup></Link>
        <div>
          <Link href={localePath(locale, "/catalog")}>{t("View store")}</Link>
          <Link className="admin-account" href={localePath(locale, "/account")} aria-label={t("Profile")}>
            {Array.from(session.user.name.trim() || session.user.email)[0].toLocaleUpperCase(locale)}
          </Link>
        </div>
      </header>
      <AdminNavigation label={t("Store management")} links={links} catalogLinks={catalogLinks} />
      <div className="admin-content">{children}</div>
    </div>
  );
}
