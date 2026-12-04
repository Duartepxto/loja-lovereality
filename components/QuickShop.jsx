"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "./icons";
import { ProductImage } from "./ProductImage";
import { useLanguage } from "./LanguageProvider";

export function QuickShop({ product, onClose, onAdd }) {
  const { t, href, price } = useLanguage();
  const dialog = useRef(null);
  const heading = useRef(null);
  const [color, setColor] = useState(product.variants.find(({ stock }) => stock > 0)?.colorCode ?? "");
  const [size, setSize] = useState("");
  const sizes = product.variants.filter(({ colorCode }) => colorCode === color);
  const selected = sizes.find((variant) => variant.size === size && variant.stock > 0)
    ?? sizes.find((variant) => sizes.length === 1 && variant.size === "ONE" && variant.stock > 0);

  useEffect(() => {
    const popup = dialog.current;
    popup.showModal();
    heading.current.focus();
    return () => popup.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      className="quick-shop"
      aria-labelledby="quick-shop-name"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) onClose();
      }}
    >
      <button className="icon-btn quick-shop__close" type="button" aria-label={t("Close")} onClick={onClose}><Icon.close /></button>
      <div className="quick-shop__product">
        <ProductImage product={product} />
        <div>
          <h2 id="quick-shop-name" ref={heading} tabIndex={-1}>{product.name}</h2>
          <p>{price(product.priceCents / 100)}</p>
        </div>
      </div>
      {product.colors.length > 1 && (
        <label className="quick-shop__colour">{t("Colour")}
          <select value={color} onChange={(event) => { setColor(event.target.value); setSize(""); }}>
            {product.colors.map(({ code, label }) => <option key={code} value={code}>{label}</option>)}
          </select>
        </label>
      )}
      <div className="quick-shop__sizes">
        <span>{t("Size")}</span>
        <div className="pdp__sizes" role="group" aria-label={t("Size")}>
          {sizes.map((item) => (
            <button type="button" key={item.sku} className="size-btn" disabled={item.stock <= 0}
              aria-pressed={selected?.sku === item.sku} onClick={() => setSize(item.size)}>
              {item.size === "ONE" ? t("One size") : item.size}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="btn btn--block" disabled={!selected} onClick={() => {
        dialog.current.close();
        onClose();
        onAdd(selected.sku);
      }}>{t(selected ? "Add to Cart" : "Please select a size.")}</button>
      <Link className="account-link quick-shop__details" href={href("/products/" + product.id)} onClick={onClose}>{t("View product")}</Link>
    </dialog>
  );
}
