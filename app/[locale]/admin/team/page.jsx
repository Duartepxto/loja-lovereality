import Link from "next/link";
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
    <main className="section">
      <div className="wrap">
        <div className="account-panel">
          <h1>{t("Manage team")}</h1>
          <TeamForm action={changeAdminAccess} />
          {team.length ? (
            <ul>
              {team.map((member) => <li key={member.id}>{member.name} · {member.email}</li>)}
            </ul>
          ) : <p>{t("No administrators yet.")}</p>}
          <Link className="account-link" href={localePath(locale, "/admin")}>{t("Store management")}</Link>
        </div>
      </div>
    </main>
  );
}
