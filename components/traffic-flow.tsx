"use client";
import { useState } from "react";
import { Megaphone, UsersRound, Link2 } from "lucide-react";
import { Product } from "./product";
import { useScene } from "@/lib/use-scene";
import { ModelView } from "./model-view";

const phases = [
  {
    title: "Реклама",
    icon: Megaphone,
    note: "Подбираем площадки и блогеров под конкретный продукт.",
  },
  {
    title: "Аудитория",
    icon: UsersRound,
    note: "Находим покупателей по интересам и поисковым запросам.",
  },
  {
    title: "Партнёрства",
    icon: Link2,
    note: "Знакомим продукт с аудиторией смежных брендов.",
  },
];
export function TrafficFlow() {
  const { ref, progress, compact } = useScene("hero");
  const [active, pick] = useState(0);
  const d = 1 - progress;
  return (
    <figure className="signal" id="journey">
      <div ref={ref}>
        <ModelView
          name="Продукт и каналы продвижения"
          home={{ yaw: 0, pitch: 0.16 }}
          range={[0.045, 0.46]}
          onPick={pick}
        >
          {(pose) => {
            const angle = -18 + Math.sin(pose.yaw) * 9 + progress * 8;
            const rx = 219 + 17 * d,
              ry = 126 + 6 * d + 45 * pose.pitch;
            const rot = `translate(280 225) rotate(${angle})`;
            const angles = [3.88, 0.04, 2.45].map((t) => t + progress * 0.18);
            const end = angles[active];
            const start = end - 0.72;
            return (
              <>
                <defs>
                  <radialGradient id="shade">
                    <stop stopColor="#0b164d" stopOpacity=".27" />
                    <stop offset="1" stopColor="#27386a" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="discEdge" x2="1" y2=".22">
                    <stop stopColor="#414963" />
                    <stop offset=".18" stopColor="#c5cee1" />
                    <stop offset=".31" stopColor="white" />
                    <stop offset=".63" stopColor="#748096" />
                    <stop offset=".79" stopColor="#dde3ee" />
                    <stop offset="1" stopColor="#525869" />
                  </linearGradient>
                  <linearGradient id="disc" x2=".8" y2="1">
                    <stop stopColor="#fff" />
                    <stop offset=".5" stopColor="#eef1f7" />
                    <stop offset="1" stopColor="#cfd6e6" />
                  </linearGradient>
                  <linearGradient id="discBlue" x2=".7" y2="1">
                    <stop stopColor="#597bff" />
                    <stop offset=".6" stopColor="#263ee9" />
                    <stop offset="1" stopColor="#071999" />
                  </linearGradient>
                </defs>
                <ellipse
                  cx="264"
                  cy="429"
                  rx="154"
                  ry="17"
                  fill="url(#shade)"
                />
                <g transform={rot} fill="none" stroke="#aab4da">
                  <ellipse rx={rx} ry={ry} />
                  <ellipse
                    rx={rx + 20}
                    ry={ry + 17}
                    strokeDasharray="1 6"
                    strokeWidth="2"
                  />
                </g>
                <Product {...pose} compact={compact} />
                <g transform={rot} fill="none">
                  <path
                    d={`M ${-rx} 0 A ${rx} ${ry} 0 0 0 ${rx} 0`}
                    stroke="#93adfc"
                    opacity=".8"
                    strokeWidth="1.5"
                  />
                  <path
                    d={`M ${-rx - 20} 0 A ${rx + 20} ${ry + 17} 0 0 0 ${rx + 20} 0`}
                    stroke="#8ca7ff"
                    opacity=".8"
                    strokeWidth="2"
                    strokeDasharray="1 6"
                  />
                </g>
                <path
                  key={active}
                  className="channelTrace"
                  transform={rot}
                  d={`M${rx * Math.cos(start)} ${ry * Math.sin(start)} A${rx} ${ry} 0 0 1 ${rx * Math.cos(end)} ${ry * Math.sin(end)}`}
                  pathLength="100"
                  pointerEvents="none"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
                {phases.map(({ icon: Icon, title }, i) => {
                  const t = angles[i];
                  const x = Math.cos(t) * rx,
                    y = Math.sin(t) * ry;
                  return (
                    <g
                      key={title}
                      transform={rot}
                      data-part={i}
                      data-selected={active === i}
                    >
                      <g transform={`translate(${x} ${y}) rotate(${-angle})`}>
                        <title>{title}</title>
                        <circle r="38" cy="6" fill="url(#discEdge)" />
                        <circle
                          r="38.3"
                          fill="url(#discEdge)"
                          stroke="#fff"
                          strokeWidth="1.25"
                        />
                        <circle
                          r="35.5"
                          fill={i === active ? "url(#discBlue)" : "url(#disc)"}
                          stroke="white"
                          strokeWidth="1.3"
                        />
                        <Icon
                          x={-17}
                          y={-17}
                          size={34}
                          strokeWidth={1.6}
                          color={i === active ? "white" : "#2537cb"}
                        />
                      </g>
                    </g>
                  );
                })}
              </>
            );
          }}
        </ModelView>
      </div>
      <figcaption>
        <div
          className="phaseTabs"
          role="group"
          aria-label="Продвижение продукта"
        >
          <span
            className="phaseRule"
            aria-hidden="true"
            style={{
              width: 100 / phases.length + "%",
              transform: `translateX(${100 * active}%)`,
            }}
          />
          {phases.map(({ title }, i) => (
            <button
              key={title}
              aria-pressed={i === active}
              onClick={() => pick(i)}
            >
              <small>0{i + 1}</small> {title}
            </button>
          ))}
        </div>
        <div className="phaseText" aria-live="polite">
          <span key={active}>{phases[active].note}</span>
        </div>
      </figcaption>
    </figure>
  );
}
