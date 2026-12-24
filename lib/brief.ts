import {
  agency,
  tariffs,
  otherPlans,
  platforms,
  together,
  type Platform,
} from "@/config/agency";
export const expenses = [
  ...platforms,
  "Гонорары блогеров",
  "Дополнительный резерв на рекламу",
];
export const maxExpense = 999999999;
export type TrialPlatform = Platform | typeof together;
export function expenseAllowed(
  index: number,
  trial: boolean,
  platform?: TrialPlatform,
) {
  return !trial || index >= platforms.length || platforms[index] === platform;
}
export function budgetBreakdown(
  fields: string[],
  trial: boolean,
  platform?: Platform,
) {
  const inputs = fields.map((v, i) =>
    expenseAllowed(i, trial, platform) ? v : "0",
  );
  const invalid = inputs.map((v) => !/^\d{1,9}$/.test(v));
  const amounts = inputs.map((v, i) => (invalid[i] ? 0 : Number(v)));
  return { inputs, invalid, amounts, ad: amounts.reduce((x, y) => x + y, 0) };
}
export type Brief = {
  platform?: TrialPlatform;
  contact?: string;
  category?: string;
  comment?: string;
  allocation?: number[];

  name: string;
  business: string;
  task: string;
  channels: string[];
  adBudget: number | null;
};
export const rubles = (value: number) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value) +
  " ₽";
export function planLabel(plan: string) {
  const t = tariffs.find((t) => t.name === plan);
  return t
    ? t.name +
        " — " +
        rubles(t.price) +
        (t.trial ? " · только первый месяц" : " / месяц")
    : (otherPlans.find((p) => p === plan) ?? otherPlans[0]);
}
export function validateBrief(brief: Brief) {
  const errors: Partial<
    Record<"name" | "business" | "task" | "adBudget" | "contact", string>
  > = {};
  if (!brief.name.trim()) errors.name = "Укажите, как к вам обращаться.";
  if (!brief.business.trim())
    errors.business = "Расскажите о компании или добавьте сайт.";
  if (brief.contact !== undefined && !validContact(brief.contact))
    errors.contact = "Укажите @ник в Telegram, телефон или email.";
  if (brief.task.trim() && brief.task.trim().length < 10)
    errors.task = "Опишите задачу чуть подробнее — от 10 символов.";
  if (
    brief.adBudget !== null &&
    (!Number.isSafeInteger(brief.adBudget) ||
      brief.adBudget < 0 ||
      brief.adBudget > maxExpense * 4)
  )
    errors.adBudget = "Укажите целую сумму от 0 ₽ или оставьте поле пустым.";
  return errors;
}
export function formatBrief(brief: Brief, plan = "") {
  const tariff = tariffs.find((t) => t.name === plan);
  return [
    `Бриф для ${agency.name}`,
    `Имя: ${brief.name.trim()}`,
    `Бизнес / сайт: ${brief.business.trim()}`,
    ...(brief.contact ? ["Контакт: " + brief.contact.trim()] : []),
    ...(brief.category ? ["Сфера деятельности: " + brief.category.trim()] : []),
    "Задача: " + (brief.task.trim() || "Обсудить вместе"),
    `Направления: ${brief.channels.length ? brief.channels.join(", ") : "Подобрать вместе"}`,
    `Рекламный бюджет: ${brief.adBudget !== null ? rubles(brief.adBudget) + " / месяц" : "Обсудить вместе"}`,
    ...(brief.allocation
      ? brief.allocation.flatMap((n, i) =>
          expenseAllowed(i, !!tariff?.trial, brief.platform)
            ? [expenses[i] + " — " + rubles(n)]
            : [],
        )
      : []),
    ...(brief.comment ? ["Комментарий: " + brief.comment.trim()] : []),
    (tariff ? "Тариф " : "Формат: ") + planLabel(plan),
    ...(tariff?.trial
      ? ["Рекламная площадка: " + (brief.platform ?? together)]
      : []),
    ...(tariff && brief.adBudget !== null
      ? ["Всего за месяц — " + rubles(tariff.price + brief.adBudget) + "."]
      : []),
    "Рекламный бюджет оплачивается отдельно от услуг агентства. " +
      (brief.allocation
        ? "Гонорары блогеров и резерв учтены в указанном бюджете. "
        : "Гонорары блогеров не входят в тариф. ") +
      "Создание сайта с нуля, доработки сверх тарифа и согласованные услуги сторонних исполнителей оплачиваются дополнительно.",
  ].join("\n\n");
}
export function telegramUrl(
  username: string | null,
  plan = "",
  platform?: TrialPlatform,
) {
  const value = username
    ?.trim()
    .replace(/^(?:https?:\/\/)?t\.me\//i, "")
    .replace(/^@/, "")
    .replace(/\/$/, "");
  return value &&
    /^[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(value) &&
    value.toLowerCase() !== "username"
    ? "https://t.me/" +
        value +
        (plan
          ? "?text=" +
            encodeURIComponent(
              "Здравствуйте! Хочу обсудить сотрудничество. " +
                planLabel(plan) +
                "." +
                (platform ? " Площадка — " + platform + "." : ""),
            )
          : "")
    : null;
}

export function validContact(value: string) {
  const v = value.trim();
  return (
    /^(?:@|(?:https?:\/\/)?t\.me\/)[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(v) ||
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ||
    (/^\+?[0-9() -]+$/.test(v) && /^\d{7,15}$/.test(v.replace(/\D/g, "")))
  );
}
export function track(
  event: "tariff_selected" | "brief_open" | "telegram_click" | "lead_sent",
  plan = "",
) {
  const w = window as Window & { dataLayer?: object[] };
  (w.dataLayer ??= []).push({ event, plan });
}
