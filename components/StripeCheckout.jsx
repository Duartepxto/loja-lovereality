"use client";

import Link from "next/link";
import { startTransition, useState, useActionState } from "react";
import { useCheckoutCart } from "./App";
import { useLanguage } from "./LanguageProvider";
import { AddressFields } from "./AddressFields";
import { ProductImage } from "./ProductImage";
import { simulatorShipping } from "@/lib/delivery";

export function StripeCheckout({ action, addresses, email, customerName }) {
  const { t, locale, href, price } = useLanguage();
  const { items, cartReady } = useCheckoutCart();
  const [selected, setSelected] = useState("");
  const [country, setCountry] = useState("PT");
  const [region, setRegion] = useState("mainland");
  const address = addresses.find(({ id }) => id === selected);
  const subtotal = items.reduce((sum, item) => sum + item.product.priceCents * item.qty, 0);
  const shipping = simulatorShipping(country, region, subtotal);

  const [state, submit, pending] = useActionState(async (previous, form) => {
    try {
      const result = await action(previous, form);
      if (result.path) window.location.assign(result.path);
      return result;
    } catch {
      return { message: "Could not save the change. Try again." };
    }
  }, { message: "" });

  if (!cartReady) return <p className="checkout-empty" role="status">{t("Loading cart")}</p>;
  if (!items.length) return (
    <div className="checkout-empty">
      <p>{t("Your cart is empty.")}</p>
      <Link className="account-link" href={href("/catalog")}>{t("Back to shop")}</Link>
    </div>
  );
  return (
    <form className="checkout-form" action={submit}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending) return;
        const form = new FormData(event.currentTarget);
        startTransition(() => submit(form));
      }}
      onChange={(event) => {
        if (event.target.name === "country") setCountry(event.target.value);
      }}>
      <input type="hidden" name="quotedTotal" value={shipping === null ? "" : String(subtotal + shipping)} />
      <section className="checkout-form__contact" aria-labelledby="checkout-contact">
        <h2 id="checkout-contact">{t("Contact")}</h2>
        <p>{email}</p>
      </section>
      <section className="account-form checkout-form__delivery">
        <h2>{t("Delivery details")}</h2>
        {!!addresses.length && (
          <label>{t("Saved addresses")}
            <select value={selected} onChange={(event) => {
              const next = event.target.value;
              setSelected(next);
              setCountry(addresses.find(({ id }) => id === next)?.country ?? "PT");
            }}>
              <option value="">{t("Add address")}</option>
              {addresses.map((item) => <option key={item.id} value={item.id}>{item.recipient} · {item.line}</option>)}
            </select>
          </label>
        )}
        <div className="checkout-address">
          <AddressFields key={selected} t={t} locale={locale} address={address ?? { recipient: customerName }} />
        </div>
        {country === "PT" && (
          <label>{t("Delivery region")}
              <select name="region" value={region} onChange={(event) => setRegion(event.target.value)} aria-label={t("Delivery region")}>
              <option value="mainland">{t("Mainland Portugal")}</option>
              <option value="madeira">Madeira</option>
              <option value="azores">{t("Azores")}</option>
            </select>
          </label>
        )}
        {!address && <label className="catalog-checkbox"><input type="checkbox" name="remember" />{t("Save this address for future orders")}</label>}
      </section>
      <aside className="checkout-form__summary" aria-labelledby="checkout-summary">
        <h2 id="checkout-summary">{t("Order summary")}</h2>
        <ul className="checkout-items">
          {items.map(({ product, variant, sku, qty }) => (
            <li key={sku}>
              <span className="checkout-items__photo" aria-hidden="true"><ProductImage product={product} color={variant.colorCode} /></span>
              <div>
                <strong>{product.name}</strong>
                <p>{variant.size === "ONE" ? t("One size") : variant.size} · {variant.color.label} × {qty}</p>
              </div>
              <strong className="checkout-items__price">{price(product.priceCents * qty / 100)}</strong>
            </li>
          ))}
        </ul>
        <dl className="checkout-totals" aria-live="polite">
          <div><dt>{t("Subtotal")}</dt><dd>{price(subtotal / 100)}</dd></div>
          <div><dt>{t("Demo shipping")}</dt>
            <dd>{shipping === null ? "—" : shipping === 0 ? t("Free shipping") : price(shipping / 100)}</dd>
          </div>
          <div className="checkout-totals__final"><dt>{t("Total")}</dt><dd>{shipping === null ? "—" : price((subtotal + shipping) / 100)}</dd></div>
        </dl>
      </aside>
      <section className="checkout-form__payment" aria-labelledby="checkout-payment">
        <h2 id="checkout-payment">{t("Payment")}</h2>
        <p>{t("Stripe sandbox. Use test card details only. No money will be charged.")}</p>
        {state.message && <p className="checkout-error" role="alert">{t(state.message)}</p>}
        <button className="btn btn--green" disabled={pending || shipping === null}>
          {pending && <span className="button-progress" aria-hidden="true" />}
          {t(pending ? "Opening Stripe test checkout" : "Continue to Stripe test checkout")}
        </button>
        {pending && <span className="sr-only" role="status">{t("Opening Stripe test checkout")}</span>}
        <Link className="account-link" href={href("/policies/terms")}>{t("Demo terms and payments")}</Link>
      </section>
    </form>
  );
}
