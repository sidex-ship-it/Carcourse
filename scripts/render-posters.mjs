// Render the same WebGL mesh offline for instant first paint and non-WebGL devices.
import { chromium } from "@playwright/test";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
const source = await readFile(
  new URL("../lib/sculpture.mjs", import.meta.url),
  "utf8",
);
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage();
  const moduleUrl =
    "data:text/javascript;base64," + Buffer.from(source).toString("base64");
  await page.evaluate(async (url) => {
    window.createSculpture = (await import(url)).createSculpture;
  }, moduleUrl);
  for (let i = 0; i < 3; i++) {
    const url = await page.evaluate((mode) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 2048;
      const gl = canvas.getContext("webgl2", { antialias: true, alpha: true });
      const model = window.createSculpture(gl);
      model.render(
        [0, 1, 2].map((n) => Number(n === mode)),
        { highlight: false },
      );
      const result = canvas.toDataURL();
      model.dispose();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      return result;
    }, i);
    await sharp(Buffer.from(url.split(",")[1], "base64"))
      .resize(1280)
      .webp({ quality: 91 })
      .toFile("public/orbit-" + i + ".webp");
  }
} finally {
  await browser.close();
}
