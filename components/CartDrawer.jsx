"use client";
import { Icon } from "@/components/icons";
import { Placeholder } from "@/components/Placeholder";

/* ---- Cart drawer ---- */
export function CartDrawer({ open, onClose, items, onQty, onRemove, onNav }) {
  const subtotal = items.reduce((s, it) => s + it.price * it.qty, 0);
  const FREE = 120;
  const pct = Math.min(100, (subtotal / FREE) * 100);
  const remaining = Math.max(0, FREE - subtotal);
  const count = items.reduce((s, it) => s + it.qty, 0);

  return (
    <div className={`drawer ${open ? "open" : ""}`}>
      <div className="drawer__scrim" onClick={onClose}></div>
      <aside className="drawer__panel">
        <div className="drawer__head">
          <h3>
            Cart{" "}
            {count > 0 && <span style={{ color: "var(--ink-soft)", fontWeight: 400 }}>· {count}</span>}
          </h3>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon.close />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="drawer__empty">
            <Icon.bag />
            <p>Your cart is empty.</p>
            <button
              className="btn"
              onClick={() => {
                onClose();
                onNav("new-arrivals", "New In");
              }}
            >
              Start Shopping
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
                      €{it.price} · Size {it.size} · {it.color}
                    </div>
                    <div className="qty">
                      <button onClick={() => onQty(it.key, -1)}>−</button>
                      <span>{it.qty}</span>
                      <button onClick={() => onQty(it.key, 1)}>+</button>
                    </div>
                    <button className="line-item__remove" onClick={() => onRemove(it.key)}>
                      Remove
                    </button>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>€{it.price * it.qty}</div>
                </div>
              ))}
            </div>
            <div className="drawer__foot">
              <div className="ship-bar">
                <p>
                  {remaining > 0 ? (
                    <>
                      Spend <strong>€{remaining}</strong> more to unlock free shipping
                    </>
                  ) : (
                    <>You&apos;ve unlocked free shipping ✺</>
                  )}
                </p>
                <div className="ship-bar__track">
                  <div className="ship-bar__fill" style={{ width: pct + "%" }}></div>
                </div>
              </div>
              <div className="drawer__total">
                <span className="label">Subtotal</span>
                <span className="val">€{subtotal}</span>
              </div>
              <button className="btn btn--green btn--block btn--lg">Checkout</button>
              <p style={{ fontSize: 12, color: "var(--ink-soft)", textAlign: "center", marginTop: 12 }}>
                Shipping &amp; taxes calculated at checkout.
              </p>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
