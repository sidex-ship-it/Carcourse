"use client";
import { useState } from "react";
const phases = [
  ["Охват", "Кто впервые увидел бренд?", "Смотрим на охват и частоту показов."],
  [
    "Интерес",
    "Что привлекло внимание?",
    "Сравниваем переходы и стоимость клика.",
  ],
  [
    "Выбор",
    "Что привело к обращению?",
    "Связываем заявки с рекламными каналами.",
  ],
];
// A continuous fan of curves folds from broad reach into a single direction.
const strands = Array.from({ length: 96 }, (_, i) => {
  const t = i / 95,
    a = Math.sin(t * Math.PI);
  return (
    "M " +
    (6 + 100 * t) +
    " " +
    (316 + 90 * t) +
    " C " +
    (130 - 105 * t) +
    " " +
    (285 - 300 * t) +
    " " +
    (204 + 220 * t) +
    " " +
    (460 - 225 * t) +
    " " +
    (317 + 13 * a - 80 * t) +
    " " +
    (260 - 134 * t) +
    " S " +
    (240 + 205 * t) +
    " " +
    (48 + 400 * t) +
    " " +
    (544 + 25 * t) +
    " " +
    (10 + 155 * t)
  );
});
export function TrafficFlow() {
  const [active, setActive] = useState(0);
  return (
    <figure
      className="signal"
      data-phase={active}
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = e.currentTarget,
          box = el.getBoundingClientRect();
        el.style.setProperty(
          "--tilt",
          ((e.clientX - box.left) / box.width - 0.5) * 12 + "deg",
        );
        el.style.setProperty(
          "--lift",
          ((e.clientY - box.top) / box.height - 0.5) * 32 + "px",
        );
      }}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty("--tilt");
        e.currentTarget.style.removeProperty("--lift");
      }}
    >
      <svg viewBox="-16 -32 620 482" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth="1.65">
          {strands.map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength="100"
              strokeDasharray="100 100"
              style={{ animationDelay: i * 5 + "ms" }}
            />
          ))}
        </g>
      </svg>
      <figcaption>
        <div
          className="phaseTabs"
          role="group"
          aria-label="Путь к выбору бренда"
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
            {phases[active][1]} {phases[active][2]}
          </span>
        </div>
      </figcaption>
    </figure>
  );
}
