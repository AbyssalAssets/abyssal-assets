import { json } from "../_lib/admin.js";

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: "D1 is not configured." }, 503);
  const { results } = await env.DB.prepare(`
    SELECT slug AS id, title, category, description, details, version, symbol,
      featured, created_at AS date
    FROM release_assets ORDER BY created_at DESC
  `).all();
  return json({
    assets: results.map((asset) => ({
      ...asset,
      featured: Boolean(asset.featured),
      downloads: null,
      views: null,
      likes: null,
    })),
  });
}
