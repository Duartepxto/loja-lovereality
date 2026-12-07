import Link from "next/link";
import { redirect } from "next/navigation";
import { AccountForm } from "@/components/AccountForm";
import { SignOut } from "@/components/SignOut";
import { getAuthServices, getSession, isGoogleEnabled } from "@/lib/auth.server";
import { isMailEnabled } from "@/lib/mail.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Account"), robots: { index: false, follow: false } };
}

export default async function AccountPage({ params, searchParams }) {
  const { locale } = await params;
  const t = (message) => translate(locale, message);
  const settings = getAuthServices();
  const session = await getSession();
  const { error, next } = await searchParams;
  const afterCheckout = next === "checkout";
  if (session && afterCheckout) redirect(localePath(locale, "/checkout"));

  if (session) return (
    <main className="workspace-profile">
      <header className="workspace-heading"><h1>{t("Profile")}</h1></header>
      <dl className="workspace-card workspace-profile__details">
        <div><dt>{t("Name")}</dt><dd>{session.user.name}</dd></div>
        <div><dt>{t("Email")}</dt><dd>{session.user.email}</dd></div>
      </dl>
      <Link className="workspace-card workspace-profile__link" href={localePath(locale, "/account/data")}>
        {t("Addresses and data")}
      </Link>
      <SignOut />
    </main>
  );

  return (
    <main className="account-access">
      <div className="account-access__panel">
        <div className="account-access__head">
          <Link className="workspace-wordmark" href={localePath(locale, "/")}>LoveReality<sup>®</sup></Link>
          <Link className="account-access__close" href={localePath(locale, "/catalog")} aria-label={t("Back to shop")}>×</Link>
        </div>
        <div className="account-panel">
          {settings
            ? <AccountForm googleEnabled={isGoogleEnabled()} googleFailed={typeof error === "string"} checkout={afterCheckout} emailEnabled={isMailEnabled()} />
            : <><h1>{t("Account")}</h1><p>{t("Sign-in is temporarily unavailable.")}</p></>}
        </div>
      </div>
    </main>
  );
}
