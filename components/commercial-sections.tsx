"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, Plus } from "lucide-react";
import { tariffs } from "@/config/agency";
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
const comparison = [
  [
    "Стратегия",
    "Базовая",
    "Полная",
    "Полная",
    "Определяем аудитории, каналы, задачи и распределение расходов.",
  ],
  [
    "VK Реклама",
    "Да",
    "Да",
    "Да",
    "Настройка аудиторий и оптимизация кампаний.",
  ],
  ["Яндекс Директ", "—", "Да", "Да", "Поиск и рекламная сеть Яндекса."],
  [
    "Интеграции",
    "До 3",
    "До 7",
    "До 15",
    "Подбор авторов, переговоры, согласование и оценка размещений.",
  ],
  [
    "Переговоры",
    "—",
    "До 5",
    "До 15",
    "Максимальное число потенциальных партнёров за месяц. Для запуска нужно согласие обеих сторон.",
  ],
  [
    "Доработка сайта",
    "—",
    "—",
    "До 10 ч",
    "Создание сайта с нуля обсуждается отдельно.",
  ],
  [
    "Аналитика",
    "Да",
    "Да",
    "Да",
    "Разбор расходов и эффективности каналов с ежемесячной презентацией.",
  ],
  [
    "Созвоны",
    "∞",
    "∞",
    "∞",
    "Без ограничений по количеству, время согласуем заранее.",
  ],
  [
    "Срок",
    "1-й мес.",
    "Любой",
    "Любой",
    "START доступен только в первый месяц сотрудничества. Все лимиты указаны за один месяц.",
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
          {comparison.map(([title, a, b, c, hint], i) => (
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
                <td>{a}</td>
                <td>{b}</td>
                <td>{c}</td>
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
  apply: (v: number[], p: string) => void;
}) {
  return (
    <section id="pricing" className="chapter section-shell">
      <div data-reveal>
        <span className="kicker">06 / Тарифы</span>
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
          const style = "button " + (i === 1 ? "primary" : "outline");
          return (
            <article key={t.name} data-reveal>
              <div className="planHead">
                <h3>{t.name}</h3>
                {i === 1 && <span>Основной тариф</span>}
                {i === 0 && <span>Только первый месяц</span>}
              </div>
              <Products stage={i} />
              <div className="planPrice">
                {rubles(t.price)} <small>/ месяц</small>
              </div>
              <h4>{t.title}</h4>
              <p>{t.description}</p>
              <ul className="includes">
                {t.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <button className={style} onClick={() => choose(t.name)}>
                {label}
              </button>
            </article>
          );
        })}
      </div>
      <p className="limits">
        Количество интеграций и переговоров указано по верхней границе на месяц.
        Фактический объём зависит от согласованного рекламного бюджета.
      </p>
      <Compare />
      <aside className="transparency" data-reveal>
        <div>
          <h3>Что входит в стоимость?</h3>
          <p>
            Цены указаны за один месяц работы агентства. Отдельно оплачиваются
            рекламный бюджет, гонорары блогеров, создание сайта с нуля и
            доработки сверх тарифа.
          </p>
          <p>
            Рекламный бюджет определяем индивидуально и согласовываем с вами.
          </p>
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
        </div>
      </aside>
      <BudgetModel apply={apply} />
    </section>
  );
}
