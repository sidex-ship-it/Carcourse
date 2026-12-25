import { agency } from "@/config/agency";
import type { Vec } from "./target-mesh";

// A small normal-indexed studio light rig. Each channel contains diffuse
// irradiance, softbox reflection, brushed metal and edge transmission.
let studio: Float32Array | undefined;
function lighting() {
  if (studio) return studio;
  const lut = new Float32Array(256 * 256 * 4);
  const gauss = (x: number) => Math.exp(-x * x);
  for (let v = 0; v < 256; v++)
    for (let u = 0; u < 256; u++) {
      const x = u / 127.5 - 1,
        y = v / 127.5 - 1,
        z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
      const sky = 0.68 * y - 0.55 * x + 0.48 * z;
      const tall = gauss((x + 0.48) / 0.115) * gauss((y - 0.14) / 0.67);
      const strip = gauss((x - 0.75) / 0.065) * gauss((y + 0.03) / 0.74);
      const top = gauss((y - 0.56 + x * 0.14) / 0.16) * gauss(x / 0.7);
      const rim = (1 - z) ** 3;
      const i = (u + 256 * v) * 4;
      lut[i] = 0.53 + 0.47 * sky + 0.13 * z + 0.19 * rim;
      lut[i + 1] =
        0.42 * tall +
        0.52 * strip +
        0.34 * top +
        0.28 * rim +
        0.11 * gauss((x + 0.32) / 0.4) * gauss((y - 0.32) / 0.46);
      const t = x + 0.31 * y + 0.16 * z;
      lut[i + 2] =
        0.34 +
        0.42 * sky +
        0.28 * z +
        0.74 * gauss((t + 0.4) / 0.22) +
        0.73 * gauss((t - 0.18) / 0.21) +
        0.59 * gauss((t - 0.7) / 0.12) +
        0.26 * rim;
      lut[i + 3] = rim;
    }
  studio = lut;
  return lut;
}
export const Finish = {
  paint: 1,
  metal: 2,
  cloth: 3,
  glass: 4,
  lacquer: 5,
  foil: 6,
  dial: 7,
  label: 8,
  cap: 9,
} as const;
export type Pigment = Vec & { finish?: number };
export function pigment(rgb: Vec, finish: number): Pigment {
  return Object.assign(rgb, { finish });
}

// The ink mask is sampled in object space so the type follows the surface.
function makeInk(kind: number) {
  if (typeof document === "undefined") return;
  const canvas = document.createElement("canvas");
  const size = 768;
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(3, 3);
  ctx.translate(128, 128);
  ctx.textAlign = "center";
  ctx.fillStyle = "white";
  const type = (label: string, y: number, px: number, weight = 500) => {
    ctx.font = weight + " " + px + "px Arial,sans-serif";
    ctx.fillText(label, 0, y);
  };
  function arrow(x: number, y: number, n: number) {
    ctx.strokeStyle = "white";
    ctx.lineWidth = n * 0.115;
    ctx.beginPath();
    ctx.moveTo(x - n / 2, y + n / 2);
    ctx.lineTo(x + n / 2, y - n / 2);
    ctx.moveTo(x - n * 0.45, y - n / 2);
    ctx.lineTo(x + n / 2, y - n / 2);
    ctx.lineTo(x + n / 2, y + n * 0.45);
    ctx.stroke();
  }
  if (kind === Finish.foil) {
    type(agency.name, -37, 31, 700);
    type("F O R M U L A    0 1", -16, 8, 600);
    arrow(0, 27, 42);
    type("B O D Y   C R E A M", 86, 8, 600);
    type("150 ML    /    5.07 FL OZ", 101, 7);
  } else if (kind === Finish.label) {
    type(Array.from(agency.name).join(" "), -17, 12, 700);
    type("N° 05", 10, 21);
    type("EAU DE PARFUM", 28, 6, 600);
  } else if (kind === Finish.dial) {
    arrow(0, -29, 7);
    type(agency.name, -17, 5.7, 700);
  } else arrow(0, 0, 33);
  // Keep the exact antialiasing but only store alpha. Blank scanlines
  // don't need to be unwrapped around the cylindrical surface.
  const source = ctx.getImageData(0, 0, size, size).data;
  const alpha = new Uint8Array(size * size);
  const rows = new Uint8Array(size);
  for (let i = 0; i < alpha.length; i++) {
    const opacity = source[i * 4 + 3];
    if (opacity) {
      alpha[i] = opacity;
      rows[Math.floor(i / size)] = 1;
    }
  }
  return { alpha, rows };
}

