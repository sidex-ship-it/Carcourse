"use client";
import { useState, useEffect, useRef } from "react";
import { Studio, fixed } from "./studio";
import { useScene } from "@/lib/use-scene";
import { ModelView, type Pose } from "./model-view";

const traffic = [
  [
    "VK Реклама",
    "Интересы",
    "Люди, которые интересуются вашей категорией товаров.",
  ],
  ["Директ", "Спрос", "Люди, которые ищут конкретный товар в Яндексе."],
  [
    "Блогеры",
    "Доверие",
    "Подписчики авторов, чья тематика близка вашему продукту.",
  ],
];
export function Targeting({
  service,
  select,
}: {
  service: number;
  select: (i: number) => void;
}) {
  const { ref, progress, compact } = useScene();
  const active = service >= 1 && service <= 3 ? service - 1 : -1;
  return (
    <div ref={ref} className="targeting">
      <svg
        viewBox="0 0 510 325"
        role="img"
        aria-label="Рекламные каналы и три способа найти покупателей"
      >
        <Studio id="target" />
        <defs>
          <radialGradient id="bead" cx=".28" cy=".2" r=".82">
            <stop stopColor="#fff" />
            <stop offset=".1" stopColor="#cbdfff" />
            <stop offset=".24" stopColor="#698afa" />
            <stop offset=".55" stopColor="#223bfa" />
            <stop offset="1" stopColor="#0d1487" />
          </radialGradient>
          <radialGradient id="impact">
            <stop stopColor="white" />
            <stop offset=".55" stopColor="#f3f5ff" />
            <stop offset="1" stopColor="#8ca1dc" />
          </radialGradient>
        </defs>
        {traffic.map(([name, goal], i) => {
          const enabled = active < 0 || active === i;
          const y = 54 + i * 106;
          return (
            <g
              key={name}
              onClick={() => select(i + 1)}
              opacity={enabled ? 1 : 0.6}
              className="stream"
            >
              <rect y={y - 50} width="505" height="100" fill="transparent" />
              <text y={y + 6} fontSize="16" fontWeight="600">
                {name}
              </text>
              {Array.from({ length: compact ? 3 : 5 }, (_, j) => {
                const off = (j - (compact ? 1 : 2)) * (compact ? 24 : 17);
                const path = `M112 ${y + off} C190 ${y + off + 25} 242 ${y - off - 30} 329 ${y}`;
                return (
                  <g key={j} pointerEvents="none">
                    <path
                      d={path}
                      fill="none"
                      stroke="#c3cbea"
                      strokeWidth="1.2"
                    />
                    {Array.from({ length: compact ? 4 : 8 }, (_, k) => {
                      const t =
                        ((k + 0.4 + (j % 3) * 0.17) / (compact ? 4 : 8) +
                          progress * 0.44 +
                          i * 0.13) %
                        1;
                      const r = 1 - t;
                      const x =
                        112 * r ** 3 +
                        570 * r * r * t +
                        726 * r * t * t +
                        329 * t ** 3;
                      const ty =
                        y +
                        off * r ** 3 +
                        3 * (off + 25) * r * r * t -
                        3 * (off + 30) * r * t * t;
                      return (
                        <circle
                          key={k}
                          cx={x}
                          cy={ty}
                          r={(6.6 - 4.1 * t) * (active === i ? 1.32 : 1)}
                          fill="url(#bead)"
                        />
                      );
                    })}
                  </g>
                );
              })}
              <g transform={`translate(356 ${y}) rotate(14)`}>
                <ellipse cx="9" rx="26" ry="45" fill="url(#targetblue)" />
                <path
                  d="M0 -45H9A26 45 0 0 1 9 45H0Z"
                  fill="url(#targetblue)"
                />
                <ellipse
                  rx="26"
                  ry="45"
                  fill="url(#targetsilver)"
                  stroke="#778cc5"
                  strokeWidth="1.5"
                />
                <ellipse
                  rx="24.5"
                  ry="42.5"
                  fill="url(#targetenamel)"
                  stroke="white"
                />
                <ellipse rx="19" ry="33" fill="url(#impact)" stroke="white" />
                <ellipse rx="14" ry="24.5" fill="url(#targetblue)" />
                <ellipse rx="10" ry="17" fill="url(#impact)" stroke="white" />
                <ellipse rx="6" ry="11" fill="url(#bead)" />
                <ellipse
                  cx="0"
                  cy="50"
                  rx="27"
                  ry="3"
                  fill="url(#targetground)"
                  transform="rotate(-14)"
                />
              </g>
              <text
                x="400"
                y={y + 6}
                fill="#2036de"
                fontSize="16"
                fontWeight="600"
              >
                {goal}
              </text>
            </g>
          );
        })}
      </svg>
      <p aria-live="polite">
        {active < 0
          ? "Выберите рекламный канал, чтобы увидеть его аудиторию."
          : traffic[active][2]}
      </p>
    </div>
  );
}

const formats = [
  [
    "Совместные коллекции",
    "Общая идея связывает товары двух брендов в одну серию.",
  ],
  [
    "Рекламные кампании",
    "Показываем, как два продукта дополняют друг друга в повседневной жизни.",
  ],
  [
    "Специальные проекты",
    "Объединяем продукты вокруг события, выставки или сезонного запуска.",
  ],
  [
    "Совместные розыгрыши",
    "Собираем призовой набор из продуктов двух брендов и согласовываем механику участия.",
  ],
  [
    "Перекрёстное продвижение",
    "Каждый бренд знакомит свою аудиторию с продуктом партнёра.",
  ],
  [
    "Лимитированные продукты",
    "Вместе с партнёром обсуждаем выпуск ограниченной серии товара.",
  ],
];
// The faces of the two bands incline in opposite directions. Split their
// overlap along the common diameter, so each passes through the other once.
function Band({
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
}
function Links({
  yaw,
  pitch,
  join,
  compact,
}: Pose & { join: number; compact: boolean }) {
  const distance = 138 - join * 59;
  const rotation = -22 + Math.sin(yaw - 0.15) * 24;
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
        opacity=".54"
        fill="url(#linkground)"
      />
      <g transform={`translate(280 219) scale(${scale}) rotate(${rotation})`}>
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
  const joined = manual ?? progress > 0.62;
  const [amount, draw] = useState(0);
  const startValue = useRef(0);
  useEffect(() => {
    if (manual === null) {
      startValue.current = progress;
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
  }, [manual, reduced, manual === null ? progress : 0]);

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
          <div className="formats">
            {formats.map(([name], i) => (
              <button
                key={name}
                aria-pressed={i === chosen}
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
          <p className="formatCopy" aria-live="polite">
            <span key={chosen}>{formats[chosen][1]}</span>
          </p>
          <p className="consent">
            Партнёрство возможно только с согласия обеих сторон.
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
                join={
                  manual === null ? progress : reduced ? Number(manual) : amount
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
    </section>
  );
}
