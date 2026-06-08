# LoveReality® — SS26

Editorial Mediterranean clothing storefront, implemented from a Claude Design handoff
bundle using **Next.js (App Router)**, **Tailwind CSS**, and **Framer Motion**.

A warm, coastal, Nude-Project-inspired lookbook with a medium forest-green brand colour
and sand neutrals — built as an original design, not a copy.

## Stack

- **Next.js 14** (App Router) — single client-driven storefront with in-app routing
- **Tailwind CSS 3** — design tokens exposed as theme utilities (`bg-green`, `text-ink`, …);
  the finely-tuned design system lives in `app/globals.css`
- **Framer Motion** — orchestrated animations: scroll reveals, hero headline entrance,
  the green page-transition curtain, cart drawer / mobile sheet, and toasts

## Run

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build && npm start   # production
```

## What's implemented

- **Home** — split hero with animated headline, New In / Most Wanted grids, editorial
  banners, collections strip
- **Mega-menu** that wipes open on hover over *Shop* / *New In*
- **Collection (PLP)** — category filters + sort menu, staggered product grid
- **Product (PDP)** — gallery, colour/size selectors, accordions, add-to-cart / buy-now
- **Cart drawer** — free-shipping progress bar, quantities, subtotal
- **Members / Stores** simple pages, animated marquee announcement bar, mobile slide menu
- **Animations**: marquee, hover image swap on cards, scroll reveals, animated titles,
  underline-from-centre links, and the full-screen page-transition curtain ("LOVEREALITY")

## Structure

```
app/
  layout.jsx        # root layout + metadata
  page.jsx          # renders <App/>
  globals.css       # design system (tokens, components) + Tailwind layers
components/
  App.jsx           # state, in-app routing, page-transition orchestration
  Pages.jsx         # Home, Collection, Product, CollectionsPage, Simple, Hero, Banner
  Header.jsx        # header + mega-menu
  Reveal.jsx        # Framer Motion scroll reveals (Reveal / Stagger)
  ...               # Marquee, ProductCard, CartDrawer, MobileSheet, Transition, Toast, …
lib/
  data.js           # catalogue + content
  motion.js         # shared Framer Motion easing + variants
```

## Notes

- Imagery is intentionally **editorial placeholders** (toned gradients with `ON MODEL · …`
  captions) — swap in real campaign photography when available.
- The "Tweaks" dev panel from the original prototype (live colour/font tweaking) was design-tool
  scaffolding and is intentionally not reproduced.
- `CollectionsPage` (an editorial full-bleed collections layout) is included, but — matching
  the exported prototype — the `Collections` nav link routes to the product-listing grid.
