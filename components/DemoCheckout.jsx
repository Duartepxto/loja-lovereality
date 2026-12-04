"use client";

import Link from "next/link";
import { useState, useActionState } from "react";
import { useCheckoutItems } from "./App";
import { useLanguage } from "./LanguageProvider";
import { AddressFields } from "./AddressFields";
import { simulatorShipping } from "@/lib/delivery";

export function DemoCheckout({ action, customer, addresses }) {
  const { t, locale, href, price } = useLanguage();
  const items = useCheckoutItems();
  const [selected, setSelected] = useState("");
  const [country, setCountry] = useState("PT");
  const [region, setRegion] = useState("mainland");
  const address = addresses.find(({ id }) => id === selected);
  const subtotal = items.reduce((sum, item) => sum + item.product.priceCents * item.qty, 0);
  const shipping = simulatorShipping(country, region, subtotal);

  const [state, submit, pending] = useActionState(async (previous, form) => {
    try {
      const result = await action(previous, form);
      if (result.path) {
        if (result.clearGuest) {
          try { sessionStorage.removeItem("lovereality-cart-v2"); } catch {}
        }
        const order = new URL(result.path, window.location.origin);
        order.searchParams.set("confirmation", "1");
        window.location.assign(order);
      }
      return result;
    } catch {
      return { message: "Could not save the change. Try again." };
    }
  }, { message: "" });

  if (!items.length) return (
    <div className="catalog-admin-heading">
      <p>{t("Your cart is empty.")}</p>
      <Link className="account-link" href={href("/catalog")}>{t("Shop")}</Link>
    </div>
  );
  return (
    <>
      <p>{t("Demo payment. No money will be charged.")}</p>
      {!customer && (
        <p>{t("You are checking out as a guest.")} <Link className="account-link" href={href("/account")}>{t("Sign in")}</Link></p>
      )}
      <form className="checkout-form" action={submit} onChange={(event) => {
        if (event.target.name === "country") setCountry(event.target.value);
        if (event.target.name === "region") setRegion(event.target.value);
      }}>
        <input type="hidden" name="cart" value={JSON.stringify(items.map(({ sku, qty }) => ({ sku, qty })))} />
        <input type="hidden" name="quotedTotal" value={shipping === null ? "" : String(subtotal + shipping)} />
        <div className="account-form checkout-form__delivery">
          <h2>{t("Delivery details")}</h2>
          {!customer && <label>{t("Email")}<input type="email" name="email" maxLength={254} required autoComplete="email" /></label>}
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
          <AddressFields key={selected} t={t} locale={locale} address={address} />
          {country === "PT" && (
            <label>{t("Delivery region")}
                <select name="region" value={region} onChange={(event) => setRegion(event.target.value)} aria-label={t("Delivery region")}>
                <option value="mainland">{t("Mainland Portugal")}</option>
                <option value="madeira">Madeira</option>
                <option value="azores">{t("Azores")}</option>
              </select>
            </label>
          )}
          {customer && !address && <label className="catalog-checkbox"><input type="checkbox" name="remember" />{t("Save this address for future orders")}</label>}
        </div>
        <div className="account-form checkout-form__summary">
          <h2>{t("Order summary")}</h2>
          <label>{t("Payment simulation")}
            <select name="payment" aria-label={t("Payment simulation")}>
              <option value="PAID">{t("Approve payment")}</option>
              <option value="PAYMENT_FAILED">{t("Decline payment")}</option>
              <option value="CANCELLED">{t("Cancel payment")}</option>
            </select>
          </label>
          <ul className="catalog-admin-variants">
            {items.map(({ product, variant, sku, qty }) => (
              <li key={sku}><p>{product.name} · {variant.size} × {qty}</p><p>{price(product.priceCents * qty / 100)}</p></li>
            ))}
          </ul>
          <p>{t("Subtotal")} · {price(subtotal / 100)}</p>
          <p aria-live="polite">{t("Demo shipping")} · {shipping === null ? "—" : shipping === 0 ? t("Free shipping") : price(shipping / 100)}</p>
          <p><strong>{t("Total")} · {shipping === null ? "—" : price((subtotal + shipping) / 100)}</strong></p>
          <button className="btn" disabled={pending || shipping === null}>
            {pending && <span className="button-progress" aria-hidden="true" />}
            {t(pending ? "Processing demo order" : "Place demo order")}
          </button>
          {pending && <span className="sr-only" role="status">{t("Processing demo order")}</span>}
          <Link className="account-link" href={href("/policies/terms")}>{t("Demo terms and payments")}</Link>
          {state.message && <p role="status">{t(state.message)}</p>}
        </div>
      </form>
    </>
  );
}
