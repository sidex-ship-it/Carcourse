import { productLighting, type Pigment } from "./product-light";
import { dot, targetMeshes, type Mesh, type Vec } from "./target-mesh";

type Point = {
  x: number;
  y: number;
  z: number;
  light: number;
  nx: number;
  ny: number;
};
const limit = (v: number) => Math.max(0, Math.min(1, v));

// Scan-convert triangles into a shared depth and object-ID buffer. A tap uses
// the same visibility result as the image, including at the back of the board.
export function targetRenderer(canvas: HTMLCanvasElement, product?: Mesh[]) {
  const ctx = canvas.getContext("2d")!;
  const meshes = product ?? targetMeshes();
  const projected = meshes.map((mesh) =>
    mesh.vertices.map(() => ({ x: 0, y: 0, z: 0, light: 1, nx: 0, ny: 0 })),
  );
  const shadeProduct = product ? productLighting() : null;
  let normals: Uint16Array;
  let width = 0,
    height = 0,
    image: ImageData,
    depth: Float32Array,
    ids: Uint8Array;
  function triangle(a: Point, b: Point, c: Point, color: Pigment, id: number) {
    const area = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
    if (area >= -0.0001) return;
    const dx = ((b.z - a.z) * (c.y - a.y) - (c.z - a.z) * (b.y - a.y)) / area;
    const dl =
      ((b.light - a.light) * (c.y - a.y) - (c.light - a.light) * (b.y - a.y)) /
      area;
    const nxStep = product
      ? ((b.nx - a.nx) * (c.y - a.y) - (c.nx - a.nx) * (b.y - a.y)) / area
      : 0;
    const nyStep = product
      ? ((b.ny - a.ny) * (c.y - a.y) - (c.ny - a.ny) * (b.y - a.y)) / area
      : 0;
    const finish = color.finish ?? 1;
    if (a.y > b.y) [a, b] = [b, a];
    if (b.y > c.y) [c, b] = [b, c];
    if (a.y > b.y) [a, b] = [b, a];
    const end = Math.min(height, Math.ceil(c.y));
    const data = image.data;
    const [red, green, blue] = color;
    for (let y = Math.max(0, Math.ceil(a.y)); y < end; y++) {
      const p = y < b.y ? a : b,
        q = y < b.y ? b : c;
      const t = (y - a.y) / (c.y - a.y);
      const x0 = a.x + (c.x - a.x) * t,
        x1 = p.x + ((q.x - p.x) * (y - p.y)) / (q.y - p.y);
      const left = Math.max(0, Math.ceil(Math.min(x0, x1)));
      const right = Math.min(width, Math.ceil(Math.max(x0, x1)));
      let nx = a.nx + (c.nx - a.nx) * t + (left - x0) * nxStep,
        ny = a.ny + (c.ny - a.ny) * t + (left - x0) * nyStep;
      let z = a.z + (c.z - a.z) * t + (left - x0) * dx;
      let l = a.light + (c.light - a.light) * t + (left - x0) * dl;
      for (
        let x = left, index = y * width + left;
        x < right;
        x++, index++, z += dx, l += dl, nx += nxStep, ny += nyStep
      ) {
        if (z <= depth[index]) continue;
        depth[index] = z;
        if (product) {
          normals[index] =
            Math.min(255, Math.max(0, nx)) |
            (Math.min(255, Math.max(0, ny)) << 8);
        } else ids[index] = id;
        const j = index * 4;
        data[j] = red * l;
        data[j + 1] = green * l;
        data[j + 2] = blue * l;
        data[j + 3] = product ? finish : 255;
      }
    }
  }

  function draw(
    yaw: number,
    pitch: number,
    active: number,
    travel: number,
    quality: number,
    roll = 0,
    approach?: number[],
  ) {
    if (width !== quality) {
      canvas.width = width = quality;
      canvas.height = height = Math.round((width * 452) / 560);
      image = ctx.createImageData(width, height);
      depth = new Float32Array(width * height);
      if (product) normals = new Uint16Array(width * height);
      else ids = new Uint8Array(width * height);
    }
    image.data.fill(0);
    depth.fill(-Infinity);
    if (!product) ids.fill(0);
    const cy = Math.cos(yaw),
      sy = Math.sin(yaw),
      cp = Math.cos(pitch),
      sp = Math.sin(pitch);
    const cr = Math.cos(roll),
      sr = Math.sin(roll);
    const right: Vec = [
        cy * cr - sp * sy * sr,
        cp * sr,
        sy * cr + sp * cy * sr,
      ],
      up: Vec = [-sp * sy * cr - cy * sr, cp * cr, sp * cy * cr - sy * sr],
      eye: Vec = [-sy * cp, -sp, cp * cy];
    const light = right.map(
      (v, k) => -0.49 * v + 0.72 * up[k] + 0.49 * eye[k],
    ) as Vec;
    const key = light[2];
    // Soft contact shadows on the face. The projected shaft direction follows
    // the camera-space light, with a wider penumbra away from each tip.
    const offset = (i: number) => approach?.[i] ?? (i === active ? travel : 0);
    const shadows = product
      ? []
      : meshes.slice(1).map(({ origin, axis }, i) => {
          const x = key * axis[0] - axis[2] * light[0],
            y = key * axis[1] - axis[2] * light[1];
          const length = Math.hypot(x, y) || 1;
          return {
            x: x / length,
            y: y / length,
            origin,
            start: (offset(i) * length) / Math.max(0.1, key),
          };
        });
    let xMin = Infinity,
      xMax = -Infinity,
      yMin = Infinity,
      yMax = -Infinity;
    for (let m = 0; m < meshes.length; m++) {
      const { axis, vertices } = meshes[m];
      const shift = m ? offset(m - 1) : 0;
      const tx = dot(right, axis) * shift,
        ty = dot(up, axis) * shift,
        tz = dot(eye, axis) * shift;
      const points = projected[m];
      for (let i = 0; i < vertices.length; i++) {
        const { p, n, shade } = vertices[i],
          pt = points[i];
        const z = dot(eye, p),
          perspective = 1300 / (1300 - z);
        const x = dot(right, p),
          y = dot(up, p);
        xMin = Math.min(xMin, x * perspective);
        xMax = Math.max(xMax, x * perspective);
        yMin = Math.min(yMin, y * perspective);
        yMax = Math.max(yMax, y * perspective);
        const scale = 1300 / (1300 - z - tz);
        pt.x = (x + tx) * scale;
        pt.y = (y + ty) * scale;
        pt.z = scale;
        if (product) {
          pt.nx = 128 + 127 * dot(n, right);
          pt.ny = 128 + 127 * dot(n, up);
          pt.light = shade;
          continue;
        }
        let diffuse = dot(n, light);
        if (m && dot(n, eye) < 0) diffuse = -diffuse;
        let intensity =
          (0.69 +
            0.38 * diffuse +
            0.05 * dot(n, up) +
            0.06 * Math.abs(dot(n, eye))) *
          shade;
        if (!m && p[2] >= -1 && key > 0) {
          for (const s of shadows) {
            const dx = p[0] - s.origin[0],
              dy = p[1] - s.origin[1];
            const along = dx * s.x + dy * s.y;
            if (along < s.start - 8 || along > 150) continue;
            const cross = dx * s.y - dy * s.x,
              spread = 6 + Math.max(0, along) * 0.32;
            intensity *=
              1 -
              (0.3 *
                limit(key * 3) *
                limit((along - s.start + 8) / 10) *
                limit(1 - along / 150)) /
                (1 + (cross * cross) / (spread * spread));
          }
        }
        const gleam = limit(diffuse * 0.56 + dot(n, eye) * 0.54);
        const fresnel = limit(1 - Math.abs(dot(n, eye))) ** 3;
        pt.light = intensity + 0.09 * gleam ** 16 + 0.12 * fresnel;
      }
    }
    const fit =
      (Math.min(
        (product ? 364 : 490) / (xMax - xMin),
        (product ? 345 : 349) / (yMax - yMin),
        product ? 1.52 : 1.08,
      ) *
        width) /
      560;
    const cx = width / 2 - ((xMax + xMin) * fit) / 2,
      cyScreen = height * 0.47 + ((yMax + yMin) * fit) / 2;
    const muted: Vec = [162, 170, 184];
    for (let m = 0; m < meshes.length; m++) {
      const points = projected[m];
      for (const pt of points) {
        pt.x = cx + fit * pt.x;
        pt.y = cyScreen - fit * pt.y;
      }
      for (const [a, b, c, color] of meshes[m].triangles) {
        const dim =
          m !== 0 && active >= 0 && m !== active + 1 && color[2] > 200;
        triangle(points[a], points[b], points[c], dim ? muted : color, m);
      }
    }
    if (shadeProduct)
      shadeProduct(
        image,
        depth,
        normals,
        right,
        up,
        eye,
        cx,
        cyScreen,
        fit,
        width,
      );
    ctx.putImageData(image, 0, 0);
    if (product) return;
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, "rgba(25,31,54,.17)");
    shadow.addColorStop(1, "rgba(25,31,54,0)");
    ctx.save();
    ctx.globalCompositeOperation = "destination-over";
    ctx.translate(cx, cyScreen + fit * (-yMin + 7) + height * 0.03);
    ctx.scale(fit * (72 + 105 * Math.abs(cy)), height * 0.046);
    ctx.fillStyle = shadow;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function pick(clientX: number, clientY: number) {
    const rect = canvas.getBoundingClientRect();
    const scale = width / rect.width;
    const x = Math.round((clientX - rect.left) * scale),
      y = Math.round((clientY - rect.top) * scale);
    const margin = Math.ceil(16 * scale);
    let best = margin * margin,
      hit = null;
    for (
      let v = Math.max(0, y - margin);
      v < Math.min(height, y + margin);
      v++
    ) {
      for (
        let u = Math.max(0, x - margin);
        u < Math.min(width, x + margin);
        u++
      ) {
        const id = ids[v * width + u],
          dist = (v - y) ** 2 + (u - x) ** 2;
        if (id && dist < best) {
          best = dist;
          hit = id - 1;
        }
      }
    }
    return hit;
  }
  return { draw, pick };
}
