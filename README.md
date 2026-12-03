# LoveReality

Clothing storefront demo built with Next.js, React, MySQL and Prisma. The Autumn 26 collection contains original sample products and uses placeholders until the campaign images are ready.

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
- `/pt/products/traco-tee` opens a product directly.
- `/pt/wishlist` shows saved items.

Cart and favorites use browser session storage, so they survive a reload and language changes in the same tab. Checkout is disabled in this demo.

Routes live in `app/[locale]/`. Interface translations are in `lib/messages/`. Catalog translations, variants, stock and images come from MySQL when configured.

## Catalog database

1. Prepare a local MySQL 8.4 database using UTF-8. Create one account with read access to that database and a separate account for migrations and maintenance.
2. Set `DATABASE_URL` in `.env.local` using the read account. Set `DATABASE_ADMIN_URL` in `.env.database.local` using the maintenance account. See `.env.example` for the format. Both local files are ignored by Git.
3. Run `npm ci`, `npm run db:deploy`, and `npm run db:seed`, then start the shop. The seed inserts missing sample products without overwriting existing edits. Without `DATABASE_URL`, the preview uses the same sample products in memory.
4. Run `npm run db:studio` on your machine to maintain the local catalog through Prisma Studio. It uses the maintenance account and is separate from the storefront. Update translations in `ProductTranslation`, price in euro cents and publication in `Product`, and stock and availability in `ProductVariant`. A product appears in the shop when its status is `PUBLISHED`.

The demo has 23 product types, 69 localized product descriptions and 188 variants. Product types were identified from Nude Project's [FW26 · 03 collection](https://nude-project.com/pt-pt/collections/make-amor-great-again). Product names, descriptions, placeholder imagery, prices and stock are original demonstration data.

See [project status](LOVEREALITY_STATUS.md) for verified behavior and pending work.
