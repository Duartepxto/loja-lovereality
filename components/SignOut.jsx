"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useLanguage } from "./LanguageProvider";

export function SignOut() {
  const { href, t } = useLanguage();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  async function signOut() {
    setBusy(true);
    setFailed(false);
    try {
      const { error } = await authClient.signOut();
      if (error) setFailed(true);
      else window.location.assign(href("/account"));
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="btn" type="button" disabled={busy} onClick={signOut}>{t("Sign out")}</button>
      {failed && <p role="alert">{t("Could not sign out. Try again.")}</p>}
    </>
  );
}
