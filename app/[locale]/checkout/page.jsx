import { randomBytes, randomUUID } from "node:crypto";
import { DemoCheckout } from "@/components/DemoCheckout";
import { getSession } from "@/lib/auth.server";
import { getCommerceDatabase } from "@/lib/commerce.server";
import { translate } from "@/lib/dictionaries";
import { submitDemoOrder } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index: false, follow: false } };

export default async function CheckoutPage({ params }) {
  const { locale } = await params;
  const t = (message) => translate(locale, message);
  const session = await getSession();
  const database = getCommerceDatabase();
  const addresses = database && session ? await database.customerAddress.findMany({
    where: { userId: session.user.id },
    select: { id: true, recipient: true, line: true, postalCode: true, city: true, country: true },
    orderBy: { createdAt: "desc" },
  }) : [];
  return (
    <main className="section section--tight">
      <div className="wrap catalog-admin checkout-page">
        <h1>{t("Checkout")}</h1>
        {database ? (
          <DemoCheckout customer={Boolean(session)} addresses={addresses}
            action={submitDemoOrder.bind(null, locale, randomUUID(), randomBytes(32).toString("hex"))} />
        ) : <p>{t("This feature is temporarily unavailable.")}</p>}
      </div>
    </main>
  );
}
