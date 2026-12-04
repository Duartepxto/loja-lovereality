import Link from "next/link";
import { localePath } from "@/lib/locales.mjs";
import { translate } from "@/lib/dictionaries";
import { WorkspaceNavigation } from "./WorkspaceNavigation";

export function WorkspaceShell({ children, locale, user, admin = false, links = [] }) {
  const href = (path) => localePath(locale, path);
  const t = (message) => translate(locale, message);
  const title = t(admin ? "Store management" : "Account");

  return (
    <div className="workspace">
      <header className="workspace-bar">
        <Link href={href("/")} className="workspace-wordmark">LoveReality<sup>®</sup></Link>
        <div>
          <Link href={href("/catalog")}>{t("Back to shop")}</Link>
          {user && <Link className="workspace-avatar" href={href("/account")} aria-label={t("Profile")}>
            {Array.from(user.name.trim() || user.email)[0].toLocaleUpperCase(locale)}
          </Link>}
        </div>
      </header>
      {links.length ? (
        <div className="workspace-body">
          <WorkspaceNavigation label={title} links={links.map(([path, label]) => ({ href: href(path), label: t(label) }))} />
          <div className="workspace-content">{children}</div>
        </div>
      ) : <div className="workspace-content workspace-content--single">{children}</div>}
    </div>
  );
}
