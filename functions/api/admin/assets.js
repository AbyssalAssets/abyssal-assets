import { authorized, json, slugify, validFile } from "../../_lib/admin.js";

export async function onRequestGet({ request, env }) {
  if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
  if (!env.DB) return json({ error: "D1 binding is not configured." }, 503);
  const { results } = await env.DB.prepare(
    "SELECT slug, title, category, version, file_name, file_size, created_at FROM assets ORDER BY created_at DESC"
  ).all();
  return json({ assets: results });
}

export async function onRequestPost({ request, env }) {
  if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
  if (!env.DB || !env.R2_BUCKET) return json({ error: "D1 and R2 bindings are not configured." }, 503);

  let form;
  try { form = await request.formData(); } catch { return json({ error: "Expected multipart form data." }, 400); }
  const file = form.get("file");
  const title = String(form.get("title") || "").trim().slice(0, 100);
  const category = String(form.get("category") || "");
  if (!title || !(file instanceof File)) return json({ error: "Title and file are required." }, 400);
  if (!["Mod", "Resource Pack", "Map", "Other"].includes(category)) return json({ error: "Choose a valid category." }, 400);
  if (!validFile(file)) return json({ error: "File must be a supported archive under 20 MiB." }, 413);
  const slug = slugify(String(form.get("slug") || title));
  if (!slug) return json({ error: "Enter a valid title or slug." }, 400);

  const icon = form.get("icon");
  const shots = form.getAll("shots");
  const images = [...(icon instanceof File ? [["icon", icon]] : []), ...shots.map((f) => ["shot", f])];
  if (shots.length > 4 || images.some(([, f]) => !(f instanceof File) || !["image/webp", "image/png", "image/jpeg"].includes(f.type) || f.size > 500 * 1024))
    return json({ error: "Use up to 4 screenshots, each image under 500 KB." }, 400);

  const objectKey = `downloads/${slug}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  await env.R2_BUCKET.put(objectKey, file.stream(), {
    httpMetadata: { contentType: "application/octet-stream" },
    customMetadata: { originalName: file.name.slice(0, 180) },
  });
  try {
    await env.DB.prepare(`
      INSERT INTO assets (slug, title, category, description, details, version, symbol, featured, object_key, file_name, file_size)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(
      slug, title, category,
      String(form.get("description") || "").trim().slice(0, 500),
      String(form.get("details") || "").trim().slice(0, 5000),
      String(form.get("version") || "").trim().slice(0, 80),
      String(form.get("symbol") || "◇").slice(0, 8),
      form.get("featured") === "true" ? 1 : 0,
      objectKey, file.name.slice(0, 180), file.size
    ).run();
  } catch (error) {
    await env.R2_BUCKET.delete(objectKey);
    if (String(error).includes("UNIQUE")) return json({ error: "That slug is already in use." }, 409);
    throw error;
  }
  for (const [kind, image] of images) {
    const id = crypto.randomUUID();
    await env.R2_BUCKET.put(`images/${id}`, image.stream(), { httpMetadata: { contentType: image.type } });
    await env.DB.prepare("INSERT INTO images (id, slug, kind) VALUES (?, ?, ?)").bind(id, slug, kind).run();
  }
  return json({ ok: true, slug }, 201);
}

export async function onRequestDelete({ request, env }) {
  if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
  if (!env.DB || !env.R2_BUCKET) return json({ error: "D1 and R2 bindings are not configured." }, 503);
  const body = await request.json().catch(() => null);
  const slug = body && typeof body.slug === "string" ? body.slug : "";
  const asset = await env.DB.prepare("SELECT object_key FROM assets WHERE slug = ?").bind(slug).first();
  if (!asset) return json({ error: "Asset not found." }, 404);
  const { results } = await env.DB.prepare("SELECT id FROM images WHERE slug = ?").bind(slug).all();
  for (const image of results) await env.R2_BUCKET.delete(`images/${image.id}`);
  await env.DB.prepare("DELETE FROM images WHERE slug = ?").bind(slug).run();
  await env.DB.prepare("DELETE FROM comments WHERE slug = ?").bind(slug).run();
  await env.DB.prepare("DELETE FROM assets WHERE slug = ?").bind(slug).run();
  await env.R2_BUCKET.delete(asset.object_key);
  return json({ ok: true });
}
