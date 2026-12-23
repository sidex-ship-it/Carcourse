"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { agency, tariffs } from "@/config/agency";
import { rubles, telegramUrl } from "@/lib/brief";
import { useScene } from "@/lib/use-scene";
const BudgetModel = dynamic(() =>
  import("./budget-model").then((m) => m.BudgetModel),
);
const Funnel = dynamic(() => import("./funnel").then((m) => m.Funnel));

function Blocks({ stage }: { stage: number }) {
  const count = [1, 3, 7][stage];
  return (
    <svg className="planObject" viewBox="0 0 160 94" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const [x, y] = [
          [80, 28],
          [54, 41],
          [106, 41],
          [28, 54],
          [132, 54],
          [80, 54],
          [80, 3],
        ][i];
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <path d="M-23 12L0 0 23 12 0 24Z" fill="#9dbaff" />
            <path d="M-23 12L0 24V49L-23 37Z" fill="#3454ff" />
            <path d="M23 12L0 24V49L23 37Z" fill="#10229b" />
          </g>
        );
      })}
    </svg>
  );
}
export function Pricing({
  choose,
  apply,
}: {
  choose: (s: string) => void;
  apply: (v: number, p: string) => void;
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
          const href = telegramUrl(agency.telegram.username, t.name);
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
              <Blocks stage={i} />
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
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={style}
                >
                  {label}
                </a>
              ) : (
                <button className={style} onClick={() => choose(t.name)}>
                  {label}
                </button>
              )}
            </article>
          );
        })}
      </div>
      <p className="limits">
        Количество интеграций и переговоров указано по верхней границе на месяц.
        Фактический объём зависит от согласованного рекламного бюджета.
      </p>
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

const slides = [
  {
    title: "Работы и бюджет",
    lines: [
      "Выполненные работы по каждому направлению.",
      "Распределение бюджета между площадками и размещениями.",
    ],
  },
  {
    title: "Реклама и партнёрства",
    lines: [
      "Показы, охваты, переходы и стоимость клика.",
      "Результаты интеграций с блогерами.",
      "Статус переговоров с брендами.",
    ],
  },
  {
    title: "Итоги и план",
    lines: [
      "Заявки и продажи при наличии данных.",
      "Выводы по каналам и рекомендации на следующий месяц.",
    ],
  },
];
function Performance({
  progress,
  index,
  onClick,
}: {
  progress: number;
  index: number;
  onClick: (i: number) => void;
}) {
  return (
    <svg
      viewBox="0 0 400 205"
      className="performance"
      aria-label="Три раздела презентации"
      role="img"
    >
      <defs>
        <linearGradient id="graphBody">
          <stop stopColor="#0b2bd0" />
          <stop offset=".37" stopColor="#547bff" />
          <stop offset=".85" stopColor="#172bbb" />
          <stop offset="1" stopColor="#081d96" />
        </linearGradient>
        <linearGradient id="graphGray">
          <stop stopColor="#8c96a9" />
          <stop offset=".3" stopColor="#dfe4f2" />
          <stop offset=".9" stopColor="#919bb1" />
          <stop offset="1" stopColor="#5c6986" />
        </linearGradient>
      </defs>
      {slides.map(({ title }, i) => {
        const height =
          (55 + 42 * i) *
          Math.min(1, 0.32 + Math.max(0, progress * 2.7 - 0.64 * i));
        return (
          <g
            key={title}
            transform={`translate(${83 + i * 117} 178)`}
            onClick={() => onClick(i)}
            className="graphBar"
          >
            <path
              d={`M-49 0V-${height}h98V0Q49 22 0 22T-49 0`}
              fill={index === i ? "url(#graphBody)" : "url(#graphGray)"}
            />
            <ellipse
              rx="49"
              ry="21"
              cy={-height}
              fill={index === i ? "#7396ff" : "#e6ecfa"}
              stroke="#fff"
            />
            <ellipse
              rx="44"
              ry="17"
              cy={-height}
              fill="none"
              stroke="#fff"
              opacity=".6"
            />
            <text
              y={-height + 4}
              textAnchor="middle"
              fill={i === index ? "white" : "#273a65"}
              fontWeight="600"
              fontSize="13"
            >
              0{i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
export function Report() {
  const { ref, progress, reduced, compact } = useScene("slides");
  const auto = reduced ? 0 : Math.min(2, Math.floor(progress * 3));
  const [manual, set] = useState<{ index: number; step: number } | null>(null);
  const index = manual?.step === auto ? manual.index : auto;
  const select = (index: number) => set({ index, step: auto });
  const slide = slides[index];
  return (
    <section id="analytics" className="section-shell chapter">
      <div ref={ref} className="reportTrack">
        <div className="spread reportFrame">
          <div data-reveal>
            <span className="kicker">06 / Ежемесячная отчётность</span>
            <h2>
              <span>Вы видите</span> <span>результат</span>{" "}
              <span>нашей работы.</span>
            </h2>
            <p className="lead">
              В конце каждого месяца вы получаете презентацию с результатами,
              расходами и планом следующих шагов.
            </p>
          </div>
          <figure className="report deck" data-reveal>
            <figcaption>
              Пример отчёта <span>Состав презентации · 0{index + 1} / 03</span>
            </figcaption>
            <Performance
              progress={compact ? 1 : progress}
              index={index}
              onClick={select}
            />
            <div aria-live="polite" className="slideText">
              <div key={index}>
                <h3>{slide.title}</h3>
                <ul>
                  {slide.lines.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="pager">
              <button
                aria-label="Предыдущий слайд"
                onClick={() => select((index + 2) % 3)}
              >
                <ArrowLeft size={20} />
              </button>
              {slides.map((slide, i) => (
                <button
                  key={i}
                  aria-label={slide.title}
                  aria-pressed={i === index}
                  onClick={() => select(i)}
                >
                  0{i + 1}
                </button>
              ))}
              <button
                aria-label="Следующий слайд"
                onClick={() => select((index + 1) % 3)}
              >
                <ArrowRight size={20} />
              </button>
            </div>
          </figure>
        </div>
      </div>
      <Funnel />
    </section>
  );
}
