export async function onRequestGet({ params, env }) {
  if (!env.DB || !env.ASSETS) return new Response("Storage is not configured.", { status: 503 });
  const asset = await env.DB.prepare(
    "SELECT object_key, file_name FROM assets WHERE slug = ?"
  ).bind(params.slug).first();
  if (!asset) return new Response("Not found.", { status: 404 });
  const object = await env.ASSETS.get(asset.object_key);
  if (!object) return new Response("File not found.", { status: 404 });
  const safeName = asset.file_name.replace(/[^\x20-\x7E]|["\\]/g, "_");
  return new Response(object.body, {
    headers: {
      "content-type": "application/octet-stream",
      "content-length": String(object.size),
      "content-disposition": `attachment; filename="${safeName}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}
