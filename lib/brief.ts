import { agency } from "@/config/agency";
export type Brief = {
  name: string;
  business: string;
  task: string;
  channels: string[];
  adBudget: number;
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
  if (!Number.isFinite(brief.adBudget) || brief.adBudget < 0)
    errors.adBudget = "Укажите положительную сумму или оставьте поле пустым.";
  return errors;
}
export function formatBrief(brief: Brief) {
  return [
    `Бриф для ${agency.name}`,
    `Имя: ${brief.name.trim()}`,
    `Бизнес / сайт: ${brief.business.trim()}`,
    `Задача: ${brief.task.trim()}`,
    `Направления: ${brief.channels.length ? brief.channels.join(", ") : "Подобрать вместе"}`,
    `Рекламный бюджет: ${brief.adBudget ? rubles(brief.adBudget) + " / месяц" : "Обсудить вместе"}`,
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
