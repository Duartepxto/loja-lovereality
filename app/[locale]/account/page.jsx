import Link from "next/link";
import { AccountForm } from "@/components/AccountForm";
import { SignOut } from "@/components/SignOut";
import { getAuthServices, getSession, isGoogleEnabled } from "@/lib/auth.server";
import { canManageStore } from "@/lib/auth-rules";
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
  const { error } = await searchParams;

  return (
    <main className={settings && !session ? "account-entry" : "section"}>
      <div className="wrap">
        {settings && !session && <div className="account-entry__photo" aria-hidden="true">
          <img src="/autumn/ultima-volta/campanha-colecao-v2.webp" alt="" />
        </div>}
        <div className="account-panel">
          {!settings ? (
            <><h1>{t("Account")}</h1><p>{t("Sign-in is temporarily unavailable.")}</p></>
          ) : session ? (
            <>
              <h1>{t("Account")}</h1>
              <p>{session.user.name}</p>
              <p>{session.user.email}</p>
              <Link className="account-link" href={localePath(locale, "/account/data")}>{t("Addresses and data")}</Link>
              <Link className="account-link" href={localePath(locale, "/account/orders")}>{t("Order history")}</Link>
              {canManageStore(session.user.role) && (
                <Link className="account-link" href={localePath(locale, "/admin")}>{t("Store management")}</Link>
              )}
              <SignOut />
            </>
          ) : (
            <AccountForm googleEnabled={isGoogleEnabled()} googleFailed={typeof error === "string"} />
          )}
        </div>
      </div>
    </main>
  );
}
