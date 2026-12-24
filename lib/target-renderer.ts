import { productLighting, type Pigment } from "./product-light";
import { dot, targetMeshes, type Vec, type Mesh } from "./target-mesh";

// Pack once per scene. Keep double precision for projection and edge tests:
// rounding geometry to Float32 can move an edge or a printed label by a pixel.
// Source: xyz, normal xyz, shade. Projected: xy, depth, light, normal xy, padding.
const stride = 7;
const productWidth = 364,
  productHeight = 345;
export function prepare({ vertices, triangles, axis, origin }: Mesh) {
  const source = new Float64Array(vertices.length * stride);

  for (let i = 0; i < vertices.length; i++) {
    const { p, n, shade } = vertices[i],
      k = i * stride;
    source[k] = p[0];
    source[k + 1] = p[1];
    source[k + 2] = p[2];
    source[k + 3] = n[0];
    source[k + 4] = n[1];
    source[k + 5] = n[2];
    source[k + 6] = shade;
  }
  const indices = new Uint32Array(triangles.length * 3);
  const colors: Pigment[] = [];
  // Resolve the common unshaded material once per face. The shared buffer
  // preserves RGBA byte order regardless of native integer endianness.
  const rgba = new Uint32Array(triangles.length);
  const bytes = new Uint8ClampedArray(rgba.buffer);
  for (let i = 0; i < triangles.length; i++) {
    const face = triangles[i];
    indices[3 * i] = face[0] * stride;
    indices[3 * i + 1] = face[1] * stride;
    indices[3 * i + 2] = face[2] * stride;
    const color: Pigment = face[3];
    colors.push(color);
    if (
      vertices[face[0]].shade === 1 &&
      vertices[face[1]].shade === 1 &&
      vertices[face[2]].shade === 1
    ) {
      bytes[i * 4] = color[0];
      bytes[i * 4 + 1] = color[1];
      bytes[i * 4 + 2] = color[2];
      bytes[i * 4 + 3] = color.finish ?? 1;
    }
  }
  return { source, indices, colors, rgba, axis, origin };
}
const limit = (v: number) => Math.max(0, Math.min(1, v));

