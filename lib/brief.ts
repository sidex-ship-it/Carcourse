import { agency, tariffs } from "@/config/agency";
export type Brief = {
  name: string;
  business: string;
  task: string;
  channels: string[];
  adBudget: number | null;
};
export const rubles = (value: number) =>
  new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(value) +
  " ₽";
export function validateBrief(brief: Brief) {
  const errors: Partial<
    Record<"name" | "business" | "task" | "adBudget", string>
  > = {};
  if (!brief.name.trim()) errors.name = "Укажите, как к вам обращаться.";
  if (!brief.business.trim())
    errors.business = "Расскажите о компании или добавьте сайт.";
  if (brief.task.trim().length < 10)
    errors.task = "Опишите задачу чуть подробнее — от 10 символов.";
  if (
    brief.adBudget !== null &&
    (!Number.isSafeInteger(brief.adBudget) || brief.adBudget < 0)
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
    `Задача: ${brief.task.trim()}`,
    `Направления: ${brief.channels.length ? brief.channels.join(", ") : "Подобрать вместе"}`,
    `Рекламный бюджет: ${brief.adBudget !== null ? rubles(brief.adBudget) + " / месяц" : "Обсудить вместе"}`,
    ...(tariff
      ? [
          "Тариф " +
            plan +
            " — " +
            rubles(tariff.price) +
            " / месяц" +
            (plan === "START" ? " (только первый месяц)" : ""),
        ]
      : []),
    ...(tariff && brief.adBudget !== null
      ? [
          "Услуги и рекламный бюджет — " +
            rubles(tariff.price + brief.adBudget) +
            " / месяц.",
        ]
      : []),
    "Рекламный бюджет оплачивается отдельно. Гонорары блогеров, создание сайта и доработки сверх тарифа в расчёт не входят.",
  ].join("\n\n");
}
export function telegramUrl(username: string | null, plan = "") {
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
              "Здравствуйте! Хочу обсудить продвижение товарного бренда на тарифе " +
                plan +
                ".",
            )
          : "")
    : null;
}
