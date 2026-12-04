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

  return (
    <div className={`drawer ${open ? "open" : ""}`} inert={!open}>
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
            <div className="drawer__body">
              {items.map((it) => (
                <div className="line-item" key={it.sku}>
                  <div className="line-item__media">
                    <ProductImage product={it.product} />
                  </div>
                  <div>
                    <Link className="line-item__name" href={href("/products/" + it.product.id)} onClick={onClose}>{it.product.name}</Link>
                    <div className="line-item__meta">
                      {price(it.product.priceCents / 100)} · {t("Size")} {it.variant.size === "ONE" ? t("One size") : it.variant.size} · {it.variant.color.label}
                    </div>
                    <div className="qty">
                      <button aria-label={t("Decrease quantity")} onClick={() => onQty(it.sku, -1)}>−</button>
                      <span aria-live="polite"><span className="qty__value" key={it.qty}>{it.qty}</span></span>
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
