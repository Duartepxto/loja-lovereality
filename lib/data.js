/* ============================================================
   LoveReality — catalogue + content data
   ============================================================ */

// Editorial placeholder palette presets
export const TONES = {
  sea:   { a: "var(--tone-sea)",   b: "var(--tone-sea-2)",   ink: "var(--cream)" },
  clay:  { a: "var(--tone-clay)",  b: "var(--tone-clay-2)",  ink: "var(--cream)" },
  olive: { a: "var(--tone-olive)", b: "var(--green-deep)",   ink: "var(--cream)" },
  green: { a: "var(--green)",      b: "var(--green-deep)",   ink: "var(--cream)" },
  sand:  { a: "var(--cream-2)",    b: "var(--cream-3)",      ink: "var(--ink)" },
  ink:   { a: "oklch(0.32 0.01 70)", b: "oklch(0.2 0.01 70)", ink: "var(--cream)" },
};

export const SWATCH = {
  cream:  "oklch(0.93 0.02 86)",
  forest: "var(--green)",
  navy:   "oklch(0.35 0.06 250)",
  clay:   "var(--tone-clay-2)",
  black:  "oklch(0.22 0.005 70)",
  butter: "oklch(0.88 0.07 92)",
  olive:  "var(--tone-olive)",
};

export const PRODUCTS = [
  {
    id: "costa-tee", name: "Costa Linen Tee", price: 45, tag: "New In", cat: "T-Shirts",
    blurb: "We measure summer in long lunches and longer afternoons. A heavyweight tee that earns its creases.",
    front: { tone: "sand",  label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "clay",  label: "ON MODEL · COASTAL ALLEY" },
    swatches: ["cream", "forest", "clay"],
  },
  {
    id: "marea-pants", name: "Marea Linen Pants", price: 99, tag: "Linen", cat: "Pants",
    blurb: "Drawstring linen trousers cut wide and easy. Made for tiled floors and bare feet.",
    front: { tone: "sand",  label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "olive", label: "ON MODEL · TERRACOTTA WALL" },
    swatches: ["cream", "black", "olive"],
  },
  {
    id: "sole-polo", name: "Solé Knit Polo", price: 69, tag: "Most Wanted", cat: "Shirts & Polos",
    blurb: "An open-weave knit polo that breathes. The kind of thing you live in from June to September.",
    front: { tone: "olive", label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "sea",   label: "ON MODEL · SEA WALL" },
    swatches: ["olive", "cream", "navy"],
  },
  {
    id: "limone-knit", name: "Limone Cropped Knit", price: 89, tag: "Women's", cat: "Knitwear",
    blurb: "Cropped, ribbed and sun-faded. Throw it over everything from a swimsuit to a slip.",
    front: { tone: "sand",   label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "clay",   label: "ON MODEL · ROOFTOP" },
    swatches: ["butter", "cream", "forest"],
  },
  {
    id: "porto-shirt", name: "Porto Camp Shirt", price: 75, tag: "New In", cat: "Shirts & Polos",
    blurb: "A boxy camp-collar shirt in airy cotton. Buttoned for dinner, open for everything else.",
    front: { tone: "sea",   label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "ink",   label: "ON MODEL · NIGHT MARKET" },
    swatches: ["navy", "cream", "olive"],
  },
  {
    id: "duna-shorts", name: "Duna Pleated Shorts", price: 59, tag: "New", cat: "Shorts",
    blurb: "Pleated, mid-length and lined. Cut from a dry cotton that keeps its shape past midday.",
    front: { tone: "sand",  label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "olive", label: "ON MODEL · GARDEN" },
    swatches: ["cream", "clay", "black"],
  },
  {
    id: "bahia-swim", name: "Bahía Swim Short", price: 49, tag: "Swimwear", cat: "Swimwear",
    blurb: "A clean, mid-thigh swim short with a tonal drawcord. Quick to dry, slow to leave the water.",
    front: { tone: "sea",   label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "sea",   label: "ON MODEL · POOLSIDE" },
    swatches: ["navy", "forest", "clay"],
  },
  {
    id: "verde-hoodie", name: "Verde Garment-Dye Hoodie", price: 95, tag: "Most Wanted", cat: "Hoodies",
    blurb: "Heavyweight loopback cotton, garment-dyed to a soft forest green. For the cold hour after the beach.",
    front: { tone: "green", label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "olive", label: "ON MODEL · DUSK" },
    swatches: ["forest", "cream", "black"],
  },
  {
    id: "rocha-jeans", name: "Rocha Wide Jean", price: 105, tag: "New In", cat: "Jeans",
    blurb: "A relaxed, wide-leg jean in a washed ecru denim. Stone-toned and built to fade with you.",
    front: { tone: "sand",  label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "clay",  label: "ON MODEL · STONE STEPS" },
    swatches: ["cream", "navy", "black"],
  },
  {
    id: "faro-cap", name: "Faro Embroidered Cap", price: 35, tag: "Accessories", cat: "Accessories",
    blurb: "A washed cotton cap with a small tonal embroidery. The finishing piece for every uniform.",
    front: { tone: "clay",  label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "sand",  label: "ON MODEL · STREET" },
    swatches: ["clay", "cream", "forest"],
  },
  {
    id: "isla-dress", name: "Isla Slip Dress", price: 85, tag: "Women's", cat: "Skirts & Dresses",
    blurb: "A bias-cut slip in a fluid, sand-toned satin. Cool against the skin on the warmest nights.",
    front: { tone: "sand",  label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "clay",  label: "ON MODEL · BALCONY" },
    swatches: ["cream", "olive", "black"],
  },
  {
    id: "vela-jacket", name: "Vela Cotton Overshirt", price: 115, tag: "Outerwear", cat: "Outerwear",
    blurb: "An unlined cotton overshirt that works as a jacket. Roomy, utilitarian and quietly tailored.",
    front: { tone: "olive", label: "PRODUCT · FRONT FLAT" },
    back:  { tone: "ink",   label: "ON MODEL · HARBOUR" },
    swatches: ["olive", "cream", "navy"],
  },
];

