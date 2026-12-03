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

## Accounts and team

- Apply the database migrations. Provide a separate MySQL service account with `SELECT`, `INSERT`, `UPDATE`, and `DELETE` on the five `auth_*` tables. Configure `AUTH_DATABASE_URL`, `BETTER_AUTH_URL` (the exact browser origin), and a random `BETTER_AUTH_SECRET` with at least 32 characters in `.env.local`.
- If local MySQL uses `caching_sha2_password` without TLS, set `MYSQL_CACHING_RSA_PUBLIC_KEY` to the server's `public_key.pem` path in both local environment files so a fresh connection works after MySQL restarts. Use verified TLS for remote database connections.
- Use the **Account** icon to sign up or sign in. Email and password sign-up creates a customer. The local demo supports password sign-in without a transactional email service. Email verification and password reset by email still need that service.
- On Windows, run `pwsh -File scripts/criar-owner.ps1` from the project directory to create the first owner with a concealed password prompt. Use an email address not registered in the shop. The script uses the local database maintenance credentials and rejects a second owner. The owner can grant admin access to an existing account with a verified email and revoke admin access from the team page.
- Optional Google sign-in requires a Google web OAuth client. Register `http://127.0.0.1:43192/api/auth/callback/google` for the local preview. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local` and restart the app. Use a separate HTTPS origin and matching callback for a future public environment. Sign in with the method used to create the account. Accounts with matching addresses are not linked automatically. [Google setup for Better Auth](https://better-auth.com/docs/authentication/google)

## Catalog editor

- Set `CATALOG_EDITOR_DATABASE_URL` in `.env.local` for the dedicated editor account. Grant it `SELECT` on `Product`, `ProductTranslation`, `ProductVariant`, and `Color`, plus `UPDATE (priceCents, updatedAt)` on `Product` and `UPDATE (stock)` on `ProductVariant`.
- Sign in as owner or admin, then open **Store management → Manage catalog**. Find a product by name or variant SKU. Each price or stock field has its own save button. The storefront reads the new value after the save. If someone has already changed that field, reload before editing again.

See [project status](LOVEREALITY_STATUS.md) for verified behavior and pending work.
