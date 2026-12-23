import { leads, type LeadEnv } from "../lib/leads";
declare const assets: Record<string, [string, string]>;
function decode(value: string) {
  const raw = atob(value),
    data = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) data[i] = raw.charCodeAt(i);
  return data;
}
export default {
  async fetch(req: Request, env: LeadEnv) {
    const path = new URL(req.url).pathname;
    if (path === "/api/leads" || path === "/api/leads/")
      return leads(req, env, req.headers.get("CF-Connecting-IP") || "unknown");
    if (!["GET", "HEAD"].includes(req.method))
      return new Response(null, { status: 405 });
    const file = assets[path === "/" ? "/index.html" : path];
    const [mime, body] = file || assets["/404.html"];
    return new Response(req.method === "HEAD" ? null : decode(body), {
      status: file ? 200 : 404,
      headers: {
        "Content-Type": mime,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control":
          file && path.startsWith("/_next/static/")
            ? "public, max-age=31536000, immutable"
            : "no-cache",
      },
    });
  },
};
