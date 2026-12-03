"use client";

import { useActionState } from "react";
import { useLanguage } from "./LanguageProvider";

export function TeamForm({ action }) {
  const { t } = useLanguage();
  const [result, submit, pending] = useActionState(action, { message: "" });

  return (
    <form className="account-form" action={submit}>
      <label>
        {t("Email")}
        <input name="email" type="email" autoComplete="off" maxLength={254} required />
      </label>
      <p>{t("Only a verified customer can become an administrator.")}</p>
      <button className="btn" name="operation" value="grant" disabled={pending}>{t("Grant access")}</button>
      <button className="btn" name="operation" value="revoke" disabled={pending}>{t("Remove access")}</button>
      {result.message && <p role="status">{t(result.message)}</p>}
    </form>
  );
}
