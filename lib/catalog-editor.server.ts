import "server-only";

import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { Prisma } from "../generated/prisma/client";
import { getSession } from "./auth.server";
import { canManageStore } from "./auth-rules";
import { createDatabase } from "./database";
import { localePath } from "./locales.mjs";

const globalEditor = globalThis as typeof globalThis & {
  catalogEditor?: ReturnType<typeof createDatabase>;
};

export function getCatalogEditor() {
  const url = process.env.CATALOG_EDITOR_DATABASE_URL;
  if (!url) return null;
  globalEditor.catalogEditor ??= createDatabase(url);
  return globalEditor.catalogEditor;
}

export async function requireCatalogAccess(locale: string) {
  const session = await getSession();
  if (!session) redirect(localePath(locale, "/account"));
  if (!canManageStore(session.user.role)) notFound();
  return getCatalogEditor();
}

export function catalogProductName(
  translations: { locale: string; name: string }[],
  locale: string,
  slug: string,
) {
  return translations.find((item) => item.locale === locale)?.name
    ?? translations.find((item) => item.locale === "en")?.name
    ?? translations[0]?.name
    ?? slug;
}

const statusLabels = {
  PUBLISHED: "Published",
  DRAFT: "Draft",
  ARCHIVED: "Archived",
};

export function catalogStatusLabel(status: keyof typeof statusLabels) {
  return statusLabels[status];
}

export async function listCatalogGroupings(database: NonNullable<ReturnType<typeof getCatalogEditor>>) {
  const [categories, collections] = await Promise.all([
    database.category.findMany({ orderBy: { slug: "asc" } }),
    database.collection.findMany({ orderBy: { slug: "asc" } }),
  ]);
  return { categories, collections };
}

export const readCatalogTags = cache(async (database: NonNullable<ReturnType<typeof getCatalogEditor>>) => {
  try {
    return await database.productTag.groupBy({ by: ["label"], orderBy: { label: "asc" } });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2039") return null;
    throw error;
  }
});
