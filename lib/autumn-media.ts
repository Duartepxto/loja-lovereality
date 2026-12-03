export const autumnHero = "/autumn/outono-26.webp";

const photos = {
  "limiar-bomber": { pt: "Casaco bomber verde floresta", en: "Forest green bomber jacket", es: "Cazadora bomber verde bosque" },
  "bruma-puffer": { pt: "Casaco acolchoado verde azeitona", en: "Olive quilted puffer jacket", es: "Chaqueta acolchada verde oliva" },
  "serra-knit": { pt: "Camisola de malha creme", en: "Cream knit sweater", es: "Jersey de punto crema" },
  "lastro-jeans": { pt: "Calças de ganga azul-marinho", en: "Navy wide-leg jeans", es: "Vaqueros de pierna ancha azul marino" },
};

export function autumnProductImages(slug: string) {
  const alt = photos[slug as keyof typeof photos];
  return alt ? [{ url: "/autumn/" + slug + ".webp", alt, position: 0 }] : [];
}
