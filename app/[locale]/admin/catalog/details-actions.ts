"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { getCatalogEditor } from "@/lib/catalog-editor.server";
import { requireStaffWrite } from "@/lib/staff-write.server";
import { localePath, locales } from "@/lib/locales.mjs";
import { parseMeasurements } from "@/lib/size-measurements.mjs";

type Result = { message: string; saved?: boolean };
type Editor = NonNullable<ReturnType<typeof getCatalogEditor>>;
type Mutation = (editor: Editor) => Promise<boolean>;

async function mutate(run: Mutation): Promise<Result> {
  const editor = getCatalogEditor();
  if (!editor) return { message: "Catalog editing is unavailable." };
  if (!await requireStaffWrite()) return { message: "You cannot edit the catalog." };
  try {
    if (!await run(editor)) return { message: "Check the selected product and try again." };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === "P2002") return { message: "That identifier is already in use." };
      if (error.code === "P2003" || error.code === "P2025") return { message: "Check the selected product and try again." };
    }
    console.error("Catalog details edit failed", error instanceof Error ? error.name : "Unknown error");
    return { message: "Could not save the change. Try again." };
  }
  revalidatePath("/[locale]", "layout");
  return { message: "Change saved.", saved: true };
}

function text(form: FormData, name: string, maximum: number) {
  const value = form.get(name);
  return typeof value === "string" && value.trim().length <= maximum ? value.trim() : "";
}

function id(value: FormDataEntryValue | null) {
  return typeof value === "string" && /^[1-9]\d{0,9}$/.test(value) && Number(value) <= 2147483647
    ? Number(value) : null;
}