export const COLLECTIONS = [
  { id: "ss26-04", name: "SS26 · 04", sub: "Mansion Check-In", tone: "clay",  label: "CAMPAIGN · LONG LUNCH" },
  { id: "ss26-03", name: "SS26 · 03", sub: "Desert Hours",     tone: "sand",  label: "CAMPAIGN · DESERT" },
  { id: "ss26-02", name: "SS26 · 02", sub: "Palm & Asphalt",   tone: "olive", label: "CAMPAIGN · ROADSIDE" },
];

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export const SHOP_MENU = {
  title: "Shop",
  big: [
    { label: "New Arrivals", to: "new-arrivals" },
    { label: "Women's Edit", to: "womens" },
    { label: "Most Wanted", to: "most-wanted" },
    { label: "Beachwear", to: "swimwear", tag: "New" },
  ],
  cols: [
    {
      head: "Clothing",
      links: [
        { label: "T-Shirts", to: "t-shirts" },
        { label: "Shirts & Polos", to: "shirts" },
        { label: "Hoodies & Sweats", to: "hoodies" },
        { label: "Knitwear", to: "knitwear" },
        { label: "Shorts", to: "shorts", tag: "New" },
        { label: "Pants", to: "pants" },
        { label: "Swimwear", to: "swimwear" },
        { label: "Jeans", to: "jeans" },
        { label: "Outerwear", to: "outerwear" },
      ],
    },
    {
      head: "Women & Accessories",
      links: [
        { label: "Women's Edit", to: "womens" },
        { label: "Skirts & Dresses", to: "dresses" },
        { label: "Matching Sets", to: "sets", tag: "New" },
        { label: "Caps & Hats", to: "accessories" },
        { label: "Bags & Leather", to: "accessories" },
        { label: "Jewellery", to: "accessories" },
        { label: "Gift Card", to: "accessories" },
      ],
    },
  ],
  promo: { tone: "clay", label: "MANSION CHECK-IN", caption: "SS26 Campaign" },
};

export const NEWIN_MENU = {
  title: "New In",
  big: [{ label: "New In", to: "new-arrivals" }],
  cols: [
    {
      head: "New Arrivals",
      links: [
        { label: "View All", to: "new-arrivals" },
        { label: "T-Shirts", to: "t-shirts" },
        { label: "Shirts & Polos", to: "shirts" },
        { label: "Knitwear", to: "knitwear" },
        { label: "Shorts", to: "shorts" },
      ],
    },
    {
      head: "By Category",
      links: [
        { label: "Pants", to: "pants" },
        { label: "Swimwear", to: "swimwear" },
        { label: "Jeans", to: "jeans" },
        { label: "Outerwear", to: "outerwear" },
        { label: "Accessories", to: "accessories" },
      ],
    },
  ],
  promo: { tone: "sea", label: "NEW ARRIVALS", caption: "Just Landed" },
};

export const MARQUEE = [
  "Worldwide shipping available",
  "30-day easy returns & exchanges",
  "No extra fees on EU orders — taxes included",
  "Free shipping over €120",
  "Join LoveReality Members",
];

export const FOOTER = [
  { head: "Shop", links: ["New In", "Women's Edit", "Most Wanted", "Beachwear", "Gift Card"] },
  { head: "Help", links: ["Shipping", "Returns & Exchanges", "Size Guide", "Track Order", "Contact"] },
  { head: "Company", links: ["Our Story", "Stores", "Members", "Sustainability", "Careers"] },
];

export const FILTERS = [
  "View all", "T-Shirts", "Shirts & Polos", "Hoodies", "Knitwear", "Shorts",
  "Pants", "Swimwear", "Jeans", "Outerwear", "Accessories",
];
