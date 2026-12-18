import { authorized, isGitHubReleaseUrl, json, slugify } from "../../_lib/admin.js";

export async function onRequestGet({ request, env }) {
  if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
  if (!env.DB) return json({ error: "D1 binding is not configured." }, 503);
  const { results } = await env.DB.prepare(
    "SELECT slug, title, category, version, download_url, created_at FROM release_assets ORDER BY created_at DESC"
  ).all();
  return json({ assets: results });
}

export async function onRequestPost({ request, env }) {
  if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
  if (!env.DB) return json({ error: "D1 binding is not configured." }, 503);
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") return json({ error: "Expected JSON data." }, 400);

  const title = String(body.title || "").trim().slice(0, 100);
  const category = String(body.category || "");
  const downloadUrl = String(body.downloadUrl || "").trim();
  if (!title) return json({ error: "Title is required." }, 400);
  if (!["Mod", "Resource Pack", "Map", "Other"].includes(category)) return json({ error: "Choose a valid category." }, 400);
  if (!isGitHubReleaseUrl(downloadUrl)) {
    return json({ error: "Use a direct .zip or .jar asset link from this repository’s GitHub Releases." }, 400);
  }

  const slug = slugify(String(body.slug || title));
  if (!slug) return json({ error: "Enter a valid title or slug." }, 400);
  await env.DB.prepare(`
    INSERT INTO release_assets (slug, title, category, description, details, version, symbol, featured, download_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title = excluded.title,
      category = excluded.category,
      description = excluded.description,
      details = excluded.details,
      version = excluded.version,
      symbol = excluded.symbol,
      featured = excluded.featured,
      download_url = excluded.download_url
  `).bind(
    slug, title, category,
    String(body.description || "").trim().slice(0, 500),
    String(body.details || "").trim().slice(0, 5000),
    String(body.version || "").trim().slice(0, 80),
    String(body.symbol || "◇").slice(0, 8),
    body.featured ? 1 : 0,
    downloadUrl
  ).run();

  return json({ ok: true, slug }, 201);
}

export async function onRequestDelete({ request, env }) {
  if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
  if (!env.DB) return json({ error: "D1 binding is not configured." }, 503);
  const body = await request.json().catch(() => null);
  const slug = body && typeof body.slug === "string" ? body.slug : "";
  const result = await env.DB.prepare("DELETE FROM release_assets WHERE slug = ?").bind(slug).run();
  if (!result.meta?.changes) return json({ error: "Asset not found." }, 404);
  return json({ ok: true });
}
