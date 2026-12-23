"use client";
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  ArrowRight,
  Maximize2,
  Minimize2,
  Printer,
  Plus,
} from "lucide-react";
import { rubles } from "@/lib/brief";
import { rate } from "@/lib/model-data";

const Funnel = dynamic(() => import("./funnel").then((m) => m.Funnel));
const rows = [
  {
    name: "VK Реклама",
    spend: 75000,
    views: 250000,
    clicks: 3000,
    leads: 90,
    detail:
      "Проверили аудитории по интересам. Отдельно показали рекламу посетителям карточки наушников.",
  },
  {
    name: "Яндекс Директ",
    spend: 90000,
    views: 100000,
    clicks: 3000,
    leads: 120,
    detail:
      "Разделили поисковые запросы по задачам. Исключили запросы о ремонте и запчастях.",
  },
  {
    name: "Инфлюенсеры",
    spend: 105000,
    views: 150000,
    clicks: 2100,
    leads: 42,
    detail:
      "Три обзора у авторов о технике и спорте. Переходы и заявки учитывали по отдельным ссылкам.",
  },
];
const sum = (key: "spend" | "clicks" | "leads" | "views") =>
  rows.reduce((s, r) => s + r[key], 0);
const budget = 300000,
  spent = sum("spend");
const num = (n: number) => n.toLocaleString("ru-RU");
const titles = [
  "Наушники в движении",
  "Результаты месяца",
  "Рекламный бюджет",
  ...rows.map((r) => r.name),
  "Переговоры с брендами",
  "Динамика заявок",
  "Выводы и рекомендации",
  "План следующего месяца",
];
const weeks = [45, 58, 66, sum("leads") - 169];
function Trend() {
  return (
    <svg
      viewBox="0 0 460 158"
      className="trend"
      role="img"
      aria-label={"Заявки по неделям — " + weeks.join(", ")}
    >
      {[0, 1, 2, 3].map((i) => (
        <path key={i} d={`M18 ${32 + i * 31}H445`} stroke="#d3d8e6" />
      ))}
      <polyline
        points={weeks
          .map((n, i) => 28 + 134 * i + "," + (138 - n * 1.25))
          .join(" ")}
        stroke="#2438E8"
        fill="none"
        strokeWidth="3"
      />
      {weeks.map((n, i) => (
        <g
          key={i}
          transform={`translate(${28 + 134 * i} 0)`}
          textAnchor="middle"
        >
          <circle r="5" cy={138 - n * 1.25} fill="#2438E8" />
          <text y={123 - n * 1.25} fontSize="16">
            {n}
          </text>
          <text y="151" fontSize="13">
            Нед. {i + 1}
          </text>
        </g>
      ))}
    </svg>
  );
}
function Data({ i }: { i: number }) {
  if (i === 0)
    return (
      <>
        <p>
          Продвижение беспроводных наушников
          <br />
          Итоги четырёх недель
        </p>
        <svg viewBox="0 0 440 150" className="coverArt" aria-hidden="true">
          {Array.from({ length: 16 }, (_, k) => (
            <ellipse
              key={k}
              pathLength="100"
              style={{ animationDelay: k * 32 + "ms" }}
              cx={110 + k * 15}
              cy="75"
              rx={106 - k * 3}
              ry="64"
              stroke="white"
              opacity={0.32 + k * 0.045}
              fill="none"
              transform={`rotate(-16 ${110 + k * 15} 75)`}
            />
          ))}
        </svg>
      </>
    );
  if (i === 1)
    return (
      <>
        <div className="reportMetric">{sum("leads")} заявки</div>
        <table>
          <thead>
            <tr>
              <th>Канал</th>
              <th>Показы</th>
              <th>Клики</th>
              <th>Заявки</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <td>{r.name}</td>
                <td>{num(r.views)}</td>
                <td>{num(r.clicks)}</td>
                <td>{r.leads}</td>
              </tr>
            ))}
            <tr>
              <td>Всего</td>
              <td>{num(sum("views"))}</td>
              <td>{num(sum("clicks"))}</td>
              <td>{sum("leads")}</td>
            </tr>
          </tbody>
        </table>
        <p>
          Затраты на заявку — {rubles(spent / sum("leads"))}. Продажи не
          учитывались.
        </p>
      </>
    );
  if (i === 2) {
    let offset = 0;
    const parts = [...rows, { name: "Резерв", spend: budget - spent }];
    return (
      <>
        <div className="reportMetric">{rubles(budget)}</div>
        <div className="reportShare">
          <svg
            viewBox="0 0 100 100"
            aria-label="Доли рекламного бюджета"
            role="img"
          >
            {parts.map((p, j) => {
              const pct = (p.spend * 100) / budget;
              const start = offset;
              offset += pct;
              return (
                <circle
                  key={j}
                  cx="50"
                  cy="50"
                  r="39"
                  fill="none"
                  strokeWidth="16"
                  stroke={["#2338e8", "#8e9dfd", "#182155", "#d2d6e2"][j]}
                  pathLength="100"
                  strokeDasharray={pct + " 100"}
                  strokeDashoffset={-start}
                  transform="rotate(-90 50 50)"
                />
              );
            })}
          </svg>
          <div>
            {parts.map((r) => (
              <p key={r.name}>
                {r.name} <b>{rate(r.spend, budget)}</b>
              </p>
            ))}
          </div>
        </div>
        <p>
          Израсходовано {rubles(spent)}. Остаток {rubles(budget - spent)} в
          расчёт эффективности не входит.
        </p>
      </>
    );
  }
  if (i < 6) {
    const r = rows[i - 3];
    return (
      <>
        <div className="reportMetric">{rubles(r.spend)}</div>
        <p>{r.detail}</p>
        <div className="metrics">
          {[
            ["Переходы", num(r.clicks)],
            ["Цена клика", rubles(r.spend / r.clicks)],
            ["Заявки", r.leads],
            ["Цена заявки", rubles(r.spend / r.leads)],
            ["Показы", num(r.views)],
            ["Клик → заявка", rate(r.leads, r.clicks)],
          ].map(([label, v]) => (
            <div key={label}>
              {label}
              <b>{v}</b>
            </div>
          ))}
        </div>
      </>
    );
  }
  if (i === 7)
    return (
      <>
        <div className="reportMetric">{sum("leads")} за 4 недели</div>
        <Trend />
        <p>
          Заявки из трёх каналов по неделям. Источник в примере — переход по
          рекламной ссылке.
        </p>
      </>
    );
  const lines =
    i === 6
      ? [
          ["Спортивная одежда", "Обсуждаем совместную съёмку для бегунов."],
          ["Аксессуары", "Отправили предложение о наборе с чехлом."],
          ["Фитнес-инвентарь", "Ждём ответа на первое письмо."],
        ]
      : i === 8
        ? [
            [
              "Поиск",
              "Самая низкая стоимость заявки — 750 ₽. Проверить дополнительные целевые запросы.",
            ],
            [
              "VK",
              "Клик дешевле всего — 25 ₽. Сопоставить заявки с покупками.",
            ],
            [
              "Блогеры",
              "Заявка стоит 2 500 ₽. До повторного размещения проверить качество переходов.",
            ],
          ]
        : [
            [
              "Неделя 1",
              "Сверить заявки с заказами, если бренд предоставит данные.",
            ],
            ["Неделя 2", "Согласовать расходы на новые поисковые запросы."],
            [
              "Неделя 3",
              "Проверить сегменты VK и обсудить условия коллаборации.",
            ],
            ["Неделя 4", "Сравнить каналы и предложить распределение бюджета."],
          ];
  return (
    <div className="decisions">
      {lines.map(([title, text]) => (
        <p key={title}>
          <b>{title}</b>
          {text}
        </p>
      ))}
      {i === 6 && <p>Пример статусов. Партнёрства не заключены.</p>}
    </div>
  );
}
function Slide({ i }: { i: number }) {
  return (
    <article className={"reportPage" + (i === 0 ? " front" : "")}>
      <div className="slideMeta">
        <b>Демонстрационный отчёт</b>
        <span>{String(i + 1).padStart(2, "0")} / 10</span>
      </div>
      <h3>{titles[i]}</h3>
      <Data i={i} />
    </article>
  );
}
export function Report() {
  const [i, set] = useState(0),
    [expanded, expand] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const swipe = useRef<number | null>(null);
  function move(n: number) {
    set((prev) => (prev + n + 10) % 10);
  }
  function deck(full: boolean) {
    return (
      <div
        className="presentation"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") move(-1);
          if (e.key === "ArrowRight") move(1);
        }}
        onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const delta = (swipe.current ?? 0) - e.changedTouches[0].clientX;
          if (Math.abs(delta) > 58) move(Math.sign(delta));
        }}
      >
        <div aria-live="polite">
          <Slide i={i} key={i} />
        </div>
        <div className="deckTools">
          <button aria-label="Предыдущий слайд" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          <select
            aria-label="Перейти к слайду"
            value={i}
            onChange={(e) => set(+e.target.value)}
          >
            {titles.map((t, j) => (
              <option value={j} key={j}>
                {j + 1}. {t}
              </option>
            ))}
          </select>
          <button aria-label="Следующий слайд" onClick={() => move(1)}>
            <ArrowRight />
          </button>
          <button
            aria-label={full ? "Свернуть" : "На весь экран"}
            onClick={() =>
              full ? dialog.current?.close() : dialog.current?.showModal()
            }
          >
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
      </div>
    );
  }
  return (
    <section id="analytics" className="section-shell chapter">
      <div className="spread">
        <div data-reveal>
          <span className="kicker">06 / Ежемесячная отчётность</span>
          <h2>
            <span>Вы видите</span> <span>результат</span>{" "}
            <span>нашей работы.</span>
          </h2>
          <p className="lead">
            В конце месяца показываем, что сделали, куда ушёл бюджет и что
            рекомендуем изменить. Здесь можно изучить пример презентации.
          </p>
          <button
            className="quiet-link printControl"
            onClick={() => window.print()}
          >
            Сохранить в PDF <Printer size={18} />
          </button>
        </div>
        <div data-reveal>{deck(false)}</div>
      </div>
      <dialog className="fullReport" ref={dialog} aria-label="Презентация">
        {deck(true)}
      </dialog>
      <div className="printReport">
        {titles.map((t, j) => (
          <Slide key={t} i={j} />
        ))}
      </div>
      <button
        className="toggleFunnel"
        aria-expanded={expanded}
        aria-controls="funnel-tool"
        onClick={() => expand(!expanded)}
      >
        Рассчитать воронку заявок <Plus />
      </button>
      <div id="funnel-tool" hidden={!expanded}>
        <Funnel />
      </div>
    </section>
  );
}
