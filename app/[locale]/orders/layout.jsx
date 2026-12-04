import { WorkspaceShell } from "@/components/WorkspaceShell";

export default async function OrdersLayout({ children, params }) {
  const { locale } = await params;
  return <WorkspaceShell locale={locale}>{children}</WorkspaceShell>;
}
