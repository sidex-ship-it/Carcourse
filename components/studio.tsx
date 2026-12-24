import { memo } from "react";
// Reusable studio reflections. Positions follow the apparent width of a
// cylindrical wall, so the narrow rim lights stay near its silhouette.
const wallStops = [
  [0, "#020937", "#343b53"],
  [0.015, "#416df1", "#d4dff8"],
  [0.04, "#0b259f", "#53596c"],
  [0.092, "#1134cb", "#7d859a"],
  [0.19, "#345afd", "#e1e6f4"],
  [0.235, "#94c5ff", "#fff"],
  [0.25, "#688fff", "#f7faff"],
  [0.29, "#2a55ff", "#c5cfdf"],
  [0.42, "#1c37ee", "#b1bacb"],
  [0.56, "#1024c0", "#858c9c"],
  [0.69, "#081887", "#646978"],
  [0.75, "#03105c", "#343a4e"],
  [0.773, "#1026ac", "#717c91"],
  [0.843, "#486fff", "#ebf2ff"],
  [0.88, "#223bda", "#bbc5d8"],
  [0.95, "#05137b", "#586075"],
  [0.987, "#577dfc", "#f0f3ff"],
  [1, "#071557", "#52596e"],
] as const;
export const Studio = memo(function Studio({ id }: { id: string }) {
  return (
    <defs>
      {["blue", "silver"].map((kind, i) => (
        <linearGradient key={kind} id={id + kind}>
          {wallStops.map(([offset, blue, silver]) => (
            <stop key={offset} offset={offset} stopColor={i ? silver : blue} />
          ))}
        </linearGradient>
      ))}
      {["enamel", "satin"].map((kind, i) => (
        <linearGradient
          key={kind}
          id={id + kind}
          x1=".13"
          x2=".95"
          y1="0"
          y2=".84"
        >
          {(i
            ? [
                "#f9fcff",
                "#a9b5cb",
                "#d4ddec",
                "#fff",
                "#bac5da",
                "#808ba4",
                "#ebefff",
              ]
            : [
                "#91c3ff",
                "#2a56ed",
                "#2b4eff",
                "#648bff",
                "#1939e3",
                "#041eac",
                "#578aff",
              ]
          ).map((color, j) => (
            <stop key={j} offset={j / 6} stopColor={color} />
          ))}
        </linearGradient>
      ))}
      <linearGradient id={id + "depth"} x2="0" y2="1">
        <stop stopColor="#0d1733" stopOpacity=".54" />
        <stop offset=".18" stopColor="#10173a" stopOpacity=".18" />
        <stop offset=".61" stopColor="#101742" stopOpacity="0" />
        <stop offset=".96" stopColor="#000825" stopOpacity=".35" />
        <stop offset="1" stopColor="#c7dcff" stopOpacity=".25" />
      </linearGradient>
      <radialGradient id={id + "ground"}>
        <stop stopColor="#060d3b" stopOpacity=".32" />
        <stop offset=".55" stopColor="#0e1b4e" stopOpacity=".11" />
        <stop offset="1" stopColor="#122657" stopOpacity="0" />
      </radialGradient>
    </defs>
  );
});
export const fixed = (n: number) => Math.round(n * 100) / 100;
