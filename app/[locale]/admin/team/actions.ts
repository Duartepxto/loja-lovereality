"use server";

import { revalidatePath } from "next/cache";
import { getAuthServices, getSession } from "@/lib/auth.server";

export async function changeAdminAccess(_: { message: string }, form: FormData) {
  const session = await getSession();
  const services = getAuthServices();
  if (!services || session?.user.role !== "OWNER") return { message: "You cannot manage the team." };

  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const operation = form.get("operation");
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    || (operation !== "grant" && operation !== "revoke")) {
    return { message: "Check the email address and try again." };
  }

  const updated = operation === "grant"
    ? await services.database.user.updateMany({
      where: { email, role: "CUSTOMER", emailVerified: true },
      data: { role: "ADMIN" },
    })
    : await services.database.user.updateMany({
      where: { email, role: "ADMIN" },
      data: { role: "CUSTOMER" },
    });

  if (updated.count !== 1) {
    return { message: operation === "grant"
      ? "Only a verified customer can become an administrator."
      : "No administrator matches that email." };
  }

  revalidatePath("/[locale]/admin/team", "page");
  return { message: operation === "grant" ? "Administrator access granted." : "Administrator access removed." };
}
