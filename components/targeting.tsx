"use client";
import { Heart, Search, Mic2 } from "lucide-react";
import { useScene } from "@/lib/use-scene";
import { Studio, fixed } from "./studio";
import { ModelView, type Pose } from "./model-view";

const channels = [
  {
    label: "VK Реклама",
    goal: "Интересы",
    icon: Heart,
    description: "Люди, которые интересуются вашей категорией товаров.",
  },
  {
    label: "Директ",
    goal: "Спрос",
    icon: Search,
    description: "Люди, которые ищут конкретный товар в Яндексе.",
  },
  {
    label: "Блогеры",
    goal: "Доверие",
    icon: Mic2,
    description: "Подписчики авторов, чья тематика близка вашему продукту.",
  },
];

// A stack of turned discs. The axis points towards the three emitters.
// The right silhouette is the exposed wall between the two projected faces.
function Disc({
  radius: r,
  depth,
  angle,
  blue,
  ticks,
  spin,
}: {
  radius: number;
  depth: number;
  angle: number;
  blue: boolean;
  ticks: number;
  spin: number;
}) {
  const k = Math.cos(angle),
    w = depth * Math.sin(angle);
  const edge = (x: number) => `M${x} ${-r}a${r * k} ${r} 0 0 1 0 ${2 * r}`;
  const wall = edge(w) + `H0a${r * k} ${r} 0 0 0 0 ${-2 * r}Z`;
  const metal = blue ? "url(#aimblue)" : "url(#aimsilver)";
  return (
    <g>
      <path d={wall} fill={blue ? "url(#aimWall)" : "url(#aimSteel)"} />
      <path d={wall} fill="url(#aimdepth)" opacity=".55" />
      <path
        d={edge(w * 0.8)}
        stroke="#04114a"
        strokeOpacity=".68"
        fill="none"
        strokeWidth="2"
      />
      <path
        d={edge(w * 0.68)}
        stroke="#eef8ff"
        strokeOpacity=".79"
        fill="none"
        strokeWidth="1.25"
      />
      <g transform={`scale(${k} 1)`}>
        <circle
          r={r}
          fill={metal}
          stroke={blue ? "#041780" : "#8891b3"}
          strokeWidth="1.2"
        />
        <circle
          r={r - 3.5}
          fill={blue ? "url(#aimenamel)" : "url(#aimsatin)"}
          stroke="#f4faff"
          strokeWidth="1.5"
        />
        <circle
          r={r - 6.5}
          fill="none"
          stroke={blue ? "#1020b7" : "#94a2bc"}
          strokeOpacity=".72"
        />
        {ticks > 0 && (
          <path
            d={Array.from({ length: ticks }, (_, j) => {
              const t = spin + (j * 2 * Math.PI) / ticks,
                x = Math.cos(t),
                y = Math.sin(t);
              const end = r - (j % 5 === 0 ? 23 : 15);
              return `M${fixed(x * (r - 10))} ${fixed(y * (r - 10))}L${fixed(x * end)} ${fixed(y * end)}`;
            }).join("")}
            stroke="#e5efff"
            opacity=".91"
            strokeWidth="1.9"
            fill="none"
          />
        )}
      </g>
    </g>
  );
}

const faces = [
  // Distance behind the bullseye, radius, thickness
  [72, 164, 43],
  [61, 133, 11],
  [48, 109, 13],
  [37, 83, 11],
  [26, 59, 11],
  [18, 33, 8],
];

