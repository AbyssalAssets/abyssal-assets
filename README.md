# Abyssal Assets

Static site with Cloudflare Pages Functions, D1 metadata, and private R2 file storage.

## Cloudflare setup

1. Create a Pages project for this repository with the project root as the build output directory.
2. Create a D1 database named `abyssal-assets` and an R2 bucket named `abyssal-assets`.
3. Replace `REPLACE_WITH_D1_DATABASE_ID` in `wrangler.toml` with the database ID.
4. Apply the migration: `npx wrangler d1 migrations apply abyssal-assets --remote`.
5. In the Pages project settings, add bindings for D1 (`DB`) and R2 (`R2_BUCKET`) in both Production and Preview. The R2 bucket stays private.
6. Add a strong `ADMIN_TOKEN` secret to the Pages project in Production and Preview. Set it with the Cloudflare dashboard or `npx wrangler pages secret put ADMIN_TOKEN`.
7. Deploy the project. Visit `/admin.html`, enter the secret, and upload an archive.

The upload endpoint accepts `.zip`, `.jar`, `.mcaddon`, `.mcpack`, and `.mrpack` files up to 20 MiB. The public site reads published metadata from `/api/assets`; files are streamed through `/api/assets/:slug/download`. R2 object URLs are never exposed.

## Local development

Install Wrangler, configure a local D1 database and R2 binding, then run `npx wrangler pages dev .`. Keep secrets out of source control. Never put `ADMIN_TOKEN` in the static HTML or commit it to Git.
