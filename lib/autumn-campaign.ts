const media = "/autumn/ultima-volta";

export const autumnCollection = "outono-26";
export const autumnLookbookPath = `/collections/${autumnCollection}/lookbook`;
export const autumnCollectionBanner = `${media}/campanha-colecao-v2.webp`;

export const autumnLooks = [
  {
    id: "lince",
    image: `${media}/campanha-look-lince-v3.webp`,
    title: { pt: "Malha e ganga", en: "Knit and denim", es: "Punto y denim" },
    alt: {
      pt: "Modelo junto a uma porta de madeira com malha creme, camisa e calças de ganga largas",
      en: "Model by a wooden doorway wearing a cream knit, shirt and wide-leg jeans",
      es: "Modelo junto a una puerta de madera con jersey crema, camisa y vaqueros anchos",
    },
    products: ["serra-knit", "norte-shirt", "lastro-jeans"],
  },
  {
    id: "noite",
    image: `${media}/campanha-look-noite.webp`,
    title: { pt: "Camadas ao anoitecer", en: "Layers at dusk", es: "Capas al anochecer" },
    alt: {
      pt: "Modelo numa paragem de elétrico com casaco varsity, sweatshirt verde e calças de ganga",
      en: "Model at a tram stop wearing a varsity jacket, green hoodie and jeans",
      es: "Modelo en una parada de tranvía con chaqueta varsity, sudadera verde y vaqueros",
    },
    products: ["linha-varsity", "abrigo-hoodie", "lastro-jeans"],
  },
];
