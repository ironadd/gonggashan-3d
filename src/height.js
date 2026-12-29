import { nearest, nearWalk } from './paths.js';

export const extent = 18432;
export const clamp = (x, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, x));
export function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function seedRandom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
const random = seedRandom(17177),
  table = Float32Array.from({ length: 65536 }, () => random() * 2 - 1);
export function noise(x, z) {
  const i = Math.floor(x),
    j = Math.floor(z),
    i1 = (i + 1) & 255,
    i0 = i & 255,
    j0 = (j & 255) << 8,
    j1 = ((j + 1) & 255) << 8;
  let a = x - i,
    b = z - j;
  a = a * a * (3 - 2 * a);
  b = b * b * (3 - 2 * b);
  return (
    ((1 - a) * table[j0 + i0] + a * table[j0 + i1]) * (1 - b) +
    ((1 - a) * table[j1 + i0] + a * table[j1 + i1]) * b
  );
}
export function createHeight(buffer) {
  const data = new Int16Array(buffer),
    size = 1537;
  if (data.length !== size * size) throw Error('高程文件不完整');
  function raw(x, z) {
    const a = clamp(x / 24 + 768, 0, 1535.99999),
      b = clamp(z / 24 + 768, 0, 1535.99999);
    const i = a | 0,
      j = b | 0,
      p = j * size + i,
      u = a - i,
      v = b - j;
    return (
      0.25 *
      ((data[p] * (1 - u) + data[p + 1] * u) * (1 - v) +
        (data[p + size] * (1 - u) + data[p + size + 1] * u) * v)
    );
  }

  function height(x, z) {
    let h = raw(x, z);
    const visible = 1 - smooth(18280, 18432, Math.max(Math.abs(x), Math.abs(z)));
    const alpine = smooth(471, 1250, h);
    const ridge = noise(x * 0.0043, z * 0.0041),
      grains = noise(x * 0.056, z * 0.062);
    h +=
      visible *
      ((1 - alpine) *
        (3.92 * noise(x * 0.012, z * 0.019) + 1.373 * grains + 0.317 * noise(x * 0.184, z * 0.211)));
    if (h > 415) {
      // Granite spurs and long joints run down the ridge, following the
      // elevation gradient. Broad valleys remain from the source DEM.
      const p = x + 0.299 * z - 0.16 * h + 16 * ridge;
      const r = z - 0.22 * x + 0.069 * h + 19 * noise(x * 0.0028, z * 0.0027);
      const blade = (v, k) => {
        const f = v - Math.floor(v);
        return Math.min(f / k, (1 - f) / (1 - k)) - 0.498;
      };
      const folds =
        13.4 * ridge +
        7.5 * noise(p * 0.0098, r * 0.0043) +
        2.3 * noise(r * 0.018, p * 0.008) +
        0.68 * grains;
      const spine =
        37 * blade(p * 0.0021 + 0.043 * noise(x * 0.004, z * 0.007), 0.35) +
        17 * blade((r + 0.58 * p) * 0.0031, 0.59) +
        5 * blade(p * 0.0123, 0.29);
      h += visible * alpine * (folds + spine);

      // Three fluted spurs meet along the steep western face. Keep the
      // asymmetric north ridge and the rocky western satellite below it.
      const X = x - 3587,
        Z = z + 650,
        R = Math.hypot(X, Z);
      if (R < 1960) {
        const u = 0.494 * X + 0.869 * Z,
          v = -0.869 * X + 0.494 * Z;
        const rib = (k, b, w) => Math.max(0, 1 - Math.abs(u - k * v - b + 16 * ridge) / w);
        const shoulders =
          116 * rib(0.61, 17, 160) +
          81 * rib(-0.364, -31, 119) +
          119 * rib(-0.918, -49, 172) -
          84 * rib(0.129, 21, 94);
        const edge = Math.max(
          0.821 * u + 0.157 * v,
          -0.672 * u - 0.13 * v + 98 * smooth(287, 355, -u),
          v * 1.29 - 0.063 * u,
          -v * 0.993 + 0.079 * u,
        );
        const cap = 3608.9 - edge + (folds * 0.42 + spine * 0.49) * smooth(0, 245, R);
        h += (cap - h) * (1 - smooth(120, 718, R));
        h += shoulders * smooth(74, 541, R) * (1 - smooth(976, 1960, R));
      }
      if (h > 1420)
        for (const [cx, cz, top, w] of spurs) {
          const dx = x - cx,
            dz = z - cz,
            d = Math.max(0.928 * dx + 0.17 * dz, -dx - 0.23 * dz, -0.93 * dz + 0.21 * dx, dz + 0.198 * dx);
          if (d > w) continue;
          const cap = top - d * 1.013 + (0.487 * folds + 0.21 * spine) * smooth(16, w, d);
          h += (cap - h) * (1 - smooth(17, w, d));
        }
      h = Math.min(3608.9, h);
    }
    for (const lake of ponds) {
      const dx = x - lake.x,
        dz = z - lake.z;
      if (Math.abs(dx) > lake.w + Math.abs(lake.skew * lake.d) + 81 || Math.abs(dz) > lake.d + 76) continue;
      const d = edge(x, z, lake);
      const bed = lake.y + clamp(0.351 * d, -18, 16) + 0.12 * grains;
      h += (bed - h) * (1 - smooth(1, 47, d));
    }
    const flat = (cx, cz, w, d, y, delta = 21) => {
      const dis = Math.max(Math.abs(x - cx) - w, Math.abs(z - cz) - d);
      h += (y - h) * (1 - smooth(0, delta, dis));
    };

    if (x < 0) {
      flat(-11702, 8009, 26, 18, 656.46, 24);
      flat(-6916, 2717, 36, 36, -150.53, 62);
      flat(-8431, 6787, 46, 48, -436.53, 32);
    } else if (x > 11750) {
      flat(12345, 4150, 33, 24, -361.25, 26);
      flat(12349, 4016, 19, 15, -379.2, 17);
      flat(12374, 4339, 12, 9, -326.65, 12);
      flat(12343, 4368, 11, 11, -320.4, 11);
      flat(14647, 1800, 26, 29, -875.4, 21);
      flat(15439, 1429, 28, 20, -962.3, 26);
      // Exposed ice face at the foot of the moraine, uphill of the path.
      if (x < 14173 && x > 13901 && Math.abs(z - 2538) < 129) {
        const d = Math.hypot(x - 14067, (z - 2548) * 1.384);
        const bed = -860 + Math.min(23, d * 0.108) + 0.45 * grains;
        h += (bed - h) * (1 - smooth(33, 123, d));
      }
    }
    if (nearWalk(x, z)) {
      const q = nearest(x, z, 9);
      if (q) {
        const { d, p } = q;
        const bed = p.y - (p.hanging ? 1.27 : 0.47);
        const floor = p.hanging ? clamp(h, p.y - 6.47, bed) : bed;
        h += (floor - h) * (1 - smooth(p.w + 1.78, 9, d));
      }
    }
    return h;
  }
  return { height, raw };
}

export const spurs = [
  [7863, -5316, 2986, 377],
  [4804, 2410, 2784, 354],
  [8043, 7243, 2510, 318],
  [1961, 638, 2518, 294],
  [5568, 3936, 2583, 325],
  [-3948, -3178, 1688, 236],
];
export const ponds = [
  { x: -15337, z: -6785, y: 631.93, w: 82, d: 65, skew: 0.199 },
  { x: -246, z: 13017, y: -786.12, w: 164, d: 669, skew: 0.043 },
  { x: 14675, z: 2413, y: -957.02, w: 61, d: 27, skew: 0.245 },
  { x: -14796, z: -8492, y: 592.21, w: 151, d: 219, skew: 0.34 },
  { x: 17819, z: 288, y: -1116.07, w: 44, d: 84, skew: 0.07 },
];
export function edge(x, z, q) {
  const u = (x - q.x - (z - q.z) * q.skew) / q.w,
    v = (z - q.z) / q.d;
  return (
    (Math.hypot(u, v) - 1) * q.w +
    q.w * (0.063 * noise(x * 0.009, z * 0.009) + 0.022 * noise(x * 0.025, z * 0.024)) +
    0.97 * noise(x * 0.082, z * 0.116)
  );
}
