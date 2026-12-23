import { describe, it, expect, vi, afterEach } from "vitest";
import { leads } from "../lib/leads";
const env = { TELEGRAM_CHAT_ID: "test", TELEGRAM_BOT_TOKEN: "test" };
const valid = {
  name: "Иван",
  business: "Пример",
  task: "",
  channels: [],
  contact: "info@example.org",
  adBudget: 60000,
  allocation: [15000, 0, 35000, 10000],
  plan: "START",
  category: "Одежда",
  comment: "",
  companyUrl: "",
};
function post(body: object, origin = "https://agency.test") {
  return new Request("https://agency.test/api/leads", {
    method: "POST",
    headers: { origin, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}
afterEach(() => vi.unstubAllGlobals());
describe("Заявки", () => {
  it("не раскрывает ключ и не отправляет без настроек", async () => {
    const status = await leads(
      new Request("https://agency.test/api/leads"),
      env,
      "1",
    );
    expect(await status.json()).toEqual({ enabled: true, contact: null });
    expect((await leads(post(valid), {}, "1")).status).toBe(503);
  });
  it("отклоняет чужой источник, спам, неверные суммы и контакты", async () => {
    expect(
      (await leads(post(valid, "https://other.test"), env, "2")).status,
    ).toBe(403);
    for (const invalid of [
      { contact: "<>" },
      { allocation: [1, 1, 1, 1] },
      { allocation: [0, 60000, 0, 0] },
      { companyUrl: "spam" },
    ]) {
      expect(
        (await leads(post({ ...valid, ...invalid }), env, "2")).status,
      ).toBe(422);
    }
    expect((await leads(post(valid), env, "2")).status).toBe(429);
  });
  it("требует подтверждение Telegram и передаёт разбивку", async () => {
    const sender = vi
      .fn()
      .mockResolvedValueOnce(Response.json({ ok: false }))
      .mockResolvedValueOnce(
        Response.json({ ok: true, result: { message_id: 23 } }),
      );
    vi.stubGlobal("fetch", sender);
    expect((await leads(post(valid), env, "3")).status).toBe(502);
    expect(await (await leads(post(valid), env, "3")).json()).toEqual({
      ok: true,
    });
    const text = JSON.parse(sender.mock.calls[1][1].body).text;
    expect(text).toContain("START");
    expect(text).toMatch(/95\s000/);
    expect(text).toContain("Резерв");
    expect(text).toContain(valid.contact);
  });
});
