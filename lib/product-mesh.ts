import {
  object,
  turn,
  cross,
  unit,
  blue,
  steel,
  graphite,
  porcelain,
  rubber,
  type Vec,
  type Mesh,
} from "./target-mesh";
const silver: Vec = [191, 199, 215],
  ink: Vec = [15, 31, 104],
  ice: Vec = [184, 209, 246],
  cobalt: Vec = [25, 49, 195];
const { cos, sin, PI } = Math;
const power = (v: number, n: number) => Math.sign(v) * Math.abs(v) ** n;
function minus(a: Vec, b: Vec): Vec {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function skin(
  steps: number,
  sides: number,
  point: (t: number, a: number) => Vec,
  color: (t: number, a: number) => Vec,
) {
  const m = object([0, 0, 0], [0, 0, 1]);
  for (let j = 0; j <= steps; j++)
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * PI) / sides;
      const p = point(j, angle);
      const along = minus(
        point(Math.min(j + 1, steps), angle),
        point(Math.max(j - 1, 0), angle),
      );
      const radial = minus(point(j, angle + 0.01), point(j, angle - 0.01));
      const n = unit(cross(radial, along));
      m.vertices.push({ p, n, shade: 1 });
      if (j === steps) continue;
      const a = j * sides + i,
        b = j * sides + ((i + 1) % sides),
        c = color(j, angle);
      m.triangles.push([a, b, a + sides, c], [a + sides, b, b + sides, c]);
    }
  return m;
}
function rod(start: Vec, end: Vec, r: number, c: Vec) {
  const v = minus(end, start),
    l = Math.hypot(...v),
    m = object(start, v);
  turn(
    m,
    [
      [0, 0, c],
      [r, 0, c],
      [r, l, c],
      [0, l, c],
    ],
    12,
  );
  return m;
}
function audio() {
  const parts: Mesh[] = [];
  // The padded arch curves over independent telescoping yokes.
  for (const side of [-1, 1]) {
    const cup = object([side * 108, -76, 0], [side, 0.26, 0]);
    turn(
      cup,
      [
        [0, -22, rubber],
        [32, -23, graphite],
        [34, -37, rubber],
        [40, -46, rubber],
        [51, -47, graphite],
        [60, -42, graphite],
        [65, -28, rubber],
        [64, -14, ink],
        [63, -11, silver],
        [65, -8, silver],
        [65, -5, blue],
        [65, 11, blue],
        [62, 21, cobalt],
        [55, 28, blue],
        [45, 31, blue],
        [34, 32, blue],
        [32, 32, ink],
        [31, 33, silver],
        [28, 34, silver],
        [26, 34, cobalt],
        [0, 35, cobalt],
      ],
      72,
    );
    for (const vertex of cup.vertices)
      vertex.p[1] = -76 + (vertex.p[1] + 76) * 1.22;
    parts.push(cup);
    parts.push(
      rod([side * 128, -17, 0], [side * 128, 50, 0], 8, silver),
      rod([side * 128, 15, 0], [side * 128, 42, 0], 10, blue),
    );
    for (let j = -1; j <= 1; j++)
      parts.push(
        rod(
          [side * 140, -69 + j * 12, 32],
          [side * 146, -69 + j * 12, 32],
          3,
          steel,
        ),
      );
  }
  parts.push(
    skin(
      64,
      28,
      (j, a) => {
        const angle = (PI * j) / 64;
        const r = 128 + (sin(angle) * 10 + 9) * power(cos(a), 0.75);
        return [
          r * cos(angle),
          39 + r * sin(angle) * 0.93,
          -power(sin(a), 0.75) * (16 + 9 * sin(angle)),
        ];
      },
      (_, a) => (cos(a) < -0.3 ? graphite : cos(a) < 0 ? silver : blue),
    ),
  );
  return parts;
}
function timepiece() {
  const dial = object([0, 0, 0], [0, 0, 1]);
  turn(
    dial,
    [
      [0, -17, graphite],
      [67, -17, silver],
      [74, -13, silver],
      [76, -8, steel],
      [76, 10, silver],
      [75, 15, porcelain],
      [71, 19, steel],
      [69, 18, silver],
      [66, 15, ink],
      [65, 12, cobalt],
      [0, 12, cobalt],
    ],
    96,
  );
  const parts = [dial];
  for (const side of [-1, 1]) {
    for (let j = 0; j < 6; j++) {
      const y = side * (70 + 18 * j),
        z = -j * j * 2.7;
      const link = skin(
        5,
        24,
        (k, a) => {
          const d = [0.1, 0.94, 1, 1, 0.94, 0.1][k],
            dy = [-9, -8, -6, 6, 8, 9][k];
          return [
            (40 - j) * power(cos(a), 0.32) * d,
            y + dy,
            z - 6 * power(sin(a), 0.45) * d - side * dy * 0.3 * j,
          ];
        },
        (_, a) => (Math.abs(cos(a)) < 0.15 ? steel : silver),
      );
      parts.push(link);
    }
  }
  for (let i = 0; i < 60; i++) {
    const a = (i * PI) / 30;
    const r = i % 5 ? 58 : 50;
    parts.push(
      rod(
        [r * cos(a), r * sin(a), 13],
        [62 * cos(a), 62 * sin(a), 13],
        i % 5 ? 0.7 : 2,
        porcelain,
      ),
    );
  }
  parts.push(
    rod([0, 0, 16], [-34, 21, 16], 4, porcelain),
    rod([0, 0, 19], [45, 27, 19], 2.7, porcelain),
    rod([11, 14, 21], [-30, -43, 21], 1, silver),
    rod([0, 0, 17], [0, 0, 24], 5, silver),
    rod([73, 0, 1], [85, 0, 1], 11, steel),
  );
  return parts;
}
function perfume() {
  const body = skin(
    13,
    120,
    (j, a) => {
      const [y, w, d] = [
        [-145, 0.2, 0.2],
        [-145, 90, 42],
        [-142, 100, 47],
        [-132, 104, 51],
        [-120, 104, 51],
        [-114, 103, 50],
        [34, 103, 50],
        [39, 104, 51],
        [49, 104, 51],
        [57, 101, 49],
        [62, 96, 44],
        [65, 46, 24],
        [69, 25, 23],
        [70, 0.1, 0.1],
      ][j];
      return [power(cos(a), 0.34) * w, y, -power(sin(a), 0.34) * d];
    },
    (j, a) =>
      j >= 5 && j <= 6
        ? Math.abs(cos(a)) > 0.82
          ? ice
          : Math.abs(cos(a)) > 0.73
            ? porcelain
            : j === 6
              ? silver
              : blue
        : j === 3 || j === 9
          ? porcelain
          : ice,
  );
  const lid = object([0, 0, 0], [0, 1, 0]);
  turn(
    lid,
    [
      [0, 67, steel],
      [26, 67, silver],
      [26, 79, graphite],
      [23, 81, steel],
      [23, 88, silver],
      [41, 88, silver],
      [44, 91, cobalt],
      [44, 139, blue],
      [42, 143, silver],
      [39, 145, blue],
      [0, 145, blue],
    ],
    64,
  );
  const plate = skin(
    3,
    24,
    (i, a) => [
      power(cos(a), 0.12) * [0.1, 46, 46, 0.1][i],
      [-80, -79, -7, -6][i],
      50 - power(sin(a), 0.12) * 1.5,
    ],
    () => porcelain,
  );
  return [
    body,
    lid,
    plate,
    rod([-12, -55, 53], [12, -31, 53], 2, ink),
    rod([12, -31, 53], [12, -49, 53], 2, ink),
    rod([12, -31, 53], [-6, -31, 53], 2, ink),
  ];
}
function runner() {
  // Section stations along the last, from heel to toe.
  const profile = [
    [-181, 5, -36, 3],
    [-176, 47, 51, 37],
    [-161, 54, 67, 51],
    [-138, 55, 62, 54],
    [-101, 52, 45, 56],
    [-70, 47, 43, 54],
    [-51, 46, 60, 55],
    [-30, 45, 72, 57],
    [-10, 44, 61, 59],
    [18, 49, 40, 60],
    [55, 54, 16, 60],
    [89, 57, 1, 58],
    [127, 52, -7, 54],
    [157, 44, -12, 47],
    [176, 28, -19, 38],
    [181, 3, -23, 30],
  ];
  const parts: Mesh[] = [];
  for (let layer = 0; layer < 3; layer++) {
    const m = skin(
      profile.length - 1,
      48,
      (i, a) => {
        const [x, width, top, bottom] = profile[i];
        const y = -bottom;
        const lo = layer === 0 ? y - 15 : layer === 1 ? y - 10 : y + 16;
        const hi = layer === 0 ? y - 6 : layer === 1 ? y + 20 : top;
        const taper = i === 0 || i === profile.length - 1 ? 0.01 : 1;
        return [
          x,
          (hi + lo) / 2 +
            (power(cos(a), layer === 2 ? 0.76 : 0.36) * (hi - lo) * taper) / 2,
          power(sin(a), layer === 2 ? 0.83 : 0.55) *
            Math.max(1, width + (layer === 2 ? -4 : 1)) *
            taper,
        ];
      },
      (i, a) =>
        layer === 0
          ? rubber
          : layer === 1
            ? i <= 2
              ? ice
              : porcelain
            : i >= 12 || i < 3
              ? cobalt
              : cos(a) > 0.74 && i < 6
                ? rubber
                : i === 4 || i === 8 || i === 9
                  ? blue
                  : ice,
    );
    parts.push(m);
  }
  for (let i = 6; i < 11; i++) {
    const [x, , top] = profile[i];
    for (const side of [-1, 1]) {
      const next = profile[i + 1];
      const apex: Vec = [(x + next[0]) / 2, (top + next[2]) / 2 + 5 + side, 0];
      parts.push(
        rod([x, top - 4, side * 26], apex, 3.8, porcelain),
        rod(apex, [next[0], next[2] - 4, -side * 26], 3.8, porcelain),
      );
    }
  }
  for (const side of [-1, 1]) {
    parts.push(
      rod([-125, 19, side * 49], [-61, -20, side * 45], 6, cobalt),
      rod([-61, -20, side * 45], [88, -16, side * 53], 6, cobalt),
    );
  }
  return parts;
}
export function productMeshes(index: number) {
  return [audio, runner, timepiece, perfume][index - 1]();
}
