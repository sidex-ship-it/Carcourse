import type { NextApiRequest, NextApiResponse } from "next";
import { leads } from "@/lib/leads";
export const config = { api: { bodyParser: { sizeLimit: "16kb" } } };
export default async function handle(
  req: NextApiRequest,
  res: NextApiResponse,
) {
  const { TELEGRAM_CHAT_ID, TELEGRAM_BOT_TOKEN, TELEGRAM_CONTACT_URL } =
    process.env;
  const origin =
    (req.headers["x-forwarded-proto"] === "http" ||
    (!process.env.VERCEL && req.headers.host?.startsWith("localhost"))
      ? "http"
      : "https") +
    "://" +
    req.headers.host;
  const headers = new Headers();
  for (const name of ["content-type", "origin", "sec-fetch-site"])
    if (typeof req.headers[name] === "string")
      headers.set(name, req.headers[name]);
  const response = await leads(
    new Request(origin + "/api/leads", {
      method: req.method,
      headers,
      body: req.method === "POST" ? JSON.stringify(req.body) : undefined,
    }),
    { TELEGRAM_CHAT_ID, TELEGRAM_BOT_TOKEN, TELEGRAM_CONTACT_URL },
    String(
      req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress,
    ).split(",")[0],
  );
  res.setHeader("Cache-Control", "no-store");
  res.status(response.status).json(await response.json());
}
