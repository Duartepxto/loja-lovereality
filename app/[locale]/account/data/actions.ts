"use server";

import { revalidatePath } from "next/cache";
import { getSession } from "@/lib/auth.server";
import { readDeliveryAddress } from "@/lib/delivery";
import { getCommerceDatabase } from "@/lib/commerce.server";

type Result = { message: string };

export async function saveAddress(addressId: string | null, _: Result, form: FormData) {
  const session = await getSession();
  const database = getCommerceDatabase();
  if (!session || !database) return { message: "Sign in to manage your data." };
  const userId = session.user.id;

  if (form.get("operation") === "remove" && addressId) {
    const count = await database.customerAddress.deleteMany({ where: { id: addressId, userId } });
    if (!count.count) return { message: "Could not save the change. Try again." };
  } else {
    const address = readDeliveryAddress(form);
    if (!address) return { message: "Check your delivery address." };
    if (addressId) {
      const count = await database.customerAddress.updateMany({ where: { id: addressId, userId }, data: address });
      if (!count.count) return { message: "Could not save the change. Try again." };
    } else {
      if (form.get("remember") !== "on") return { message: "Confirm that you want to save this address." };
      await database.customerAddress.create({ data: { ...address, userId } });
    }
  }
  revalidatePath("/[locale]/account/data", "page");
  return { message: "Change saved." };
}

export async function requestDataDeletion(_: Result, form: FormData) {
  const session = await getSession();
  const database = getCommerceDatabase();
  if (!session || !database) return { message: "Sign in to manage your data." };
  if (form.get("confirm") !== "on") return { message: "Confirm your deletion request." };
  await database.privacyRequest.upsert({
    where: { userId: session.user.id }, create: { userId: session.user.id }, update: {},
  });
  revalidatePath("/[locale]/account/data", "page");
  return { message: "Deletion request recorded." };
}
