"use client";

import { useActionState } from "react";
import { useLanguage } from "./LanguageProvider";

export function CatalogForm({ action, children, submitLabel = "Save changes", removeLabel }) {
  const { t } = useLanguage();
  const [state, submit, pending] = useActionState(action, { message: "" });
  return (
    <form className="account-form catalog-details-form" action={submit}>
      {children}
      <div className="catalog-admin-buttons">
        <button className="btn btn--outline" disabled={pending}>
          {pending && <span className="button-progress" aria-hidden="true" />}
          {t(pending ? "Saving changes" : submitLabel)}
        </button>
        {removeLabel && (
          <button className="btn btn--outline" disabled={pending} name="operation" value="remove" formNoValidate>
            {t(removeLabel)}
          </button>
        )}
      </div>
      {state.message && <p role="status">{t(state.message)}</p>}
    </form>
  );
}
