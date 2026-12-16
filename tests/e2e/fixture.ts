import { test as base, expect } from "@playwright/test";
import { existsSync } from "node:fs";
import path from "node:path";

// Exercise the exported site without a network or a running Next server.
export const test = base.extend({
  page: async ({ page }, use) => {
    if (process.env.AGENCY_STATIC) {
      await page.route("https://agency.test/**", async (route) => {
        const { pathname } = new URL(route.request().url());
        const file = path.join(
          "out",
          pathname.endsWith("/") ? pathname + "index.html" : pathname,
        );
        if (existsSync(file)) await route.fulfill({ path: file });
        else await route.fulfill({ status: 404, path: "out/404.html" });
      });
    }
    await use(page);
  },
});
export { expect };
