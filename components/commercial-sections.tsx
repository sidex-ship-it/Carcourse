"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, Plus } from "lucide-react";
import { tariffs, type Platform, type Tariff } from "@/config/agency";
import { rubles } from "@/lib/brief";
import { Studio } from "./studio";

const BudgetModel = dynamic(() =>
  import("./budget-model").then((m) => m.BudgetModel),
);
function Products({ stage }: { stage: number }) {
  const prefix = "set" + stage;
  const paint = (name: string) => "url(#" + prefix + name + ")";
  return (
    <svg className="planObject" viewBox="0 0 180 110" aria-hidden="true">
      <Studio id={prefix} />
      <ellipse cx="92" cy="99" rx="84" ry="9" fill={paint("ground")} />
      {[
        ...[[90, 88, 1]],
        ...(stage > 0
          ? [
              [53, 95, 0.76],
              [127, 95, 0.76],
            ]
          : []),
        ...(stage > 1
          ? [
              [24, 99, 0.56],
              [156, 99, 0.56],
            ]
          : []),
      ].map(([x, y, k], i) => (
        <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
          {i === 0 ? (
            <>
              <path
                d="M-25 -78L12 -83L25 -76V-2L-12 3L-25 -4Z"
                fill={paint("satin")}
              />
              <path d="M-25 -78L-12 -71V3L-25 -4Z" fill="#657090" />
              <path d="M-12 -71L25 -76V-2L-12 3Z" fill={paint("enamel")} />
            </>
          ) : (
            <>
              <rect
                x="-20"
                y={i % 2 ? -60 : -43}
                width="40"
                height={i % 2 ? 60 : 43}
                rx="6"
                fill={paint(i === 1 || i === 4 ? "silver" : "blue")}
              />
              <rect
                x="-17"
                y={i % 2 ? -80 : -56}
                width="34"
                height={i % 2 ? 21 : 15}
                rx="3"
                fill={paint(i === 1 || i === 4 ? "blue" : "silver")}
              />
              <ellipse
                cy={i % 2 ? -80 : -56}
                rx="16.5"
                ry="3"
                fill={paint(i === 1 || i === 4 ? "enamel" : "satin")}
              />
            </>
          )}
          <path
            d="M-6 -18L7 -31M-5 -31H7V-19"
            transform={i === 0 ? "translate(6 -7)" : ""}
            stroke={i === 1 || i === 4 ? "#1831db" : "white"}
            strokeWidth="2"
            fill="none"
          />
        </g>
      ))}
    </svg>
  );
}
const comparison: [string, (t: Tariff) => string, string][] = [
  [
    "Стратегия",
    (t) => (t.featured ? "Расширенная" : "Базовая"),
    "На BUSINESS разрабатываем расширенную индивидуальную маркетинговую стратегию. На TRIAL и START — базовую стратегию продвижения.",
  ],
  [
    "Площадки",
    (t) => (t.trial ? "1 из 2" : "Обе"),
    "На TRIAL согласуем одну площадку с учётом специфики бизнеса — Яндекс Директ или VK Рекламу. На постоянных тарифах доступны обе.",
  ],
  [
    "Регулярная оптимизация",
    (t) => (t.trial ? "—" : "Да"),
    "Настройка включена во все тарифы. На TRIAL сопровождаем кампанию на выбранной площадке. На START и BUSINESS регулярно оптимизируем кампании.",
  ],
  [
    "Интеграции",
    (t) => "До " + t.integrations,
    "Максимум интеграций с блогерами за месяц. На START и BUSINESS также включены подбор блогеров и переговоры.",
  ],
  [
    "Подбор блогеров",
    (t) => (t.trial ? "—" : "Да"),
    "На START и BUSINESS подбираем блогеров и ведём переговоры о размещениях.",
  ],
  [
    "Переговоры с брендами",
    (t) => (t.partners ? "До " + t.partners : "—"),
    "На BUSINESS ищем потенциальных партнёров и проводим переговоры о коллаборациях. Решение принимают обе стороны.",
  ],
  [
    "Доработка сайта",
    (t) => (t.hours ? "До " + t.hours + " ч" : "Отдельно"),
    "Лимит относится к существующему сайту. Разработка с нуля и часы сверх лимита оплачиваются отдельно.",
  ],
  [
    "Аналитика",
    () => "Да",
    "Оцениваем эффективность продвижения и ежемесячно предоставляем презентацию с результатами.",
  ],
  [
    "Презентация",
    () => "Да",
    "В конце каждого месяца показываем статистику, результаты, выводы и рекомендации.",
  ],
  [
    "Созвоны",
    () => "∞",
    "Без ограничений по количеству, время согласуем заранее.",
  ],
  [
    "Срок",
    (t) => (t.trial ? "1-й мес." : "Любой"),
    "TRIAL доступен однократно в первый месяц. Срок сотрудничества на START и BUSINESS не ограничен.",
  ],
];
function Compare() {
  const [open, toggle] = useState(false);
  const [current, explain] = useState(-1);
  return (
    <div className="compare">
      <button
        className="quiet-link"
        aria-expanded={open}
        aria-controls="comparison"
        onClick={() => toggle(!open)}
      >
        Сравнить тарифы <Plus size={19} />
      </button>
      <div id="comparison" hidden={!open}>
        <table>
          <caption>Состав за месяц. Нажмите на услугу для пояснения.</caption>
          <thead>
            <tr>
              <th>Тариф</th>
              {tariffs.map((t) => (
                <th key={t.name}>{t.name}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>В месяц</th>
              {tariffs.map((t) => (
                <td key={t.name}>{rubles(t.price)}</td>
              ))}
            </tr>
          </tbody>
          {comparison.map(([title, value, hint], i) => (
            <tbody key={title}>
              <tr>
                <th scope="row">
                  <button
                    onClick={() => explain(current === i ? -1 : i)}
                    aria-expanded={current === i}
                  >
                    {title}
                    <Plus size={13} />
                  </button>
                </th>
                {tariffs.map((t) => (
                  <td key={t.name}>{value(t)}</td>
                ))}
              </tr>
              {current === i && (
                <tr>
                  <td colSpan={4}>{hint}</td>
                </tr>
              )}
            </tbody>
          ))}
        </table>
      </div>
    </div>
  );
}
export function Pricing({
  choose,
  apply,
}: {
  choose: (s: string) => void;
  apply: (v: number[], p: string, platform?: Platform) => void;
}) {
  return (
    <section id="pricing" className="chapter section-shell">
      <div data-reveal>
        <span className="kicker">05 / Тарифы</span>
        <h2>
          <span>Форматы</span> <span>сотрудничества.</span>
        </h2>
      </div>
      <div className="plans">
        {tariffs.map((t, i) => {
          const label = (
            <>
              {t.button}
              <ArrowUpRight size={17} />
            </>
          );
          const style = "button " + (t.featured ? "primary" : "outline");
          return (
            <article
              key={t.name}
              data-plan={t.name}
              data-featured={t.featured}
              data-reveal
            >
              <div className="planHead">
                <h3>{t.name}</h3>
                {t.badge && <span>{t.badge}</span>}
              </div>
              <Products stage={i} />
              <div className="planPrice">
                {rubles(t.price)} {!t.trial && <small>/ месяц</small>}
              </div>
              <h4>{t.title}</h4>
              <p>{t.description}</p>
              <ul className="includes">
                {t.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <p className="planTerms">
                {t.trial
                  ? "Только в первый месяц, без повторного подключения. Площадку подберём с учётом специфики бизнеса и согласуем с вами. После TRIAL вы сами решаете, продолжать ли работу на START или BUSINESS."
                  : "Срок сотрудничества не ограничен."}
              </p>
              <button className={style} onClick={() => choose(t.name)}>
                {label}
              </button>
            </article>
          );
        })}
      </div>
      <p className="limits">
        Сразу начать сотрудничество можно с любого тарифа. Пробный месяц не
        является обязательным.
      </p>
      <Compare />
      <aside className="transparency" data-reveal>
        <div>
          <h3>Прозрачные условия сотрудничества</h3>
          <p>
            Указанная стоимость включает работу агентства. Рекламный бюджет
            определяется индивидуально и оплачивается отдельно.
          </p>
          <p>Дополнительно оплачиваются</p>
          <ul className="includes">
            <li>Бюджет рекламных площадок</li>
            <li>Гонорары блогеров</li>
            <li>Разработка сайта с нуля</li>
            <li>Доработки сайта сверх условий выбранного тарифа</li>
            <li>
              Дополнительные услуги сторонних исполнителей после согласования
            </li>
          </ul>
        </div>
        <div>
          <h3>Как мы работаем с рисками?</h3>
          <p>
            Любые инвестиции в рекламу связаны с определёнными рисками. Мы не
            гарантируем конкретное количество продаж или заявок.
          </p>
          <p>
            До заключения договора и оплаты услуг вы получите подробный план
            продвижения на 1–2 месяца. Все рекламные расходы и ключевые решения
            согласуем с вами заранее.
          </p>
          <p>
            Количество интеграций и переговоров указано в виде максимальных
            месячных лимитов. Фактический объём зависит от согласованного
            рекламного бюджета и доступности партнёров.
          </p>
          <p>
            Переговоры о коллаборациях не гарантируют заключение партнёрства.
          </p>
        </div>
      </aside>
      <BudgetModel apply={apply} />
    </section>
  );
}
