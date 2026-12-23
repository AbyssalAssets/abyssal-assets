import { json } from "../../../_lib/admin.js";

export async function onRequestGet({ params, env }) {
  const { results } = await env.DB.prepare("SELECT name, body, created_at FROM comments WHERE slug = ? ORDER BY id DESC LIMIT 50").bind(params.slug).all();
  return json({ comments: results });
}

export async function onRequestPost({ request, params, env }) {
  const data = await request.json().catch(() => null);
  const name = String(data?.name ?? "").trim().slice(0, 40);
  const body = String(data?.body ?? "").trim().slice(0, 500);
  if (!name || !body) return json({ error: "Enter a name and a comment." }, 400);
  if (!(await env.DB.prepare("SELECT 1 FROM assets WHERE slug = ?").bind(params.slug).first())) return json({ error: "Creation not found." }, 404);
  const count = await env.DB.prepare("SELECT COUNT(*) AS total, SUM(created_at > strftime('%Y-%m-%dT%H:%M:%fZ','now','-10 minutes')) AS recent FROM comments WHERE slug = ?").bind(params.slug).first();
  if (count.total >= 500 || count.recent >= 10) return json({ error: "Too many comments right now. Try again later." }, 429);
  await env.DB.prepare("INSERT INTO comments (slug, name, body) VALUES (?, ?, ?)").bind(params.slug, name, body).run();
  return json({ ok: true }, 201);
}
