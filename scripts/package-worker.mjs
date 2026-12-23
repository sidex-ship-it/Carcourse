import { build } from "esbuild";
import { readFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
};
const files = {};
for (const name of readdirSync("out", { recursive: true })) {
  const type = types[extname(name)];
  if (type)
    files["/" + name] = [type, readFileSync("out/" + name).toString("base64")];
}
await build({
  entryPoints: ["scripts/worker.ts"],
  bundle: true,
  format: "esm",
  outfile: "dist/server/index.js",
  platform: "browser",
  target: "es2022",
  minify: true,
  define: {
    assets: JSON.stringify(files),
    "process.env.NEXT_PUBLIC_TELEGRAM_USERNAME": "null",
  },
});
