import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const args = process.argv.slice(2);
const value = (...flags) => {
  const index = args.findIndex((item) => flags.includes(item));
  return index >= 0 ? args[index + 1] : undefined;
};
const hostname = value("--host", "--hostname") ?? "0.0.0.0";
const port = value("--port", "-p");
const child = spawn(
  process.execPath,
  [
    require.resolve("next/dist/bin/next"),
    "dev",
    "--hostname",
    hostname,
    ...(port ? ["--port", port] : []),
  ],
  { stdio: "inherit" },
);
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => child.kill(signal));
child.on("exit", (code) => process.exit(code ?? 0));
