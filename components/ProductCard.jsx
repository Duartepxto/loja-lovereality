"use client";

import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import { Icon } from "@/components/icons";
import { ProductImage } from "@/components/ProductImage";

export function ProductCard({ product, isFav, onFav, onQuickShop }) {
  const { href, price, t } = useLanguage();
  const path = href("/products/" + product.id);
  return (
    <article className="card">
      <div className="card__media">
        <Link href={path} aria-label={product.name}>
          <ProductImage className="ph--front" product={product} />
          {product.images.length > 1 && <ProductImage className="ph--back" product={product} index={1} />}
        </Link>
        <button className={"card__fav" + (isFav ? " is-fav" : "")} aria-label={t("Save")} aria-pressed={isFav} onClick={() => onFav(product.id)}>
          <Icon.heart />
        </button>
        {onQuickShop && product.variants.some(({ stock }) => stock > 0) && (
          <button type="button" className="card__quick-shop" aria-haspopup="dialog"
            aria-label={t("Choose options for {product}").replace("{product}", product.name)} onClick={() => onQuickShop(product)}>+</button>
        )}
      </div>
      <div className="card__info">
        <div className="card__name"><Link href={path}>{product.name}</Link></div>
        <div className="card__price">{price(product.priceCents / 100)}</div>
        <div className="card__swatches">
          {product.colors.map(({ code, hex, label }) => (
            <span className="swatch" key={code} style={{ backgroundColor: hex }} title={label} />
          ))}
        </div>
      </div>
    </article>
  );
}
