import { Placeholder } from "@/components/Placeholder";
import { productPhotos } from "@/lib/product-colors.mjs";

export function ProductImage({ product, color, index = 0, className = "", priority = false }) {
  const gallery = productPhotos(product, color);
  const image = gallery[index] ?? gallery[0];
  if (image) return <img className={"product-photo " + className} src={image.url} alt={image.alt} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : undefined} />;

  const tones = { forest: "green", navy: "sea", black: "ink", cream: "sand", clay: "clay", olive: "olive" };
  return <Placeholder className={className} tone={index ? "sand" : tones[color ?? product.colors[0]?.code] ?? "sand"} />;
}
