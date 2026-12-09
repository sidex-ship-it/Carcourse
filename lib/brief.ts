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
export function discountedFee(
  fee: number,
  discountPercent = agency.promotion.discountPercent,
) {
  return Math.round((fee * (100 - discountPercent)) / 100);
}
export function budgetRange(adBudget: number) {
  const safe = Math.min(
    agency.pricing.maximumPlannerBudget,
    Math.max(
      agency.pricing.minimumAdBudget,
      Number.isFinite(adBudget) ? adBudget : agency.pricing.minimumAdBudget,
    ),
  );
  return {
    adBudget: safe,
    minimum: safe + agency.pricing.monthlyFeeMin,
    maximum: safe + agency.pricing.monthlyFeeMax,
    standardFee: {
      minimum: agency.pricing.monthlyFeeMin,
      maximum: agency.pricing.monthlyFeeMax,
    },
    firstMonth: {
      feeMinimum: discountedFee(agency.pricing.monthlyFeeMin),
      feeMaximum: discountedFee(agency.pricing.monthlyFeeMax),
      minimum: safe + discountedFee(agency.pricing.monthlyFeeMin),
      maximum: safe + discountedFee(agency.pricing.monthlyFeeMax),
    },
  };
}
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
    !Number.isFinite(brief.adBudget) ||
    brief.adBudget < agency.pricing.minimumAdBudget
  )
    errors.adBudget = `Минимальный рекламный бюджет — ${rubles(agency.pricing.minimumAdBudget)}.`;
  return errors;
}
export function formatBrief(brief: Brief) {
  return [
    `Бриф для ${agency.name}`,
    `Имя: ${brief.name.trim()}`,
    `Бизнес / сайт: ${brief.business.trim()}`,
    `Задача: ${brief.task.trim()}`,
    `Направления: ${brief.channels.length ? brief.channels.join(", ") : "Подобрать вместе"}`,
    `Рекламный бюджет: ${rubles(brief.adBudget)} / месяц`,
    `${agency.promotion.audience}: ${agency.promotion.title.toLowerCase()}.`,
    `Услуги агентства в первый месяц: ${rubles(discountedFee(agency.pricing.monthlyFeeMin))} — ${rubles(discountedFee(agency.pricing.monthlyFeeMax))}.`,
    `Услуги агентства со второго месяца: ${rubles(agency.pricing.monthlyFeeMin)} — ${rubles(agency.pricing.monthlyFeeMax)} / месяц. Рекламный бюджет оплачивается отдельно и не участвует в скидке.`,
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
