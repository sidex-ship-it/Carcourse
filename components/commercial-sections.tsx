"use client";
import { useState } from "react";
import dynamic from "next/dynamic";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { agency, tariffs } from "@/config/agency";
import { rubles, telegramUrl } from "@/lib/brief";
import { Studio } from "./studio";
import { useScene } from "@/lib/use-scene";
const BudgetModel = dynamic(() =>
  import("./budget-model").then((m) => m.BudgetModel),
);
const Funnel = dynamic(() => import("./funnel").then((m) => m.Funnel));

function Blocks({ stage }: { stage: number }) {
  const count = [1, 3, 7][stage];
  return (
    <svg className="planObject" viewBox="0 -6 160 104" aria-hidden="true">
      <Studio id={"block" + stage} />
      <ellipse
        cx="80"
        cy={stage === 0 ? 70 : stage === 1 ? 79 : 88}
        rx={stage === 0 ? 37 : stage === 1 ? 61 : 80}
        ry="8"
        fill={`url(#block${stage}ground)`}
      />
      <defs>
        <linearGradient id={"cube" + stage} x1="0" x2="1" y1=".1" y2=".6">
          <stop stopColor="#88baff" />
          <stop offset=".22" stopColor="#537cff" />
          <stop offset=".8" stopColor="#1c39ee" />
          <stop offset="1" stopColor="#0d27c9" />
        </linearGradient>
      </defs>
      {Array.from({ length: count }, (_, i) => {
        const [x, y] = [
          [80, 25],
          [54, 39],
          [106, 39],
          [28, 52],
          [132, 52],
          [80, 52],
          [80, 1],
        ][i];
        const offset = stage === 0 ? 0 : stage === 1 ? -6 : -5;
        return (
          <g
            key={i}
            transform={`translate(${x} ${y + offset})`}
            style={{ animationDelay: 90 + i * 55 + "ms" }}
          >
            <path
              d="M-23 13L0 23L23 13V34Q23 37 21 38L3 47Q0 49 -3 47L-21 38Q-23 37 -23 34Z"
              fill={`url(#cube${stage})`}
            />
            <path
              d="M0 24V48L21 38Q23 37 23 34V13Z"
              fill="#06157b"
              opacity=".8"
            />
            <path
              d="M-21 10L-3 1Q0 -0.5 3 1L21 10Q25 12 21 14L3 23Q0 24.5 -3 23L-21 14Q-25 12 -21 10Z"
              fill={`url(#block${stage}enamel)`}
              stroke="#baddff"
              strokeWidth=".8"
            />
            <path
              d="M-22 17L0 28L22 17M0 25V46"
              stroke="#c6eaff"
              strokeWidth=".78"
              opacity=".75"
              fill="none"
            />
            <path
              d="M-22 33L0 44L22 33"
              stroke="#040d82"
              opacity=".5"
              fill="none"
            />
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
      <Studio id="graph" />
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
            data-selected={i === index}
          >
            <ellipse cy="2" rx="62" ry="22" fill="url(#graphground)" />
            <path
              d={`M-49 0V-${height}h98V0A49 19 0 0 1 -49 0Z`}
              fill={index === i ? "url(#graphblue)" : "url(#graphsilver)"}
            />
            <path
              d={`M-49 0V-${height}h98V0A49 19 0 0 1 -49 0Z`}
              fill="url(#graphdepth)"
              opacity=".55"
            />
            <path
              d="M-49 -4 A49 19 0 0 0 49 -4"
              stroke="white"
              opacity=".65"
              fill="none"
            />
            <path
              d={`M-49 ${4 - height}a49 21 0 0 0 98 0`}
              stroke="white"
              opacity=".58"
              fill="none"
            />
            <ellipse
              rx="49"
              ry="21"
              cy={-height}
              fill={index === i ? "url(#graphenamel)" : "url(#graphsatin)"}
              stroke="#fff"
              strokeWidth="1.5"
            />
            <ellipse
              rx="44"
              ry="18.2"
              cy={-height}
              fill="none"
              stroke="#f8fcff"
              opacity=".9"
            />
            <ellipse
              rx="42"
              ry="17.3"
              cy={-height}
              fill={index === i ? "#253eff" : "#f5f8ff"}
              opacity=".62"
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
