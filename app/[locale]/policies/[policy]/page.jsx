import Link from "next/link";
import { notFound } from "next/navigation";
import { localePath } from "@/lib/locales.mjs";
import { translate } from "@/lib/dictionaries";
import { storePolicies } from "@/lib/store-policies";

export async function generateMetadata({ params }) {
  const { locale, policy } = await params;
  return Object.hasOwn(storePolicies, policy)
    ? { title: translate(locale, storePolicies[policy].title), robots: { index: false, follow: true } }
    : {};
}

export default async function PolicyPage({ params }) {
  const { locale, policy } = await params;
  if (!Object.hasOwn(storePolicies, policy)) notFound();

  const current = storePolicies[policy];
  const t = (message) => translate(locale, message);

  return (
    <main className="section">
      <div className="wrap policy-layout">
        <article className="policy-copy">
          <h1 className="display">{t(current.title)}</h1>
          <p className="policy-notice">{t("Demonstration only. This policy is illustrative.")}</p>
          {current.paragraphs[locale].map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {current.link && <Link className="account-link" href={localePath(locale, current.link.path)}>{t(current.link.title)}</Link>}
        </article>
        <nav className="policy-navigation" aria-label={t("Store policies")}>
          <h2>{t("Store policies")}</h2>
          {Object.entries(storePolicies).map(([id, entry]) => (
            <Link key={id} href={localePath(locale, "/policies/" + id)} aria-current={id === policy ? "page" : undefined}>{t(entry.title)}</Link>
          ))}
        </nav>
      </div>
    </main>
  );
}
