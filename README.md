# Abyssal Assets

Static site with Cloudflare Pages Functions, D1 metadata, and private R2 file storage.

## Cloudflare setup

1. The Pages project is already connected to this repository.
2. The D1 database `abyssal-assets` is created. Its ID is in `wrangler.toml`.
3. Activate R2 for the Cloudflare account, then create a Standard storage bucket named `abyssal-assets`. R2 activation may require a payment method and agreement to usage-based overage billing.
4. Apply the database migration: `npx wrangler d1 migrations apply abyssal-assets --remote`.
5. Add the D1 binding `DB` and the R2 binding `R2_BUCKET` to the Pages project for Production and Preview. Keep the R2 bucket private.
6. Add a strong `ADMIN_TOKEN` secret to Production only. Preview deployments are public; leaving the secret unset prevents their admin page from changing the database.
7. Deploy. Visit `/admin.html` and enter the token to upload a creation.

The admin accepts `.zip`, `.jar`, `.mcaddon`, `.mcpack`, and `.mrpack` files up to 20 MiB. D1 stores the listing; R2 stores the archive. Download buttons stream files through `/api/assets/:slug/download`, so R2 object URLs are not exposed.

## Local development

Install Wrangler, configure local D1 and R2 bindings, then run `npx wrangler pages dev .`. Keep secrets out of source control. Never put `ADMIN_TOKEN` in static HTML or commit it to Git.
