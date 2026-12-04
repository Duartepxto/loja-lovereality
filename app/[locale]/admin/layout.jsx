import { WorkspaceShell } from "@/components/WorkspaceShell";
import { canManageStore } from "@/lib/auth-rules";
import { getSession } from "@/lib/auth.server";

export default async function AdminLayout({ children, params }) {
  const { locale } = await params;
  const session = await getSession();
  if (!session || !canManageStore(session.user.role)) return children;

  const links = [
    ["/admin", "Overview"],
    ["/admin/catalog", "Manage catalog"],
    ["/admin/orders", "Manage orders"],
  ];
  if (session.user.role === "OWNER") links.push(["/admin/team", "Manage team"]);

  return <WorkspaceShell locale={locale} user={session.user} links={links} admin>{children}</WorkspaceShell>;
}
