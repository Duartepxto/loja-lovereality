import Link from "next/link";
import { translate } from "@/lib/dictionaries";
import { localePath } from "@/lib/locales.mjs";
import { orderLabels } from "@/lib/order-labels";
import { loadCatalog } from "@/lib/catalog.server";

export const workspaceOrderFields = {
  id: true, createdAt: true, status: true, totalCents: true, trackingCode: true,
  items: { orderBy: { id: "asc" }, select: { sku: true, productName: true, quantity: true } },
};

export async function WorkspaceOrders({ locale, orders, admin = false }) {
  const t = (message) => translate(locale, message);
  const href = (path) => localePath(locale, path);
  const date = new Intl.DateTimeFormat(locale === "pt" ? "pt-PT" : locale, { dateStyle: "long", timeZone: "Europe/Lisbon" });
  const money = new Intl.NumberFormat(locale === "pt" ? "pt-PT" : locale, { style: "currency", currency: "EUR" });

  if (!orders.length) return (
    <section className="workspace-card workspace-empty">
      <div><h2>{t("No orders yet.")}</h2>
        {!admin && <Link className="btn btn--primary" href={href("/catalog")}>{t("Back to shop")}</Link>}
      </div>
      {!admin && <div className="workspace-empty__images" aria-hidden="true">
        {["estudio-abrigo-hoodie", "estudio-serra-knit", "estudio-limiar-bomber"].map((image) =>
          <img key={image} alt="" src={"/autumn/ultima-volta/" + image + ".webp"} />
        )}
      </div>}
    </section>
  );

  const products = admin ? [] : (await loadCatalog(locale)).products;
  const images = new Map(products.flatMap(({ variants, images }) =>
    variants.map(({ sku }) => [sku, images[0]?.url]),
  ));

  return (
    <ul className="workspace-orders">
      {orders.map((order) => {
        const photos = order.items.slice(0, 3).map(({ sku }) => images.get(sku)).filter(Boolean);
        const itemCount = order.items.reduce((sum, { quantity }) => sum + quantity, 0);
        return (
          <li key={order.id}>
            <Link className="workspace-card workspace-order" href={href((admin ? "/admin/orders/" : "/orders/") + order.id)}>
              {photos.length > 0 && <span className="workspace-order__photos" aria-hidden="true">
                {photos.map((src, index) => <img key={index} src={src} alt="" loading="lazy" />)}
              </span>}
              <span className="workspace-order__identity">
                <strong>#{order.id.slice(0, 8).toUpperCase()}</strong>
                <time dateTime={order.createdAt.toISOString()}>{date.format(order.createdAt)}</time>
                {!admin && order.items.length > 0 && <span>{order.items[0].productName}{itemCount > 1 && " +" + (itemCount - 1)}</span>}
              </span>
              <span className="workspace-order__state">
                <span className="workspace-status" data-status={order.status}>{t(orderLabels[order.status])}</span>
                {order.trackingCode?.startsWith("LR-DEMO-") && <small>{t("Sample order")}</small>}
              </span>
              <strong className="workspace-order__total">{money.format(order.totalCents / 100)}</strong>
              <span className="workspace-order__open" aria-hidden="true">↗</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
