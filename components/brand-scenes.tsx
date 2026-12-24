"use client";
import { memo, useState, useEffect, useRef } from "react";
import {
  Headphones,
  Shirt,
  Mouse,
  Armchair,
  SprayCan,
  Gem,
  Coffee,
  CupSoda,
} from "lucide-react";
import { Studio, fixed } from "./studio";
import { useScene } from "@/lib/use-scene";
import { ModelView, type Pose } from "./model-view";

const formats = [
  [
    "Наушники × Спортивная одежда",
    "Совместная рекламная кампания",
    "Предлагаем брендам показать одну тренировку с музыкой и подобрать комплект для пробежки.",
    "Познакомить бегунов с обоими продуктами.",
  ],
  [
    "Игровая периферия × Игровые кресла",
    "Розыгрыш игрового сетапа",
    "Обсуждаем состав приза, правила участия и размещения в каналах двух брендов.",
    "Показать комплект тем, кто обустраивает игровое место.",
  ],
  [
    "Парфюмерия × Ювелирные украшения",
    "Подарочная коллекция",
    "Подбираем аромат и украшение по настроению, обсуждаем упаковку и условия продажи набора.",
    "Предложить покупателю готовый подарок.",
  ],
  [
    "Кофе × Термокружки",
    "Лимитированный набор",
    "Предлагаем объединить сезонный сорт кофе и термокружку в одной упаковке для поездок.",
    "Познакомить покупателей кофе с аксессуаром и наоборот.",
  ],
];
const pairs = [
  [Headphones, Shirt],
  [Mouse, Armchair],
  [SprayCan, Gem],
  [Coffee, CupSoda],
];
// The faces of the two bands incline in opposite directions. Split their
// overlap along the common diameter, so each passes through the other once.
const Band = memo(function Band({
  id,
  tilt,
  compact,
}: {
  id: number;
  tilt: number;
  compact: boolean;
}) {
  const s = Math.cos(tilt),
    h = 46 * Math.sin(tilt);
  const outer = 128,
    inner = 86;
  const wall = id ? "url(#linksilver)" : "url(#linkblue)";
  const face = id ? "url(#linksatin)" : "url(#linkenamel)";
  function arc(r: number, y: number, inside = false) {
    return `M${-r} ${y}a${r} ${r * s} 0 0 ${inside ? 1 : 0} ${r * 2} 0`;
  }
  const cuts = compact ? 72 : 120;
  const rim = (r: number) =>
    `M${-r} 0a${r} ${r * s} 0 1 0 ${r * 2} 0a${r} ${r * s} 0 1 0 ${-r * 2} 0`;
  return (
    <g transform={`scale(1 ${id ? 1 : -1}) translate(0 ${-h / 2})`}>
      {[inner, outer].map((r) => {
        const inside = r === inner;
        const outline =
          arc(r, 0, inside) +
          `V${h}a${r} ${r * s} 0 0 ${inside ? 0 : 1} ${-2 * r} 0Z`;
        return (
          <g key={r}>
            <path d={outline} fill={wall} />
            <path
              d={outline}
              fill="url(#linkdepth)"
              opacity={inside ? 1 : 0.52}
            />
            {inside && (
              <path d={outline} fill="#030726" opacity={id ? 0.34 : 0.53} />
            )}
            {!inside && (
              <>
                <path
                  d={arc(r, h - 4)}
                  stroke="#000835"
                  strokeWidth="2"
                  fill="none"
                  opacity=".55"
                />
                <path
                  d={arc(r, h - 2)}
                  stroke="#fff"
                  strokeWidth="1.25"
                  fill="none"
                  opacity=".62"
                />
                <path
                  d={arc(r, 3)}
                  stroke="#eefaff"
                  strokeWidth="1"
                  fill="none"
                  opacity=".75"
                />
                <path
                  d={arc(r, h * 0.51)}
                  stroke={id ? "#404761" : "#021873"}
                  strokeWidth={h * 0.23}
                  fill="none"
                  opacity=".3"
                />
                <path
                  d={arc(r, h * 0.53)}
                  stroke="#f8fcff"
                  strokeWidth=".75"
                  fill="none"
                  opacity=".64"
                />
              </>
            )}
          </g>
        );
      })}
      <path
        d={rim(outer) + rim(inner)}
        fillRule="evenodd"
        fill={wall}
        stroke={id ? "#c3cbe0" : "#4f78ff"}
        strokeWidth=".85"
      />
      <path
        d={rim(outer - 3) + rim(inner + 4)}
        fillRule="evenodd"
        fill={face}
        stroke="#f3f6ff"
        strokeOpacity=".8"
        strokeWidth="1.3"
      />
      <ellipse
        rx="101"
        ry={101 * s}
        fill="none"
        stroke={id ? "#929db3" : "#1832cc"}
        strokeWidth="1"
      />
      <ellipse rx="99" ry={99 * s} fill="none" stroke="#fcfdff" opacity=".78" />
      <path
        d={Array.from({ length: cuts }, (_, i) => {
          const t = (i * Math.PI * 2) / cuts,
            x = Math.cos(t),
            y = Math.sin(t) * s;
          const r = i % 6 === 0 ? 104 : 113;
          return `M${fixed(x * 120)} ${fixed(y * 120)}L${fixed(x * r)} ${fixed(y * r)}`;
        }).join("")}
        fill="none"
        stroke={id ? "#45597c" : "#dde9ff"}
        opacity=".8"
        strokeWidth={compact ? 1.7 : 1.2}
      />
    </g>
  );
});
function Links({
  yaw,
  pitch,
  join,
  chosen,
  compact,
}: Pose & { join: number; chosen: number; compact: boolean }) {
  const distance = 153 - join * 74;
  const rotation =
    [-22, 18, -9, 10][chosen] + Math.sin(yaw - 0.15) * 24 + (1 - join) * 15;
  const scale = Math.min(
    1,
    207 / (137 + distance * Math.abs(Math.sin((rotation * Math.PI) / 180))),
  );
  return (
    <>
      <Studio id="link" />
      <defs>
        <clipPath id="upperBand">
          <rect x="-300" y="-200" width="600" height="200" />
        </clipPath>
        {[0, 1].map((i) => (
          <g key={i} id={"part" + i}>
            <Band
              id={i}
              compact={compact}
              tilt={0.77 + (i ? 1 : -1) * pitch * 0.55 + Math.sin(yaw) * 0.09}
            />
          </g>
        ))}
      </defs>
      <ellipse
        cx="273"
        cy="413"
        rx="211"
        ry="15"
        opacity={0.3 + 0.24 * join}
        fill="url(#linkground)"
      />
      <g
        transform={`translate(280 219) scale(${scale * (0.89 + 0.11 * join)}) rotate(${rotation})`}
      >
        <use href="#part0" x={-distance} data-part="0" />
        <use href="#part1" x={distance} data-part="1" />
        <g clipPath="url(#upperBand)">
          <use href="#part0" x={-distance} data-part="0" />
        </g>
      </g>
    </>
  );
}

