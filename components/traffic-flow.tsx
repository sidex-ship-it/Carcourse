"use client";
import { useState } from "react";
import { ModelView, type Pose } from "./model-view";

const phases = [
  [
    "Охват",
    "Как часто видят бренд?",
    "Сопоставляем охват и показы. Если частота растёт, а новых зрителей мало, расширяем аудиторию.",
  ],
  [
    "Интерес",
    "Что привлекло внимание?",
    "Сравниваем переходы и стоимость клика у разных объявлений, чтобы выбрать креатив для следующего теста.",
  ],
  [
    "Выбор",
    "Какие каналы дают заявки?",
    "Связываем обращения с рекламой и проверяем их качество вместе с отделом продаж.",
  ],
];

// The three lobes are one closed space curve. Project the circular cross
// section perpendicular to the tangent at each sample, then sort by depth.
const samples = Array.from({ length: 270 }, (_, i) => {
  const t = Math.PI - (i * 2 * Math.PI) / 270;
  return {
    i,
    part: Math.floor((i + 45) / 90) % 3,
    x: Math.sin(t) + 2 * Math.sin(2 * t),
    y: Math.cos(t) - 2 * Math.cos(2 * t),
    z: 1.04 * Math.sin(3 * t),
    dx: Math.cos(t) + 4 * Math.cos(2 * t),
    dy: -Math.sin(t) + 4 * Math.sin(2 * t),
    dz: 3.12 * Math.cos(3 * t),
  };
});
const round = (n: number) => Math.round(n * 100) / 100;
function Loop({ yaw, pitch, active }: Pose & { active: number }) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    u = Math.cos(pitch),
    v = Math.sin(pitch);
  function project(x: number, y: number, z: number) {
    const depth = z * c - x * s;
    return [x * c + z * s, y * u - depth * v, y * v + depth * u];
  }
  const slices = samples.map((p) => {
    const [x, y, z] = project(p.x, p.y, p.z);
    const [a, b, d] = project(p.dx, p.dy, p.dz);
    const radius = (p.part === active ? 45 : 39) * (1 + z * 0.035);
    return {
      id: p.i,
      part: p.part,
      x: round(280 + 60 * x),
      y: round(244 + 60 * y),
      z,
      angle: round((Math.atan2(b, a) * 180) / Math.PI),
      radius: round(radius),
      width: round(Math.hypot((radius * d) / Math.hypot(a, b, d), 9)),
    };
  });
  // Keep the two lower controls distinct when the loop is viewed edge-on.
  const markers = phases.map((_, i) => slices[i * 90]);
  const dx = markers[1].x - markers[2].x;
  const dy = markers[1].y - markers[2].y;
  const offset =
    Math.max(0, Math.sqrt(Math.max(0, 54 ** 2 - dx ** 2)) - Math.abs(dy)) / 2;
  const direction = dy < 0 ? -1 : 1;
  return (
    <>
      <defs>
        <linearGradient id="titanium" x1="0%" y1="0%" x2="0%" y2="100%">
          {[
            "#8b94a9",
            "#fbfcff",
            "#8791af",
            "#d1d9fa",
            "#f9fbff",
            "#7886a3",
            "#263157",
            "#9ca8cd",
          ].map((color, i) => (
            <stop key={color} offset={i / 7} stopColor={color} />
          ))}
        </linearGradient>
        {["indigo", "cobalt"].map((id, j) => (
          <linearGradient key={id} id={id} x1="0%" y1="0%" x2="20%" y2="100%">
            {(j
              ? [
                  "#0c289e",
                  "#537dff",
                  "#c9edff",
                  "#406aff",
                  "#143bff",
                  "#2348ff",
                  "#081bb9",
                  "#061458",
                  "#2446ff",
                  "#8bbdff",
                ]
              : [
                  "#030a56",
                  "#1e3be1",
                  "#739bff",
                  "#2442fb",
                  "#0b22d5",
                  "#142ade",
                  "#071692",
                  "#040c48",
                  "#192ecc",
                  "#6b9cff",
                ]
            ).map((color, i) => (
              <stop key={i} offset={i / 9} stopColor={color} />
            ))}
          </linearGradient>
        ))}
        <radialGradient id="ground">
          <stop stopColor="#0d1549" stopOpacity=".17" />
          <stop offset="1" stopColor="#162391" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="280" cy="419" rx="194" ry="15" fill="url(#ground)" />
      {[...slices]
        .sort((a, b) => a.z - b.z)
        .map((p) => {
          const edge = (p.id + 45) % 90 < 3;
          return (
            <ellipse
              key={p.id}
              data-part={p.part}
              transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}
              rx={p.width}
              ry={p.radius}
              fill={
                edge
                  ? "url(#titanium)"
                  : p.part === active
                    ? "url(#cobalt)"
                    : "url(#indigo)"
              }
              stroke={edge ? "#fff" : "#b3d4ff"}
              strokeOpacity={p.part === active ? 0.74 : 0.38}
              strokeWidth=".95"
            />
          );
        })}
      {phases.map(([name], i) => {
        const p = markers[i];
        const shift = i === 0 ? 0 : direction * (i === 1 ? 1 : -1) * offset;
        return (
          <g
            key={name}
            data-part={i}
            transform={`translate(${p.x} ${p.y + shift})`}
          >
            <circle r="26" fill="transparent" />
            <circle
              r={active === i ? 21 : 17}
              fill={active === i ? "white" : "#0a1cad"}
              stroke="white"
              strokeWidth="1.5"
            />
            <text
              textAnchor="middle"
              y="5"
              fontSize="15"
              fontWeight="650"
              fill={active === i ? "#142ee2" : "#fff"}
            >
              0{i + 1}
            </text>
          </g>
        );
      })}
    </>
  );
}

export function TrafficFlow() {
  const [active, setActive] = useState(0);
  return (
    <figure className="signal" id="journey">
      <ModelView
        name="Путь к выбору бренда"
        home={{ yaw: -0.22, pitch: -0.15 }}
        range={[-0.65, 0.65]}
        onPick={setActive}
      >
        {(pose) => <Loop {...pose} active={active} />}
      </ModelView>
      <figcaption>
        <div
          className="phaseTabs"
          role="group"
          aria-label="Этапы пути к выбору бренда"
        >
          {phases.map(([title], i) => (
            <button
              key={title}
              aria-pressed={i === active}
              onClick={() => setActive(i)}
            >
              <small>0{i + 1}</small> {title}
            </button>
          ))}
        </div>
        <div className="phaseText" aria-live="polite">
          <span key={active}>
            <b>{phases[active][1]}</b> {phases[active][2]}
          </span>
        </div>
      </figcaption>
    </figure>
  );
}
