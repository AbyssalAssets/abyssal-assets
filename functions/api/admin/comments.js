import { authorized, json } from "../../_lib/admin.js";

export async function onRequestGet({ request, env }) {
  if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
  const { results } = await env.DB.prepare("SELECT id, slug, name, body FROM comments ORDER BY id DESC LIMIT 100").all();
  return json({ comments: results });
}

export async function onRequestDelete({ request, env }) {
  if (!authorized(request, env)) return json({ error: "Unauthorized" }, 401);
  const data = await request.json().catch(() => null);
  await env.DB.prepare("DELETE FROM comments WHERE id = ?").bind(Number(data?.id)).run();
  return json({ ok: true });
}
