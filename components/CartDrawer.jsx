"use client";
import { useLanguage } from "@/components/LanguageProvider";
import { Icon } from "@/components/icons";
import { Placeholder } from "@/components/Placeholder";

/* ---- Cart drawer ---- */
export function CartDrawer({ open, onClose, items, onQty, onRemove, onNav }) {
  const { price, t } = useLanguage();
  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const count = items.reduce((s, it) => s + it.qty, 0);

  return (
    <div className={`drawer ${open ? "open" : ""}`}>
      <div className="drawer__scrim" onClick={onClose}></div>
      <aside className="drawer__panel">
        <div className="drawer__head">
          <h3>
            {t("Cart")}{" "}
            {count > 0 && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}>· {count}</span>}
          </h3>
          <button className="icon-btn" onClick={onClose} aria-label={t("Close")}>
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
                <div className="line-item" key={it.key}>
                  <div className="line-item__media">
                    <Placeholder tone={it.front.tone} />
                  </div>
                  <div>
                    <div className="line-item__name">{it.name}</div>
                    <div className="line-item__meta">
                      {price(it.price)} · {t("Size")} {it.size} · {t(it.color)}
                    </div>
                    <div className="qty">
                      <button aria-label={t("Decrease quantity")} onClick={() => onQty(it.key, -1)}>−</button>
                      <span>{it.qty}</span>
                      <button aria-label={t("Increase quantity")} onClick={() => onQty(it.key, 1)}>+</button>
                    </div>
                    <button className="line-item__remove" onClick={() => onRemove(it.key)}>
                      {t("Remove")}
                    </button>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{price(it.price * it.qty)}</div>
                </div>
              ))}
            </div>
            <div className="drawer__foot">
              <div className="drawer__total">
                <span className="label">{t("Subtotal")}</span>
                <span className="val">{price(subtotal)}</span>
              </div>
              <button className="btn btn--green btn--block btn--lg" disabled>{t("Checkout")}</button>
              <p style={{ fontSize: 12, color: "var(--ink-soft)", textAlign: "center", marginTop: 12 }}>
                {t("Checkout is not available in this demo.")}
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
