import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false,
  ...(process.env.CARCOURSE_STATIC_EXPORT === "1"
    ? { output: "export", trailingSlash: true }
    : {}),
};
export default config;