const masks: ReturnType<typeof makeInk>[] = [];
function grainPattern() {
  const texture = new Float32Array(65536);
  let seed = 127;
  for (let i = 0; i < texture.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    texture[i] = seed / 4294967296 - 0.5;
  }
  return texture;
}
let pattern: Float32Array | undefined;
export function productLighting() {
  const light = lighting();
  const texture = (pattern ??= grainPattern());
  return function finish(
    image: ImageData,
    depth: Float32Array,
    normals: Uint16Array,
    right: Vec,
    up: Vec,
    eye: Vec,
    cx: number,
    cy: number,
    fit: number,
    width: number,
    left: number,
    rightEdge: number,
    top: number,
    bottom: number,
  ) {
    const data = image.data;
    const detail = width >= 760;
    const step = Math.round(width / 180);
    const offsets = [step, -step, width * step, -width * step];
    // Only shade the fitted product rectangle, leaving the transparent margin alone.
    for (let row = top; row < bottom; row++) {
      for (
        let xPixel = left, i = row * width + left;
        xPixel < rightEdge;
        xPixel++, i++
      ) {
        const j = i * 4,
          kind = data[j + 3];
        if (!kind) continue;
        const idx = normals[i] * 4;
        const diffuse = light[idx],
          shine = light[idx + 1],
          metal = light[idx + 2],
          rim = light[idx + 3];
        const grain = texture[i & 65535];
        let strength = diffuse,
          glint = shine * 112,
          ink = 0;
        const z = depth[i];
        if (kind === Finish.metal || kind === Finish.cap) {
          strength = metal * 0.88 + grain * 0.045;
          glint = shine * 122;
        } else if (kind === Finish.cloth) {
          strength = diffuse + grain * 0.14;
          glint = shine * 34;
        } else if (kind === Finish.glass) {
          strength = 0.52 + 0.44 * metal - 0.22 * rim;
          glint = shine * 310 + rim * 58;
        } else if (kind === Finish.lacquer || kind === Finish.foil) {
          strength = 0.16 + 0.64 * diffuse + 0.23 * metal;
          glint = shine * 192;
        } else if (kind === Finish.dial) {
          strength = 0.28 + diffuse * 0.5;
          glint = shine * 100;
        }
        if (kind >= Finish.foil) {
          const u = (xPixel - cx) / (fit * z),
            v = (cy - row) / (fit * z),
            w = 1300 * (1 - 1 / z);
          const x = right[0] * u + up[0] * v + eye[0] * w,
            y = right[1] * u + up[1] * v + eye[1] * w,
            d = right[2] * u + up[2] * v + eye[2] * w;
          let a = x,
            b = -y;
          if (kind === Finish.foil) {
            b = -y - 32;
            strength *= 0.95 + 0.08 * Math.cos(y * 0.022);
          }
          if (kind === Finish.cap) {
            b = d;
            strength += 0.055 * Math.cos(Math.hypot(x, d) * 3);
          }
          if (kind === Finish.label) {
            b = -y - 37;
          }
          if (kind === Finish.dial) {
            strength += 0.23 * Math.sin(Math.atan2(y, x) * 2 - 0.5);
          }
          const mask = (masks[kind] ??= makeInk(kind));
          const line = Math.floor((128 + b) * 3);
          if (mask && Math.abs(b) < 128 && mask.rows[line]) {
            if (kind === Finish.foil) a = Math.atan2(x, d) * 101;
            if (Math.abs(a) < 128)
              ink = mask.alpha[line * 768 + Math.floor((128 + a) * 3)] / 255;
          }
        }
        let ao = 1;
        if (detail) {
          for (let k = 0; k < 4; k++) {
            const delta = depth[i + offsets[k]] - z;
            if (delta > 0.003 && delta < 0.046)
              ao -= 0.13 * (1 - delta / 0.046);
          }
        }
        if (ink) {
          const print =
            kind === Finish.label ? 25 : kind === Finish.cap ? 91 : 249;
          strength *= ao * (1 - ink);
          glint = (glint * (1 - ink) + ink * print) * ao;
        } else if (ao !== 1) {
          strength *= ao;
          glint *= ao;
        }
        glint += grain * 3;
        data[j] = data[j] * strength + glint;
        data[j + 1] = data[j + 1] * strength + glint;
        data[j + 2] = data[j + 2] * strength + glint + (1 - ao) * 16;
        data[j + 3] = 255;
      }
    }
  };
}
