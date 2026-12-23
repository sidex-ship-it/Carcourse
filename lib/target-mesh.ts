// Object space: the centre of the board is the origin. +Z points out of its face.
export type Vec = [number, number, number];
export type Vertex = { p: Vec; n: Vec; shade: number };
export type Mesh = {
  vertices: Vertex[];
  triangles: [number, number, number, Vec][];
  axis: Vec;
  origin: Vec;
};
export const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function cross([x, y, z]: Vec, [u, v, w]: Vec): Vec {
  return [y * w - z * v, z * u - x * w, x * v - y * u];
}
function unit(a: Vec): Vec {
  const d = Math.hypot(...a);
  return [a[0] / d, a[1] / d, a[2] / d];
}
const blue: Vec = [42, 65, 228],
  porcelain: Vec = [243, 244, 248],
  rubber: Vec = [40, 45, 57],
  steel: Vec = [131, 140, 154],
  graphite: Vec = [67, 73, 86];

function object(origin: Vec, axis: Vec): Mesh {
  return { origin, axis: unit(axis), vertices: [], triangles: [] };
}

// Each profile section is [radius, axial position, material to the next
// section, ambient occlusion]. Repeated edges keep the bevels crisp.
type Profile = [number, number, Vec, number?][];
function turn(mesh: Mesh, profile: Profile, sides: number) {
  const { axis, origin, vertices, triangles } = mesh;
  const u = unit(cross(Math.abs(axis[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0], axis)),
    v = cross(axis, u);
  const radials: Vec[] = Array.from({ length: sides }, (_, i) => {
    const a = (2 * Math.PI * i) / sides;
    return u.map((x, j) => x * Math.cos(a) + v[j] * Math.sin(a)) as Vec;
  });
  for (let i = 1; i < profile.length; i++) {
    const [r, z, color, ao = 1] = profile[i - 1],
      [r1, z1, , ao1 = 1] = profile[i];
    const start = vertices.length;
    for (const dir of radials) {
      const n = unit(
        dir.map((d, k) => d * (z1 - z) - axis[k] * (r1 - r)) as Vec,
      );
      const point = (radius: number, height: number) =>
        dir.map((d, k) => origin[k] + radius * d + height * axis[k]) as Vec;
      vertices.push(
        { p: point(r, z), n, shade: ao },
        { p: point(r1, z1), n, shade: ao1 },
      );
    }
    for (let j = 0; j < sides; j++) {
      const a = start + 2 * j,
        b = start + 2 * ((j + 1) % sides);
      if (r) triangles.push([a, b, a + 1, color]);
      if (r1) triangles.push([a + 1, b, b + 1, color]);
    }
  }
}

function board() {
  const m = object([0, 0, 0], [0, 0, 1]);
  // Back plate, mounting socket, rounded shell, then inlaid scoring rings.
  const profile: Profile = [
    [0, -29, rubber],
    [8, -29, graphite],
    [8, -34, steel],
    [10, -36, porcelain, 0.8],
    [16, -36, porcelain],
    [137, -36, porcelain],
    [142, -36, porcelain, 0.75],
    [145, -39, porcelain],
    [157, -39, porcelain],
    [161, -38, porcelain],
    [164, -35, porcelain],
    [165, -31, porcelain],
    [165, -7, porcelain],
    [164, -3, porcelain],
    [161, -0.5, porcelain],
    [158, 0, porcelain],
    [152, 0, porcelain],
    [150, -1, porcelain, 0.66],
  ];
  for (let r = 150; r > 0; r -= 30) {
    const material = r % 60 ? blue : porcelain;
    profile.push([r - 1.6, 0.6, material], [r - 3, 1, material]);
    for (let j = 9; j < 29 && j < r; j += 6) profile.push([r - j, 1, material]);
    if (r > 30)
      profile.push([r - 28.6, 0.6, material], [r - 30, -1, material, 0.66]);
    else profile.push([0, 1, material]);
  }
  turn(m, profile, 112);
  return m;
}

function dart(i: number) {
  const side = 1 - i;
  const mesh = object(
    [side ? 6 : -14, side * 18, 0],
    [side ? -27 + side * 24 : -76, side * 91 + 40, 256],
  );
  const { axis, origin, vertices, triangles } = mesh;
  const barrel: Profile = [
    [0, -2, rubber],
    [2.5, 22, steel],
    [4, 24, steel],
    [7, 34, steel],
    [8, 43, steel],
  ];
  for (let z = 50; z < 85; z += 7) {
    barrel.push(
      [8, z, steel],
      [7.4, z + 1, graphite, 0.78],
      [7.4, z + 2, steel, 0.8],
      [8, z + 3, steel],
    );
  }
  barrel.push(
    [8, 89, steel],
    [6, 100, rubber],
    [5.3, 103, graphite],
    [4.3, 134, graphite],
    [3.8, 201, blue],
    [4.5, 203, blue],
    [4.5, 208, graphite],
    [3, 210, graphite],
    [2.6, 270, graphite],
    [0, 273, graphite],
  );
  turn(mesh, barrel, 24);
  // Four physical vanes, with a different roll around each dart's shaft.
  const u = unit(cross(Math.abs(axis[1]) > 0.98 ? [0, 0, 1] : [0, 1, 0], axis)),
    v = cross(axis, u);
  for (let k = 0; k < 4; k++) {
    const angle = (k * Math.PI) / 2 + 0.24 + i * 0.44;
    const radial = u.map(
      (x, j) => x * Math.cos(angle) + v[j] * Math.sin(angle),
    ) as Vec;
    const normal = cross(axis, radial);
    const start = vertices.length;
    for (const [z, r] of [
      [195, 1],
      [224, 31],
      [230, 34],
      [255, 34],
      [261, 31],
      [274, 2],
    ]) {
      const p = axis.map((x, j) => origin[j] + x * z + radial[j] * r) as Vec;
      vertices.push({ p, n: normal, shade: r < 3 ? 0.69 : 1 });
    }
    for (let j = 1; j < 5; j++) {
      triangles.push(
        [start, start + j, start + j + 1, blue],
        [start, start + j + 1, start + j, blue],
      );
    }
  }
  return mesh;
}
export function targetMeshes() {
  return [board(), dart(0), dart(1), dart(2)];
}

export { object, turn, cross, unit, blue, steel, graphite, porcelain, rubber };
