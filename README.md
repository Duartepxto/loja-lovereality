# LoveReality

![LoveReality Autumn 26 campaign](public/autumn/ultima-volta/campanha-colecao-v2.webp)

LoveReality is a multilingual streetwear storefront demo. Explore the Autumn 26 catalogue and lookbook, create an account, and use Stripe Checkout in test mode.

[Open the demo](https://loja-lovereality.vercel.app/pt) · [Architecture and audit](LOVEREALITY_AUDITORIA.md) · [Project status](LOVEREALITY_STATUS.md) · [Verification checklist](LOVEREALITY_TAREFAS.md)

[Mobile interface review guide](docs/guia-ui-mobile.md)

## Demo status

- `main` contains the complete demo and is the branch deployed by Vercel.
- The public checkout requires an account. A completed Stripe test payment, its order history entry, and the cancellation and stock release of another order were verified on desktop.
- A complete mobile purchase and a Stripe card decline remain on the verification checklist. The online owner account, Google sign-in and transactional email are optional setup for the demo.

| Area | Stack |
| --- | --- |
| Storefront | Next.js, React, Tailwind and Framer Motion |
| Data and accounts | MySQL, Prisma and Better Auth |
| Checkout and hosting | Stripe test mode, Vercel and Railway |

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

Guest cart and favorites use browser session storage. Signed-in customers keep cart, favorites and any addresses they choose to save in MySQL. At sign-in, guest favorites are combined with account favorites and duplicate cart variants keep the larger quantity. Customers must sign in before checkout.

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
- Use the **Account** icon to sign up or sign in. Email and password sign-up creates a customer. An optional SMTP service enables email verification and password reset. Set `SMTP_URL` and `SMTP_FROM` using the server-side settings in `.env.example`. The public demo currently signs customers in without SMTP.
- On Windows, run `pwsh -File scripts/criar-owner.ps1` from the project directory to create the first owner with a concealed password prompt. Use an email address not registered in the shop. The script uses the local database maintenance credentials and rejects a second owner. The owner can grant admin access to an existing account with a verified email and revoke admin access from the team page.
- Optional Google sign-in requires a Google web OAuth client. Register `http://127.0.0.1:43192/api/auth/callback/google` for the local preview. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env.local` and restart the app. Use a separate HTTPS origin and matching callback for a future public environment. Sign in with the method used to create the account. Accounts with matching addresses are not linked automatically. [Google setup for Better Auth](https://better-auth.com/docs/authentication/google)

## Catalog editor

- Set `CATALOG_EDITOR_DATABASE_URL` in `.env.local` for the editor account. It needs `SELECT` on the catalog tables, `INSERT` on products and variants, `UPDATE (priceCents, updatedAt, categoryId, featured, status)` on `Product`, and `UPDATE (stock, active)` on `ProductVariant`. Grant `SELECT, INSERT, UPDATE` on `Category`, `Collection`, and `ProductTranslation`, `SELECT, INSERT, DELETE` on `_CollectionToProduct` and `ProductTag`, and `SELECT, INSERT, UPDATE, DELETE` on `ProductImage`. Apply the migrations before granting access to the tables. The catalog editor needs no access to authentication or customer tables.
- Sign in as owner or admin, then open **Store management → Manage catalog**. Search by name or SKU. New products start as drafts. Set the translated details, category, price and an active variant before publishing. Position controls image order. Use an HTTPS image URL or a path to an image already under `public/`.
- The **Size guide** in each product's editor stores garment measurements in centimetres, shared across colours for each size. After applying the migration, grant the catalog editor `SELECT, INSERT, UPDATE, DELETE` on `ProductSizeMeasurement`. The storefront connection needs only `SELECT`. The demo seed marks sample measurements with an asterisk in the storefront.

## Stripe sandbox checkout

- Create a Stripe sandbox and configure `STRIPE_TEST_SECRET_KEY` and `STRIPE_TEST_WEBHOOK_SECRET` as server environment variables. Register the `/api/stripe/webhook` endpoint for `checkout.session.completed` and `checkout.session.expired`. Use the canonical HTTPS origin for `BETTER_AUTH_URL`. The app accepts only Stripe sandbox keys and test sessions.
- Apply the database migrations to a separate database for the online demo and seed the fictitious catalogue. For managed MySQL, use URLs with `?ssl=true` and set `MYSQL_TLS_CA` to the provider's CA certificate when required. Keep the migration connection outside the deployed application and use separate service permissions.
- The public demo runs on Vercel with MySQL 8.4 on Railway. The database requires TLS, and the server certificate covers the Railway TCP hostname used by the app. A new hostname requires a matching server certificate. The Railway free plan may suspend the service when its allowance is exhausted. [Railway Free plan](https://docs.railway.com/pricing/free-plan)
- Customers sign in before checkout. The server validates the cart and delivery total and reserves stock before sending customers to Stripe. A signed sandbox event confirms payment or restores stock when the session expires. Returning from Stripe does not mark the order paid. An unfinished payment can be resumed or cancelled from the order page. Use Stripe test card details and fictitious delivery data.

## Orders, returns and account data

- Set `COMMERCE_DATABASE_URL` in `.env.local` and apply the commerce migration. Give the service account `SELECT` on `Product`, `ProductVariant` and `ProductTranslation`, `UPDATE (stock)` on `ProductVariant`, and `SELECT, INSERT, UPDATE, DELETE` on `CustomerFavorite`, `CustomerCartLine`, `CustomerAddress` and `PrivacyRequest`. Give it `SELECT, INSERT, UPDATE` on `StoreOrder`, `StoreOrderItem`, `OrderReturn` and `OrderReturnItem`. It needs no direct access to authentication tables.
- Stripe Checkout handles test card data on its own page. Demo delivery covers mainland Portugal, Madeira, the Azores, Spain, France, Germany, Italy, the Netherlands, the UK and the US. Shipping prices are simulated.
- Registered customers use their order history. Staff record packing, dispatch with a demo tracking code, arrival at a distribution centre, last-mile delivery and delivery confirmation. They can add an air-transport stage after dispatch. The order page illustrates the current stage and only shows air travel once it has been recorded. Customers can request partial or full item returns within the simulated 30-day window. Staff can record receipt, decline or simulate an item refund. The simulator does not restock returned items automatically.
- Account settings let customers opt in to saving addresses, download their data and file a deletion request. A request is recorded for review and does not erase the account automatically. Public launch still requires transactional email, hosting, production policies, data retention and operational privacy decisions.
- The footer links to illustrative policies in Portuguese, English and Spanish covering shipping, returns, accounts, privacy and demo payments.

## Verification and local backups

- Run `npm test`, `npm run typecheck` and `npm run build`. The GitHub workflow runs these checks without project secrets.
- On Windows, run `pwsh -File scripts/backup-local.ps1 -MySqlDump <path-to-mysqldump.exe>`. The backup is written to the ignored `.backups/` directory and can contain account and order data. Keep it private and restore to a fresh database for recovery testing. Database users and application secrets must be configured separately.

See [project status](LOVEREALITY_STATUS.md) for verified behavior and pending work.
