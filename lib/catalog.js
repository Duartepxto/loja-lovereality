import { PRODUCTS } from "./data";

const categories = {
  "t-shirts": "T-Shirts",
  shirts: "Shirts & Polos",
  hoodies: "Hoodies",
  knitwear: "Knitwear",
  shorts: "Shorts",
  pants: "Pants",
  swimwear: "Swimwear",
  jeans: "Jeans",
  outerwear: "Outerwear",
  dresses: "Skirts & Dresses",
  accessories: "Accessories",
};

const edits = {
  "new-arrivals": { title: "New Arrivals", tags: ["New In", "New"] },
  "most-wanted": { title: "Most Wanted", tags: ["Most Wanted"] },
  womens: { title: "Women's Edit", tags: ["Women's"] },
};

export const catalogSlugs = [...Object.keys(categories), ...Object.keys(edits)];

export function getCatalogSection(slug) {
  if (Object.hasOwn(categories, slug)) {
    const category = categories[slug];
    return { title: category, products: PRODUCTS.filter((product) => product.cat === category) };
  }
  if (Object.hasOwn(edits, slug)) {
    const { title, tags } = edits[slug];
    return { title, products: PRODUCTS.filter((product) => tags.includes(product.tag)) };
  }
  return null;
}

export function getProduct(slug) {
  return PRODUCTS.find((product) => product.id === slug);
}
