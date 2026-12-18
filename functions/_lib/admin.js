const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(["zip", "jar", "mcaddon", "mcpack", "mrpack"]);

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

export function validFile(file) {
  const extension = file.name.split(".").pop().toLowerCase();
  return file.size > 0 && file.size <= MAX_UPLOAD_BYTES && ALLOWED_EXTENSIONS.has(extension);
}

export { MAX_UPLOAD_BYTES };
