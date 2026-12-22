"use client";
import { useState } from "react";
import { rubles } from "@/lib/brief";

import { channels } from "@/lib/model-data";
import { Funnel } from "./funnel";
const metrics = [
  ["Выполненные работы и распределение бюджета", "01"],
  ["Охват, показы, переходы и стоимость клика", "02"],
  ["Заявки и стоимость привлечения, если есть данные", "03"],
  ["Эффективность каждого рекламного канала", "04"],
  ["Выводы и рекомендации на следующий месяц", "05"],
];
const number = new Intl.NumberFormat("ru-RU");
export function Report() {
  const [active, select] = useState(0);
  const data = channels[active];
  const total = channels.reduce((sum, c) => sum + c.spend, 0);
  return (
    <section id="analytics" className="section-shell chapter">
      <div className="spread">
        <div data-reveal>
          <span className="kicker">04 / Прозрачность и аналитика</span>
          <h2>
            <span>Вы знаете,</span> <span>за что платите.</span>
          </h2>
          <p className="lead">
            В конце каждого месяца вы получаете презентацию о проделанной
            работе.
          </p>
          <ul className="includes">
            {metrics.map(([line, id]) => (
              <li key={id}>{line}</li>
            ))}
          </ul>
        </div>
        <figure className="report" data-reveal>
          <figcaption>
            Пример отчёта за месяц <span>Условные данные</span>
          </figcaption>
          <div className="reportTabs">
            {channels.map((c, i) => (
              <button
                key={c.name}
                aria-pressed={active === i}
                onClick={() => select(i)}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            <div className="share">
              <div>
                Доля бюджета
                <strong key={active}>{(data.spend / total) * 100}%</strong>
                {rubles(data.spend)} из {rubles(total)}
              </div>
              <svg viewBox="0 0 120 120" aria-hidden="true">
                <g fill="none" strokeWidth="14" transform="rotate(-90 60 60)">
                  <circle cx="60" cy="60" r="51" stroke="#e2e2e0" />
                  <circle
                    cx="60"
                    cy="60"
                    r="51"
                    stroke="currentColor"
                    pathLength="100"
                    strokeDasharray="100"
                    strokeDashoffset={100 - (data.spend / total) * 100}
                  />
                </g>
                <circle
                  cx="60"
                  cy="60"
                  r="51"
                  fill="none"
                  stroke="white"
                  strokeWidth="16"
                  pathLength="100"
                  strokeDasharray=".22 1.78"
                />
              </svg>
            </div>
            <dl>
              {[
                ["Охват", number.format(data.reach)],
                ["Показы", number.format(data.views)],
                ["Переходы", number.format(data.clicks)],
                ["Стоимость клика", rubles(data.spend / data.clicks)],
                ["Заявки", data.leads],
                ["Стоимость заявки", rubles(data.spend / data.leads)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </figure>
      </div>
      <Funnel channel={active} onChannel={select} />
    </section>
  );
}
