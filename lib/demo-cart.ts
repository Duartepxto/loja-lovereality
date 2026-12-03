export function parseDemoCart(raw: unknown) {
  if (typeof raw !== "string" || raw.length > 20000) return null;
  try {
    const entries: unknown = JSON.parse(raw);
    if (!Array.isArray(entries) || entries.length > 100) return null;
    const cart = new Map<string, number>();
    for (const entry of entries) {
      if (!entry || typeof entry.sku !== "string" || !/^[A-Z0-9][A-Z0-9-]{0,149}$/.test(entry.sku)
        || !Number.isSafeInteger(entry.qty) || entry.qty < 1 || entry.qty > 1000 || cart.has(entry.sku)) return null;
      cart.set(entry.sku, entry.qty);
    }
    return cart;
  } catch {
    return null;
  }
}
