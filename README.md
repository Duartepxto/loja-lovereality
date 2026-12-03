# LoveReality

Clothing storefront demo built with Next.js, React, Tailwind CSS and Framer Motion. The existing summer campaign and product imagery are sample content while the autumn collection is in planning.

## Run locally

Use Node.js 24 and npm. On Windows, use `npm.cmd` if PowerShell blocks the npm script.

```bash
npm ci
npm run dev
```

Open http://localhost:3000. The first visit opens Portuguese. The language selector is in the desktop header and the mobile menu. To check a production build, run `npm run build` and then `npm start`.

Development and production builds use Webpack to keep the existing PostCSS pipeline working on the development machine.

## Storefront

- `/pt`, `/en` and `/es` show the homepage in each language.
- `/pt/catalog` shows the full sample catalog. Sections such as `/pt/catalog/t-shirts` show matching items.
- `/pt/collections` shows sample campaigns with their own pages.
- `/pt/products/costa-tee` opens a product directly.
- `/pt/wishlist` shows saved items.

Cart and favorites use browser session storage, so they survive a reload and language changes in the same tab. Checkout is disabled in this demo.

Routes live in `app/[locale]/`. The English labels are the fallback. Portuguese and Spanish translations, including demo descriptions, live in `lib/messages/`. Shared storefront state and interface components live in `components/`.

See [project status](LOVEREALITY_STATUS.md) for verified behavior and pending work.
