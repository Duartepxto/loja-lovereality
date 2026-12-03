import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth.server";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { AddressFields } from "@/components/AddressFields";
import { CatalogForm } from "@/components/CatalogForm";
import { requestDataDeletion, saveAddress } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function AccountDataPage({ params }) {
  const { locale } = await params;
  const session = await getSession();
  if (!session) redirect(localePath(locale, "/account"));
  const t = (message) => translate(locale, message);
  const database = getCommerceDatabase();
  const userId = session.user.id;
  const [addresses, request] = database ? await Promise.all([
    database.customerAddress.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    database.privacyRequest.findUnique({ where: { userId } }),
  ]) : [[], null];

  return (
    <main className="section">
      <div className="wrap catalog-admin">
        <Link className="account-link" href={localePath(locale, "/account")}>{t("Account")}</Link>
        <h1>{t("Addresses and data")}</h1>
        {database ? (
          <>
            <section className="catalog-details-section">
              <h2>{t("Saved addresses")}</h2>
              <details><summary>{t("Add address")}</summary>
                <CatalogForm action={saveAddress.bind(null, null)} submitLabel="Save address">
                  <AddressFields t={t} locale={locale} />
                  <label className="catalog-checkbox"><input type="checkbox" name="remember" required />{t("Save this address for future orders")}</label>
                </CatalogForm>
              </details>
              {addresses.map((address) => (
                <details key={address.id}>
                  <summary>{address.recipient} · {address.line}</summary>
                  <CatalogForm action={saveAddress.bind(null, address.id)} removeLabel="Remove address">
                    <AddressFields t={t} locale={locale} address={address} />
                  </CatalogForm>
                </details>
              ))}
            </section>
            <section className="catalog-details-section">
              <h2>{t("Your data")}</h2>
              <a className="account-link" href="/api/me/export">{t("Download my data")}</a>
              {request ? <p>{t("Deletion request recorded.")}</p> : (
                <details><summary>{t("Request account deletion")}</summary>
                  <CatalogForm action={requestDataDeletion} submitLabel="Send request">
                    <label className="catalog-checkbox"><input type="checkbox" name="confirm" required />{t("Confirm your deletion request.")}</label>
                  </CatalogForm>
                </details>
              )}
            </section>
          </>
        ) : <p>{t("This feature is temporarily unavailable.")}</p>}
      </div>
    </main>
  );
}
