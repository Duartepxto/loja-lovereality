import colorPhotos from "./autumn-color-photos.json";

export const autumnHero = "/autumn/ultima-volta/outono-26.webp";

const generatedColors = colorPhotos as Record<string, string[]>;
const photoLabels = [
  { pt: "Pousado no estúdio", en: "Studio flat lay", es: "Sobre el suelo del estudio" },
  { pt: "Pormenor", en: "Close-up", es: "Detalle" },
  { pt: "Em modelo, de frente", en: "On model, front view", es: "En modelo, de frente" },
  { pt: "Em modelo, vista de três quartos", en: "On model, three-quarter view", es: "En modelo, vista de tres cuartos" },
];

export function autumnColorImages(slug: string, color: string) {
  if (!generatedColors[slug]?.includes(color)) return [];
  return photoLabels.map((alt, index) => ({
    url: `/autumn/ultima-volta/produtos/${slug}/${color}-${index + 1}.webp`,
    alt,
  }));
}

const usageAlt = {
  "base-boxers": { pt: "Pormenor da cintura e das costuras dos boxers", en: "Detail of the boxer briefs' waistband and stitching", es: "Detalle de la cintura y las costuras de los bóxers" },
  "elo-charm": { pt: "Pingente verde floresta preso à alça de uma mala", en: "Forest green charm clipped to a bag strap", es: "Colgante verde bosque enganchado al asa de un bolso" },
};

const closeUps = new Set([
  "abrigo-hoodie", "bruma-puffer", "campo-rugby", "cume-quarter-zip", "dobra-long-sleeve",
  "lastro-jeans", "limiar-bomber", "linha-varsity", "margem-sweatpants", "norte-shirt",
  "passagem-zip", "pista-track-pants", "prumo-blazer", "risco-trousers", "serra-knit",
  "sombra-jacket", "traco-tee",
]);

const photos = {
  "linha-varsity": { pt: "Casaco varsity azul-marinho com mangas creme", en: "Navy varsity jacket with cream sleeves", es: "Chaqueta varsity azul marino con mangas crema" },
  "sombra-jacket": { pt: "Casaco preto com acabamento efeito pele", en: "Black leather-look jacket", es: "Chaqueta negra efecto piel" },
  "prumo-blazer": { pt: "Blazer azul-marinho", en: "Navy single-breasted blazer", es: "Bléiser azul marino" },
  "abrigo-hoodie": { pt: "Sweatshirt verde floresta com capuz", en: "Forest green pullover hoodie", es: "Sudadera verde bosque con capucha" },
  "passagem-zip": { pt: "Sweatshirt cor de argila com capuz e fecho", en: "Clay zip hoodie", es: "Sudadera arcilla con capucha y cremallera" },
  "dobra-long-sleeve": { pt: "T-shirt azul-marinho de manga comprida", en: "Navy long-sleeve T-shirt", es: "Camiseta azul marino de manga larga" },
  "traco-tee": { pt: "T-shirt creme de manga curta", en: "Cream short-sleeve T-shirt", es: "Camiseta crema de manga corta" },
  "campo-rugby": { pt: "Polo de râguebi azul-marinho com gola creme", en: "Navy rugby polo with cream collar", es: "Polo de rugby azul marino con cuello crema" },
  "norte-shirt": { pt: "Camisa creme com bainha reta", en: "Cream shirt with a straight hem", es: "Camisa crema de bajo recto" },
  "cume-quarter-zip": { pt: "Camisola verde azeitona com fecho curto", en: "Olive pullover with a short zip", es: "Sudadera verde oliva con cremallera corta" },
  "margem-sweatpants": { pt: "Calças pretas de fato de treino de perna reta", en: "Black straight-leg sweatpants", es: "Pantalón negro de chándal de pierna recta" },
  "risco-trousers": { pt: "Calças de alfaiataria azul-marinho", en: "Navy tailored trousers", es: "Pantalón de vestir azul marino" },
  "pista-track-pants": { pt: "Calças desportivas verde floresta", en: "Forest green track trousers", es: "Pantalón deportivo verde bosque" },
  "ponto-cap": { pt: "Boné preto com pala curva", en: "Black cap with a curved brim", es: "Gorra negra con visera curva" },
  "vento-earflap-cap": { pt: "Boné verde azeitona com proteção de orelhas", en: "Olive earflap cap", es: "Gorra verde oliva con orejeras" },
  "trama-socks": { pt: "Dois pares de meias caneladas creme", en: "Two pairs of cream ribbed socks", es: "Dos pares de calcetines acanalados crema" },
  "arco-bag": { pt: "Mala de ombro curva cor de argila", en: "Curved clay shoulder bag", es: "Bolso de hombro curvo color arcilla" },
  "base-boxers": { pt: "Dois pares de boxers azul-marinho", en: "Two pairs of navy boxer briefs", es: "Dos bóxers de color azul marino" },
  "elo-charm": { pt: "Pingente entrançado verde floresta com mosquetão", en: "Forest green woven bag charm with clasp", es: "Colgante trenzado verde bosque con cierre" },
  "limiar-bomber": { pt: "Casaco bomber verde floresta", en: "Forest green bomber jacket", es: "Cazadora bomber verde bosque" },
  "bruma-puffer": { pt: "Casaco acolchoado verde azeitona", en: "Olive quilted puffer jacket", es: "Chaqueta acolchada verde oliva" },
  "serra-knit": { pt: "Camisola de malha creme", en: "Cream knit sweater", es: "Jersey de punto crema" },
  "lastro-jeans": { pt: "Calças de ganga azul-marinho", en: "Navy wide-leg jeans", es: "Vaqueros de pierna ancha azul marino" },
};

export function autumnProductImages(slug: string) {
  const alt = photos[slug as keyof typeof photos];
  if (!alt) return [];

  const detail = usageAlt[slug as keyof typeof usageAlt] ?? {
    pt: `${alt.pt} em modelo`,
    en: `${alt.en} on model`,
    es: `${alt.es} en modelo`,
  };
  const worn = slug === "serra-knit" ? "serra-knit-uso-v2" : `${slug}-uso`;
  const images = [
    { url: `/autumn/ultima-volta/${slug}.webp`, alt, position: 0 },
    { url: `/autumn/ultima-volta/${worn}.webp`, alt: detail, position: 1 },
  ];
  if (closeUps.has(slug)) {
    images.push({
      url: `/autumn/ultima-volta/${slug}-detalhe.webp`,
      alt: { pt: `${alt.pt}, em pormenor`, en: `${alt.en}, close-up`, es: `${alt.es}, en detalle` },
      position: 2,
    });
  }
  return images;
}
