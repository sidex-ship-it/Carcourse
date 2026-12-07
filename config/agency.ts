/** All business and contact details are edited here. */
export const agency = {
  name: "AGENCY",
  siteUrl: "https://agency-studio.side-xronaldo.chatgpt.site",
  tagline: "Трафик. Стратегия. Влияние.",
  description:
    "Рекламные стратегии, управление трафиком и интеграции у блогеров для среднего бизнеса в России.",
  telegram: { username: null as string | null, placeholder: "@username" },
  email: null as string | null,
  geography: "Россия",
  currency: "RUB",
  pricing: {
    minimumAdBudget: 50_000,
    maximumPlannerBudget: 1_000_000,
    budgetStep: 10_000,
    monthlyFeeMin: 50_000,
    monthlyFeeMax: 250_000,
  },
  navigation: [
    { id: "agency", label: "Агентство" },
    { id: "services", label: "Услуги" },
    { id: "approach", label: "Подход" },
    { id: "pricing", label: "Стоимость" },
    { id: "contact", label: "Контакты" },
  ],
};
export const services = [
  {
    id: "yandex",
    name: "Яндекс Директ",
    short: "Сформированный спрос",
    mark: "Я",
    description:
      "Контекстная реклама, поисковые кампании, рекламная сеть и работа со сформированным спросом.",
    tasks: [
      "Структура кампаний и семантика",
      "Поисковая реклама и РСЯ",
      "Оптимизация по качеству заявок",
    ],
    signal: "Поисковый запрос",
    result: "Релевантное предложение",
  },
  {
    id: "vk",
    name: "VK Реклама",
    short: "Аудитории и креативы",
    mark: "vk",
    description:
      "Таргетированная реклама, подбор аудиторий, тестирование креативов и привлечение заявок.",
    tasks: [
      "Сегментация и подбор аудиторий",
      "Гипотезы и тесты креативов",
      "Анализ пути от клика до заявки",
    ],
    signal: "Интерес аудитории",
    result: "Точное сообщение",
  },
  {
    id: "telegram",
    name: "Telegram Ads",
    short: "Контекст внимания",
    mark: "t",
    description:
      "Продвижение через рекламную платформу Telegram и подбор релевантных тематик.",
    tasks: [
      "Подбор тематик и каналов",
      "Подготовка рекламных сообщений",
      "Проверка размещений и аналитика",
    ],
    signal: "Релевантная тематика",
    result: "Контакт с аудиторией",
  },
  {
    id: "influence",
    name: "Influencer Marketing",
    short: "Доверие к рекомендации",
    mark: "in",
    description:
      "Поиск блогеров, анализ аудитории, согласование размещений и оценка эффективности интеграций.",
    tasks: [
      "Проверка блогеров и их аудитории",
      "Бриф, формат и согласование",
      "Оценка результата интеграций",
    ],
    signal: "Доверие к автору",
    result: "Органичная интеграция",
  },
] as const;
