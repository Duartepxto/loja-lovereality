import samples from "./catalog-sample.json";

export const collection = {
  slug: "outono-26",
  names: { pt: "Outono 26", en: "Autumn 26", es: "Otoño 26" },
  tone: "olive",
};

export const palette = {
  cream: { hex: "#EDE4D3", names: { pt: "Creme", en: "Cream", es: "Crema" } },
  forest: { hex: "#34473C", names: { pt: "Verde floresta", en: "Forest green", es: "Verde bosque" } },
  navy: { hex: "#2A3548", names: { pt: "Azul-marinho", en: "Navy", es: "Azul marino" } },
  clay: { hex: "#8C5748", names: { pt: "Argila", en: "Clay", es: "Arcilla" } },
  black: { hex: "#292722", names: { pt: "Preto", en: "Black", es: "Negro" } },
  olive: { hex: "#686B47", names: { pt: "Verde azeitona", en: "Olive", es: "Verde oliva" } },
};

export const demoProducts = samples.map((sample) => ({
  ...sample,
  variants: sample.colors.flatMap((colorCode, colorIndex) => {
    const color = palette[colorCode as keyof typeof palette];
    if (!color) throw new Error("Unknown sample color: " + colorCode);
    return sample.sizes.map((size, sizeIndex) => ({
      sku: ("LR-" + sample.slug + "-" + colorCode + "-" + size).toUpperCase(),
      colorCode,
      color,
      size,
      stock: (colorIndex + sizeIndex) % 5 === 4 ? 0 : 6 + (sizeIndex * 3 + colorIndex) % 9,
      position: colorIndex * sample.sizes.length + sizeIndex,
    }));
  }),
}));
