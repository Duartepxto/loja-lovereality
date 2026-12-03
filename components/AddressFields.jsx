import { supportedCountries } from "@/lib/delivery";

export function AddressFields({ t, locale, address }) {
  const countryName = new Intl.DisplayNames([locale], { type: "region" });
  return (
    <>
      <label>{t("Recipient")}<input name="recipient" autoComplete="shipping name" maxLength={160} required defaultValue={address?.recipient} /></label>
      <label>{t("Street address")}<input name="line" autoComplete="shipping address-line1" maxLength={240} required defaultValue={address?.line} /></label>
      <label>{t("Postal code")}<input name="postalCode" autoComplete="shipping postal-code" maxLength={24} required defaultValue={address?.postalCode} /></label>
      <label>{t("City")}<input name="city" autoComplete="shipping address-level2" maxLength={120} required defaultValue={address?.city} /></label>
      <label>{t("Country")}
        <select name="country" aria-label={t("Country")} autoComplete="shipping country" defaultValue={address?.country ?? "PT"} required>
          {supportedCountries.map((code) => <option value={code} key={code}>{countryName.of(code)}</option>)}
        </select>
      </label>
    </>
  );
}
