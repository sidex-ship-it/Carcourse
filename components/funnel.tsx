"use client";
import { useState } from "react";
import { channels, stageNames, funnelData } from "@/lib/model-data";
import { ModelView, type Pose } from "./model-view";

const explanations = [
  [
    "Заявки от всех показов",
    "Показ учитывается при каждом появлении рекламы. Один человек может увидеть её несколько раз.",
  ],
  [
    "Доля переходов из показов",
    "Если объявление видят, но редко открывают, сравните разные предложения для одной аудитории.",
  ],
  [
    "Конверсия переходов в заявки",
    "Если переходы есть, а заявок мало, проверьте, совпадает ли предложение на сайте с рекламой и удобно ли заполнить форму.",
  ],
];
const arc = (r: number, s: number) => `a ${r} ${r * s} 0 0 0 ${2 * r} 0`;
function Layers({
  yaw,
  pitch,
  radii,
  active,
}: Pose & { radii: number[]; active: number }) {
  const s = Math.sin(pitch),
    c = Math.cos(pitch);
  const h = c * 84;
  const grooves = Array.from(
    { length: 78 },
    (_, i) => ((i * Math.PI) / 78 - (yaw % Math.PI) + Math.PI) % Math.PI,
  );
  return (
    <>
      <defs>
        <linearGradient
          id="glassBand"
          x1={0.12 * Math.sin(yaw)}
          x2={1 + 0.12 * Math.sin(yaw)}
        >
          {[
            "#081e9c",
            "#245dff",
            "#a1d6ff",
            "#426aff",
            "#1426c8",
            "#050f77",
            "#1936fa",
            "#629aff",
            "#1333d7",
            "#071698",
            "#6989ff",
          ].map((color, i) => (
            <stop key={i} offset={i / 10} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id="glassRim" x1="0" x2="1" y1="0" y2=".3">
          <stop stopColor="#cceeff" />
          <stop offset=".22" stopColor="#477cff" />
          <stop offset=".56" stopColor="#2139ed" />
          <stop offset=".88" stopColor="#79bdff" />
          <stop offset="1" stopColor="#284efb" />
        </linearGradient>
        <linearGradient id="glassInside">
          <stop stopColor="#1922c0" />
          <stop offset=".2" stopColor="#061254" />
          <stop offset=".7" stopColor="#0d2293" />
          <stop offset=".88" stopColor="#5682ff" />
          <stop offset="1" stopColor="#1926ca" />
        </linearGradient>
      </defs>
      {[2, 1, 0].map((i) => {
        const selected = active === i;
        const y = 232 + (i - 1) * 127 * c - h / 2;
        const a = radii[i],
          b = radii[i + 1];
        return (
          <g key={i} data-part={i} transform={`translate(280 ${y})`}>
            <g
              className="tier"
              style={{
                transform: selected ? "scale(1.055)" : "scale(1)",
                opacity: selected ? 1 : 0.82,
              }}
            >
              <path
                d={`M ${-a} 0 ${arc(a, s)} L ${b} ${h} a ${b} ${b * s} 0 0 1 ${-2 * b} 0 Z`}
                fill="url(#glassBand)"
                stroke="#345af2"
              />
              <g strokeWidth="1.5" stroke="#010e6f" opacity=".48">
                {grooves.map((t, j) => (
                  <line
                    key={j}
                    stroke={j % 26 === 13 ? "#d1e8ff" : undefined}
                    strokeWidth={j % 26 === 13 ? 3 : 1.5}
                    x1={a * Math.cos(t)}
                    y1={a * s * Math.sin(t)}
                    x2={b * Math.cos(t)}
                    y2={h + b * s * Math.sin(t)}
                  />
                ))}
              </g>
              <path
                d={`M ${-b} ${h} ${arc(b, s)}`}
                fill="none"
                stroke="#a1c8ff"
                strokeWidth="1.8"
              />
              <ellipse
                rx={a}
                ry={s * a}
                fill="url(#glassRim)"
                stroke={selected ? "white" : "#809cff"}
                strokeWidth={selected ? 3 : 1.6}
              />
              <ellipse
                rx={a * 0.79}
                ry={a * s * 0.79}
                fill="url(#glassInside)"
              />
              <ellipse
                cy={a * s * 0.19}
                rx={a * 0.6}
                ry={a * s * 0.55}
                fill="#030b43"
                opacity=".62"
              />
              <path
                d={`M ${-a + 4} 9 ${arc(a - 4, s)}`}
                fill="none"
                stroke={selected ? "#ecfaff" : "#7fafff"}
                strokeWidth="2"
              />
            </g>
            <g transform={`translate(0 ${(h + (a + b) * s) / 2})`}>
              <circle
                r="19"
                fill={selected ? "white" : "#07166f"}
                stroke="white"
              />
              <text
                y="5"
                textAnchor="middle"
                fill={selected ? "#2438e8" : "white"}
                fontSize="15"
                fontWeight="600"
              >
                0{i + 1}
              </text>
            </g>
          </g>
        );
      })}
    </>
  );
}
export function Funnel({
  channel,
  onChannel,
}: {
  channel: number;
  onChannel: (i: number) => void;
}) {
  const [active, pick] = useState(1);
  const [draft, setDraft] = useState<string[] | null>(null);
  const sample = channels[channel];
  const fields =
    draft ?? [sample.views, sample.clicks, sample.leads].map(String);
  const { error, invalid, radii, rates, counts } = funnelData(fields);
  return (
    <article className="modelBlock salesFlow" id="funnel" data-reveal>
      <div className="modelHeading">
        <span className="kicker">Воронка заявок</span>
        <h3>От показа до заявки.</h3>
        <p>
          Выберите канал из примера или подставьте свои числа за один период.
        </p>
      </div>
      <div className="modelGraphic">
        {error ? (
          <div className="pausedPlot">
            Исправьте данные, чтобы увидеть воронку.
          </div>
        ) : (
          <ModelView
            name="Воронка заявок"
            home={{ yaw: 0, pitch: 0.32 }}
            range={[0.15, 0.45]}
            onPick={pick}
          >
            {(pose) => <Layers {...pose} radii={radii} active={active} />}
          </ModelView>
        )}
        <p>Нажмите на ярус для разбора. Размеры условны.</p>
      </div>
      <div className="modelBody">
        <div role="group" aria-label="Примеры воронки" className="funnelTabs">
          {channels.map(({ name }, i) => (
            <button
              key={name}
              onClick={() => {
                onChannel(i);
                setDraft(null);
              }}
              aria-pressed={!draft && channel === i}
            >
              {name}
            </button>
          ))}
          <button
            disabled={!draft}
            onClick={() => {
              setDraft(null);
              pick(1);
            }}
          >
            Сбросить
          </button>
        </div>
        <div className="fieldLegend">
          <span>{draft ? "Ваши данные" : "Условные данные"}</span>
          <span>Количество</span>
        </div>
        {stageNames.map((name, i) => (
          <div className="stageRow" key={name}>
            <button onClick={() => pick(i)} aria-pressed={i === active}>
              <small>0{i + 1}</small>
              {name}
            </button>
            <input
              aria-label={name}
              inputMode="numeric"
              autoComplete="off"
              aria-invalid={i === invalid}
              aria-describedby={i === invalid ? "funnel-error" : undefined}
              value={fields[i]}
              onFocus={(e) => {
                pick(i);
                e.currentTarget.select();
              }}
              onChange={(e) => {
                const updated = fields.slice();
                updated[i] = e.target.value.replace(/\s/g, "");
                setDraft(updated);
              }}
            />
          </div>
        ))}
        <div className="modelReadout" aria-live="polite">
          {error ? (
            <p id="funnel-error">{error}</p>
          ) : (
            <>
              <div>
                <b>{rates[active]}</b>
                {explanations[active][0]}
              </div>
              <p>
                {!counts[Math.max(0, active - 1)]
                  ? "Для расчёта нужен ненулевой показатель в начале этого этапа."
                  : explanations[active][1]}
              </p>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
