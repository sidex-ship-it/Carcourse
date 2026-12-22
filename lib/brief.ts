import { agency } from "@/config/agency";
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
  return [
    `Бриф для ${agency.name}`,
    `Имя: ${brief.name.trim()}`,
    `Бизнес / сайт: ${brief.business.trim()}`,
    `Задача: ${brief.task.trim()}`,
    `Направления: ${brief.channels.length ? brief.channels.join(", ") : "Подобрать вместе"}`,
    `Рекламный бюджет: ${brief.adBudget !== null ? rubles(brief.adBudget) + " / месяц" : "Обсудить вместе"}`,
    ...(plan ? ["Пакет — " + plan] : []),
    ...(plan === "Основной" && brief.adBudget !== null
      ? [
          "Итого с рекламой — " +
            rubles(brief.adBudget + agency.pricing.monthlyFee) +
            " / месяц.",
        ]
      : []),
    `Основной пакет — ${rubles(agency.pricing.monthlyFee)} / месяц. Стартовый пакет — по согласованию, только в первый месяц. Рекламный бюджет оплачивается отдельно.`,
  ].join("\n\n");
}
export function telegramUrl(username: string | null) {
  const value = username?.trim().replace(/^@/, "");
  return value &&
    /^[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(value) &&
    value !== "username"
    ? `https://t.me/${value}`
    : null;
}
