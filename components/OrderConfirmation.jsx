"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useLanguage } from "./LanguageProvider";

export function OrderConfirmation({ reference }) {
  const { t, href } = useLanguage();
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) dialog.showModal();
  }, []);

  function dismiss() {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("confirmation")) return;
    url.searchParams.delete("confirmation");
    window.history.replaceState(null, "", url);
  }

  return (
    <dialog className="order-confirmation" ref={dialogRef} aria-labelledby="confirmation-title" onClose={dismiss}>
      <form method="dialog">
        <button className="account-access__close" aria-label={t("Close")}>×</button>
        <div className="order-confirmation__mark" aria-hidden="true">✓</div>
        <h2 id="confirmation-title">{t("Order confirmed")}</h2>
        <p>{t("Your demo order is in. You can follow its progress here.")}</p>
        <p className="order-confirmation__reference">#{reference}</p>
        <button className="btn btn--primary">{t("Track order")}</button>
        <Link className="account-link" href={href("/catalog")} onClick={dismiss}>{t("Back to shop")}</Link>
      </form>
    </dialog>
  );
}
