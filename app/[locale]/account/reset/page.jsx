import { notFound } from "next/navigation";
import { PasswordReset } from "@/components/PasswordReset";
import { translate } from "@/lib/dictionaries";
import { isMailEnabled } from "@/lib/mail.server";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };

export default async function PasswordResetPage({ params, searchParams }) {
  if (!isMailEnabled()) notFound();
  const { locale } = await params;
  const { token, error } = await searchParams;
  return (
    <main className="section">
      <div className="wrap">
        <div className="account-panel">
          <h1>{translate(locale, "Reset password")}</h1>
          <PasswordReset token={typeof token === "string" ? token : ""} invalid={Boolean(error)} />
        </div>
      </div>
    </main>
  );
}
