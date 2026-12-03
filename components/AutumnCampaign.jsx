import Link from "next/link";
import { autumnCollectionBanner, autumnLookbookPath } from "@/lib/autumn-campaign";
import { localePath } from "@/lib/locales.mjs";

export function AutumnCampaign({ locale, collectionName }) {
  return (
    <header className="autumn-campaign">
      <img src={autumnCollectionBanner} alt="" width="1536" height="1024" fetchPriority="high" />
      <div className="autumn-campaign__caption">
        <p className="eyebrow">{collectionName}</p>
        <h1 className="display">Última Volta</h1>
        <Link className="btn btn--outline-cream" href={localePath(locale, autumnLookbookPath)}>
          Lookbook
        </Link>
      </div>
    </header>
  );
}
