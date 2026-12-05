export const measurementFields = {
  chest: "Chest width",
  waist: "Waist width",
  length: "Length",
  sleeve: "Sleeve length",
  inseam: "Inseam",
  circumference: "Head circumference",
  width: "Width",
  height: "Height",
};

export function parseMeasurements(form) {
  const values = {};
  for (const field of Object.keys(measurementFields)) {
    const raw = form.get(field);
    if (typeof raw !== "string") return null;
    const value = raw.trim().replace(",", ".");
    if (!value) continue;
    if (!/^\d{1,3}(?:\.\d)?$/.test(value) || Number(value) <= 0 || Number(value) > 300) return null;
    values[field] = Number(value);
  }
  return Object.keys(values).length ? values : null;
}

export function demoSizeMeasurements(category, sizes) {
  const fixedSizes = {
    caps: { circumference: 57 }, "earflap-caps": { circumference: 58 },
    bags: { width: 28, height: 18 }, charms: { length: 11 },
  };
  const specs = {
    bomber: { chest: 59, length: 65, sleeve: 64 },
    varsity: { chest: 60, length: 67, sleeve: 63 },
    puffer: { chest: 62, length: 68, sleeve: 64 },
    "leather-jackets": { chest: 58, length: 66, sleeve: 63 },
    blazers: { chest: 55, length: 73, sleeve: 63 },
    hoodies: { chest: 61, length: 68, sleeve: 62 },
    "zip-hoodies": { chest: 60, length: 67, sleeve: 63 },
    knitwear: { chest: 58, length: 66, sleeve: 61 },
    "long-sleeves": { chest: 55, length: 68, sleeve: 61 },
    "t-shirts": { chest: 55, length: 68, sleeve: 23 },
    "rugby-polos": { chest: 58, length: 69, sleeve: 62 },
    shirts: { chest: 57, length: 71, sleeve: 62 },
    "quarter-zips": { chest: 59, length: 68, sleeve: 62 },
    sweatpants: { waist: 38, inseam: 75 },
    "tailored-trousers": { waist: 41, inseam: 78 },
    jeans: { waist: 42, inseam: 79 },
    "track-pants": { waist: 39, inseam: 76 },
    socks: { length: 23 },
    boxers: { waist: 35, inseam: 8 },
  };
  const spec = specs[category] ?? fixedSizes[category];
  if (!spec) return [];
  const middle = Math.max(0, sizes.indexOf("M") >= 0 ? sizes.indexOf("M") : Math.floor(sizes.length / 2));
  const step = { chest: 2, waist: 2, length: 1.5, sleeve: 1, inseam: 1 };
  return sizes.map((size, index) => ({
    size, isDemo: true,
    values: Object.fromEntries(Object.entries(spec).map(([field, value]) => [
      field, value + (fixedSizes[category] ? 0 : (step[field] ?? 0) * (index - middle)),
    ])),
  }));
}
