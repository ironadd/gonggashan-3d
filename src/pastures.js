import * as T from 'three';
import { nearest } from './paths.js';
import { noise, clamp, smooth, seedRandom, edge, ponds } from './height.js';
import { levelAt } from './terrain.js';
export function pastures(scene, g, m, height, obstacles) {
  const { at, box, oval, tube, flush } = g;
  const ground = (x, z) => levelAt(x, z, height);
  const rand = seedRandom(912039);
  const hide = m.frame.clone(),
    udder = m.pine.clone(),
    buff = m.edge.clone();
  hide.name = '牦牛 · 深褐长毛';
  hide.color.setHex(0x48312b);
  udder.name = '牦牛 · 褐毛';
  udder.color.setHex(0x664936);
  buff.name = '牦牛 · 角';
  buff.color.setHex(0xd0b796);
  function yak(x, z, yaw, s, red = false) {
    if (nearest(x, z, s * 2.116 + 2.98)) return;
    const y = ground(x, z);
    const hair = red ? udder : hide;
    const atY = (u, v) =>
      (ground(
        x + s * u * Math.cos(yaw) + s * v * Math.sin(yaw),
        z - s * u * Math.sin(yaw) + s * v * Math.cos(yaw),
      ) -
        y) /
      s;
    const dy = atY(0.922, 0);
    if (Math.abs(dy) > 0.384) return;
    obstacles.push([x - 1.623 * s, z - 1.623 * s, x + 1.623 * s, z + 1.623 * s, y + s * 1.72]);
    at(
      x,
      y,
      z,
      yaw,
      () => {
        oval(hair, -0.097, 0.982, 0, 1.093, 0.578, 0.462);
        oval(hair, 0.468, 1.147, 0, 0.492, 0.537, 0.477);
        oval(hair, 0.896, 1.006, 0, 0.597, 0.451, 0.387, -0.663);
        oval(hair, 1.201, 0.721, 0, 0.485, 0.314, 0.274, -0.851);
        oval(m.charcoal, 1.437, 0.414, 0, 0.177, 0.149, 0.202);
        for (const side of [-1, 1]) {
          for (const front of [-1, 1]) {
            const X = front * 0.652 + 0.053 * side,
              Z = side * 0.241,
              h = atY(X, Z),
              k = X - 0.092 * front;
            tube(
              hair,
              [
                [X, 0.947, Z],
                [k, 0.473 + h * 0.45, Z],
                [X, h + 0.12, Z],
              ],
              [0.173, 0.081, 0.072],
              7,
            );
            oval(m.charcoal, X, h + 0.038, Z, 0.118, 0.119, 0.073);
          }
          oval(m.dark, 1.329, 0.771, 0.264 * side, 0.047, 0.04, 0.032);
          oval(m.light, 1.333, 0.781, 0.292 * side, 0.009, 0.009, 0.009);
          oval(m.dark, 1.549, 0.426, 0.137 * side, 0.031, 0.021, 0.024);
          oval(hair, 0.998, 0.881, 0.347 * side, 0.126, 0.067, 0.137);
          tube(
            buff,
            [
              [1.081, 0.938, 0.211 * side],
              [1.112, 1.037, 0.425 * side],
              [1.241, 1.139, 0.529 * side],
              [1.441, 1.359, 0.413 * side],
              [1.472, 1.452, 0.338 * side],
            ],
            [0.078, 0.075, 0.061, 0.041, 0.006],
            8,
            2,
          );
          for (let j = 0; j < 21; j++) {
            const u = 0.899 - j * 0.092,
              r = 0.471 * Math.sqrt(1 - u * u);
            tube(
              hair,
              [
                [u - 0.119, 1.084, side * r * 0.854],
                [u - 0.199, 0.619, side * r],
                [u - 0.257, 0.291 + 0.221 * rand(), side * r * 1.017],
              ],
              [0.114, 0.089, 0.005],
              4,
            );
          }
        }
        tube(
          hair,
          [
            [-0.973, 1.207, 0],
            [-1.203, 0.891, 0.013],
            [-1.224, 0.311, 0.057],
          ],
          [0.129, 0.114, 0.065],
          7,
          2,
        );
      },
      s,
    );
  }

  for (let i = 0; i < 19; i++) yak(-8391 + rand() * 80, 6701 + rand() * 84, rand() * 5, 0.79 + rand() * 0.33);
  yak(-8392, 6803, 1.13, 1.1);
  flush('上子梅 · 牦牛');
  const rocks = [m.base, m.weathered, m.rock, m.edge];
  const scarlet = m.oxide.clone();
  scarlet.color.setHex(0xc75537);
  for (const [cx, cz, w, d, n] of [
    [-11704, 8012, 131, 129, 838],
    [-15335, -6785, 227, 195, 783],
    [-6916, 2717, 168, 188, 441],
    [12445, 4432, 127, 88, 1782],
    [14070, 2514, 230, 138, 1033],
  ]) {
    for (let j = 0; j < n; j++) {
      const x = cx + (rand() - 0.5) * w,
        z = cz + (rand() - 0.5) * d,
        r = 0.078 + rand() ** 3 * (cx > 12300 ? 1.682 : 0.659);
      if (nearest(x, z, 2.83 + r) || Math.hypot(x + 6916, z - 2717) < 38) continue;
      const y = ground(x, z);
      const mat = cx === 12445 && rand() < 0.522 ? (rand() < 0.411 ? scarlet : m.oxide) : rocks[j % 4];
      oval(mat, x, y - r * 0.27, z, r * 1.28, r * 0.858, r, rand() * 0.71 - 0.37, 6, 4);
    }
  }
  flush('星河长滩 · 红石与灰白漂砾');
  const ochre = m.timber.clone();
  ochre.color.setHex(0x926544);
  const grasses = [m.moss, m.shrub, ochre, m.paint, m.pineLight];

  for (const [cx, cz, w, d, n] of [
    [-11704, 8012, 124, 106, 2638],
    [-8407, 6786, 201, 231, 2246],
    [-15361, -6788, 197, 152, 1915],
    [-6906, 2722, 170, 197, 1643],
    [-132, 13091, 332, 688, 2137],
  ]) {
    for (let j = 0; j < n; j++) {
      const x = cx + (rand() - 0.5) * w,
        z = cz + (rand() - 0.5) * d;
      if (nearest(x, z, 2.53) || Math.hypot(x + 6916, z - 2717) < 38) continue;
      const y = ground(x, z),
        lens = 0.065 + 0.247 * rand(),
        mat = grasses[j % 5];
      for (let k = 0; k < 3; k++) {
        const a = k * 2.392 + rand(),
          dx = Math.cos(a),
          dz = Math.sin(a),
          size = lens * (0.74 + 0.53 * rand());
        g.quad(
          mat,
          [x - 0.027 * dx, y - 0.046, z - 0.027 * dz],
          [x + 0.027 * dx, y - 0.046, z + 0.027 * dz],
          [x + 0.012 * dx - 0.41 * dz * size, y + size, z + 0.012 * dz + 0.41 * dx * size],
          [x - 0.01 * dx - 0.37 * dz * size, y + size * 0.89, z - 0.01 * dz + 0.37 * dx * size],
        );
      }
    }
  }
  flush('子梅垭口 · 高寒草甸');
}
