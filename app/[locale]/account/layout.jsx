import { WorkspaceShell } from "@/components/WorkspaceShell";
import { canManageStore } from "@/lib/auth-rules";
import { getSession } from "@/lib/auth.server";

export default async function AccountLayout({ children, params }) {
  const { locale } = await params;
  const session = await getSession();
  if (!session) return children;

  const links = [
    ["/account", "Profile"],
    ["/account/orders", "Order history"],
    ["/account/data", "Addresses and data"],
    ["/wishlist", "Wishlist"],
  ];
  if (canManageStore(session.user.role)) links.push(["/admin", "Store management"]);

  return <WorkspaceShell locale={locale} user={session.user} links={links}>{children}</WorkspaceShell>;
}
