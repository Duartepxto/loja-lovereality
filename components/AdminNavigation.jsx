"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const icons = {
  orders: <><path d="M5 8h14l1 12H4L5 8Z" /><path d="M9 10V6a3 3 0 0 1 6 0v4" /></>,
  catalog: <><path d="m3 7 9-4 9 4v10l-9 4-9-4V7Z" /><path d="m3 7 9 4 9-4m-9 4v10" /></>,
  team: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2m1-15a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2" /></>,
};

export function AdminNavigation({ label, links, catalogLinks }) {
  const pathname = usePathname();
  const matches = (href) => pathname === href || pathname.startsWith(href + "/");
  const activeSection = links.find(({ href }) => matches(href));
  const activeCatalog = catalogLinks.findLast(({ href }) => matches(href));

  return (
    <>
      <nav className="admin-navigation" aria-label={label}>
        {links.map(({ href, label, icon }) => (
          <div className="admin-navigation__group" key={href}>
            <Link href={href} data-active={activeSection?.href === href} aria-current={pathname === href ? "page" : undefined}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[icon]}</svg>
              <span>{label}</span>
            </Link>
            {icon === "catalog" && activeSection?.icon === "catalog" && (
              <div className="admin-navigation__children">
                {catalogLinks.slice(1).map(({ href, label }) => (
                  <Link key={href} href={href} data-active={activeCatalog?.href === href} aria-current={activeCatalog?.href === href ? "page" : undefined}>{label}</Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>
      {activeSection?.icon === "catalog" && (
        <nav className="admin-catalog-tabs" aria-label={activeSection.label}>
          {catalogLinks.map(({ href, label }) => <Link key={href} href={href} aria-current={activeCatalog?.href === href ? "page" : undefined}>{label}</Link>)}
        </nav>
      )}
    </>
  );
}
