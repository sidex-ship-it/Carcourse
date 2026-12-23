"use client";
import { ArrowUpRight } from "lucide-react";
import { useState } from "react";
import { tariffs } from "@/config/agency";
import { rubles } from "@/lib/brief";
import { budgetData } from "@/lib/model-data";
import { ModelView, type Pose } from "./model-view";

const tau = Math.PI * 2;
const outer = 214,
  inner = 112,
  depth = 94;
const fixed = (n: number) => Math.round(n * 100) / 100;
function Ring({
  yaw,
  pitch,
  share,
  active,
}: Pose & { share: number; active: number }) {
  const s = Math.sin(pitch),
    c = Math.cos(pitch),
    h = depth * c;
  function point(r: number, a: number, y = 0) {
    return fixed(r * Math.cos(a)) + " " + fixed(r * Math.sin(a) * s + y);
  }
  function arc(r: number, a: number, b: number, y = 0) {
    const cmd = `A ${r} ${fixed(r * s)} 0 0 ${b > a ? 1 : 0} `;
    return cmd + point(r, (a + b) / 2, y) + " " + cmd + point(r, b, y);
  }
  function face(a: number, b: number, r: number, k: number) {
    return (
      "M " +
      point(r, a) +
      arc(r, a, b) +
      "L " +
      point(k, b) +
      arc(k, b, a) +
      "Z"
    );
  }
  // Split the projected cylinder at the two silhouettes. Only its near outer
  // wall and far inner wall are visible from above.
  const pieces = [
    { a: yaw, b: yaw + share * tau, id: 0 },
    { a: yaw + share * tau, b: yaw + tau, id: 1 },
  ]
    .filter((p) => p.b > p.a)
    .map((p) => ({ ...p, mid: (p.a + p.b) / 2 }))
    .sort((a, b) => Math.sin(a.mid) - Math.sin(b.mid));
  return (
    <>
      <defs>
        {[
          [
            "#050c65",
            "#235bff",
            "#84beff",
            "#1939e9",
            "#050b74",
            "#081dbd",
            "#325bff",
            "#040b74",
            "#2545df",
          ],
          [
            "#6e7796",
            "#cfdbef",
            "#fff",
            "#969eb5",
            "#677187",
            "#b1b8cf",
            "#eef4ff",
            "#687492",
            "#abb8ca",
          ],
          [
            "#172ad7",
            "#2952ff",
            "#8bbdff",
            "#3057ff",
            "#1229d7",
            "#183dfd",
            "#789dff",
            "#2f57ff",
            "#161fbf",
          ],
          [
            "#8b97b1",
            "#e4e9f4",
            "#ffffff",
            "#c3cddf",
            "#b8c2d7",
            "#dfe7fb",
            "#edf1ff",
            "#b0bdd2",
            "#8a97aa",
          ],
        ].map((stops, id) => (
          <linearGradient
            key={id}
            id={"ring" + id}
            x1={-outer}
            x2={outer}
            y1={id < 2 ? 0 : -95}
            y2={id < 2 ? 0 : 115}
            gradientUnits="userSpaceOnUse"
          >
            {stops.map((color, i) => (
              <stop key={i} offset={i / (stops.length - 1)} stopColor={color} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="ringGround">
          <stop stopColor="#0d1549" stopOpacity=".33" />
          <stop offset="1" stopColor="#0d1549" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="280"
        cy={240 + h / 2}
        rx="265"
        ry={outer * s + 22}
        fill="url(#ringGround)"
      />
      {pieces.map(({ a, b, mid, id }) => {
        const gap = pieces.length > 1 ? 12 : 0;
        const x = 280 + gap * Math.cos(mid),
          y = 222 - h / 2 + gap * s * Math.sin(mid);
        const cuts = [a];
        for (let k = Math.floor(a / Math.PI) + 1; k * Math.PI < b; k++)
          cuts.push(k * Math.PI);
        cuts.push(b);
        const metal = `url(#ring${id})`;
        const tickCount = Math.floor((160 * (b - a)) / tau);
        return (
          <g
            key={id}
            data-part={id}
            transform={`translate(${fixed(x)} ${fixed(y)})`}
          >
            <g
              className="sector"
              style={{
                transform: active === id ? "translateY(-13px)" : "none",
              }}
            >
              {pieces.length > 1 &&
                [a, b].map((t, j) => (
                  <path
                    key={j}
                    d={`M ${point(inner, t)}L ${point(outer, t)}L ${point(outer, t, h)}L ${point(inner, t, h)}Z`}
                    fill={id ? "#8b96ae" : "#0c1799"}
                  />
                ))}
              {cuts.slice(1).map((end, j) => {
                const start = cuts[j],
                  r = Math.sin((start + end) / 2) > 0 ? outer : inner;
                const path =
                  "M " +
                  point(r, start) +
                  arc(r, start, end) +
                  "L " +
                  point(r, end, h) +
                  arc(r, end, start, h) +
                  "Z";
                return (
                  <g key={j}>
                    <path d={path} fill={metal} />
                    {r === inner && <path d={path} opacity=".35" />}
                    {[4, h - 9, h - 5].map((d) => (
                      <path
                        key={d}
                        d={"M " + point(r, start, d) + arc(r, start, end, d)}
                        fill="none"
                        stroke="#fff"
                        opacity=".58"
                      />
                    ))}
                  </g>
                );
              })}
              <path
                d={face(a, b, outer, inner)}
                fill={`url(#ring${id + 2})`}
                stroke="#fff"
                strokeWidth="1.6"
              />
              <path
                d={face(a, b, outer - 6, inner + 6)}
                fill="none"
                stroke="#fff"
                opacity=".45"
              />
              <path
                d={Array.from({ length: tickCount }, (_, j) => {
                  const t = a + ((b - a) * (j + 0.5)) / tickCount;
                  return (
                    "M" +
                    point(outer - 11, t) +
                    "L" +
                    point(j % 5 === 0 ? outer - 34 : outer - 22, t)
                  );
                }).join("")}
                fill="none"
                stroke={id ? "#566488" : "white"}
                opacity=".8"
                strokeWidth="1.5"
              />
            </g>
          </g>
        );
      })}
    </>
  );
}

const example = 100000;
export function BudgetModel({
  apply,
}: {
  apply: (budget: number, plan: string) => void;
}) {
  const [input, edit] = useState(String(example));
  const [active, pick] = useState(0);
  const [tariff, setTariff] = useState(tariffs[1]);
  const fee = tariff.price;
  const value = budgetData(input, fee);
  return (
    <article className="modelBlock estimate" id="budget" data-reveal>
      <div className="modelHeading">
        <span className="kicker">Калькулятор тарифа</span>
        <h3>Бюджет на месяц.</h3>
        <p>
          Меняйте сумму на рекламу и смотрите, как меняется доля каждой статьи
          расходов.
        </p>
      </div>
      <div className="modelGraphic">
        {value ? (
          <ModelView
            name="Структура расходов"
            home={{ yaw: -0.76, pitch: 0.6 }}
            range={[0.24, 0.82]}
            onPick={pick}
          >
            {(pose) => <Ring {...pose} share={value.share} active={active} />}
          </ModelView>
        ) : (
          <div className="pausedPlot">Укажите сумму для расчёта.</div>
        )}
        <p>Выберите сектор или строку, чтобы увидеть детали.</p>
      </div>
      <div className="modelBody">
        <div className="switches" role="group" aria-label="Тариф для расчёта">
          {tariffs.map((t) => (
            <button
              key={t.name}
              aria-pressed={t.name === tariff.name}
              onClick={() => setTariff(t)}
            >
              {t.name}
            </button>
          ))}
        </div>
        {tariff.name === "START" && (
          <p>Только в первый месяц сотрудничества.</p>
        )}
        <label htmlFor="planBudget">Рекламный бюджет в месяц, ₽</label>
        <div className="amount">
          <input
            id="planBudget"
            value={input}
            inputMode="numeric"
            autoComplete="off"
            aria-invalid={!value}
            aria-describedby={value ? "amount-hint" : "amount-error"}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              edit(e.target.value.replace(/\s/g, ""));
              pick(0);
            }}
          />
          <button
            onClick={() => {
              edit(String(example));
              pick(0);
            }}
          >
            Сбросить
          </button>
        </div>
        <p id="amount-hint">
          {input === String(example)
            ? "Для примера взяли " + rubles(example) + ". "
            : ""}
          Сумму на рекламу определяете вы.
        </p>
        {value ? (
          <div aria-live="polite">
            {["Реклама", "Услуги агентства"].map((item, i) => (
              <button
                key={item}
                className="expense"
                aria-pressed={i === active}
                onClick={() => pick(i)}
              >
                <span>{item}</span>
                <span>{value.percentages[i]}</span>
                <b>{rubles(i ? fee : value.ad)}</b>
              </button>
            ))}
            <p className="expense-detail">
              {active === 0
                ? "Бюджет рекламных площадок. Гонорары блогеров в расчёт не входят."
                : "Стоимость услуг на выбранном тарифе. Гонорары блогеров и работы сверх тарифа оплачиваются отдельно."}
            </p>
            <div className="estimateTotal">
              Услуги и реклама <b>{rubles(value.sum)}</b>
            </div>
          </div>
        ) : (
          <p role="alert" id="amount-error">
            Введите целую сумму от 0 до 999 999 999 ₽.
          </p>
        )}
        <button
          className="button primary"
          disabled={!value}
          onClick={() => {
            if (value) apply(value.ad, tariff.name);
          }}
        >
          Перенести расчёт в бриф <ArrowUpRight size={17} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
