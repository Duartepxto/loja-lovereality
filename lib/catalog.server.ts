import "server-only";
import { cache } from "react";
import { createDatabase } from "./database";
import { collection, demoProducts } from "./catalog-fixtures";
import { autumnColorImages, autumnProductImages } from "./autumn-media";
import { trouserCategories } from "./catalog-groups";
import { demoSizeMeasurements } from "./size-measurements.mjs";

type ProductRow = {
  slug: string;
  category: { slug: string; names: unknown };
  collections: { slug: string }[];
  priceCents: number;
  featured: boolean;
  translations: { locale: string; name: string; description: string }[];
  images: { url: string; alt: unknown }[];
  variants: { sku: string; colorCode: string; color: { names: unknown; hex: string }; size: string; stock: number }[];
};

const globalDatabase = globalThis as typeof globalThis & {
  catalogDatabase?: ReturnType<typeof createDatabase>;
};

function getDatabase() {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  globalDatabase.catalogDatabase ??= createDatabase(url);
  return globalDatabase.catalogDatabase;
}

export function localizedName(names: unknown, locale: string, fallback: string) {
  if (!names || typeof names !== "object" || Array.isArray(names)) return fallback;
  const translations = names as Record<string, unknown>;
  const name = translations[locale] ?? translations.en ?? translations.pt;
  return typeof name === "string" && name.trim() ? name : fallback;
}

function safeImage(url: string) {
  return /^\/(?![\/\\])[^\\]*$/.test(url) || /^https:\/\//i.test(url);
}

function toStoreProduct(row: ProductRow, locale: string) {
  const translation = row.translations.find((item) => item.locale === locale)
    ?? row.translations.find((item) => item.locale === "en")
    ?? row.translations[0];
  const variants = row.variants.map(({ color, ...variant }) => ({
    ...variant,
    color: {
      label: localizedName(color.names, locale, variant.colorCode),
      hex: /^#[\da-f]{6}$/i.test(color.hex) ? color.hex : "#777777",
    },
  }));
  const colors = [...new Map(variants.map((variant) => [variant.colorCode, {
    code: variant.colorCode, ...variant.color,
  }])).values()];
  const images = row.images.filter(({ url }) => safeImage(url)).map(({ url, alt }) => ({
    url, alt: localizedName(alt, locale, translation?.name ?? row.slug),
  }));
  const demoImages = new Set(autumnProductImages(row.slug).map(image => image.url));
  demoImages.add(`/autumn/${row.slug}.webp`);
  const usesDemoGallery = row.collections.some(({ slug }) => slug === collection.slug)
    && images.every(image => demoImages.has(image.url));
  const colorImages = usesDemoGallery ? Object.fromEntries(colors.flatMap(({ code, label }) => {
    const gallery = autumnColorImages(row.slug, code);
    if (!gallery.length) return [];
    return [[code, gallery.map(image => ({
      url: image.url,
      alt: [translation?.name ?? row.slug, label, localizedName(image.alt, locale, "")].join(" · "),
    }))]];
  })) : {};
  return {
    id: row.slug,
    name: translation?.name ?? row.slug,
    blurb: translation?.description ?? "",
    priceCents: row.priceCents,
    categorySlug: row.category.slug,
    cat: localizedName(row.category.names, locale, row.category.slug),
    collectionSlugs: row.collections.map(({ slug }) => slug),
    featured: row.featured,
    variants,
    colors,
    images: colorImages[colors[0]?.code] ?? images,
    colorImages,
    newArrival: row.collections.some(({ slug }) => slug === collection.slug),
  };
}

export const loadCatalog = cache(async (locale: string) => {
  const db = getDatabase();
  const demoRows = demoProducts.map((item) => ({
    ...item,
    collections: [collection],
    images: autumnProductImages(item.slug),
    translations: Object.entries(item.descriptions).map(([locale, description]) => ({
      locale, name: item.name, description,
    })),
  }));
  const [rows, collections]: [ProductRow[], { slug: string; names: unknown; tone: string }[]] = db
    ? await Promise.all([
      db.product.findMany({
        where: { status: "PUBLISHED" },
        orderBy: { id: "asc" },
        include: {
          category: true, translations: true, collections: { select: { slug: true } },
          images: { orderBy: [{ position: "asc" }, { id: "asc" }] },
          variants: { where: { active: true }, include: { color: true }, orderBy: [{ position: "asc" }, { id: "asc" }] },
        },
      }),
      db.collection.findMany({ orderBy: { id: "desc" } }),
    ])
    : [demoRows, [collection]];
  const products = rows.map((row) => toStoreProduct(row, locale));
  const categories = [...new Map(products.map((product) => [product.categorySlug, {
    slug: product.categorySlug, name: product.cat,
  }])).values()];
  return {
    products, categories,
    collections: collections.map((item) => ({
      slug: item.slug, name: localizedName(item.names, locale, item.slug), tone: item.tone,
    })),
  };
});

export async function getCatalogSection(locale: string, slug: string) {
  const { products, categories } = await loadCatalog(locale);
  const category = categories.find((item) => item.slug === slug);
  if (category) return {
    title: category.name,
    products: products.filter((product) => product.categorySlug === slug),
    filterable: false,
  };
  if (slug === "trousers") return {
    title: "Trousers",
    products: products.filter(product => trouserCategories.includes(product.categorySlug)),
    filterable: false,
  };
  if (slug === "new-arrivals") return { title: "New Arrivals", products: [...products].reverse() };
  if (slug === "most-wanted") return { title: "Most Wanted", products: products.filter((product) => product.featured) };
  return null;
}

export async function getStoreProduct(locale: string, slug: string) {
  const { products } = await loadCatalog(locale);
  return products.find((product) => product.id === slug);
}

export async function getStoreSizeMeasurements(slug: string) {
  const db = getDatabase();
  if (db) return db.productSizeMeasurement.findMany({
    where: { product: { slug, status: "PUBLISHED" } },
    select: { size: true, values: true, isDemo: true },
  });
  const sample = demoProducts.find(product => product.slug === slug);
  return sample ? demoSizeMeasurements(sample.category.slug, sample.sizes) : [];
}
