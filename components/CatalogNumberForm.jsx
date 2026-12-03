"use client";

import { useActionState, useState } from "react";
import { useLanguage } from "./LanguageProvider";

export function CatalogNumberForm({ action, amount, field, description }) {
  const { locale, t } = useLanguage();
  const [original, setOriginal] = useState(amount);
  const format = (number) => {
    if (field !== "price") return String(number);
    const euros = (number / 100).toFixed(2);
    return locale === "en" ? euros : euros.replace(".", ",");
  };
  const [value, setValue] = useState(() => format(amount));
  const [state, submit, pending] = useActionState(async (previous, form) => {
    const result = await action(previous, form);
    if (result.savedValue !== undefined) {
      setOriginal(result.savedValue);
      setValue(format(result.savedValue));
    }
    return result;
  }, { message: "" });
  const label = t(field === "price" ? "Price (€)" : "Stock");

  return (
    <form className="catalog-number-form" action={submit}>
      <input type="hidden" name="expected" value={original} />
      <label>
        {label}
        <input
          name="value"
          aria-label={description ? label + ": " + description : label}
          inputMode={field === "price" ? "decimal" : "numeric"}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          required
          maxLength={field === "price" ? 11 : 10}
        />
      </label>
      <button className="btn btn--outline" disabled={pending || value === format(original)}>
        {t(field === "price" ? "Save price" : "Save stock")}
      </button>
      {state.message && <p role="status">{t(state.message)}</p>}
    </form>
  );
}