// Scan-convert triangles into a shared depth and object-ID buffer. A tap uses
// the same visibility result as the image, including at the back of the board.
export function targetRenderer(
  canvas: HTMLCanvasElement,
  product?: ReturnType<typeof prepare>[],
) {
  const ctx = canvas.getContext("2d")!;
  const meshes = (product ?? targetMeshes().map(prepare)).map((mesh) => ({
    ...mesh,
    projected: new Float64Array(mesh.source.length),
  }));
  const isProduct = !!product;
  const shadeProduct = isProduct ? productLighting() : null;
  let normals: Uint16Array,
    pixels: Uint32Array<ArrayBuffer>,
    data: Uint8ClampedArray<ArrayBuffer>;
  let capacity = 0;
  let width = 0,
    height = 0,
    image: ImageData,
    depth: Float32Array,
    ids: Uint8Array;
  function triangle(
    v: Float64Array,
    a: number,
    b: number,
    c: number,
    color: Pigment,
    id: number,
    packed: number,
  ) {
    const area =
      (v[b] - v[a]) * (v[c + 1] - v[a + 1]) -
      (v[b + 1] - v[a + 1]) * (v[c] - v[a]);
    if (area >= -0.0001) return;
    // Subpixel faces that miss every scanline need no interpolation.
    const start = Math.max(
      0,
      Math.ceil(Math.min(v[a + 1], v[b + 1], v[c + 1])),
    );
    const end = Math.min(
      height,
      Math.ceil(Math.max(v[a + 1], v[b + 1], v[c + 1])),
    );
    if (start >= end) return;
    const dx =
      ((v[b + 2] - v[a + 2]) * (v[c + 1] - v[a + 1]) -
        (v[c + 2] - v[a + 2]) * (v[b + 1] - v[a + 1])) /
      area;
    const dl = packed
      ? 0
      : ((v[b + 3] - v[a + 3]) * (v[c + 1] - v[a + 1]) -
          (v[c + 3] - v[a + 3]) * (v[b + 1] - v[a + 1])) /
        area;
    const nxStep = isProduct
      ? ((v[b + 4] - v[a + 4]) * (v[c + 1] - v[a + 1]) -
          (v[c + 4] - v[a + 4]) * (v[b + 1] - v[a + 1])) /
        area
      : 0;
    const nyStep = isProduct
      ? ((v[b + 5] - v[a + 5]) * (v[c + 1] - v[a + 1]) -
          (v[c + 5] - v[a + 5]) * (v[b + 1] - v[a + 1])) /
        area
      : 0;

    if (v[a + 1] > v[b + 1]) [a, b] = [b, a];
    if (v[b + 1] > v[c + 1]) [c, b] = [b, c];
    if (v[a + 1] > v[b + 1]) [a, b] = [b, a];

    const red = packed ? 0 : color[0],
      green = packed ? 0 : color[1],
      blue = packed ? 0 : color[2];
    const finish = packed ? 0 : (color.finish ?? 1);
    for (let y = start; y < end; y++) {
      const p = y < v[b + 1] ? a : b,
        q = y < v[b + 1] ? b : c;
      const t = (y - v[a + 1]) / (v[c + 1] - v[a + 1]);
      const x0 = v[a] + (v[c] - v[a]) * t,
        x1 = v[p] + ((v[q] - v[p]) * (y - v[p + 1])) / (v[q + 1] - v[p + 1]);
      const left = Math.max(0, Math.ceil(Math.min(x0, x1)));
      const right = Math.min(width, Math.ceil(Math.max(x0, x1)));
      if (left >= right) continue;
      let z = v[a + 2] + (v[c + 2] - v[a + 2]) * t + (left - x0) * dx;
      const endIndex = y * width + right;
      if (!isProduct) {
        // The target has vertex lighting and object IDs, no normal map.
        let l = v[a + 3] + (v[c + 3] - v[a + 3]) * t + (left - x0) * dl;
        for (
          let index = y * width + left;
          index < endIndex;
          index++, z += dx, l += dl
        ) {
          if (z <= depth[index]) continue;
          depth[index] = z;
          ids[index] = id;
          const j = index * 4;
          data[j] = red * l;
          data[j + 1] = green * l;
          data[j + 2] = blue * l;
          data[j + 3] = 255;
        }
        continue;
      }
      let nx = v[a + 4] + (v[c + 4] - v[a + 4]) * t + (left - x0) * nxStep,
        ny = v[a + 5] + (v[c + 5] - v[a + 5]) * t + (left - x0) * nyStep;
      if (packed) {
        for (
          let index = y * width + left;
          index < endIndex;
          index++, z += dx, nx += nxStep, ny += nyStep
        ) {
          if (z <= depth[index]) continue;
          depth[index] = z;
          normals[index] =
            Math.min(255, Math.max(0, nx)) |
            (Math.min(255, Math.max(0, ny)) << 8);
          pixels[index] = packed;
        }
        continue;
      }
      let l = v[a + 3] + (v[c + 3] - v[a + 3]) * t + (left - x0) * dl;
      for (
        let index = y * width + left;
        index < endIndex;
        index++, z += dx, l += dl, nx += nxStep, ny += nyStep
      ) {
        if (z <= depth[index]) continue;
        depth[index] = z;
        normals[index] =
          Math.min(255, Math.max(0, nx)) |
          (Math.min(255, Math.max(0, ny)) << 8);
        const j = index * 4;
        data[j] = red * l;
        data[j + 1] = green * l;
        data[j + 2] = blue * l;
        data[j + 3] = finish;
      }
    }
  }

  // Canvas contents survive scroll and tab changes. Do not shade an identical
  // resting pose twice. Flights always draw and invalidate this short cut.
  let lastYaw = NaN,
    lastPitch = NaN,
    lastRoll = NaN,
    lastActive = NaN;
  function draw(
    yaw: number,
    pitch: number,
    active: number,
    travel: number,
    quality: number,
    roll = 0,
    approach?: number[],
  ) {
    const settled = !approach && !travel;
    if (
      settled &&
      width === quality &&
      yaw === lastYaw &&
      pitch === lastPitch &&
      roll === lastRoll &&
      active === lastActive
    )
      return;
    lastYaw = settled ? yaw : NaN;
    lastPitch = pitch;
    lastRoll = roll;
    lastActive = active;
    if (width !== quality) {
      canvas.width = width = quality;
      canvas.height = height = Math.round((width * 452) / 560);
      // The final and interactive frames alternate sizes. Grow the work
      // buffers only when necessary instead of reallocating on each drag.
      if (width * height > capacity) {
        capacity = width * height;
        pixels = new Uint32Array(capacity);
        depth = new Float32Array(capacity);
        if (isProduct) normals = new Uint16Array(capacity);
        else ids = new Uint8Array(capacity);
      }
      data = new Uint8ClampedArray(pixels.buffer, 0, width * height * 4);
      image = new ImageData(data, width, height);
    }
    data.fill(0);
    depth.fill(-Infinity, 0, width * height);
    if (!isProduct) ids.fill(0, 0, width * height);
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
    const shadows = isProduct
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
      const { axis, source, projected } = meshes[m];
      const shift = m ? offset(m - 1) : 0;
      const tx = dot(right, axis) * shift,
        ty = dot(up, axis) * shift,
        tz = dot(eye, axis) * shift;
      // Neighbouring vertices of a turned surface share a normal. Reuse
      // its lighting, keeping the local occlusion and dart shadow separate.
      let baseLight = 0,
        reflection = 0,
        fresnel = 0;
      for (let i = 0; i < source.length; i += stride) {
        const px = source[i],
          py = source[i + 1],
          pz = source[i + 2];
        const nx = source[i + 3],
          ny = source[i + 4],
          nz = source[i + 5],
          shade = source[i + 6];
        const z = eye[0] * px + eye[1] * py + eye[2] * pz;
        const perspective = 1300 / (1300 - z);
        const x = right[0] * px + right[1] * py + right[2] * pz;
        const y = up[0] * px + up[1] * py + up[2] * pz;
        xMin = Math.min(xMin, x * perspective);
        xMax = Math.max(xMax, x * perspective);
        yMin = Math.min(yMin, y * perspective);
        yMax = Math.max(yMax, y * perspective);
        const scale = shift ? 1300 / (1300 - z - tz) : perspective;
        projected[i] = (x + tx) * scale;
        projected[i + 1] = (y + ty) * scale;
        projected[i + 2] = scale;
        if (isProduct) {
          const side = nx * right[0] + ny * right[1] + nz * right[2];
          const top = nx * up[0] + ny * up[1] + nz * up[2];
          projected[i + 4] = 128 + 127 * side;
          projected[i + 5] = 128 + 127 * top;
          projected[i + 3] = shade;
          continue;
        }
        if (
          !i ||
          nx !== source[i - stride + 3] ||
          ny !== source[i - stride + 4] ||
          nz !== source[i - stride + 5]
        ) {
          const top = nx * up[0] + ny * up[1] + nz * up[2];
          let diffuse = nx * light[0] + ny * light[1] + nz * light[2];
          const facing = nx * eye[0] + ny * eye[1] + nz * eye[2];
          if (m && facing < 0) diffuse = -diffuse;
          baseLight =
            0.69 + 0.38 * diffuse + 0.05 * top + 0.06 * Math.abs(facing);
          const gleam = limit(diffuse * 0.56 + facing * 0.54);
          reflection = 0.09 * gleam ** 16;
          fresnel = 0.12 * limit(1 - Math.abs(facing)) ** 3;
        }
        let intensity = baseLight * shade;
        if (!m && pz >= -1 && key > 0) {
          for (const s of shadows) {
            const dx = px - s.origin[0],
              dy = py - s.origin[1];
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
        projected[i + 3] = intensity + reflection + fresnel;
      }
    }
    const fit =
      (Math.min(
        (isProduct ? productWidth : 490) / (xMax - xMin),
        (isProduct ? productHeight : 349) / (yMax - yMin),
        isProduct ? 1.52 : 1.08,
      ) *
        width) /
      560;
    const cx = width / 2 - ((xMax + xMin) * fit) / 2,
      cyScreen = height * 0.47 + ((yMax + yMin) * fit) / 2;
    const muted: Vec = [162, 170, 184];
    for (let m = 0; m < meshes.length; m++) {
      const { projected, indices, colors, rgba } = meshes[m];
      for (let i = 0; i < projected.length; i += stride) {
        projected[i] = cx + fit * projected[i];
        projected[i + 1] = cyScreen - fit * projected[i + 1];
      }
      const dim = m !== 0 && active >= 0 && m !== active + 1;
      for (let i = 0, j = 0; i < colors.length; i++, j += 3) {
        const color = colors[i];
        triangle(
          projected,
          indices[j],
          indices[j + 1],
          indices[j + 2],
          dim && color[2] > 200 ? muted : color,
          m,
          isProduct ? rgba[i] : 0,
        );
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
        Math.floor(cx + fit * xMin),
        Math.ceil(cx + fit * xMax),
        Math.floor(cyScreen - fit * yMax),
        Math.ceil(cyScreen - fit * yMin),
      );
    if (isProduct) {
      // A fixed envelope contains every fitted pose, including the previous
      // frame. Uploading just that region avoids copying transparent margins.
      const padX = Math.max(
        0,
        Math.floor(width * (0.5 - productWidth / 1120)) - 1,
      );
      const padY = Math.max(
        0,
        Math.floor(height * 0.47 - (width * productHeight) / 1120) - 1,
      );
      ctx.putImageData(
        image,
        0,
        0,
        padX,
        padY,
        width - 2 * padX,
        height - 2 * padY,
      );
      return;
    }
    ctx.putImageData(image, 0, 0);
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
