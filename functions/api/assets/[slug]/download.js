import { isGitHubReleaseUrl } from "../../../_lib/admin.js";

export async function onRequestGet({ params, env }) {
  if (!env.DB) return new Response("D1 is not configured.", { status: 503 });
  const asset = await env.DB.prepare(
    "SELECT download_url FROM release_assets WHERE slug = ?"
  ).bind(params.slug).first();

  if (!asset || !isGitHubReleaseUrl(asset.download_url)) {
    return new Response("Not found.", { status: 404 });
  }
  return new Response(null, {
    status: 302,
    headers: {
      location: asset.download_url,
      "cache-control": "no-store",
    },
  });
}
