"use client";
/* ============================================================
   LoveReality — shared storefront state
   ============================================================ */
import { createContext, useContext, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Marquee } from "@/components/Marquee";
import { Header } from "@/components/Header";
import { MobileSheet } from "@/components/MobileSheet";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Toast } from "@/components/Toast";
import { Home, Collection, Product, CollectionsPage } from "@/components/Pages";
import { useLanguage } from "@/components/LanguageProvider";
import { useSessionState } from "@/lib/useSessionState";

const StorefrontContext = createContext(null);

export default function App({ children, products, categories, collections }) {
  const router = useRouter();
  const pathname = usePathname();
  const { href, t } = useLanguage();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cart, setCart] = useSessionState("lovereality-cart-v2", []);
  const [favoriteIds, setFavoriteIds] = useSessionState("lovereality-favorites-v1", []);
  const favs = new Set(favoriteIds);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);
  const variants = new Map(products.flatMap((product) => product.variants.map((variant) => [
    variant.sku, { product, variant },
  ])));
  const items = cart.flatMap((item) => {
    const match = variants.get(item?.sku);
    if (!match || match.variant.stock === 0 || !Number.isSafeInteger(item.qty) || item.qty < 1) return [];
    return [{ ...match, sku: item.sku, qty: Math.min(item.qty, match.variant.stock) }];
  });

  const flash = (msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  };

  const navigate = (destination) => {
    setMenuOpen(false);
    if (destination === "home") router.push(href());
    else if (destination === "collections") router.push(href("/collections"));
    else if (destination === "wishlist") router.push(href("/wishlist"));
    else if (destination === "shop") router.push(href("/catalog"));
    else router.push(href("/catalog/" + destination));
  };

  const toggleFav = (id) => {
    setFavoriteIds((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]);
  };

  const addToCart = (sku) => {
    const match = variants.get(sku);
    if (!match || match.variant.stock === 0) return;
    setCart((previous) => {
      const existing = previous.find((item) => item?.sku === sku);
      if (existing) return previous.map((item) =>
        item?.sku === sku ? { sku, qty: Math.min(item.qty + 1, match.variant.stock) } : item,
      );
      return [...previous, { sku, qty: 1 }];
    });
    setCartOpen(true);
    flash(t("{product} added to cart").replace("{product}", match.product.name));
  };

  const changeQty = (sku, difference) => {
    const available = variants.get(sku)?.variant.stock ?? 0;
    setCart((previous) =>
      previous.flatMap((item) => {
        if (item?.sku !== sku) return [item];
        const qty = Math.min(item.qty, available) + difference;
        return qty <= 0 || available === 0 ? [] : [{ sku, qty: Math.min(qty, available) }];
      })
    );
  };
  const removeItem = (sku) => setCart((previous) => previous.filter((item) => item?.sku !== sku));

  const cartCount = items.reduce((s, it) => s + it.qty, 0);

  return (
    <StorefrontContext.Provider value={{ favs, toggleFav, addToCart }}>
      <Marquee />
      <Header
        light={pathname === href()}
        onNav={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
        cartCount={cartCount}
        favCount={products.filter((item) => favs.has(item.id)).length}
        categories={categories}
        collections={collections}
      />

      {children}

      <Footer />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={items}
        onQty={changeQty}
        onRemove={removeItem}
        onNav={navigate}
      />
      <MobileSheet open={menuOpen} onClose={() => setMenuOpen(false)} onNav={navigate} />

      <Toast msg={toast} />
    </StorefrontContext.Provider>
  );
}

export function StorefrontView({ view, title, products, product, collections, filterable }) {
  const { favs, toggleFav, addToCart } = useContext(StorefrontContext);
  const productActions = { favs, onFav: toggleFav, onAdd: addToCart };

  if (view === "home") return <Home products={products} collections={collections} {...productActions} />;
  if (view === "collections") return <CollectionsPage collections={collections} />;
  if (view === "product") return <Product key={product.id} p={product} products={products} {...productActions} />;
  if (view === "wishlist") {
    return <Collection title="Wishlist" emptyMessage="No saved favorites yet." products={products.filter((item) => favs.has(item.id))} {...productActions} />;
  }
  return <Collection key={title} title={title} products={products} filterable={filterable} {...productActions} />;
}
