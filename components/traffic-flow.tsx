"use client";
import { useState } from "react";
import { Megaphone, UsersRound, Link2 } from "lucide-react";
import { agency } from "@/config/agency";
import { useScene } from "@/lib/use-scene";
import { ModelView, type Pose } from "./model-view";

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
const materials = {
  metal: [
    "#525863",
    "#c9ced7",
    "#ffffff",
    "#c3c6cd",
    "#848993",
    "#cbd0d9",
    "#f6f7fa",
    "#747983",
    "#454b59",
  ],
  bottle: [
    "#081054",
    "#1937c4",
    "#3d64fa",
    "#2947ed",
    "#203ae1",
    "#1128be",
    "#091790",
    "#06105b",
    "#1635e6",
  ],
  edge: [
    "#1a2ed3",
    "#5ebcff",
    "#a4d6ff",
    "#2034cb",
    "#06147e",
    "#1837dc",
    "#061cbe",
    "#0b126a",
    "#709aff",
  ],
};
function Product({ yaw, pitch, compact }: Pose & { compact: boolean }) {
  const tilt = 17 + Math.sin(yaw) * 10;
  const label = 22 * Math.sin(yaw);
  const ribCount = compact ? 42 : 96;
  return (
    <g
      transform={`translate(278 217) rotate(${tilt}) scale(1 ${1 - 0.1 * Math.sin(pitch)})`}
    >
      <defs>
        {Object.entries(materials).map(([id, colors]) => (
          <linearGradient
            key={id}
            id={"product-" + id}
            x1={0.08 * Math.sin(yaw)}
            x2={1 + 0.08 * Math.sin(yaw)}
          >
            {colors.map((color, i) => (
              <stop
                key={i}
                offset={i / (colors.length - 1)}
                stopColor={color}
              />
            ))}
          </linearGradient>
        ))}
        <linearGradient id="glaze" x2="0" y2="1">
          <stop stopColor="#92bbff" stopOpacity=".4" />
          <stop offset=".16" stopColor="#275aff" stopOpacity="0" />
          <stop offset=".84" stopColor="#030938" stopOpacity=".04" />
          <stop offset=".97" stopColor="#00042f" stopOpacity=".58" />
          <stop offset="1" stopColor="#5980ff" stopOpacity=".55" />
        </linearGradient>
        <clipPath id="printZone">
          <rect x="-98" y="-62" width="196" height="210" />
        </clipPath>
      </defs>
      <ellipse cy="162" rx="94" ry="15" fill="#060949" />
      <path
        d="M-101 -67 Q-102 -93 -79 -99 L-66 -104V-118H66V-104L79 -99Q102 -93 101 -67V146Q100 163 89 167Q0 184 -89 167Q-100 163 -101 146Z"
        fill="url(#product-bottle)"
        stroke="#071a8b"
      />
      <path
        d="M-101 -69 Q-101 -92 -80 -99Q0 -112 80 -99Q101 -92 101 -69V146Q100 163 89 167Q0 184 -89 167Q-100 163 -101 146Z"
        fill="url(#glaze)"
      />
      <path
        d="M-99 -75 Q-98 -100 -60 -99 M-98 149Q-92 181 66 168"
        fill="none"
        stroke="#90baff"
        strokeWidth="2"
        opacity=".8"
      />
      <ellipse cy="-104" rx="70" ry="10" fill="#06125e" />
      <path d="M-71 -119V-107Q0 -90 71 -107V-119Z" fill="url(#product-metal)" />
      <path
        d="M-81 -174V-123Q-81 -112 -73 -112Q0 -98 73 -112Q81 -112 81 -123V-174Z"
        fill="url(#product-metal)"
        stroke="#838b9d"
      />
      {Array.from({ length: ribCount }, (_, i) => {
        const a = (Math.PI * i) / ribCount;
        return (
          <path
            key={i}
            d={`M${80 * Math.cos(a)} ${-172 + 9 * Math.sin(a)}v46`}
            stroke="#171b2b"
            strokeOpacity=".36"
            strokeWidth={compact ? 1.5 : 0.85}
          />
        );
      })}
      <path
        d="M-80 -122Q0 -102 80 -122"
        stroke="white"
        fill="none"
        strokeWidth="1.5"
      />
      <ellipse
        cy="-174"
        rx="81"
        ry={11 + pitch * 4}
        fill="url(#product-metal)"
        stroke="#fdfdff"
        strokeWidth="2"
      />
      <ellipse cy="-174" rx="77" ry={9 + pitch * 4} fill="#d9dde6" />
      <g clipPath="url(#printZone)" fill="#f3f6ff" textAnchor="middle">
        <g transform={`translate(${label} 0)`}>
          <text y="-30" fontSize="31" fontWeight="750" letterSpacing="-2">
            {agency.name}
          </text>
          <text y="-9" fontSize="8.5" letterSpacing="3">
            FORMULA 01
          </text>
          <path
            d="M-14 68L16 38M-10 38H16V64"
            fill="none"
            stroke="white"
            strokeWidth="4"
          />
          <text y="117" fontSize="9" letterSpacing="2">
            BODY CREAM
          </text>
          <text y="134" fontSize="8.5" letterSpacing="1.5">
            150 ML
          </text>
        </g>
      </g>
      <path
        d="M-100 147Q0 171 100 147V156Q0 180 -100 156Z"
        fill="url(#product-edge)"
        opacity=".8"
      />
    </g>
  );
}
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
          range={[-0.6, 0.6]}
          onPick={pick}
        >
          {(pose) => {
            const angle = -19 + pose.yaw * 12 + progress * 9;
            const rx = 219 + 21 * d,
              ry = 98 + 22 * d + pose.pitch * 23;
            const rot = `translate(280 225) rotate(${angle})`;
            return (
              <>
                <defs>
                  <radialGradient id="shade">
                    <stop stopColor="#0b164d" stopOpacity=".2" />
                    <stop offset="1" stopColor="#27386a" stopOpacity="0" />
                  </radialGradient>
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
                  cx="273"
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
                    stroke="#acbfff"
                    strokeWidth="1.5"
                  />
                  <path
                    d={`M ${-rx - 20} 0 A ${rx + 20} ${ry + 17} 0 0 0 ${rx + 20} 0`}
                    stroke="#8ca7ff"
                    strokeWidth="2"
                    strokeDasharray="1 6"
                  />
                </g>
                {phases.map(({ icon: Icon, title }, i) => {
                  const t = [3.88, 0.04, 2.45][i] + progress * 0.18;
                  const x = Math.cos(t) * rx,
                    y = Math.sin(t) * ry;
                  return (
                    <g key={title} transform={rot} data-part={i}>
                      <g transform={`translate(${x} ${y}) rotate(${-angle})`}>
                        <title>{title}</title>
                        <circle
                          r="38"
                          cy="5"
                          fill={i === active ? "#0b197c" : "#858da2"}
                        />
                        <circle
                          r="38"
                          fill={i === active ? "url(#discBlue)" : "url(#disc)"}
                          stroke="white"
                          strokeWidth="1.5"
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