export function Partnerships() {
  const { ref, progress, compact, reduced } = useScene();
  const [chosen, set] = useState(0);
  const [manual, toggle] = useState<boolean | null>(null);
  const assembly = progress * progress * (3 - 2 * progress);
  const joined = manual ?? assembly > 0.62;
  const [amount, draw] = useState(0);
  const startValue = useRef(0);
  const scrollAmount = manual === null ? assembly : 0;
  useEffect(() => {
    if (manual === null) {
      startValue.current = scrollAmount;
      return;
    }
    if (reduced) return;
    const from = startValue.current;
    const start = performance.now();
    let frame = 0;
    function step(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / 650));
      startValue.current =
        from + (Number(manual) - from) * (t * t * (3 - 2 * t));
      draw(startValue.current);
      if (t < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [manual, reduced, scrollAmount]);

  function change() {
    draw(startValue.current);
    toggle(!joined);
  }
  return (
    <section id="partners">
      <div className="section-shell chapter spread">
        <div data-reveal>
          <span className="kicker">03 / Коллаборации</span>
          <h2>
            <span>Объединяем</span> <span>бренды.</span>
          </h2>
          <p className="lead">
            Находим точки пересечения между брендами и создаём возможности для
            совместного продвижения.
          </p>
          <p className="consent">
            Реализация коллаборации зависит от согласия обеих сторон.
          </p>
        </div>
        <div ref={ref} className="joined">
          <ModelView
            name="Коллаборация двух брендов"
            home={{ yaw: 0.15, pitch: 0 }}
            range={[-0.42, 0.42]}
            onPick={change}
          >
            {(pose) => (
              <Links
                {...pose}
                chosen={chosen}
                join={
                  manual === null ? assembly : reduced ? Number(manual) : amount
                }
                compact={compact}
              />
            )}
          </ModelView>
          <button onClick={change} className="joinButton">
            {joined ? "Разделить бренды" : "Объединить бренды"}{" "}
            <span aria-hidden="true">{joined ? "↔" : "→←"}</span>
          </button>
        </div>
      </div>
      <div className="section-shell pairShow" data-reveal>
        <span className="kicker">Возможные коллаборации</span>
        <div className="spread">
          <div className="formats">
            {formats.map(([name], i) => (
              <button
                key={name}
                aria-pressed={chosen === i}
                onClick={() => {
                  set(i);
                  draw(startValue.current);
                  toggle(true);
                }}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="pairStory" key={chosen} aria-live="polite">
            <div aria-hidden="true">
              {pairs[chosen].map((Icon, j) => (
                <Icon key={j} strokeWidth={1.3} size={44} />
              ))}
            </div>
            <h3>{formats[chosen][1]}</h3>
            <p>{formats[chosen][2]}</p>
            <p>
              <b>Цель</b> · {formats[chosen][3]}
            </p>
          </div>
        </div>
        <ol className="partnerPath">
          {[
            "Подбор потенциальных партнёров",
            "Подготовка предложения",
            "Установление контакта",
            "Переговоры об условиях",
            "Согласование сотрудничества",
          ].map((step, i) => (
            <li data-reveal key={step}>
              <span>0{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
