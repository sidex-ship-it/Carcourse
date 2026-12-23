"use client";
import { useScene } from "@/lib/use-scene";
import { fixed } from "./studio";
import { ModelView, type Pose } from "./model-view";

const channels = [
  {
    label: "VK Реклама",
    goal: "Интересы",
    description: "Люди, которые интересуются вашей категорией товаров.",
  },
  {
    label: "Директ",
    goal: "Спрос",
    description: "Люди, которые ищут конкретный товар в Яндексе.",
  },
  {
    label: "Блогеры",
    goal: "Доверие",
    description: "Подписчики авторов, чья тематика близка вашему продукту.",
  },
];

// Project a solid target and three arrows onto the same camera plane.
function AudienceScene({
  yaw,
  pitch,
  active,
  progress,
}: Pose & {
  active: number;
  progress: number;
}) {
  const angle = 0.81 + 0.25 * Math.sin(yaw);
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const radius = 168,
    width = fixed(radius * c),
    depth = fixed(40 * s);
  const roll = (pitch * 180) / Math.PI;
  const arrows = channels
    .map(({ label }, i) => {
      const side = i - 1;
      // Local x and y are on the face. The third coordinate is normal to it.
      const tip = { x: fixed(c * (i === 1 ? -15 : 5)), y: 18 * side };
      const u = i === 1 ? -84 : -40 + 10 * side;
      const w = i === 1 ? 300 : 282;
      const x = fixed(u * c - w * s);
      const y = side * 111 - 19;
      const length = fixed(Math.hypot(x - tip.x, y - tip.y));
      const direction = fixed(
        (Math.atan2(tip.y - y, tip.x - x) * 180) / Math.PI,
      );
      return { label, i, length, direction, tip, z: u * s + w * c };
    })
    .sort((a, b) => a.z - b.z);

  return (
    <>
      <defs>
        <linearGradient id="aimFace" x2=".45" y2="1">
          <stop stopColor="#5066f4" />
          <stop offset="1" stopColor="#2034cf" />
        </linearGradient>
        <linearGradient id="aimWhite" x2=".45" y2="1">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#dfe1e8" />
        </linearGradient>
        <linearGradient id="aimSide" x2="0" y2="1">
          <stop stopColor="#5e71ec" />
          <stop offset=".45" stopColor="#2137bc" />
          <stop offset="1" stopColor="#101e78" />
        </linearGradient>
        <linearGradient id="aimShaft" x2="0" y2="1">
          <stop stopColor="#969ca9" />
          <stop offset=".5" stopColor="#575d6b" />
          <stop offset="1" stopColor="#2b3040" />
        </linearGradient>
        <radialGradient id="aimShadow">
          <stop stopColor="#1c2038" stopOpacity=".19" />
          <stop offset="1" stopColor="#1c2038" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse
        cx="371"
        cy="399"
        rx={width + 55}
        ry="18"
        fill="url(#aimShadow)"
      />
      <g transform={`translate(352 216) rotate(${roll})`}>
        <g className="audienceDisc" transform={`scale(${c} 1)`}>
          <path
            d={`M0 -168h${depth / c}a168 168 0 0 1 0 336H0Z`}
            fill="url(#aimSide)"
          />
          {[168, 134, 101, 67, 34].map((r, i) => (
            <circle
              key={r}
              r={r}
              fill={i % 2 ? "url(#aimWhite)" : "url(#aimFace)"}
            />
          ))}
        </g>
        {arrows.map(({ label, i, length, direction, tip }) => {
          const selected = i === active;
          const muted = active >= 0 && !selected;
          const travel = (1 - progress) * (26 + i * 7);
          return (
            <g
              key={label}
              className="targetArrow"
              data-part={i}
              data-selected={selected}
              transform={`translate(${tip.x} ${tip.y}) rotate(${direction})`}
            >
              <title>{label}</title>
              <ellipse cx="-8" cy="5" rx="26" ry="10" fill="url(#aimShadow)" />
              <g transform={`translate(${-length - travel} 0)`}>
                <g className="arrowBody">
                  <rect
                    width={length - 30}
                    height="56"
                    y="-28"
                    fill="transparent"
                  />
                  <path
                    d="M25 0 0 -29 Q-2 -32 3 -32 H47 Q53 -32 58 -27 L86 0Z"
                    fill={muted ? "#c4c8d1" : "#455cf0"}
                  />
                  <path
                    d="M25 0 0 29 Q-2 32 3 32 H47 Q53 32 58 27 L86 0Z"
                    fill={muted ? "#9ba1ae" : "#1d32bd"}
                  />
                  <rect
                    x="14"
                    y="-5"
                    width={length - 33}
                    height="10"
                    rx="5"
                    fill="url(#aimShaft)"
                  />
                  <path
                    d={`M${length - 29} -6h12l17 6 -17 6h-12Z`}
                    fill="#343a4e"
                  />
                  <path
                    d="M14 -2 39 -8 H89 L78 2 H14Z"
                    fill={muted ? "#aeb4c2" : "#3047dc"}
                  />
                </g>
              </g>
            </g>
          );
        })}
      </g>
    </>
  );
}
export function Targeting({
  service,
  select,
}: {
  service: number;
  select: (i: number) => void;
}) {
  const { ref, progress } = useScene();
  const active = service >= 1 && service <= 3 ? service - 1 : -1;
  const choose = (i: number) => select(i + 1);
  return (
    <div ref={ref} id="targeting" className="targeting">
      <ModelView
        name="Рекламные каналы и аудитория"
        home={{ yaw: 0, pitch: 0.085 }}
        range={[-0.18, 0.17]}
        onPick={choose}
      >
        {(pose) => (
          <AudienceScene {...pose} progress={progress} active={active} />
        )}
      </ModelView>
      <div
        className="channelChoices"
        role="group"
        aria-label="Выберите рекламный канал"
      >
        {channels.map(({ label, goal }, i) => (
          <button
            key={label}
            aria-pressed={i === active}
            onClick={() => choose(i)}
          >
            <span>{label}</span>
            {goal}
          </button>
        ))}
      </div>
      <p aria-live="polite">
        {active < 0
          ? "Выберите канал, чтобы узнать, как он находит покупателей."
          : channels[active].description}
      </p>
    </div>
  );
}
