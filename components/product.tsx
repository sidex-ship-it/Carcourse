import { agency } from "@/config/agency";
import type { Pose } from "./model-view";
import { Studio, fixed } from "./studio";

const radius = 101;
const blues = [
  "#071158",
  "#2855dd",
  "#09157a",
  "#102fc4",
  "#2452f3",
  "#436fff",
  "#2854fe",
  "#1a38ee",
  "#0e23bd",
  "#07168b",
  "#030e59",
  "#122cbd",
  "#051575",
  "#3456d5",
  "#050e4a",
];
const stops = [
  0, 0.014, 0.036, 0.1, 0.176, 0.22, 0.295, 0.46, 0.59, 0.7, 0.79, 0.85, 0.94,
  0.982, 1,
];

// Orthographic projection of a turned bottle. A label's horizontal basis is
// the local tangent, including the vertical component from camera elevation.
export function Product({
  yaw,
  pitch,
  compact,
  prefix = "hero",
}: Pose & { compact: boolean; prefix?: string }) {
  const s = Math.sin(pitch),
    c = Math.cos(pitch);
  const front = (y: number, r: number) =>
    `M${-r} ${fixed(c * y)}a${r} ${fixed(s * r)} 0 0 0 ${2 * r} 0`;
  function band(top: number, bottom: number, r: number, base = r) {
    return (
      front(top, r) +
      `L${base} ${fixed(c * bottom)}a${base} ${fixed(s * base)} 0 0 1 ${-2 * base} 0Z`
    );
  }
  const mark = (a: number, y: number) => {
    const normal = Math.cos(a),
      x = Math.sin(a);
    return `matrix(${fixed(normal)} ${fixed(-s * x)} 0 ${fixed(c)} ${fixed(radius * x)} ${fixed(c * y + radius * s * normal)})`;
  };
  function line(
    text: string,
    y: number,
    size: number,
    track: number,
    angle = yaw,
    bold = false,
  ) {
    const letters = Array.from(text);
    return (
      <g fontSize={size} textAnchor="middle" fontWeight={bold ? 760 : 570}>
        {letters.map((letter, i) => {
          const a = angle + ((i - (letters.length - 1) / 2) * track) / radius;
          if (Math.cos(a) < 0.065) return null;
          return (
            <text
              key={i}
              transform={mark(a, y)}
              opacity={Math.min(1, Math.cos(a) * 3)}
            >
              {letter}
            </text>
          );
        })}
      </g>
    );
  }
  const angle = 17 + Math.sin(yaw) * 3;
  const shoulderTop = -78 * c;
  const heel = 148 * c;
  const ribs = compact ? 44 : 90;
  return (
    <g transform={`translate(278 219) rotate(${angle})`}>
      <Studio id={prefix + "flask"} />
      <defs>
        <linearGradient id={prefix + "glass-body"}>
          {blues.map((color, i) => (
            <stop key={i} offset={stops[i]} stopColor={color} />
          ))}
        </linearGradient>
        <linearGradient id={prefix + "shoulder"} x2="0" y2="1">
          <stop stopColor="#030a31" stopOpacity=".84" />
          <stop offset=".19" stopColor="#0d2086" stopOpacity=".35" />
          <stop offset=".43" stopColor="#d2edff" stopOpacity=".82" />
          <stop offset=".54" stopColor="#89acff" stopOpacity=".47" />
          <stop offset=".76" stopColor="#184afd" stopOpacity=".28" />
          <stop offset="1" stopColor="#2b49d9" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={prefix + "bodyTint"} x2=".18" y2="1">
          <stop stopColor="#02083b" stopOpacity=".25" />
          <stop offset=".32" stopColor="#2766ff" stopOpacity=".1" />
          <stop offset=".8" stopColor="#051562" stopOpacity=".03" />
          <stop offset=".96" stopColor="#000632" stopOpacity=".6" />
          <stop offset="1" stopColor="#607aff" stopOpacity=".12" />
        </linearGradient>
        <linearGradient id={prefix + "bottleShine"}>
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset=".51" stopColor="white" stopOpacity=".4" />
          <stop offset=".55" stopColor="#ddeeff" stopOpacity=".13" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={prefix + "neck"} x2="0" y2="1">
          <stop stopColor="#030620" />
          <stop offset=".8" stopColor="#011152" stopOpacity=".62" />
          <stop offset="1" stopColor="#020624" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={prefix + "capTop"} x2=".8" y2=".6">
          <stop stopColor="#7f8796" />
          <stop offset=".24" stopColor="#f9fcff" />
          <stop offset=".6" stopColor="#bdc7dc" />
          <stop offset=".92" stopColor="#edf3ff" />
          <stop offset="1" stopColor="#a4afc2" />
        </linearGradient>
        <pattern
          id={prefix + "finish"}
          width="6"
          height="2.2"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 .6H6"
            stroke="white"
            strokeOpacity=".2"
            strokeWidth=".45"
          />
        </pattern>
      </defs>
      {/* Thick glass base and radiused shoulders */}
      <path d={band(146, 166, 99, 89)} fill="#01082c" />
      <path d={band(147, 164, 101, 93)} fill={`url(#${prefix}flaskblue)`} />
      <path d={front(163, 94)} fill="none" stroke="#698af8" strokeWidth="1.6" />
      <path d={band(-78, 150, radius)} fill={`url(#${prefix}glass-body)`} />
      <path d={band(-78, 151, radius)} fill={`url(#${prefix}bodyTint)`} />
      <path
        d={band(139, 150, 101)}
        fill={`url(#${prefix}flaskblue)`}
        opacity=".32"
      />
      <path
        d={front(150, 100)}
        stroke="#bcdfff"
        strokeWidth=".95"
        opacity=".8"
        fill="none"
      />
      <path
        d={
          front(-78, 101) +
          `C101 ${shoulderTop - 23} 87 ${-106 * c} 64 ${-106 * c}H-64C-87 ${-106 * c} -101 ${shoulderTop - 23} -101 ${shoulderTop}Z`
        }
        fill={`url(#${prefix}glass-body)`}
      />
      <ellipse
        cy={-106 * c}
        rx="65"
        ry={65 * s}
        fill={`url(#${prefix}flaskblue)`}
      />
      <path
        d={
          front(-78, 101) +
          `C101 ${shoulderTop - 23} 87 ${-106 * c} 64 ${-106 * c}H-64C-87 ${-106 * c} -101 ${shoulderTop - 23} -101 ${shoulderTop}Z`
        }
        fill={`url(#${prefix}shoulder)`}
      />
      <ellipse
        cy={-102 * c}
        rx="72"
        ry={s * 72 + 4}
        fill={`url(#${prefix}neck)`}
      />
      <path
        d={`M-98 ${heel}V${shoulderTop}Q-98 ${shoulderTop - 18} -80 ${shoulderTop - 22}Q-95 ${shoulderTop - 14} -95 ${shoulderTop}V${heel}Z`}
        fill="#b9dfff"
        opacity=".38"
      />
      {/* Foil print on both faces */}
      <g fill="#f3f7ff">
        {line(agency.name, -39, 31, 20.8, yaw, true)}
        {line("FORMULA 01", -19, 8.5, 8.7)}
        {Math.cos(yaw) > 0.14 && (
          <path
            d="M-20 21L21 -20M-15 -20H21V16"
            transform={mark(yaw, 34)}
            stroke="white"
            fill="none"
            strokeWidth="5"
          />
        )}
        {line("BODY CREAM", 96, 9, 8.5)}
        {line("150 ML", 112, 8, 7.8)}
        {line("01", -4, 58, 33, yaw + Math.PI, true)}
        {line(agency.name, 30, 14, 13, yaw + Math.PI, true)}
        {line("BODY CREAM", 52, 8, 7, yaw + Math.PI)}
        {[-1, 1].map((side) => {
          const a = yaw + (side * Math.PI) / 2;
          return (
            Math.cos(a) > 0.28 && (
              <g key={side} transform={mark(a, 30)} opacity=".65">
                <path stroke="#b0d7ff" d="M0 -88V88" />
                {Array.from({ length: 25 }, (_, j) => (
                  <path
                    key={j}
                    stroke="white"
                    d={`M0 ${j * 7 - 84}h${j % 6 ? 5 : 12}`}
                  />
                ))}
              </g>
            )
          );
        })}
      </g>
      <path
        d={`M-77 ${heel - 6}V${shoulderTop + 9}Q-61 ${shoulderTop - 7} -37 ${shoulderTop + 9}V${heel + 4}Z`}
        fill={`url(#${prefix}bottleShine)`}
        opacity=".48"
      />
      <path d={band(-120, -105, 64)} fill={`url(#${prefix}flasksilver)`} />
      <path d={band(-112, -108, 64)} fill="#090f2a" opacity=".65" />
      {/* The cap grooves follow the same angular position as the foil. */}
      <path d={band(-117, -112, 79, 75)} fill={`url(#${prefix}flasksilver)`} />
      <path d={band(-175, -116, 81)} fill={`url(#${prefix}flasksilver)`} />
      <path d={band(-175, -116, 81)} fill={`url(#${prefix}finish)`} />
      {[-171, -124, -120, -116].map((y, i) => (
        <path
          key={y}
          d={front(y, 81)}
          fill="none"
          stroke={i === 2 ? "#1b2434" : "white"}
          opacity=".73"
          strokeWidth="1.2"
        />
      ))}
      <g fill="none">
        {[0, 1].map((i) => {
          const paths = Array.from({ length: ribs }, (_, j) => {
            const a =
              ((Math.PI * j) / ribs + (yaw % Math.PI) + Math.PI + i * 0.011) %
              Math.PI;
            return `M${fixed(-80.6 * Math.cos(a))} ${fixed(-168 * c + 80.6 * s * Math.sin(a))}v${fixed(42 * c)}`;
          });
          return (
            <path
              key={i}
              d={paths.join("")}
              stroke={i ? "white" : "#1d2434"}
              strokeOpacity={i ? 0.42 : 0.49}
              strokeWidth={compact ? 1.1 : 0.82}
            />
          );
        })}
      </g>
      <path d={band(-178, -174, 78, 81)} fill={`url(#${prefix}flasksilver)`} />
      <ellipse
        cy={-178 * c}
        rx="78"
        ry={78 * s}
        fill={`url(#${prefix}capTop)`}
        stroke="#fdfdff"
        strokeWidth="1.6"
      />
      <g transform={`translate(0 ${-178 * c}) scale(1 ${s})`} fill="none">
        {[74, 71, 68, 64, 58, 51, 43].map((r) => (
          <circle
            key={r}
            r={r}
            stroke="#626c81"
            opacity={r === 71 ? 0.72 : 0.24}
            strokeWidth="1.25"
          />
        ))}
        <path
          d="M-19 18L18 -19M-16 -19H18V14"
          transform={`rotate(${(yaw * 180) / Math.PI})`}
          stroke="#818ba2"
          strokeWidth="6"
        />
      </g>
    </g>
  );
}
