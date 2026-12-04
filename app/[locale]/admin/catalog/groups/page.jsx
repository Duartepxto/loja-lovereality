import { redirect } from "next/navigation";
import { localePath } from "@/lib/locales.mjs";

export default async function CatalogGroupsPage({ params }) {
  const { locale } = await params;
  redirect(localePath(locale, "/admin/catalog/collections"));
}
