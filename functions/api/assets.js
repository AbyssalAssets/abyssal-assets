import { json } from "../_lib/admin.js";

export async function onRequestGet({ env }) {
  if (!env.DB) return json({ error: "D1 is not configured." }, 503);
  const { results } = await env.DB.prepare(`
    SELECT slug AS id, title, category, description, details, version, symbol, featured, created_at AS date
    FROM assets ORDER BY created_at DESC
  `).all();
  const images = (await env.DB.prepare("SELECT id, slug, kind FROM images ORDER BY rowid").all()).results;
  return json({ assets: results.map((asset) => ({ ...asset, featured: Boolean(asset.featured), icon: images.find((i) => i.slug === asset.id && i.kind === "icon")?.id ?? null, shots: images.filter((i) => i.slug === asset.id && i.kind === "shot").map((i) => i.id), downloads: null, views: null, likes: null })) }, 200);
}
