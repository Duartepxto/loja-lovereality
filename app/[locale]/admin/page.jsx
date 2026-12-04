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

  const sections = [
    ["/admin/catalog", "Manage catalog", "Products, variants and stock"],
    ["/admin/orders", "Manage orders", "Track shipments and returns"],
  ];
  if (session.user.role === "OWNER") sections.push(["/admin/team", "Manage team", "Manage administrator access"]);

  return (
    <main>
      <header className="workspace-heading">
        <h1>{t("Store management")}</h1>
        <p>{session.user.name} · {t(session.user.role === "OWNER" ? "Store owner" : "Administrator")}</p>
      </header>
      <div className="workspace-sections">
        {sections.map(([path, title, description]) => (
          <Link key={path} className="workspace-card workspace-section-link" href={localePath(locale, path)}>
            <span aria-hidden="true">↗</span>
            <strong>{t(title)}</strong>
            <small>{t(description)}</small>
          </Link>
        ))}
      </div>
    </main>
  );
}
