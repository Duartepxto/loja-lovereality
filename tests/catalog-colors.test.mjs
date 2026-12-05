import assert from "node:assert/strict";
import test from "node:test";
import { catalogEntries, productPath, productPhotos } from "../lib/product-colors.mjs";

const coat = {
  id: "coat",
  colors: [{ code: "forest" }, { code: "black" }],
  variants: [
    { colorCode: "forest", size: "S", stock: 5 },
    { colorCode: "black", size: "S", stock: 0 },
    { colorCode: "black", size: "M", stock: 1 },
  ],
  images: [{ url: "/coat.webp" }],
  colorImages: { black: [{ url: "/coat-black.webp" }] },
};

test("the catalogue lists each colour and filters its stock independently", () => {
  assert.deepEqual(catalogEntries([coat]).map(entry => entry.color), ["forest", "black"]);
  assert.deepEqual(catalogEntries([coat], "S").map(entry => entry.color), ["forest"]);
  assert.deepEqual(catalogEntries([coat], "M").map(entry => entry.color), ["black"]);
});

test("one-size items remain visible when a letter size is selected", () => {
  const cap = { id: "cap", colors: [{ code: "black" }], variants: [{ colorCode: "black", size: "ONE", stock: 1 }] };
  assert.deepEqual(catalogEntries([cap], "S"), [{ product: cap, color: "black" }]);
});

test("a colour card opens a dedicated gallery and older product data uses the shared gallery", () => {
  assert.equal(productPath(coat.id, "black"), "/products/coat?color=black");
  assert.equal(productPhotos(coat, "black")[0].url, "/coat-black.webp");
  assert.equal(productPhotos(coat, "forest")[0].url, "/coat.webp");
});
