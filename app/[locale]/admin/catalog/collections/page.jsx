import { CatalogGroupPage } from "../CatalogGroupPage";

export const metadata = { robots: { index: false, follow: false } };

export default function CollectionsAdminPage({ params }) {
  return <CatalogGroupPage params={params} kind="collection" />;
}
