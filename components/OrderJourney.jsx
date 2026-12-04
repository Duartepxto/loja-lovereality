import { deliveryStages, orderLabels } from "@/lib/order-labels";

const descriptions = {
  PAID: "We’re preparing your parcel.",
  PACKED: "Your parcel is ready to leave.",
  SHIPPED: "Your parcel has left the warehouse.",
  IN_FLIGHT: "Your parcel is travelling by air.",
  AT_HUB: "Your parcel has reached a distribution centre.",
  OUT_FOR_DELIVERY: "Your parcel is on its final delivery route.",
  DELIVERED: "Your parcel has arrived.",
};

function DeliveryIllustration({ stage }) {
  const parcel = stage === "PAID" || stage === "PACKED" || stage === "DELIVERED";
  return (
    <svg className="journey-scene__drawing" viewBox="0 0 360 140" fill="none" aria-hidden="true">
      <path className="journey-scene__ground" d="M22 116h316M40 124h280" pathLength="100" />
      {parcel && (
        <g className="journey-scene__parcel">
          <path className="journey-scene__shape" d="m133 63 47-19 47 19v38l-47 20-47-20Z" />
          <path className="journey-scene__line" d="m133 63 47 18 47-18m-47 18v40m-23-67 47 19v15l-9 4V77" />
          {stage === "PAID" && <path className="journey-scene__shape journey-scene__flap" d="m133 63 47 18-11-28-45-17Z" />}
          {stage === "PACKED" && <path className="journey-scene__line journey-scene__tape" d="m157 54 47 19v15" pathLength="100" />}
          {stage === "DELIVERED" && (
            <g className="journey-scene__confirmation">
              <circle cx="236" cy="50" r="17" />
              <path d="m228 50 6 6 10-12" />
            </g>
          )}
        </g>
      )}
      {stage === "IN_FLIGHT" && (
        <>
          <path className="journey-scene__ground journey-scene__trail" d="M51 92c65 0 130-16 188-46" pathLength="100" />
          <path className="journey-scene__shape journey-scene__aircraft" d="m145 81 24-19-4-29 8-7 11 25 28-20c8-6 18-8 22-4s-1 13-9 19l-26 20 24 12-8 6-29-8-22 16 1 11-6 4-6-12-13-4 5-6Z" />
        </>
      )}
      {stage === "AT_HUB" && (
        <g>
          <path className="journey-scene__shape" d="M89 114V57l44-23 45 23v57Zm17 0V70h53v44" />
          <path className="journey-scene__line" d="M111 81h42m-42 10h42m-42 10h42" />
        </g>
      )}
      {stage === "OUT_FOR_DELIVERY" && (
        <g className="journey-scene__confirmation">
          <path d="M296 66c-5-7-13-13-13-23a13 13 0 0 1 26 0c0 10-8 16-13 23Z" />
          <circle cx="296" cy="43" r="4" />
        </g>
      )}
      {(stage === "SHIPPED" || stage === "AT_HUB" || stage === "OUT_FOR_DELIVERY") && (
        <g className="journey-scene__vehicle" transform={stage === "AT_HUB" ? "translate(65 0)" : undefined}>
          <path className="journey-scene__shape" d="M118 103V58h80v45Zm80-31h23l21 20v11h-44Z" />
          <path className="journey-scene__line" d="M207 80h11l11 12h-22Zm-75-12h14v18h15m9 0V68h10a5 5 0 0 1 0 10h-10m8 0 8 8" />
          <circle className="journey-scene__wheel" cx="141" cy="105" r="9" />
          <circle className="journey-scene__wheel" cx="220" cy="105" r="9" />
        </g>
      )}
    </svg>
  );
}

export function OrderJourney({ order, locale, t }) {
  if (!Object.hasOwn(descriptions, order.status)) return null;

  const stages = deliveryStages.filter((stage) => stage !== "IN_FLIGHT" || order.flightAt || order.status === stage);
  const active = stages.indexOf(order.status);
  const dates = { PAID: order.createdAt, SHIPPED: order.shippedAt, IN_FLIGHT: order.flightAt, DELIVERED: order.deliveredAt };
  const dateFormat = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: "Europe/Lisbon" });

  return (
    <section className="order-journey" aria-labelledby="delivery-progress">
      <div className="order-journey__heading">
        <h2 id="delivery-progress">{t("Delivery progress")}</h2>
        <span>{t("Simulated tracking")}</span>
      </div>
      <div aria-live="polite">
        <div className="journey-scene" data-stage={order.status} key={order.status}>
          <div className="journey-scene__copy">
            <h3>{t(orderLabels[order.status])}</h3>
            <p>{t(descriptions[order.status])}</p>
          </div>
          <DeliveryIllustration stage={order.status} />
        </div>
      </div>
      <ol className="order-journey__steps">
        {stages.map((stage, index) => (
          <li key={stage} data-progress={index < active ? "passed" : index === active ? "current" : "ahead"} aria-current={index === active ? "step" : undefined}>
            <span>{t(stage === "PAID" ? "Preparing order" : orderLabels[stage])}</span>
            {dates[stage] && <time dateTime={dates[stage].toISOString()}>{dateFormat.format(dates[stage])}</time>}
          </li>
        ))}
      </ol>
    </section>
  );
}
