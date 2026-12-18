export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export function authorized(request, env) {
  const expected = env.ADMIN_TOKEN;
  const actual = request.headers.get("authorization") || "";
  if (!expected || !actual.startsWith("Bearer ")) return false;
  const supplied = actual.slice(7);
  if (supplied.length !== expected.length) return false;
  let difference = 0;
  for (let i = 0; i < expected.length; i++) difference |= supplied.charCodeAt(i) ^ expected.charCodeAt(i);
  return difference === 0;
}

export function slugify(value) {
  return value.normalize("NFKD").toLowerCase().replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
}

export function isGitHubReleaseUrl(value) {
  try {
    const url = new URL(value);
    const path = decodeURIComponent(url.pathname);
    return url.protocol === "https:" &&
      url.hostname === "github.com" &&
      !url.username && !url.password && !url.search && !url.hash &&
      path.toLowerCase().startsWith("/abyssalassets/abyssal-assets/releases/download/") &&
      /\.(zip|jar)$/i.test(path);
  } catch {
    return false;
  }
}