function slug(value: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

export async function saveProduct(locale: string, productId: number | null, _: Result, form: FormData) {
  const categoryId = id(form.get("category"));
  const collectionIds = [...new Set(form.getAll("collection").map(id))];
  const productSlug = text(form, "slug", 100);
  const translations = locales.map(({ code }) => ({
    locale: code, name: text(form, "name-" + code, 160), description: text(form, "description-" + code, 5000),
  }));
  if (!categoryId || collectionIds.some((item) => item === null) || (productId === null && !slug(productSlug))
    || translations.some((item) => !item.name || !item.description)) {
    return { message: "Complete the required catalog fields." };
  }
  const relations = collectionIds.flatMap((id) => id === null ? [] : [{ id }]);
  const featured = form.get("featured") === "on";
  const rawTags = form.get("tags");
  const tags = typeof rawTags === "string" ? [...new Set(rawTags.split(",")
    .map((label) => label.trim().normalize("NFC").toLowerCase().replace(/\s+/g, " ")).filter(Boolean))] : [];
  if ((typeof rawTags === "string" && rawTags.length > 1000) || tags.length > 20 || tags.some((label) => label.length > 48)) {
    return { message: "Use up to 20 tags of 48 characters each." };
  }
  const tagData = tags.map((label) => ({ label }));
  const addTags = tagData.length ? { createMany: { data: tagData, skipDuplicates: true } } : {};
  let createdId = productId;
  const result = await mutate(async (database) => {
    if (productId === null) {
      const product = await database.product.create({
        data: {
          slug: productSlug, categoryId, featured, priceCents: 0, status: "DRAFT",
          translations: { create: translations },
          collections: { connect: relations },
          ...(tagData.length && { tags: addTags }),
        },
        select: { id: true },
      });
      createdId = product.id;
    } else {
      await database.product.update({
        where: { id: productId },
        data: {
          categoryId, featured, collections: { set: relations },
          ...(typeof rawTags === "string" && { tags: { deleteMany: tags.length ? { label: { notIn: tags } } : {}, ...addTags } }),
          translations: { upsert: translations.map((item) => ({
            where: { productId_locale: { productId, locale: item.locale } },
            create: item, update: { name: item.name, description: item.description },
          })) },
        },
      });
    }
    return true;
  });
  if (result.saved && productId === null && createdId !== null) redirect(localePath(locale, "/admin/catalog/" + createdId));
  return result;
}

export async function savePublication(productId: number, _: Result, form: FormData) {
  const status = form.get("status");
  if (status !== "DRAFT" && status !== "PUBLISHED" && status !== "ARCHIVED") {
    return { message: "Choose a publication status." };
  }
  let incomplete = false;
  const result = await mutate((database) => database.$transaction(async (transaction) => {
    if (status === "PUBLISHED") {
      const product = await transaction.product.findUnique({
        where: { id: productId }, select: { priceCents: true, variants: { where: { active: true }, take: 1 } },
      });
      if (!product || !product.priceCents || !product.variants.length) { incomplete = true; return false; }
    }
    return (await transaction.product.updateMany({ where: { id: productId }, data: { status } })).count === 1;
  }, { isolationLevel: "Serializable" }));
  return incomplete ? { message: "Set a price and add an active variant before publishing." } : result;
}

export async function addVariant(productId: number, _: Result, form: FormData) {
  const sku = text(form, "sku", 150).toUpperCase();
  const size = text(form, "size", 20).toUpperCase();
  const colorCode = text(form, "color", 32);
  if (!/^[A-Z0-9][A-Z0-9-]*$/.test(sku) || !/^[A-Z0-9][A-Z0-9 -]*$/.test(size) || !colorCode) {
    return { message: "Enter a SKU, colour and size." };
  }
  return mutate(async (database) => {
    await database.productVariant.create({ data: { productId, sku, size, colorCode } });
    return true;
  });
}

export async function setVariantActive(productId: number, variantId: number, _: Result, form: FormData) {
  const action = form.get("active");
  if (action !== "true" && action !== "false") return { message: "Check the selected product and try again." };
  return mutate(async (database) => {
    const updated = await database.productVariant.updateMany({
      where: { id: variantId, productId }, data: { active: action === "true" },
    });
    return updated.count === 1;
  });
}

export async function saveSizeMeasurements(productId: number, size: string, _: Result, form: FormData) {
  const where = { productId, size };
  if (form.get("operation") === "remove") {
    return mutate(async database => (await database.productSizeMeasurement.deleteMany({ where })).count === 1);
  }
  const values = parseMeasurements(form);
  if (!values) return { message: "Enter at least one valid measurement in centimetres." };
  return mutate(database => database.$transaction(async transaction => {
    const variant = await transaction.productVariant.findFirst({ where, select: { id: true } });
    if (!variant) return false;
    await transaction.productSizeMeasurement.upsert({
      where: { productId_size: where },
      create: { ...where, values },
      update: { values, isDemo: false },
    });
    return true;
  }));
}

export async function saveImage(productId: number, imageId: number | null, _: Result, form: FormData) {
  const url = text(form, "url", 2048);
  const position = text(form, "position", 6);
  const alt = Object.fromEntries(locales.map(({ code }) => [code, text(form, "alt-" + code, 240)]));
  if (form.get("operation") === "remove" && imageId !== null) {
    return mutate(async (database) => (await database.productImage.deleteMany({ where: { id: imageId, productId } })).count === 1);
  }
  let validUrl = /^\/(?![\/\\])[^\\\s]*$/.test(url);
  if (!validUrl) {
    try { const address = new URL(url); validUrl = address.protocol === "https:" && !address.username && !address.password; } catch {}
  }
  if (!validUrl || !/^\d{1,6}$/.test(position) || Object.values(alt).some((value) => !value)) {
    return { message: "Enter a valid image URL, position and alternative text." };
  }
  return mutate(async (database) => {
    const data = { url, position: Number(position), alt };
    if (imageId === null) {
      await database.productImage.create({ data: { ...data, productId } });
      return true;
    }
    return (await database.productImage.updateMany({ where: { id: imageId, productId }, data })).count === 1;
  });
}

export async function saveGrouping(kind: "category" | "collection", groupingId: number | null, _: Result, form: FormData) {
  const value = text(form, "slug", 100);
  const names = Object.fromEntries(locales.map(({ code }) => [code, text(form, "name-" + code, 160)]));
  if (Object.values(names).some((name) => !name)
    || (groupingId === null && (!slug(value) || ["new-arrivals", "most-wanted"].includes(value)))) {
    return { message: "Complete the required catalog fields." };
  }
  return mutate(async (database) => {
    if (kind === "category") {
      if (groupingId === null) await database.category.create({ data: { slug: value, names } });
      else await database.category.update({ where: { id: groupingId }, data: { names } });
    } else if (groupingId === null) await database.collection.create({ data: { slug: value, names, tone: "olive" } });
    else await database.collection.update({ where: { id: groupingId }, data: { names } });
    return true;
  });
}
