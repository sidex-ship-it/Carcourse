"use client";
import { ArrowUpRight } from "lucide-react";
import { Studio, fixed } from "./studio";
import { useState } from "react";
import { tariffs, platforms, type Platform } from "@/config/agency";
import {
  rubles,
  expenses,
  maxExpense,
  track,
  budgetBreakdown,
  expenseAllowed,
} from "@/lib/brief";
import { rate } from "@/lib/model-data";
import { ModelView, type Pose } from "./model-view";

const palette = ["#2a40ea", "#8398f8", "#353e60", "#b1b8c6", "#d9deed"];
const tau = Math.PI * 2;
const outer = 214,
  inner = 112,
  depth = 94;

function Ring({
  yaw,
  pitch,
  values,
  active,
}: Pose & { values: number[]; active: number }) {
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
  const sum = values.reduce((a, b) => a + b, 0);
  const pieces = values
    .map((v, id) => {
      const before = values.slice(0, id).reduce((a, b) => a + b, 0);
      const a = yaw + (tau * before) / sum;
      return { a, b: a + (tau * v) / sum, id };
    })
    .filter((p) => p.b > p.a)
    .map((p) => ({ ...p, mid: (p.a + p.b) / 2 }))
    .sort((a, b) => Math.sin(a.mid) - Math.sin(b.mid));
  return (
    <>
      <Studio id="cost" />
      <ellipse
        cx="280"
        cy={240 + h / 2}
        rx="265"
        ry={outer * s + 22}
        fill="url(#costground)"
      />
      {pieces.map(({ a, b, mid, id }) => {
        const gap = pieces.length > 1 ? 12 : 0;
        const x = 280 + gap * Math.cos(mid),
          y = 222 - h / 2 + gap * s * Math.sin(mid);
        const cuts = [a];
        for (let k = Math.floor(a / Math.PI) + 1; k * Math.PI < b; k++)
          cuts.push(k * Math.PI);
        cuts.push(b);
        const metal = palette[id];
        return (
          <g
            key={id}
            data-part={id}
            transform={`translate(${fixed(x)} ${fixed(y)})`}
          >
            <g
              className="sector"
              style={{
                animationDelay: id * 75 + "ms",
                transform: active === id ? "translateY(-13px)" : "none",
              }}
            >
              {pieces.length > 1 &&
                [a, b].map((t, j) => (
                  <path
                    key={j}
                    d={`M ${point(inner, t)}L ${point(outer, t)}L ${point(outer, t, h)}L ${point(inner, t, h)}Z`}
                    fill={metal}
                  />
                ))}
              {cuts
                .slice(1)
                .map((end, j) => ({ end, start: cuts[j] }))
                .sort(
                  (left, right) =>
                    Math.sin((left.start + left.end) / 2) -
                    Math.sin((right.start + right.end) / 2),
                )
                .map(({ end, start }, j) => {
                  const r = Math.sin((start + end) / 2) > 0 ? outer : inner;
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
                      <path
                        d={path}
                        fill="url(#costdepth)"
                        opacity={r === inner ? 0.96 : 0.61}
                      />
                      {r === inner && (
                        <path d={path} fill="#071029" opacity=".34" />
                      )}
                      {r === outer && (
                        <path
                          d={
                            "M " +
                            point(r, start, h - 14) +
                            arc(r, start, end, h - 14)
                          }
                          fill="none"
                          stroke="#030838"
                          strokeWidth="4"
                          opacity=".25"
                        />
                      )}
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
                fill={metal}
                stroke="#fff"
                strokeWidth="1.6"
              />
              <path
                d={face(a, b, outer - 4, inner + 4)}
                fill={id === 4 ? "url(#costsatin)" : "url(#costenamel)"}
                opacity={id === 4 ? 0.65 : 0.12}
              />
            </g>
          </g>
        );
      })}
    </>
  );
}

const initial = ["35000", "30000", "25000", "10000"];
export function BudgetModel({
  apply,
}: {
  apply: (budget: number[], plan: string, platform?: Platform) => void;
}) {
  const [fields, edit] = useState(initial);
  const [active, pick] = useState(0);
  const [tariff, setTariff] = useState(tariffs[1]);
  const [platform, setPlatform] = useState<Platform>();
  const { trial } = tariff;
  const { inputs, invalid, amounts, ad } = budgetBreakdown(
    fields,
    trial,
    platform,
  );
  const valid = !invalid.some(Boolean);
  const needsPlatform = trial && !platform;
  const sum = ad + tariff.price;
  const values = [...amounts, tariff.price];
  const current = values[active] ? active : 4;
  function update(index: number, value: string) {
    edit(fields.map((f, i) => (i === index ? value.replace(/\s/g, "") : f)));
    pick(index);
  }
  return (
    <article className="modelBlock estimate" id="budget" data-reveal>
      <div className="modelHeading">
        <span className="kicker">Конструктор бюджета</span>
        <h3>Бюджет на месяц.</h3>
        <p>
          Выберите тариф и распределите рекламный бюджет. Ползунки и поля ввода
          связаны. Доли считаются от всех расходов за месяц.
        </p>
      </div>
      <div className="modelGraphic" data-reveal>
        {valid ? (
          <>
            <ModelView
              name="Структура расходов"
              home={{ yaw: -0.76, pitch: 0.6 }}
              range={[0.24, 0.82]}
              onPick={pick}
            >
              {(pose) => <Ring {...pose} values={values} active={current} />}
            </ModelView>
            <p className="expense-detail">
              {[...expenses, "Услуги агентства"][current]} ·{" "}
              {rubles(values[current])} · {rate(values[current], sum)}
            </p>
          </>
        ) : (
          <div className="pausedPlot">Проверьте суммы для расчёта.</div>
        )}
      </div>
      <div className="modelBody" data-reveal>
        <div className="switches" role="group" aria-label="Тариф для расчёта">
          {tariffs.map((t) => (
            <button
              key={t.name}
              aria-pressed={t.name === tariff.name}
              onClick={() => {
                setTariff(t);
                track("tariff_selected", t.name);
              }}
            >
              {t.name}
            </button>
          ))}
        </div>
        {trial && (
          <>
            <p>
              TRIAL доступен только в первый месяц. Выберите одну рекламную
              площадку для расчёта.
            </p>
            <div
              className="switches trialChoice"
              role="group"
              aria-label="Площадка TRIAL"
            >
              {platforms.map((name, i) => (
                <button
                  key={name}
                  aria-pressed={platform === name}
                  onClick={() => {
                    setPlatform(name);
                    pick(i);
                  }}
                >
                  {name}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="expenses">
          {expenses.map((label, i) => {
            const disabled = !expenseAllowed(i, trial, platform);
            return (
              <div
                key={i}
                className="budgetRow"
                data-active={current === i}
                data-disabled={disabled}
              >
                <label htmlFor={"expense" + i}>
                  <i style={{ background: palette[i] }} />
                  {label}
                </label>
                <span>{valid ? rate(amounts[i], sum) : "—"}</span>
                <input
                  id={"expense" + i}
                  aria-label={label + ", ₽"}
                  inputMode="numeric"
                  disabled={disabled}
                  value={inputs[i]}
                  aria-invalid={invalid[i]}
                  onFocus={(e) => {
                    pick(i);
                    e.target.select();
                  }}
                  onChange={(e) => update(i, e.target.value)}
                />
                <input
                  type="range"
                  min="0"
                  max={Math.max(500000, amounts[i])}
                  step="1"
                  disabled={disabled}
                  aria-label={label + " — ползунок"}
                  value={amounts[i]}
                  onChange={(e) => update(i, e.target.value)}
                />
              </div>
            );
          })}
          <button
            className="fee"
            aria-pressed={current === 4}
            onClick={() => pick(4)}
          >
            <i style={{ background: palette[4] }} />
            Услуги агентства{" "}
            <span>{valid ? rate(tariff.price, sum) : "—"}</span>{" "}
            <b>{rubles(tariff.price)}</b>
          </button>
        </div>
        {valid ? (
          <div aria-live="polite">
            <div className="adTotal">
              Расходы на продвижение <b>{rubles(ad)}</b>
            </div>
            <div className="estimateTotal">
              {needsPlatform ? (
                "Выберите площадку"
              ) : (
                <>
                  Всего за месяц <b>{rubles(sum)}</b>
                </>
              )}
            </div>
          </div>
        ) : (
          <p role="alert">
            Введите в каждом поле целую сумму от 0 до {rubles(maxExpense)}.
          </p>
        )}
        <p>
          В сумму входят услуги агентства, расходы на площадки, гонорары
          блогеров и резерв. Дополнительные работы по сайту и услуги сторонних
          исполнителей рассчитываются отдельно.
        </p>
        <button
          className="button primary"
          disabled={!valid || needsPlatform}
          onClick={() =>
            valid &&
            !needsPlatform &&
            apply(amounts, tariff.name, trial ? platform : undefined)
          }
        >
          Обсудить этот бюджет <ArrowUpRight size={17} />
        </button>
        <button
          className="resetBudget"
          onClick={() => {
            edit(initial);
            setPlatform(undefined);
            pick(0);
            setTariff(tariffs[1]);
          }}
        >
          Сбросить расчёт
        </button>
      </div>
    </article>
  );
}
