import { prepare } from "./target-renderer";
import {
  object,
  turn,
  cross,
  unit,
  porcelain,
  type Vec,
  type Mesh,
} from "./target-mesh";
import { pigment, Finish as F } from "./product-light";
const silver = pigment([195, 202, 215], F.metal),
  steel = pigment([119, 129, 148], F.metal),
  graphite = pigment([49, 53, 66], F.cloth),
  rubber = pigment([23, 26, 36], F.cloth),
  blue = pigment([32, 57, 224], F.lacquer),
  ink = pigment([9, 17, 68], F.paint),
  cobalt = pigment([12, 36, 173], F.lacquer),
  ice = pigment([173, 197, 236], F.glass);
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
  // Adjacent strips share their vertices. Evaluate the profile once per point.
  const positions: Vec[] = [];
  for (let j = 0; j <= steps; j++)
    for (let i = 0; i < sides; i++)
      positions.push(point(j, (i * 2 * PI) / sides));
  for (let j = 0; j <= steps; j++)
    for (let i = 0; i < sides; i++) {
      const angle = (i * 2 * PI) / sides;
      const p = positions[j * sides + i];
      const along = minus(
        positions[Math.min(j + 1, steps) * sides + i],
        positions[Math.max(j - 1, 0) * sides + i],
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
function lathe(
  origin: Vec,
  axis: Vec,
  profile: Parameters<typeof turn>[1],
  segments = 64,
) {
  const m = object(origin, axis);
  turn(m, profile, segments);
  return m;
}
const vertical: Vec = [0, 1, 0],
  front: Vec = [0, 0, 1];
function arrow(at: (x: number, y: number) => Vec, size: number, color: Vec) {
  const tip = at(size, size);
  return [
    rod(at(-size, -size), tip, size * 0.115, color),
    rod(at(-size, size), tip, size * 0.115, color),
    rod(at(size, -size), tip, size * 0.115, color),
  ];
}

function cream() {
  const label = pigment([20, 54, 213], F.foil);
  const cap = pigment([204, 210, 220], F.cap);
  const body = lathe(
    [0, 0, 0],
    vertical,
    [
      [0, -157, ink],
      [84, -157, blue],
      [90, -161, cobalt],
      [95, -160, cobalt],
      [99, -157, blue],
      [101, -150, blue],
      [101, -141, label],
      [101, 74, blue],
      [100, 83, blue],
      [97, 90, blue],
      [92, 96, blue],
      [85, 100, blue],
      [73, 103, ink],
      [69, 103, ink, 0.5],
      [69, 112, silver],
      [0, 112, steel],
    ],
    128,
  );
  const lid = lathe(
    [0, 0, 0],
    vertical,
    [
      [0, 107, rubber],
      [71, 107, steel],
      [75, 109, silver],
      [79, 111, silver],
      [80, 114, graphite],
      [80, 115, silver],
      [81, 116, silver],
      [81, 120, steel],
      [80, 121, steel],
      [80, 168, silver],
      [81, 169, silver],
      [81, 172, silver],
      [79, 175, silver],
      [75, 176, steel],
      [73, 176, steel],
      [72, 175, cap],
      [0, 175, cap],
    ],
    120,
  );
  const knurl = skin(
    3,
    480,
    (i, a) => {
      const radius =
        i === 0 || i === 3 ? 80.6 : 81.45 + 0.65 * Math.cos(a * 120);
      return [radius * cos(a), [120, 121, 167, 169][i], -radius * sin(a)];
    },
    () => silver,
  );
  return [body, lid, knurl];
}

function audio() {
  const parts: Mesh[] = [];
  for (const side of [-1, 1]) {
    const axis: Vec = [side, 0.225, 0];
    const cup = lathe(
      [side * 105, -78, 0],
      axis,
      [
        [0, -20, rubber, 0.5],
        [34, -20, rubber, 0.38],
        [36, -31, rubber, 0.6],
        [38, -42, graphite, 0.75],
        [43, -48, graphite],
        [50, -50, graphite],
        [56, -49, graphite],
        [61, -45, graphite],
        [64, -38, graphite],
        [65, -30, graphite],
        [65, -19, graphite],
        [64, -15, rubber],
        [60, -12, rubber, 0.5],
        [59, -10, steel],
        [65, -9, silver],
        [66, -5, ink],
        [65, -3, blue],
        [66, 0, blue],
        [65, 11, blue],
        [63, 18, blue],
        [60, 23, blue],
        [54, 29, blue],
        [45, 33, blue],
        [34, 35, blue],
        [0, 36, blue],
      ],
      80,
    );
    for (const { p, n } of cup.vertices) {
      p[1] = -78 + (p[1] + 78) * 1.22;
      n[1] /= 1.22;
      const d = Math.hypot(...n);
      for (let i = 0; i < 3; i++) n[i] /= d;
    }
    parts.push(
      cup,
      ...arrow(
        (x, y) => [side * (140.7 - y * 0.185), -68 + y, -side * x],
        12,
        silver,
      ),
    );
    parts.push(
      rod([side * 126, -18, 0], [side * 126, 56, 0], 6, silver),
      lathe(
        [side * 126, 0, 0],
        vertical,
        [
          [0, 8, steel],
          [10, 8, silver],
          [10, 12, ink],
          [10, 13, blue],
          [11, 14, blue],
          [11, 45, blue],
          [0, 50, blue],
        ],
        32,
      ),
    );
    for (const j of [-1, 1]) {
      parts.push(
        rod([side * 126, 13, j * 8], [side * 126, -14, j * 23], 3.7, steel),
      );
    }
    if (side === 1) {
      parts.push(
        lathe(
          [124, -141, 23],
          [0.5, -0.83, 0.3],
          [
            [0, 0, steel],
            [9, 0, steel],
            [9, 8, silver],
            [8, 10, graphite],
            [0, 10, graphite],
          ],
          32,
        ),
      );
    }
  }
  parts.push(
    skin(
      64,
      36,
      (j, a) => {
        const t = (PI * j) / 64;
        const r = 126 + (7 + 6 * sin(t)) * power(cos(a), 0.76);
        return [
          r * cos(t),
          40 + r * sin(t) * 0.98,
          -power(sin(a), 0.62) * (12 + 14 * sin(t)),
        ];
      },
      (_, a) => (cos(a) < -0.3 ? graphite : cos(a) < 0.05 ? silver : blue),
    ),
  );
  return parts;
}

function timepiece() {
  const dialColor = pigment([17, 50, 159], F.dial);
  const dial = lathe(
    [0, 0, 0],
    front,
    [
      [0, -21, steel],
      [50, -21, silver],
      [54, -20, steel],
      [59, -17, silver],
      [69, -17, steel],
      [74, -14, silver],
      [77, -9, silver],
      [77, 8, steel],
      [76, 10, silver],
      [79, 12, silver],
      [79, 15, steel],
      [78, 17, silver],
      [74, 20, silver],
      [70, 20, steel],
      [68, 19, silver],
      [66, 17, ink],
      [64, 14, ink],
      [63, 14, dialColor],
      [0, 14, dialColor],
    ],
    120,
  );
  const parts = [dial];
  // Articulated centre and outer links follow the same wrist curve.
  for (const side of [-1, 1]) {
    for (let j = 0; j < 16; j++) {
      for (const column of [-1, 0, 1]) {
        const w = column ? 12 : 19;
        const count = column ? 16 : 15.5;
        if (!column && j === 15) continue;
        const link = skin(
          5,
          16,
          (k, a) => {
            const bevel = [0.15, 0.85, 1, 1, 0.85, 0.15][k],
              dy = [-10, -9.6, -8, 8, 9.6, 10][k];
            const theta =
              0.44 +
              ((j + (column ? 0 : 0.5) + dy / 20 + 0.5) * (PI - 0.44)) / count;
            const thickness = power(-sin(a), 0.32) * (column ? 6 : 7) * bevel;
            return [
              (column * 31 + w * power(cos(a), 0.27) * bevel) *
                (1 - 0.12 * Math.min(1, j / 6)),
              side * (146 + thickness) * sin(theta),
              -90 + (100 + thickness) * cos(theta),
            ];
          },
          (k) => (k === 2 ? (column ? silver : steel) : silver),
        );
        if (side < 0)
          for (const tri of link.triangles) [tri[0], tri[1]] = [tri[1], tri[0]];
        if (side < 0)
          for (const v of link.vertices) v.n = v.n.map((n) => -n) as Vec;
        parts.push(link);
      }
    }
    for (const x of [-36, 36])
      parts.push(rod([x, side * 46, 0], [x, side * 74, -1], 9, silver));
  }

  for (let i = 0; i < 60; i++) {
    const a = (i * PI) / 30,
      r = i % 5 ? 59 : 48;
    parts.push(
      rod(
        [r * cos(a), r * sin(a), 15.5],
        [62 * cos(a), 62 * sin(a), 15.5],
        i % 5 ? 0.6 : 1.75,
        porcelain,
      ),
    );
  }
  for (const side of [-1, 1]) {
    const origin: Vec = [side * 27, -6, 15];
    parts.push(
      lathe(
        origin,
        front,
        [
          [0, 0, ink],
          [16, 0, steel],
          [16, 1, silver],
          [14.5, 1, ink],
          [0, 1, ink],
        ],
        40,
      ),
    );
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6;
      parts.push(
        rod(
          [origin[0] + 11 * cos(a), -6 + 11 * sin(a), 16.6],
          [origin[0] + 13 * cos(a), -6 + 13 * sin(a), 16.6],
          0.55,
          porcelain,
        ),
      );
    }
    parts.push(
      rod([origin[0], -6, 17], [origin[0] + side * 8, 1, 17], 0.9, porcelain),
    );
  }
  parts.push(
    rod([0, 0, 18], [-34, 21, 18], 3.8, silver),
    rod([0, 0, 21], [45, 27, 21], 2.65, silver),
    rod([11, 14, 24], [-30, -43, 24], 0.86, porcelain),
    rod([0, 0, 17], [0, 0, 25], 4.8, steel),
    lathe(
      [75, 0, 1],
      [1, 0, 0],
      [
        [0, 0, steel],
        [9, 0, steel],
        [10, 4, silver],
        [12, 4, silver],
        [12, 11, steel],
        [9, 13, silver],
        [0, 13, silver],
      ],
      36,
    ),
  );
  return parts;
}

function perfume() {
  const glass = pigment([119, 165, 227], F.glass);
  const profile = [
    [-143, 0.1, 0.1],
    [-143, 87, 39],
    [-142, 93, 43],
    [-138, 98, 48],
    [-132, 100, 50],
    [-124, 100, 50],
    [-122, 100, 50],
    [-118, 100, 50],
    [-114, 100, 50],
    [24, 100, 50],
    [27, 100, 50],
    [30, 100, 50],
    [44, 100, 50],
    [51, 98, 49],
    [56, 94, 46],
    [60, 86, 42],
    [62, 50, 30],
    [64, 30, 22],
    [68, 23, 21],
    [69, 0.1, 0.1],
  ];
  const body = skin(
    profile.length - 1,
    128,
    (i, a) => {
      const [y, x, z] = profile[i];
      return [x * power(cos(a), 0.38), y, -z * power(sin(a), 0.38)];
    },
    (i, a) => {
      const f = Math.abs(cos(a));
      if (i === 8) {
        if (f > 0.97) return cobalt;
        if (f > 0.91) return glass;
        if (f > 0.86) return ice;
        if (f > 0.825) return porcelain;
        if (f > 0.75) return cobalt;
        return blue;
      }
      return [
        glass,
        steel,
        ice,
        glass,
        ice,
        glass,
        ink,
        cobalt,
        blue,
        ink,
        cobalt,
        ice,
        glass,
        ice,
        porcelain,
        ice,
        glass,
        ice,
        steel,
      ][i];
    },
  );
  const lid = lathe(
    [0, 0, 0],
    vertical,
    [
      [0, 64, steel],
      [25, 64, silver],
      [28, 68, steel],
      [28, 72, silver],
      [24, 73, silver],
      [24, 88, steel],
      [29, 89, ink],
      [43, 90, silver],
      [45, 92, silver],
      [45, 95, ink],
      [45, 97, cobalt],
      [45, 142, blue],
      [44, 146, blue],
      [41, 148, blue],
      [38, 148, steel],
      [37, 148, silver],
      [36, 148, blue],
      [0, 148, blue],
    ],
    96,
  );
  const plate = skin(
    5,
    36,
    (i, a) => {
      const t = [0.08, 0.94, 1, 1, 0.94, 0.08][i];
      return [
        power(cos(a), 0.17) * 57 * t,
        [-87, -86, -84, 10, 12, 13][i],
        50.3 - power(sin(a), 0.17) * 2.1 * t,
      ];
    },
    (i, a) =>
      i === 2 && sin(a) < 0 ? pigment([244, 243, 235], F.label) : silver,
  );
  return [body, lid, plate, ...arrow((x, y) => [x, 148.8, -y], 13, silver)];
}
function runner() {
  // Heel to toe: x, width, collar/instep height and rocker profile.
  const last = [
    [-182, 1, -22, -28],
    [-180, 17, 5, -36],
    [-174, 34, 49, -43],
    [-161, 47, 63, -48],
    [-145, 51, 60, -52],
    [-120, 52, 54, -54],
    [-96, 49, 47, -53],
    [-73, 47, 45, -49],
    [-51, 46, 54, -46],
    [-38, 46, 72, -46],
    [-19, 48, 69, -48],
    [5, 51, 50, -51],
    [32, 55, 31, -54],
    [60, 59, 15, -55],
    [93, 60, 4, -54],
    [121, 56, 0, -49],
    [144, 50, -2, -44],
    [163, 40, -5, -37],
    [176, 26, -11, -29],
    [182, 1, -18, -21],
  ];
  const steps = (last.length - 1) * 5;
  const at = (t: number) =>
    last[0].map((_, k) => {
      const j = Math.floor(t / 5),
        f = t / 5 - j;
      const val = (i: number) =>
        last[Math.max(0, Math.min(last.length - 1, j + i))][k];
      const p = val(0),
        q = val(1);
      return (
        p +
        (q - p) * f * f * (3 - 2 * f) +
        f * (1 - f) * ((1 - f) * (q - val(-1)) - f * (val(2) - p)) * 0.5
      );
    });
  const stations = Array.from({ length: steps + 1 }, (_, i) => at(i));
  const mesh = pigment([215, 222, 235], F.cloth),
    navy = pigment([19, 40, 151], F.cloth);
  const parts: Mesh[] = [];
  for (let layer = 0; layer < 3; layer++) {
    parts.push(
      skin(
        steps,
        40,
        (i, a) => {
          const [x, width, , y] = stations[i];
          const taper = Math.min(1, width / 30);
          const lift = layer === 0 ? -14 : layer === 1 ? -2 : 10;
          const h = layer === 0 ? 3.5 : layer === 1 ? 10 : 4;
          const arch = Math.exp(-((x + 44) ** 2) / 3300);
          return [
            x,
            y +
              taper *
                (lift + h * power(cos(a), 0.4) + (layer === 0 ? 0 : 3 * arch)),
            (width + (layer === 1 ? 2 : 0) * taper) * power(sin(a), 0.48),
          ];
        },
        (i, a) =>
          layer === 0
            ? i % 3 === 0
              ? graphite
              : rubber
            : layer === 1
              ? cos(a) < -0.58
                ? mesh
                : porcelain
              : i < 29 || i > 81
                ? cobalt
                : mesh,
      ),
    );
  }
  const opening = (x: number, a: number) =>
    ((x + 107) / 52) ** 2 + (Math.sin(a) / 0.64) ** 2;
  function upper(t: number, a: number, offset = 0): Vec {
    const [x, width, top, y] = stations[t] ?? at(t);
    const c = cos(a),
      u = sin(a);
    const low = y + 7,
      neck = opening(x, a);
    const hollow = c > 0 ? Math.min(1, Math.max(0, (1 - neck) * 3)) : 0;
    return [
      x,
      (top + low) / 2 +
        (power(c, 0.76) * (top - low)) / 2 -
        hollow * (top - low) * 0.87 +
        offset * c,
      (width * 0.946 + offset) * power(u, 0.88) * (1 - 0.14 * c),
    ];
  }
  parts.push(
    skin(
      steps,
      72,
      (i, a) => upper(i, a),
      (i, a) => {
        const [x] = stations[i],
          c = cos(a + 0.044),
          neck = opening(x, a + 0.044);
        if (c > 0 && neck < 1.18) return rubber;
        if (i < 18 || i >= 83) return cobalt;
        if (x > -50 && x < 80 && c > 0.82) return navy;
        if (x > -50 && x < 80 && c > 0.65) return blue;
        return mesh;
      },
    ),
  );
  // The padded opening follows the same ellipse as the recessed lining.
  parts.push(
    skin(
      64,
      12,
      (k, a) => {
        const t = (k * PI) / 32,
          r = 1.09 + 0.13 * cos(a);
        const x = -107 + 52 * r * cos(t);
        let i = 0;
        while (stations[i + 1][0] < x) i++;
        const progress =
          i + (x - stations[i][0]) / (stations[i + 1][0] - stations[i][0]);
        return upper(progress, Math.asin(0.64 * r * sin(t)), 2 + 3.4 * sin(a));
      },
      () => navy,
    ),
  );
  // Curved overlays, stitched eye stays and crossed textile laces.
  for (const side of [-1, 1]) {
    const panel = (
      start: number,
      end: number,
      path: (f: number) => number,
      thickness: number,
      color: Vec,
    ) => {
      parts.push(
        skin(
          28,
          12,
          (i, a) => {
            const t = i / 28;
            return upper(
              start + (end - start) * t,
              side * path(t) +
                cos(a) * thickness * (0.18 + 0.82 * sin(PI * t) ** 0.5),
              2 - sin(a) * 1.6 * side,
            );
          },
          () => color,
        ),
      );
    };
    panel(15, 77, (t) => 1.35 + 0.48 * sin(PI * t * 1.25), 0.26, blue);
    panel(28, 59, (t) => 1.91 - 0.81 * t, 0.14, cobalt);
    panel(31, 59, (t) => 1.94 - 0.69 * t, 0.049, silver);
    for (let i = 0; i < 6; i++) {
      const j = 46 + i * 4.6;
      const point = upper(j, 0.69 * side, 2);
      parts.push(
        lathe(
          point,
          [0.38, 0.8, 0.65 * side],
          [
            [0, 0, rubber],
            [4, 0, silver],
            [4, 1, silver],
            [3, 2, ink],
            [0, 2, ink],
          ],
          16,
        ),
      );
      if (i === 5) continue;
      parts.push(
        skin(
          12,
          10,
          (k, a) => {
            const f = k / 12;
            const p = upper(
              j + 4.6 * f,
              side * 0.69 * (1 - 2 * f),
              3 + sin(PI * f) * (4 + side * 2),
            );
            return [
              p[0] + side * 3.3 * cos(a),
              p[1] + 1.6 * sin(a) - side * 1.8 * cos(a),
              p[2],
            ];
          },
          () => porcelain,
        ),
      );
    }
  }
  return parts;
}
// Only keep the immutable packed geometry for visited products, never canvases
// or depth buffers. Replaying a slide no longer rebuilds its geometry.
const products = [cream, audio, runner, timepiece, perfume];
const geometry: ReturnType<typeof prepare>[][] = [];
export function productMeshes(index: number) {
  return (geometry[index] ??= products[index]().map(prepare));
}
