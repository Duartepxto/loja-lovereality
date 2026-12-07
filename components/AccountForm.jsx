"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { minimumPasswordLength } from "@/lib/auth-rules";
import { useLanguage } from "./LanguageProvider";

export function AccountForm({ googleEnabled, googleFailed, checkout, emailEnabled }) {
  const { href, t } = useLanguage();
  const destination = href(checkout ? "/checkout" : "/account");
  const [signup, setSignup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(googleFailed ? "Google sign-in failed." : "");
  const [notice, setNotice] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));
    setError("");
    setNotice("");
    setBusy(true);

    try {
      const { error: failure } = signup
        ? await authClient.signUp.email({ name: String(form.get("name")).trim(), email, password, callbackURL: destination })
        : await authClient.signIn.email({ email, password, rememberMe: false, callbackURL: destination });
      if (failure) {
        if (failure.code === "EMAIL_NOT_VERIFIED") setNotice("Check your inbox to verify your email.");
        else setError(failure.status === 429
          ? "Too many attempts. Try again in a moment."
          : signup ? "Could not create an account. Check your details." : "Email or password is incorrect.");
        return;
      }
      if (signup && emailEnabled) {
        setNotice("Check your inbox to verify your email.");
        return;
      }
      window.location.assign(destination);
    } catch {
      setError("Sign-in is temporarily unavailable.");
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setError("");
    setBusy(true);
    try {
      const page = window.location.origin + href("/account");
      const { data, error: failure } = await authClient.signIn.social({
        provider: "google",
        callbackURL: window.location.origin + destination,
        errorCallbackURL: page + (checkout ? "?error=google&next=checkout" : "?error=google"),
        disableRedirect: true,
      });
      if (failure || !data?.url) {
        setError("Google sign-in failed.");
        return;
      }
      window.location.assign(data.url);
    } catch {
      setError("Google sign-in failed.");
    } finally {
      setBusy(false);
    }
  }

  function switchMode(nextSignup) {
    setSignup(nextSignup);
    setError("");
    setNotice("");
  }

  return (
    <>
      <h1>{t(signup ? "Create account" : "Sign in")}</h1>
      <form className="account-form" onSubmit={submit}>
        {signup && (
          <label>
            {t("Name")}
            <input name="name" autoComplete="name" required maxLength={160} />
          </label>
        )}
        <label>
          {t("Email")}
          <input name="email" type="email" autoComplete="email" required maxLength={254} />
        </label>
        <label>
          {t("Password")}
          <input
            name="password"
            type="password"
            autoComplete={signup ? "new-password" : "current-password"}
            minLength={signup ? minimumPasswordLength : undefined}
            maxLength={128}
            aria-describedby={signup ? "password-requirement" : undefined}
            required
          />
        </label>
        {signup && <p id="password-requirement">{t("Use at least 12 characters.")}</p>}
        {error && <p role="alert">{t(error)}</p>}
        {notice && <p role="status">{t(notice)}</p>}
        <button className="btn btn--block" disabled={busy}>{t(signup ? "Create account" : "Sign in")}</button>
      </form>
      {googleEnabled && (
        <button className="btn btn--block btn--outline" onClick={signInWithGoogle} disabled={busy}>
          {t("Continue with Google")}
        </button>
      )}
      {!signup && emailEnabled && <Link className="account-link" href={href("/account/reset")}>{t("Forgot your password?")}</Link>}
      <button className="account-access__switch" type="button" disabled={busy} onClick={() => switchMode(!signup)}>
        {t(signup ? "Sign in" : "Create account")}
      </button>
    </>
  );
}
