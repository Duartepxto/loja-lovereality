"use client";
/* ============================================================
   LoveReality — app shell, routing, page transition
   ============================================================ */
import { useState, useRef, useCallback } from "react";
import { Marquee } from "@/components/Marquee";
import { Header } from "@/components/Header";
import { MobileSheet } from "@/components/MobileSheet";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { Transition } from "@/components/Transition";
import { Toast } from "@/components/Toast";
import { Home, Collection, Product, Simple } from "@/components/Pages";

function prettify(s) {
  return s.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());
}

export default function App() {
  const [route, setRoute] = useState({ view: "home", title: "Home", product: null });
  const [phase, setPhase] = useState(null); // null | 'cover' | 'uncover'
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [favs, setFavs] = useState(new Set());
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const flash = (msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  };

  /* page transition wrapper */
  const transitionTo = useCallback((apply) => {
    setMenuOpen(false);
    setPhase("cover");
    setTimeout(() => {
      apply();
      window.scrollTo(0, 0);
      setPhase("uncover");
      setTimeout(() => setPhase(null), 640);
    }, 540);
  }, []);

  const navigate = useCallback(
    (to, label) => {
      transitionTo(() => {
        if (to === "home") setRoute({ view: "home", title: "Home", product: null });
        else if (to === "members") setRoute({ view: "simple", title: "Members", product: null });
        else if (to === "stores") setRoute({ view: "simple", title: "Stores", product: null });
        else if (to === "collections") setRoute({ view: "collection", title: "Collections", product: null });
        else setRoute({ view: "collection", title: label || prettify(to), product: null });
      });
    },
    [transitionTo]
  );

  const openProduct = useCallback(
    (p) => {
      transitionTo(() => setRoute({ view: "product", title: p.name, product: p }));
    },
    [transitionTo]
  );

  const toggleFav = (id) => {
    setFavs((prev) => {
      const n = new Set(prev);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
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
    if (!buyNow) flash(`${p.name} added to cart`);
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
  const light = route.view === "home";

  return (
    <>
      <Marquee />
      <Header
        light={light}
        onNav={navigate}
        onOpenCart={() => setCartOpen(true)}
        onOpenMenu={() => setMenuOpen(true)}
        cartCount={cartCount}
        favCount={favs.size}
      />

      <div key={route.view + route.title}>
        {route.view === "home" && (
          <Home onNav={navigate} onOpenProduct={openProduct} favs={favs} onFav={toggleFav} onAdd={addToCart} />
        )}
        {route.view === "collection" && (
          <Collection title={route.title} onOpenProduct={openProduct} favs={favs} onFav={toggleFav} onAdd={addToCart} />
        )}
        {route.view === "product" && (
          <Product p={route.product} onOpenProduct={openProduct} favs={favs} onFav={toggleFav} onAdd={addToCart} />
        )}
        {route.view === "simple" && (
          <Simple
            title={route.title}
            onNav={navigate}
            body={
              route.title === "Members"
                ? "Early access to drops, members-only pieces, free shipping and the occasional letter from the coast. Membership is free — it's just better in here."
                : "Find us in Porto, Lisboa, Madrid and Barcelona. Come in for the clothes, stay for the espresso. New spaces opening through SS26."
            }
          />
        )}
      </div>

      <Footer onNav={navigate} />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={items}
        onQty={changeQty}
        onRemove={removeItem}
        onNav={navigate}
      />
      <MobileSheet open={menuOpen} onClose={() => setMenuOpen(false)} onNav={navigate} />

      <Transition phase={phase} />
      <Toast msg={toast} />
    </>
  );
}
