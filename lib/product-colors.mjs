export function productPhotos(product, color) {
  return product.colorImages?.[color] ?? product.images;
}

export function productPath(productId, color) {
  return "/products/" + productId + (color ? "?color=" + encodeURIComponent(color) : "");
}

export function catalogEntries(products, size) {
  return products.flatMap(product => {
    if (!product.colors.length) return size ? [] : [{ product }];
    return product.colors
      .filter(({ code }) => !size || product.variants.some(variant =>
        variant.colorCode === code && (variant.size === "ONE" || (variant.size === size && variant.stock > 0))))
      .map(({ code }) => ({ product, color: code }));
  });
}
