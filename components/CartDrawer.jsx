"use client";
import { useEffect, useRef } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { Icon } from "@/components/icons";
import { ProductImage } from "@/components/ProductImage";
import { mainlandFreeShippingCents } from "@/lib/delivery";
import { productPath } from "@/lib/product-colors.mjs";
import Link from "next/link";

/* ---- Cart drawer ---- */
export function CartDrawer({ open, onClose, items, onQty, onRemove, onNav }) {
  const { price, t, href } = useLanguage();
  const subtotal = items.reduce((s, it) => s + it.product.priceCents * it.qty, 0);
  const count = items.reduce((s, it) => s + it.qty, 0);
  const remaining = Math.max(0, mainlandFreeShippingCents - subtotal);
  const closeButton = useRef(null);
  const panel = useRef(null);
  const closeAction = useRef(onClose);
  closeAction.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    closeButton.current?.focus();
    const handleKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeAction.current();
      }
      if (event.key === "Tab") {
        const controls = panel.current?.querySelectorAll('button:not(:disabled), a[href]');
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        const boundary = event.shiftKey ? first : last;
        if (document.activeElement !== boundary && panel.current.contains(document.activeElement)) return;
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("keydown", handleKey);
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) previousFocus.focus();
    };
  }, [open]);
  useEffect(() => {
    if (open && panel.current && !panel.current.contains(document.activeElement)) {
      closeButton.current?.focus();
    }
  }, [open, count]);

  return (
    <div className={`drawer ${open ? "open" : ""}`} inert={!open} aria-hidden={!open}>
      <div className="drawer__scrim" onClick={onClose}></div>
      <aside ref={panel} className="drawer__panel" role="dialog" aria-modal={open || undefined} aria-label={t("Cart")}>
        <div className="drawer__head">
          <h3>
            {t("Cart")}{" "}
            <span aria-live="polite">{count > 0 && <span key={count} className="drawer__count">· {count}</span>}</span>
          </h3>
          <button ref={closeButton} className="icon-btn" onClick={onClose} aria-label={t("Close")}>
            <Icon.close />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <Icon.bag />
            <p>{t("Your cart is empty.")}</p>
            <button
              className="btn"
              onClick={() => {
                onClose();
                onNav("new-arrivals", "New In");
              }}
            >
              {t("Start Shopping")}
            </button>
          </div>
        ) : (
          <>
            <ul className="drawer__body">
              {items.map((it) => (
                <li className="line-item" key={it.sku}>
                  <div className="line-item__media" aria-hidden="true">
                    <ProductImage product={it.product} color={it.variant.colorCode} />
                  </div>
                  <div>
                    <Link className="line-item__name" href={href(productPath(it.product.id, it.variant.colorCode))} onClick={onClose}>{it.product.name}</Link>
                    <div className="line-item__meta">
                      {it.variant.size === "ONE" ? t("One size") : t("Size") + " " + it.variant.size} · {it.variant.color.label}
                    </div>
                    <div className="line-item__actions">
                      <div className="qty" role="group" aria-label={it.product.name}>
                        <button aria-label={t("Decrease quantity")} onClick={() => onQty(it.sku, -1)}>−</button>
                        <span className="qty__value" key={it.qty} aria-live="polite">{it.qty}</span>
                        <button aria-label={t("Increase quantity")} onClick={() => onQty(it.sku, 1)} disabled={it.qty >= it.variant.stock}>+</button>
                      </div>
                      <button className="line-item__remove" onClick={() => onRemove(it.sku)}>
                        {t("Remove")}
                      </button>
                    </div>
                    {it.qty >= it.variant.stock && <p className="line-item__meta" role="status">{t("Available stock limit reached")}</p>}
                  </div>
                  <div className="line-item__price">
                    <strong>{price(it.product.priceCents * it.qty / 100)}</strong>
                    {it.qty > 1 && <small>{t("{amount} each").replace("{amount}", price(it.product.priceCents / 100))}</small>}
                  </div>
                </li>
              ))}
            </ul>
            <div className="drawer__foot">
              <div className="drawer__shipping" data-qualified={remaining === 0} role="status">
                <strong>{remaining === 0 ? t("Free shipping") : t("Add {amount} more for free shipping").replace("{amount}", price(remaining / 100))}</strong>
                <span>{t("Mainland Portugal")}
                  {remaining > 0 && " · " + t("from {amount}").replace("{amount}", price(mainlandFreeShippingCents / 100))}
                </span>
              </div>
              <div className="drawer__total">
                <span className="label">{t("Subtotal")}</span>
                <span className="val">{price(subtotal / 100)}</span>
              </div>
              <Link className="btn btn--green btn--block btn--lg" href={href("/checkout")} onNavigate={onClose}>{t("Checkout")}</Link>
              <div className="drawer__help">
                <Link href={href("/policies/delivery")} onClick={onClose}>{t("Shipping information")}</Link>
                <Link href={href("/policies/returns")} onClick={onClose}>{t("Returns within 30 days")}</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
