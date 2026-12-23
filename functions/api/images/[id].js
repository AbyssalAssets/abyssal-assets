export async function onRequestGet({ params, env }) {
  const object = await env.R2_BUCKET.get(`images/${params.id}`);
  if (!object) return new Response("Not found.", { status: 404 });
  return new Response(object.body, { headers: {
    "content-type": object.httpMetadata.contentType,
    "cache-control": "public, max-age=86400",
    "x-content-type-options": "nosniff",
  } });
}
