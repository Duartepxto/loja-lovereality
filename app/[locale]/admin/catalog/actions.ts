"use server";

import { revalidatePath } from "next/cache";
import { canManageStore } from "@/lib/auth-rules";
import { getSession } from "@/lib/auth.server";
import { getCatalogEditor } from "@/lib/catalog-editor.server";

type Result = { message: string; savedValue?: number };
const maxUnsignedInt = 4294967295;

function readUnsignedInteger(value: FormDataEntryValue | null, maximum: number) {
  if (typeof value !== "string" || !/^\d{1,10}$/.test(value)) return null;
  const amount = Number(value);
  return amount <= maximum ? amount : null;
}

function readPrice(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null;
  const match = /^(\d{1,8})(?:[,.](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const cents = Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0"));
  return cents <= maxUnsignedInt ? cents : null;
}

async function saveCatalogNumber(
  field: "price" | "stock",
  productId: number,
  variantId: number | null,
  form: FormData,
): Promise<Result> {
  const session = await getSession();
  if (!session || !canManageStore(session.user.role)) return { message: "You cannot edit the catalog." };

  const database = getCatalogEditor();
  if (!database) return { message: "Catalog editing is unavailable." };

  const value = field === "price"
    ? readPrice(form.get("value"))
    : readUnsignedInteger(form.get("value"), maxUnsignedInt);
  const expected = readUnsignedInteger(form.get("expected"), maxUnsignedInt);
  if (expected === null || value === null) {
    return { message: field === "price" ? "Enter a valid euro price." : "Enter a valid stock quantity." };
  }

  try {
    const updated = field === "price"
      ? await database.product.updateMany({
        where: { id: productId, priceCents: expected },
        data: { priceCents: value },
      })
      : await database.productVariant.updateMany({
        where: { id: variantId ?? -1, productId, stock: expected },
        data: { stock: value },
      });
    if (updated.count !== 1) return { message: "This value changed. Reload the page before editing it again." };
  } catch (error) {
    console.error("Catalog edit failed", error instanceof Error ? error.name : "Unknown error");
    return { message: "Could not save the change. Try again." };
  }

  revalidatePath("/[locale]", "layout");
  return { message: "Change saved.", savedValue: value };
}

export async function savePrice(productId: number, _: Result, form: FormData) {
  return saveCatalogNumber("price", productId, null, form);
}

export async function saveStock(productId: number, variantId: number, _: Result, form: FormData) {
  return saveCatalogNumber("stock", productId, variantId, form);
}
