import { notFound, redirect } from "next/navigation";
import { TeamForm } from "@/components/TeamForm";
import { getAuthServices, getSession } from "@/lib/auth.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { changeAdminAccess } from "./actions";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Manage team"), robots: { index: false, follow: false } };
}

export default async function TeamPage({ params }) {
  const { locale } = await params;
  const t = (message) => translate(locale, message);
  const session = await getSession();
  if (!session) redirect(localePath(locale, "/account"));

  const services = getAuthServices();
  if (!services || session.user.role !== "OWNER") notFound();
  const team = await services.database.user.findMany({
    where: { role: "ADMIN" }, select: { id: true, name: true, email: true }, orderBy: { name: "asc" },
  });

  return (
    <main className="admin-page">
      <header className="admin-heading"><h1>{t("Team")}</h1></header>
      <div className="workspace-team">
        <ul className="workspace-card workspace-members">
          {[session.user, ...team].map((member, index) => (
            <li key={member.id}>
              <span><strong>{member.name}</strong><small>{member.email}</small></span>
              <span className="workspace-status">{t(index === 0 ? "Store owner" : "Administrator")}</span>
            </li>
          ))}
        </ul>
        <div className="workspace-card workspace-team__editor">
          <h2>{t("Manage administrator access")}</h2>
          <TeamForm action={changeAdminAccess} />
        </div>
      </div>
    </main>
  );
}
