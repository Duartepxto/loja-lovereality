"use client";
/* ============================================================
   LoveReality — shared storefront state
   ============================================================ */
import { createContext, useContext, useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { Marquee } from "@/components/Marquee";
import { Header } from "@/components/Header";
import { autumnCollection } from "@/lib/autumn-campaign";
import { StoreLoadingProvider } from "./StoreIntro";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Toast } from "@/components/Toast";
import { Home, Collection, Product, CollectionsPage, Wishlist } from "@/components/Pages";
import { useLanguage } from "@/components/LanguageProvider";
import { useSessionState } from "@/lib/useSessionState";
import { changeCustomerShop } from "@/lib/customer-shop.actions";

const StorefrontContext = createContext(null);

export default function App({ children, products, categories, collections, accountState }) {
  const router = useRouter();
  const pathname = usePathname();
  const { href, t } = useLanguage();
  const [cartOpen, setCartOpen] = useState(false);
  const [guestCart, setCart, cartLoaded] = useSessionState("lovereality-cart-v2", []);
  const [guestFavorites, setFavoriteIds, favoritesLoaded] = useSessionState("lovereality-favorites-v1", []);
  const [customerShop, setCustomerShop] = useState(accountState);
  const shopQueue = useRef(Promise.resolve());
  const mergedGuest = useRef(false);
  const cart = customerShop?.cart ?? guestCart;
  const favoriteIds = customerShop?.favorites ?? guestFavorites;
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

  const changeAccountShop = (change) => {
    const result = shopQueue.current.then(async () => {
      try {
        const updated = await changeCustomerShop(change);
        if (updated) {
          setCustomerShop(updated);
          return true;
        }
      } catch {
        // The last confirmed server state is kept if a write fails.
      }
      flash(t("Could not save the change. Try again."));
      return false;
    });
    shopQueue.current = result.then(() => undefined);
    return result;
  };

  useEffect(() => {
    if (!accountState || !cartLoaded || !favoritesLoaded || mergedGuest.current) return;
    mergedGuest.current = true;
    if (!guestCart.length && !guestFavorites.length) return;
    changeAccountShop({ kind: "merge", cart: guestCart, favorites: guestFavorites }).then((saved) => {
      if (saved) {
        setCart([]);
        setFavoriteIds([]);
      }
    });
  }, [accountState, cartLoaded, favoritesLoaded, guestCart, guestFavorites]);

  const navigate = (destination) => {
    if (destination === "home") router.push(href());
    else if (destination === "collections") router.push(href("/collections"));
    else if (destination === "wishlist") router.push(href("/wishlist"));
    else if (destination === "shop") router.push(href("/catalog"));
    else router.push(href("/catalog/" + destination));
  };

  const toggleFav = (id) => {
    if (customerShop) {
      void changeAccountShop({ kind: "favorite", slug: id });
      return;
    }
    setFavoriteIds((previous) => previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]);
  };

  const addToCart = async (sku) => {
    const match = variants.get(sku);
    if (!match || match.variant.stock === 0) return;
    if (customerShop) {
      if (await changeAccountShop({ kind: "quantity", sku, difference: 1 })) setCartOpen(true);
      return;
    }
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
    if (customerShop) {
      void changeAccountShop({ kind: "quantity", sku, difference });
      return;
    }
    const available = variants.get(sku)?.variant.stock ?? 0;
    setCart((previous) =>
      previous.flatMap((item) => {
        if (item?.sku !== sku) return [item];
        const qty = Math.min(item.qty, available) + difference;
        return qty <= 0 || available === 0 ? [] : [{ sku, qty: Math.min(qty, available) }];
      })
    );
  };
  const removeItem = (sku) => {
    if (customerShop) void changeAccountShop({ kind: "quantity", sku, difference: "remove" });
    else setCart((previous) => previous.filter((item) => item?.sku !== sku));
  };

  const cartCount = items.reduce((s, it) => s + it.qty, 0);

  const categoryProducts = collections.some(collection => collection.slug === autumnCollection) ? products : [];
  const checkout = pathname === href("/checkout");
  const standalone = ["/account", "/admin", "/orders"].some((route) => {
    const root = href(route);
    return pathname === root || pathname?.startsWith(root + "/");
  });
  return (
    <StorefrontContext.Provider value={{ favs, toggleFav, addToCart, items, cartReady: Boolean(customerShop) || cartLoaded, catalogProducts: products }}>
      <MotionConfig reducedMotion="user">
        <StoreLoadingProvider>
          {!standalone && !checkout && <><Marquee />
          <Header
            key={pathname}
            overlayOnHome={pathname === href()}
            onOpenCart={() => setCartOpen(true)}
            cartCount={cartCount}
            favCount={products.filter((item) => favs.has(item.id)).length}
            categories={categories}
            collections={collections}
          /></>}

          {checkout && <header className="checkout-header">
            <Link className="workspace-wordmark" href={href()}>LoveReality<sup>®</sup></Link>
            <div className="checkout-header__actions">
              <Link href={href("/catalog")}>{t("Back to shop")}</Link>
              <button type="button" onClick={() => setCartOpen(true)}>{t("Cart")} ({cartCount})</button>
            </div>
          </header>}

          {children}

          {!standalone && !checkout && <Footer communityProducts={categoryProducts} />}
          {!standalone && (
            <CartDrawer
              open={cartOpen}
              onClose={() => setCartOpen(false)}
              items={items}
              onQty={changeQty}
              onRemove={removeItem}
              onNav={navigate}
            />
          )}

          <Toast msg={toast} />
        </StoreLoadingProvider>
      </MotionConfig>
    </StorefrontContext.Provider>
  );
}

export function useCheckoutCart() {
  const { items, cartReady } = useContext(StorefrontContext);
  return { items, cartReady };
}

export function StorefrontView({ view, title, products, product, initialColor, sizeMeasurements, collections, filterable, search, emptyMessage, intro }) {
  const { favs, toggleFav, addToCart, catalogProducts } = useContext(StorefrontContext);
  const productActions = { favs, onFav: toggleFav, onAdd: addToCart };

  if (view === "home") return <Home products={products} collections={collections} />;
  if (view === "collections") return <CollectionsPage collections={collections} />;
  if (view === "product") return <Product key={product.id + ":" + (initialColor ?? "")} p={product} initialColor={initialColor} sizeMeasurements={sizeMeasurements} catalogProducts={catalogProducts} {...productActions} />;
  if (view === "wishlist") {
    return <Wishlist products={products.filter((item) => favs.has(item.id))} {...productActions} />;
  }
  return <Collection key={title + (search?.query ?? "")} title={title} products={products} filterable={filterable} search={search} emptyMessage={emptyMessage} intro={intro} {...productActions} />;
}
