"use client";
import { Studio, fixed } from "./studio";
import { useMediaQuery } from "@/lib/use-media-query";
import { useState } from "react";
import { stageNames, funnelData } from "@/lib/model-data";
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
  const compact = useMediaQuery("(max-width: 700px)");
  const count = compact ? 33 : 63;
  const grooves = Array.from(
    { length: count },
    (_, i) => ((i * Math.PI) / count - (yaw % Math.PI) + Math.PI) % Math.PI,
  );
  return (
    <>
      <Studio id="flow" />
      <defs>
        <radialGradient id="glassInside" cx=".46" cy=".87" r=".9">
          <stop stopColor="#030822" />
          <stop offset=".5" stopColor="#040f44" />
          <stop offset=".73" stopColor="#071570" />
          <stop offset=".91" stopColor="#304afa" />
          <stop offset="1" stopColor="#14228f" />
        </radialGradient>
      </defs>
      {[2, 1, 0].map((i) => {
        const selected = active === i;
        const y = 232 + Math.max(0, s * 160 - 48) + (i - 1) * 127 * c - h / 2;
        const a = radii[i],
          b = radii[i + 1];
        const casing = `M ${-a} 0 ${arc(a, s)} L ${b} ${h} a ${b} ${b * s} 0 0 1 ${-2 * b} 0 Z`;
        function ribs(light: boolean) {
          return grooves
            .map((angle) => {
              const t = angle + (light ? 0.008 : 0);
              const x = Math.cos(t),
                y = Math.sin(t) * s;
              return `M${fixed(a * x)} ${fixed(a * y)}L${fixed(b * x)} ${fixed(h + b * y)}`;
            })
            .join("");
        }
        return (
          <g key={i} data-part={i} transform={`translate(280 ${y})`}>
            <g
              className="tier"
              style={{
                transform: selected ? "scale(1.055)" : "scale(1)",
              }}
            >
              <path d={casing} fill="url(#flowblue)" stroke="#345af2" />
              <path
                d={ribs(false)}
                fill="none"
                stroke="#020632"
                strokeWidth="1.6"
                opacity=".58"
              />
              <path
                d={ribs(true)}
                fill="none"
                stroke="#94b7fc"
                strokeWidth=".9"
                opacity=".75"
              />
              <path
                d={casing}
                fill="url(#flowdepth)"
                opacity={selected ? 0.45 : 0.82}
              />
              <path
                d={`M ${-b} ${h - 4} ${arc(b, s)}`}
                fill="none"
                stroke="#081137"
                strokeWidth="3"
              />
              <path
                d={`M ${-b} ${h} ${arc(b, s)}`}
                fill="none"
                stroke="#a1c8ff"
                strokeWidth="1.8"
              />
              <ellipse
                rx={a}
                ry={s * a}
                fill="url(#flowenamel)"
                stroke={selected ? "white" : "#809cff"}
                strokeWidth={selected ? 3 : 1.6}
              />
              <ellipse
                rx={a - 5}
                ry={s * (a - 5)}
                fill="none"
                stroke="#c6edff"
                opacity=".55"
              />
              <ellipse
                rx={a * 0.79 + 3}
                ry={s * (a * 0.79 + 3)}
                fill={selected ? "url(#flowsilver)" : "url(#flowblue)"}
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
                d={`M ${-a + (a - b) * 0.1} ${h * 0.1} ${arc(a - (a - b) * 0.1, s)}`}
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
export function Funnel() {
  const [active, pick] = useState(1);
  const [fields, setDraft] = useState(["", "", ""]);
  const empty = fields.every((s) => !s);
  const { error, invalid, radii, rates, counts } = funnelData(fields);
  return (
    <article className="modelBlock salesFlow" id="funnel" data-reveal>
      <div className="modelHeading">
        <span className="kicker">Воронка заявок</span>
        <h3>От показа до заявки.</h3>
        <p>
          Введите свои данные за один период, чтобы рассчитать конверсию каждого
          этапа.
        </p>
      </div>
      <div className="modelGraphic">
        {error && !empty ? (
          <div className="pausedPlot">
            Исправьте данные, чтобы увидеть воронку.
          </div>
        ) : (
          <ModelView
            name="Воронка заявок"
            home={{ yaw: 0, pitch: 0.32 }}
            range={[0.15, 0.44]}
            onPick={pick}
          >
            {(pose) => (
              <Layers
                {...pose}
                radii={empty ? [207, 125, 74, 34] : radii}
                active={active}
              />
            )}
          </ModelView>
        )}
        <p>Нажмите на ярус для разбора. Размеры условны.</p>
      </div>
      <div className="modelBody">
        <div className="funnelTabs">
          <span>Ваши данные</span>
          <button
            disabled={empty}
            onClick={() => {
              setDraft(["", "", ""]);
              pick(1);
            }}
          >
            Сбросить
          </button>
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
              placeholder="—"
              aria-invalid={!empty && i === invalid}
              aria-describedby={
                !empty && i === invalid ? "funnel-error" : undefined
              }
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
            <p id="funnel-error">
              {empty
                ? explanations[active][1]
                : fields[invalid] === ""
                  ? "Заполните все три поля для расчёта."
                  : error}
            </p>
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
