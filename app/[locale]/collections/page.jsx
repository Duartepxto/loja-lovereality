import { StorefrontView } from "@/components/App";
import { translate } from "@/lib/dictionaries";

export async function generateMetadata({ params }) {
  const { locale } = await params;
  return { title: translate(locale, "Collections") };
}

export default function CollectionsPage() {
  return <StorefrontView view="collections" />;
}