function AudienceScene({
  yaw,
  pitch,
  active,
  compact,
  progress,
}: Pose & {
  active: number;
  compact: boolean;
  progress: number;
}) {
  const angle = 0.88 + 0.35 * Math.sin(yaw);
  const s = Math.sin(angle),
    c = Math.cos(angle);
  const roll = (pitch * 180) / Math.PI;
  // Orthographic camera shared by the target, controls and Bézier trajectories.
  // u,v lie in the disc plane. w measures distance along its normal.
  function project(u: number, v: number, w: number) {
    return { x: fixed(c * u - s * w), y: fixed(v), z: s * u + c * w };
  }
  const bull = project(0, 0, -66);
  const routes = channels.map((channel, i) => {
    const side = i - 1;
    const start = project(i === 1 ? -31 : -4, side * 116, 206);
    const bend = project(
      76 * side + 25 * Math.sin(yaw),
      side * 132 + 22 * Math.cos(yaw + i),
      111,
    );
    const approach = project(-45 * side, side * 22 + (i === 1 ? -18 : 0), 32);
    const curve = `M${start.x} ${start.y}C${bend.x} ${bend.y} ${approach.x} ${approach.y} ${bull.x} ${bull.y}`;
    return { ...channel, side, start, bend, approach, curve };
  });
  const count = compact ? 7 : 11;
  const beads = routes
    .flatMap(({ start, bend, approach }, i) =>
      Array.from({ length: count }, (_, j) => {
        const t = 0.14 + 0.81 * ((j / count + progress * 0.48 + i * 0.082) % 1),
          a = 1 - t;
        const at = (key: "x" | "y" | "z") =>
          a ** 3 * start[key] +
          3 * a * a * t * bend[key] +
          3 * a * t * t * approach[key] +
          t ** 3 * bull[key];
        const z = at("z");
        return {
          id: i + "-" + j,
          i,
          x: fixed(at("x")),
          y: fixed(at("y")),
          z,
          r: fixed((8 - 4 * t) * (1 + z * 0.0014) * (active === i ? 1.26 : 1)),
        };
      }),
    )
    .sort((a, b) => a.z - b.z);

  return (
    <>
      <Studio id="aim" />
      <defs>
        <linearGradient id="aimWall" x2=".12" y2="1">
          {[
            "#0c1558",
            "#3253fd",
            "#aacaff",
            "#1641ed",
            "#050e66",
            "#061054",
            "#427bff",
            "#010833",
          ].map((color, j) => (
            <stop key={j} offset={j / 7} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id="aimSteel" x2="0" y2="1">
          {[
            "#393e55",
            "#f9fdff",
            "#6e7c9a",
            "#3e4766",
            "#bbc4df",
            "#586481",
          ].map((color, j) => (
            <stop key={j} offset={j / 5} stopColor={color} />
          ))}
        </linearGradient>
        <radialGradient id="aimMarble" cx=".28" cy=".2" r=".83">
          <stop stopColor="#fff" />
          <stop offset=".13" stopColor="#badbff" />
          <stop offset=".35" stopColor="#5477ff" />
          <stop offset=".6" stopColor="#1c39f6" />
          <stop offset=".92" stopColor="#060d6c" />
          <stop offset="1" stopColor="#3068f9" />
        </radialGradient>
      </defs>
      <ellipse
        cx={280 + 140 * s}
        cy="400"
        rx="151"
        ry="15"
        fill="url(#aimground)"
        opacity=".67"
      />
      <g transform={`translate(280 214) rotate(${-roll})`}>
        <g className="audienceDisc" transform={`translate(${bull.x} 0)`}>
          {faces.map(([offset, r, depth], i) => (
            <g key={r} transform={`translate(${offset * s} 0)`}>
              <Disc
                radius={r}
                depth={depth}
                angle={angle}
                blue={i % 2 === 0}
                ticks={i === 0 ? (compact ? 60 : 100) : 0}
                spin={yaw}
              />
            </g>
          ))}
        </g>
        {routes.map(({ curve, label }, i) => (
          <g
            key={label}
            data-part={i}
            className="audiencePath"
            data-dim={active >= 0 && active !== i}
          >
            <path d={curve} fill="none" stroke="transparent" strokeWidth="26" />
            <path
              d={curve}
              fill="none"
              stroke={active === i ? "#233bee" : "#92a7e4"}
              strokeWidth={active === i ? 3 : 1.55}
            />
            {active === i && (
              <path
                d={curve}
                className="audiencePulse"
                pathLength="100"
                fill="none"
                stroke="#698fff"
                strokeWidth="6"
                strokeLinecap="round"
                opacity="0"
              />
            )}
          </g>
        ))}
        {beads.map((p) => (
          <circle
            key={p.id}
            data-part={p.i}
            cx={p.x}
            cy={p.y}
            r={p.r}
            className="audiencePath"
            data-dim={active >= 0 && active !== p.i}
            fill="url(#aimMarble)"
          />
        ))}
        <circle
          cx={bull.x}
          r="23"
          fill="url(#aimMarble)"
          stroke="#effaff"
          strokeWidth="1.8"
        />
        {routes.map(({ label, start, icon: Icon }, i) => {
          const enabled = active < 0 || active === i;
          return (
            <g
              key={label}
              data-part={i}
              data-selected={active === i}
              className="emitter"
              transform={`translate(${start.x} ${start.y}) rotate(${roll})`}
            >
              <title>{label}</title>
              <g>
                <circle r="39" cy="5" cx="3" fill="url(#aimsilver)" />
                <circle r="39" fill="url(#aimsilver)" stroke="#b6bfce" />
                <circle
                  r="35.5"
                  fill={enabled ? "url(#aimenamel)" : "url(#aimsatin)"}
                  stroke="white"
                  strokeWidth="1.8"
                />
                <Icon
                  x={-18}
                  y={-18}
                  size={36}
                  strokeWidth={1.8}
                  color={enabled ? "white" : "#14238e"}
                />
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
  const { ref, progress, compact } = useScene();
  const active = service >= 1 && service <= 3 ? service - 1 : -1;
  const choose = (i: number) => select(i + 1);
  return (
    <div ref={ref} id="targeting" className="targeting">
      <ModelView
        name="Рекламные каналы и аудитория"
        home={{ yaw: 0, pitch: 0.16 }}
        range={[-0.16, 0.27]}
        onPick={choose}
      >
        {(pose) => (
          <AudienceScene
            {...pose}
            progress={progress}
            compact={compact}
            active={active}
          />
        )}
      </ModelView>
      <div
        className="channelChoices"
        role="group"
        aria-label="Выберите рекламный канал"
      >
        {channels.map(({ label, goal, icon: Icon }, i) => (
          <button
            key={label}
            aria-pressed={i === active}
            onClick={() => choose(i)}
          >
            <span>
              <Icon size={16} />
              {label}
            </span>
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
