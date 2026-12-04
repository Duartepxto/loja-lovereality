"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function WorkspaceNavigation({ label, links }) {
  const pathname = usePathname();
  const active = links.findLast(({ href }) => pathname === href || pathname.startsWith(href + "/"));

  return (
    <nav className="workspace-nav" aria-label={label}>
      <span className="workspace-nav__label">{label}</span>
      {links.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={active?.href === href ? "page" : undefined}>{label}</Link>
      ))}
    </nav>
  );
}
