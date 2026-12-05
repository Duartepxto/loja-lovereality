"use client";

import Link from "next/link";
import { startTransition, useState, useActionState } from "react";
import { useCheckoutCart } from "./App";
import { useLanguage } from "./LanguageProvider";
import { AddressFields } from "./AddressFields";
import { ProductImage } from "./ProductImage";
import { simulatorShipping } from "@/lib/delivery";

export function DemoCheckout({ action, customer, addresses }) {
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

  if (!cartReady) return <p className="checkout-empty" role="status">{t("Loading cart")}</p>;
  if (!items.length) return (
    <div className="checkout-empty">
      <p>{t("Your cart is empty.")}</p>
      <Link className="account-link" href={href("/catalog")}>{t("Back to shop")}</Link>
    </div>
  );
  return (
    <>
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
        <input type="hidden" name="cart" value={JSON.stringify(items.map(({ sku, qty }) => ({ sku, qty })))} />
        <input type="hidden" name="quotedTotal" value={shipping === null ? "" : String(subtotal + shipping)} />
        <section className="account-form checkout-form__delivery">
          <h2>{t("Delivery details")}</h2>
          {!customer && (
            <p className="checkout-form__guest">{t("You are checking out as a guest.")} <Link className="account-link" href={href("/account")}>{t("Sign in")}</Link></p>
          )}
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
          <div className="account-form checkout-form__payment">
            <h2>{t("Payment")}</h2>
            <p>{t("Demo payment. No money will be charged.")}</p>
            <label>{t("Payment simulation")}
              <select name="payment">
                <option value="PAID">{t("Approve payment")}</option>
                <option value="PAYMENT_FAILED">{t("Decline payment")}</option>
                <option value="CANCELLED">{t("Cancel payment")}</option>
              </select>
            </label>
          </div>
        </section>
        <section className="checkout-form__summary">
          <h2>{t("Order summary")}</h2>
          <ul className="checkout-items">
            {items.map(({ product, variant, sku, qty }) => (
              <li key={sku}>
                <span className="checkout-items__photo" aria-hidden="true"><ProductImage product={product} /></span>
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
          {state.message && <p className="checkout-error" role="alert">{t(state.message)}</p>}
          <button className="btn btn--green" disabled={pending || shipping === null}>
            {pending && <span className="button-progress" aria-hidden="true" />}
            {t(pending ? "Processing demo order" : "Place demo order")}
          </button>
          {pending && <span className="sr-only" role="status">{t("Processing demo order")}</span>}
          <Link className="account-link" href={href("/policies/terms")}>{t("Demo terms and payments")}</Link>
        </section>
      </form>
    </>
  );
}
