import { agency, tariffs } from "@/config/agency";
export const expenses = [
  "VK Реклама",
  "Яндекс Директ",
  "Интеграции с блогерами",
  "Резерв на тестирование",
];
export const maxExpense = 999999999;
export type Brief = {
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
    ...(brief.category ? ["Категория: " + brief.category.trim()] : []),
    "Задача: " + (brief.task.trim() || "Обсудить вместе"),
    `Направления: ${brief.channels.length ? brief.channels.join(", ") : "Подобрать вместе"}`,
    `Рекламный бюджет: ${brief.adBudget !== null ? rubles(brief.adBudget) + " / месяц" : "Обсудить вместе"}`,
    ...(brief.allocation
      ? brief.allocation.map((n, i) => expenses[i] + " — " + rubles(n))
      : []),
    ...(brief.comment ? ["Комментарий: " + brief.comment.trim()] : []),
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
    "Рекламный бюджет оплачивается отдельно. Гонорары блогеров оплачиваются отдельно от тарифа. Создание сайта и доработки сверх тарифа не включены.",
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
