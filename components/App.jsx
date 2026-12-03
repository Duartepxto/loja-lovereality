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

export default function App({ children }) {
  const router = useRouter();
  const pathname = usePathname();
  const { href, t } = useLanguage();
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [items, setItems] = useSessionState("lovereality-cart-v1", []);
  const [favoriteIds, setFavoriteIds] = useSessionState("lovereality-favorites-v1", []);
  const favs = new Set(favoriteIds);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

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

  const openProduct = (product) => router.push(href("/products/" + product.id));

  const toggleFav = (id) => {
    setFavoriteIds((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]);
  };

  const addToCart = (p, size = "M", color, buyNow) => {
    const col = color || p.swatches[0];
    const key = `${p.id}-${size}-${col}`;
    setItems((prev) => {
      const ex = prev.find((it) => it.key === key);
      if (ex) return prev.map((it) => (it.key === key ? { ...it, qty: it.qty + 1 } : it));
      return [...prev, { key, id: p.id, name: p.name, price: p.price, size, color: col, front: p.front, qty: 1 }];
    });
    setCartOpen(true);
    if (!buyNow) flash(t("{product} added to cart").replace("{product}", p.name));
  };

  const changeQty = (key, d) => {
    setItems((prev) =>
      prev.flatMap((it) => {
        if (it.key !== key) return [it];
        const q = it.qty + d;
        return q <= 0 ? [] : [{ ...it, qty: q }];
      })
    );
  };
  const removeItem = (key) => setItems((prev) => prev.filter((it) => it.key !== key));

  const cartCount = items.reduce((s, it) => s + it.qty, 0);

  return (
    <StorefrontContext.Provider value={{ navigate, openProduct, favs, toggleFav, addToCart }}>
      <Marquee />
      <Header
        light={pathname === href()}
        onNav={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
        cartCount={cartCount}
        favCount={favs.size}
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

export function StorefrontView({ view, title, products, product }) {
  const { navigate, openProduct, favs, toggleFav, addToCart } = useContext(StorefrontContext);
  const productActions = { onOpenProduct: openProduct, favs, onFav: toggleFav, onAdd: addToCart };

  if (view === "home") return <Home onNav={navigate} {...productActions} />;
  if (view === "collections") return <CollectionsPage />;
  if (view === "product") return <Product key={product.id} p={product} {...productActions} />;
  if (view === "wishlist") {
    return <Collection title="Wishlist" emptyMessage="No saved favorites yet." products={products.filter((item) => favs.has(item.id))} {...productActions} />;
  }
  return <Collection key={title} title={title} products={products} {...productActions} />;
}
