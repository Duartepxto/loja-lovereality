"use client";

import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { minimumPasswordLength } from "@/lib/auth-rules";
import { useLanguage } from "./LanguageProvider";

export function PasswordReset({ token, invalid }) {
  const { t, href } = useLanguage();
  const [message, setMessage] = useState(invalid ? "This password link has expired." : "");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      if (token) {
        const { error } = await authClient.resetPassword({ token, newPassword: String(form.get("password")) });
        setMessage(error ? "This password link has expired." : "Password updated. You can sign in now.");
      } else {
        await authClient.requestPasswordReset({
          email: String(form.get("email")).trim(),
          redirectTo: window.location.origin + href("/account/reset"),
        });
        setMessage("If an account exists, we sent a password reset email.");
      }
    } catch { setMessage("Sign-in is temporarily unavailable."); }
    finally { setBusy(false); }
  }

  return (
    <>
      <form className="account-form" onSubmit={submit}>
        {token
          ? <label>{t("New password")}<input name="password" type="password" autoComplete="new-password" minLength={minimumPasswordLength} maxLength={128} required /></label>
          : <label>{t("Email")}<input name="email" type="email" autoComplete="email" maxLength={254} required /></label>}
        <button className="btn" disabled={busy || message === "Password updated. You can sign in now."}>{t(token ? "Save password" : "Send reset link")}</button>
        {message && <p role="status">{t(message)}</p>}
      </form>
      <Link className="account-link" href={href("/account")}>{t("Sign in")}</Link>
    </>
  );
}
