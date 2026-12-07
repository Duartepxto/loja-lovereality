"use client";

import Link from "next/link";
import { useState } from "react";
import { useLanguage } from "@/components/LanguageProvider";
import { Icon } from "@/components/icons";
import { ProductImage } from "@/components/ProductImage";
import { productPath, productPhotos } from "@/lib/product-colors.mjs";

export function ProductCard({ product, color, isFav, onFav }) {
  const { href, price, t, locale } = useLanguage();
  const [preview, setPreview] = useState(null);
  const baseColor = color ?? product.colors[0]?.code;
  const shownColor = preview ?? baseColor;
  const colorLabel = product.colors.find(option => option.code === baseColor)?.label;
  const label = color && colorLabel ? `${product.name} · ${colorLabel}` : product.name;
  const path = href(productPath(product.id, color));
  const photos = productPhotos(product, baseColor);
  const alternateIndex = product.colorImages?.[baseColor] ? 2 : 1;
  return (
    <article className="card">
      <div className="card__media">
        <Link href={path} aria-label={label} prefetch={false}>
          <ProductImage className="ph--front" product={product} color={baseColor} />
          {photos.length > alternateIndex && <ProductImage className="ph--back" product={product} color={baseColor} index={alternateIndex} />}
          {shownColor !== baseColor && <ProductImage className="card__preview" product={product} color={shownColor} />}
        </Link>
        {product.newArrival && <span className="card__badge">{{ pt: "Novo", en: "New", es: "Nuevo" }[locale]}</span>}
        <button className={"card__fav" + (isFav ? " is-fav" : "")} aria-label={t("Save")} aria-pressed={isFav} onClick={() => onFav(product.id)}>
          <Icon.heart />
        </button>
      </div>
      <div className="card__info">
        <div className="card__name"><Link href={path} prefetch={false}>{label}</Link></div>
        <div className="card__price">{price(product.priceCents / 100)}</div>
        {product.colors.length > 1 && <div className="card__swatches" onPointerLeave={() => setPreview(null)}>
          {product.colors.map(({ code, hex, label: option }) => (
            <Link className="swatch" key={code} href={href(productPath(product.id, code))} prefetch={false}
              aria-label={`${product.name} · ${option}`} title={option}
              data-current={code === baseColor}
              onPointerEnter={event => { if (event.pointerType === "mouse") setPreview(code); }}
              onFocus={() => setPreview(code)} onBlur={() => setPreview(null)}>
              <span aria-hidden="true" style={{ backgroundColor: hex }} />
            </Link>
          ))}
        </div>}
      </div>
    </article>
  );
}
