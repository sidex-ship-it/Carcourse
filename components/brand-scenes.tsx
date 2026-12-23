"use client";
import { useState, useEffect, useRef } from "react";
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
        <defs>
          <radialGradient id="bead" cx=".28" cy=".2" r=".82">
            <stop stopColor="#f4fbff" />
            <stop offset=".24" stopColor="#698afa" />
            <stop offset=".55" stopColor="#223bfa" />
            <stop offset="1" stopColor="#0d1487" />
          </radialGradient>
          <linearGradient id="ribbon">
            <stop stopColor="#202990" />
            <stop offset=".33" stopColor="#84acff" />
            <stop offset=".5" stopColor="#0e21c5" />
            <stop offset="1" stopColor="#081052" />
          </linearGradient>
        </defs>
        {traffic.map(([name, goal], i) => {
          const enabled = active < 0 || active === i;
          const y = 54 + i * 106;
          return (
            <g
              key={name}
              onClick={() => select(i + 1)}
              opacity={enabled ? 1 : 0.45}
              className="stream"
            >
              <rect y={y - 50} width="505" height="100" fill="transparent" />
              <text y={y + 6} fontSize="16" fontWeight="600">
                {name}
              </text>
              {Array.from({ length: compact ? 3 : 5 }, (_, j) => {
                const off = (j - (compact ? 1 : 2)) * 17;
                const path = `M112 ${y + off} C190 ${y + off + 25} 242 ${y - off - 30} 347 ${y}`;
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
                          progress * 0.27) %
                        1;
                      const r = 1 - t;
                      const x =
                        112 * r ** 3 +
                        570 * r * r * t +
                        726 * r * t * t +
                        347 * t ** 3;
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
                          r={(6.4 - 3 * t) * (active === i ? 1.32 : 1)}
                          fill="url(#bead)"
                        />
                      );
                    })}
                  </g>
                );
              })}
              <g transform={`translate(350 ${y}) rotate(19)`}>
                {[0, 1, 2].map((n) => (
                  <g key={n} transform={`translate(${n * 7} 0)`}>
                    <ellipse
                      rx={25 - 7 * n}
                      ry={45 - 13 * n}
                      fill="url(#ribbon)"
                    />
                    <ellipse
                      cx="6"
                      rx={25 - 7 * n}
                      ry={45 - 13 * n}
                      stroke="#6684ff"
                      fill={n === 2 ? "url(#bead)" : "#eef2ff"}
                    />
                  </g>
                ))}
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
const metals = [
  [
    "#111a92",
    "#3158ff",
    "#94c8ff",
    "#305fff",
    "#142de2",
    "#0a199e",
    "#07135f",
    "#3151e5",
  ],
  [
    "#7b8498",
    "#c2d0e7",
    "#ffffff",
    "#c8cfdf",
    "#a3aec9",
    "#525c76",
    "#343c50",
    "#b3bece",
  ],
];
function Links({
  yaw,
  pitch,
  join,
  compact,
}: Pose & { join: number; compact: boolean }) {
  const count = compact ? 62 : 112;
  const distance = 138 - join * 67;
  // Both bands cross in projection, with opposite depth at the two intersections.
  const slices = [-1, 1].flatMap((side, id) =>
    Array.from({ length: count }, (_, i) => {
      const t = (2 * Math.PI * i) / count;
      const tilt = side * 0.73 + pitch;
      const x = side * distance + 103 * Math.cos(t);
      const y = 103 * Math.sin(t) * Math.cos(tilt);
      const z = 103 * Math.sin(t) * Math.sin(tilt);
      const a = -Math.sin(t),
        b = Math.cos(t) * Math.cos(tilt),
        d = Math.cos(t) * Math.sin(tilt);
      const c = Math.cos(yaw),
        s = Math.sin(yaw);

      return {
        id,
        i,
        x: x * c + z * s,
        y,
        z: z * c - x * s,
        angle: (Math.atan2(b, a * c + d * s) * 180) / Math.PI,
        width: Math.hypot((d * c - a * s) * 29, compact ? 9 : 5),
      };
    }),
  );
  return (
    <>
      <defs>
        {metals.map((colors, i) => (
          <linearGradient key={i} id={"band" + i} x1="0" x2=".15" y1="0" y2="1">
            {colors.map((color, n) => (
              <stop key={n} offset={n / 7} stopColor={color} />
            ))}
          </linearGradient>
        ))}
      </defs>
      <g transform="translate(280 222) rotate(-23)">
        {slices
          .sort((a, b) => a.z - b.z)
          .map((p) => (
            <ellipse
              key={p.i + "-" + p.id}
              data-part={p.id}
              transform={`translate(${p.x} ${p.y}) rotate(${p.angle})`}
              fill={`url(#band${p.id})`}
              rx={p.width}
              ry="30"
              stroke="#d7edff"
              strokeOpacity=".44"
              strokeWidth=".8"
            />
          ))}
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
