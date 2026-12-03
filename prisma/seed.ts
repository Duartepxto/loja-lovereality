import { config } from "dotenv";
import { createDatabase } from "../lib/database";
import { collection, demoProducts, palette } from "../lib/catalog-fixtures";
import { autumnProductImages } from "../lib/autumn-media";

config({ path: ".env.database.local", quiet: true });

async function seed() {
  const url = process.env.DATABASE_ADMIN_URL;
  if (!url) throw new Error("Set DATABASE_ADMIN_URL before loading demonstration data.");
  const db = createDatabase(url);

  try {
    await db.$transaction(async (transaction) => {
      const autumn = await transaction.collection.upsert({
        where: { slug: collection.slug },
        create: collection,
        update: {},
      });
      for (const [code, color] of Object.entries(palette)) {
        await transaction.color.upsert({ where: { code }, create: { code, ...color }, update: {} });
      }

      for (const product of demoProducts) {
        const category = await transaction.category.upsert({
          where: { slug: product.category.slug },
          create: product.category,
          update: {},
        });
        const row = await transaction.product.upsert({
          where: { slug: product.slug },
          update: {},
          create: {
            slug: product.slug,
            priceCents: product.priceCents,
            featured: product.featured,
            status: "PUBLISHED",
            categoryId: category.id,
            collections: { connect: { id: autumn.id } },
            translations: {
              create: Object.entries(product.descriptions).map(([locale, description]) => ({
                locale, name: product.name, description,
              })),
            },
            variants: {
              createMany: { data: product.variants.map(({ color, ...variant }) => variant) },
            },
          },
        });
        const images = autumnProductImages(product.slug);
        if (!images.length) continue;

        const imageCount = await transaction.productImage.count({ where: { productId: row.id } });
        if (imageCount === 0) {
          await transaction.productImage.createMany({ data: images.map((image) => ({ ...image, productId: row.id })) });
        } else if (imageCount === 1) {
          const [photo] = images;
          const replaced = await transaction.productImage.updateMany({
            where: {
              productId: row.id,
              url: `/autumn/${product.slug}.webp`,
              alt: { equals: photo.alt },
              position: photo.position,
            },
            data: { url: photo.url },
          });
          if (replaced.count === 1) {
            await transaction.productImage.createMany({
              data: images.slice(1).map((image) => ({ ...image, productId: row.id })),
            });
          }
        }
      }
    });
    console.log("Demo catalog ready: " + demoProducts.length + " product types.");
  } finally {
    await db.$disconnect();
  }
}

seed().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
