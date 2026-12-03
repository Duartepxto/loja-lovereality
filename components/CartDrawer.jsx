"use client";
import { useEffect, useRef } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { Icon } from "@/components/icons";
import { ProductImage } from "@/components/ProductImage";
import Link from "next/link";

/* ---- Cart drawer ---- */
export function CartDrawer({ open, onClose, items, onQty, onRemove, onNav }) {
  const { price, t, href } = useLanguage();
  const subtotal = items.reduce((s, it) => s + it.product.priceCents * it.qty, 0);
  const count = items.reduce((s, it) => s + it.qty, 0);
  const closeButton = useRef(null);
  const closeAction = useRef(onClose);
  closeAction.current = onClose;
  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement;
    closeButton.current?.focus();
    const escape = (event) => {
      if (event.key === "Escape") closeAction.current();
    };
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("keydown", escape);
      if (previousFocus instanceof HTMLElement && document.contains(previousFocus)) previousFocus.focus();
    };
  }, [open]);

  return (
    <div className={`drawer ${open ? "open" : ""}`} inert={!open}>
      <div className="drawer__scrim" onClick={onClose}></div>
      <aside className="drawer__panel" role="dialog" aria-label={t("Cart")}>
        <div className="drawer__head">
          <h3>
            {t("Cart")}{" "}
            {count > 0 && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}>· {count}</span>}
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
            <div className="drawer__body">
              {items.map((it) => (
                <div className="line-item" key={it.sku}>
                  <div className="line-item__media">
                    <ProductImage product={it.product} />
                  </div>
                  <div>
                    <div className="line-item__name">{it.product.name}</div>
                    <div className="line-item__meta">
                      {price(it.product.priceCents / 100)} · {t("Size")} {it.variant.size === "ONE" ? t("One size") : it.variant.size} · {it.variant.color.label}
                    </div>
                    <div className="qty">
                      <button aria-label={t("Decrease quantity")} onClick={() => onQty(it.sku, -1)}>−</button>
                      <span>{it.qty}</span>
                      <button aria-label={t("Increase quantity")} onClick={() => onQty(it.sku, 1)} disabled={it.qty >= it.variant.stock}>+</button>
                    </div>
                    <button className="line-item__remove" onClick={() => onRemove(it.sku)}>
                      {t("Remove")}
                    </button>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{price(it.product.priceCents * it.qty / 100)}</div>
                </div>
              ))}
            </div>
            <div className="drawer__foot">
              <div className="drawer__total">
                <span className="label">{t("Subtotal")}</span>
                <span className="val">{price(subtotal / 100)}</span>
              </div>
              <Link className="btn btn--green btn--block btn--lg" href={href("/checkout")} onClick={onClose}>{t("Checkout")}</Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
