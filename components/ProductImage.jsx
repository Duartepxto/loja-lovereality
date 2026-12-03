import { Placeholder } from "@/components/Placeholder";

export function ProductImage({ product, index = 0, className = "", priority = false }) {
  const image = product.images[index] ?? product.images[0];
  if (image) return <img className={"product-photo " + className} src={image.url} alt={image.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} />;

  const color = product.colors[0]?.code;
  const tones = { forest: "green", navy: "sea", black: "ink", cream: "sand", clay: "clay", olive: "olive" };
  return <Placeholder className={className} tone={index ? "sand" : tones[color] ?? "sand"} />;
}
