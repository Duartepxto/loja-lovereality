export const supportedCountries = ["PT", "ES", "FR", "DE", "IT", "NL", "GB", "US"] as const;
export const mainlandFreeShippingCents = 5000;

export function readDeliveryAddress(form: FormData) {
  const field = (name: string, maximum: number) => {
    const value = form.get(name);
    return typeof value === "string" && value.trim().length <= maximum ? value.trim() : "";
  };
  const recipient = field("recipient", 160);
  const line = field("line", 240);
  const postalCode = field("postalCode", 24);
  const city = field("city", 120);
  const country = supportedCountries.find((item) => item === field("country", 2));
  if (!recipient || !line || !postalCode || !city || !country) return null;
  return { recipient, line, postalCode, city, country };
}

export function simulatorShipping(country: string, portugueseRegion: string, subtotalCents = 0) {
  if (country === "PT") {
    if (portugueseRegion === "mainland") return subtotalCents >= mainlandFreeShippingCents ? 0 : 395;
    if (portugueseRegion === "madeira" || portugueseRegion === "azores") return 695;
    return null;
  }
  if (["ES", "FR", "DE", "IT", "NL"].includes(country)) return 795;
  if (country === "GB") return 1195;
  if (country === "US") return 1595;
  return null;
}
