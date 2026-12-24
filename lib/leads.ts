import {
  services,
  tariffs,
  platforms,
  together,
  otherPlans,
} from "@/config/agency";
import {
  formatBrief,
  expenseAllowed,
  maxExpense,
  telegramUrl,
  validateBrief,
  type Brief,
} from "./brief";

export type LeadEnv = {
  TELEGRAM_CHAT_ID?: string;
  TELEGRAM_CONTACT_URL?: string;
  TELEGRAM_BOT_TOKEN?: string;
};
const counts = new Map<string, { n: number; until: number }>();
function allowed(ip: string) {
  const now = Date.now();
  if (counts.size >= 4096)
    for (const [k, v] of counts) if (v.until <= now) counts.delete(k);
  let item = counts.get(ip);
  if (!item || item.until <= now) {
    if (counts.size >= 4096) return false;
    item = { n: 0, until: now + 60000 };
    counts.set(ip, item);
  }
  return ++item.n <= 4;
}
function parse(data: unknown) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const d = data as Brief & { plan: string; companyUrl: string };
  const tariff = tariffs.find((t) => t.name === d.plan);
  if (
    d.companyUrl !== "" ||
    typeof d.plan !== "string" ||
    (d.plan && !tariff && !otherPlans.some((p) => p === d.plan))
  )
    return null;
  const limits = {
    name: 100,
    business: 250,
    task: 900,
    contact: 180,
    category: 100,
    comment: 800,
  };
  for (const [field, max] of Object.entries(limits)) {
    const v = d[field as keyof typeof limits];
    if (typeof v !== "string" || v.length > max || v.includes("\0"))
      return null;
  }
  if (
    !Array.isArray(d.channels) ||
    d.channels.length > services.length ||
    new Set(d.channels).size !== d.channels.length ||
    d.channels.some((n) => !services.some((s) => s.name === n))
  )
    return null;
  if (tariff?.trial) {
    if (d.platform !== together && !platforms.some((p) => p === d.platform))
      return null;
    if (platforms.some((p) => d.channels.includes(p) && p !== d.platform))
      return null;
  } else if (d.platform !== undefined) return null;
  const a = d.allocation;
  if (
    a !== undefined &&
    (!tariff ||
      !Array.isArray(a) ||
      a.length !== 4 ||
      a.some((n) => !Number.isSafeInteger(n) || n < 0 || n > maxExpense) ||
      a.reduce((x, y) => x + y, 0) !== d.adBudget ||
      (tariff.trial && d.platform === together) ||
      a.some((n, i) => n !== 0 && !expenseAllowed(i, tariff.trial, d.platform)))
  )
    return null;
  if (Object.keys(validateBrief(d)).length) return null;
  const message = formatBrief(d, d.plan);
  return message.length <= 4000 ? message : null;
}
export async function leads(req: Request, env: LeadEnv, ip: string) {
  const json = (data: object, status = 200) =>
    Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
  const fail = (status: number) => json({ ok: false }, status);
  const { TELEGRAM_CHAT_ID: chat, TELEGRAM_BOT_TOKEN: token } = env;
  const enabled = !!(chat?.trim() && token?.trim());
  if (req.method === "GET")
    return json({
      enabled,
      contact: telegramUrl(env.TELEGRAM_CONTACT_URL || null),
    });
  if (req.method !== "POST") return fail(405);
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("sec-fetch-site") === "cross-site"
  )
    return fail(403);
  if (!allowed(ip)) return fail(429);
  if (req.headers.get("content-type")?.split(";")[0] !== "application/json")
    return fail(415);
  if (Number(req.headers.get("content-length")) > 16384) return fail(413);
  let message;
  try {
    const reader = req.body?.getReader();
    if (!reader) return fail(400);
    const bytes = new Uint8Array(16384);
    let length = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.length > bytes.length) {
        await reader.cancel();
        return fail(413);
      }
      bytes.set(value, length);
      length += value.length;
    }
    message = parse(
      JSON.parse(new TextDecoder().decode(bytes.subarray(0, length))),
    );
  } catch {
    return fail(400);
  }
  if (!message) return fail(422);
  if (!enabled) return fail(503);
  try {
    const res = await fetch(
      "https://api.telegram.org/bot" + token + "/sendMessage",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chat,
          text: message,
          link_preview_options: { is_disabled: true },
        }),
        signal: AbortSignal.timeout(9000),
        redirect: "error",
      },
    );
    if (!res.ok) return fail(res.status === 429 ? 429 : 502);
    const result = (await res.json()) as {
      ok?: boolean;
      result?: { message_id?: number };
    };
    if (result.ok !== true || !Number.isInteger(result.result?.message_id))
      return fail(502);
    return json({ ok: true });
  } catch {
    return fail(502);
  }
}
