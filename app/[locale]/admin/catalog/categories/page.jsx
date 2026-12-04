import { CatalogGroupPage } from "../CatalogGroupPage";

export const metadata = { robots: { index: false, follow: false } };

export default function ProductTypesPage({ params }) {
  return <CatalogGroupPage params={params} kind="category" />;
}
