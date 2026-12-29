import * as T from 'three';
import { levelAt } from './terrain.js';
import { nearest } from './paths.js';
import { seedRandom } from './height.js';

export function shrines(g, m, height, obstacles) {
  const { at, box, oval, sheet, pillar, tube, turn, flush, panel } = g;
  const ground = (x, z) => levelAt(x, z, height);
  const rand = seedRandom(58314);
  const pi = Math.PI;
  const white = m.plaster.clone();
  white.name = '塔身 · 石灰抹面';
  white.color.setHex(0xfffdf6);
  white.roughness = 0.82;
  const gold = m.brass.clone();
  gold.name = '塔刹 · 鎏金';
  gold.color.setHex(0xffbd52);
  gold.roughness = 0.36;
  gold.metalness = 0.49;
  const maroon = m.lacquer.clone();
  maroon.name = '绛红色木雕';
  maroon.color.setHex(0x873323);
  const silk = [0x1843ab, 0xfaefe2, 0xd03424, 0x31824e, 0xffb727].map(
    (color, i) =>
      new T.MeshStandardMaterial({ name: '织物 ' + i, color, side: T.DoubleSide, roughness: 0.92 }),
  );
  // Sagging cords connect actual anchors. Each cloth catches a slightly
  // different amount of wind, maintaining a common edge along its cord.
  function string(p, q, n, sag = 0.44, w = 0.46) {
    const atK = (k) => p.map((v, i) => v + (q[i] - v) * k - (i === 1 ? sag * 4 * k * (1 - k) : 0));
    tube(
      m.cord,
      Array.from({ length: 22 }, (_, i) => atK(i / 21)),
      0.019,
      4,
    );
    for (let i = 0; i < n; i++) {
      const a = rand() * 1.5 + 0.5;
      sheet(silk[i % 5], 3, 2, (u, v) => {
        const [x, y, z] = atK((i + 0.07 + u * 0.88) / n);
        return [
          x + v * w * (0.28 + 0.17 * Math.sin(a * 3.3 + u * 4)),
          y - v * w * (0.86 + a * 0.12),
          z + 0.145 * Math.sin(a * 1.94 + 0.7 * v + 2 * u) * v,
        ];
      });
    }
  }
  function mast(x, z, n = 7.6) {
    const y = ground(x, z);
    pillar(m.pine, x, y + n / 2 - 0.31, z, 0.131, 0.071, n + 0.68, 8);
    oval(gold, x, y + n + 0.069, z, 0.128, 0.198, 0.128);
    obstacles.push([x - 0.2, z - 0.2, x + 0.2, z + 0.2, y + n]);
    return [x, y + n, z];
  }
  function label(x, y, z, title, yaw, w) {
    at(x, y, z, yaw, () => {
      for (const side of [-1, 1]) box(m.frame, side * w * 0.398, 0.76, 0, 0.141, 2.46, 0.152);
      box(m.frame, 0, 1.416, 0, w, 0.858, 0.161);
      box(m.timber, 0, 1.922, 0, w + 0.27, 0.125, 0.331);
      panel(m.lettering(title, 'plaque'), 0, 1.41, 0.091, w - 0.15, 0.683);
    });
    const a = Math.abs(Math.cos(yaw)) * w * 0.52 + 0.12,
      b = Math.abs(Math.sin(yaw)) * w * 0.52 + 0.12;
    obstacles.push([x - a, z - b, x + a, z + b, y + 2.1]);
  }
  const dark = m.edge.clone();
  dark.name = '深色花岗岩';
  dark.color.setHex(0x6f7472);
  const russet = m.rock.clone();
  russet.name = '日晒石片';
  russet.color.setHex(0xb7926f);
  function cairn(x, z, h = 2.35, w = 1.45) {
    const y = ground(x, z);
    obstacles.push([x - w, z - w, x + w, z + w, y + h + 0.31]);
    at(x, y, z, 0, () => {
      for (let j = 0; j < 19; j++) {
        const t = j / 19,
          r = (1 - 0.82 * t) * w;
        const count = Math.ceil(16 - 8 * t);
        pillar(m.base, 0, h * t, 0, r * 0.93, r * 0.83, h / 12, 9);
        for (let k = 0; k < count; k++) {
          const a = 2 * pi * (k / count + 0.037 * j);
          const choice = [m.base, dark, m.edge, russet, m.weathered][Math.floor(rand() * 5)];
          at(r * 0.858 * Math.sin(a), t * h + 0.011 * rand(), r * 0.858 * Math.cos(a), a, () => {
            box(
              choice,
              0,
              0,
              0,
              r * (0.43 + rand() * 0.23),
              0.101 + h * 0.013,
              r * 0.314 + 0.121,
              0.12 * (rand() - 0.5),
            );
          });
        }
      }
      oval(m.weathered, 0, h - 0.047, 0, w * 0.253, 0.136, w * 0.21);
      box(dark, 0, h + 0.186, 0, 0.126, 0.612, 0.175);
      box(dark, 0, h + 0.22, 0, 0.53, 0.135, 0.161);
    });
    return [x, y + h + 0.066, z];
  }

  // Side cairns frame the western ridge, without obstructing the view east.
  const wind = mast(-11696, 8002, 3.081);
  cairn(-11696, 8002, 2.021, 1.24);
  for (const [x, z, h] of [
    [-11693, 7998, 0.91],
    [-11691, 8011, 0.98],
    [-11704, 7996, 0.723],
    [-11705, 8001, 0.477],
    [-11690, 8004, 0.771],
  ])
    cairn(x, z, h, 0.728);
  for (const [x, z, h, n] of [
    [-11706, 7992, 1.103, 30],
    [-11696, 7992, 2.117, 21],
    [-11689, 8012, 1.438, 27],
    [-11713, 7995, 1.697, 41],
  ])
    string(wind, mast(x, z, h), n, 0.25, 0.366);
  label(-11700, 656.45, 8012, '子梅垭口', -1.041, 3.65);
  label(-15426, ground(-15426, -6785), -6785, '冷嘎措', -1.42, 2.91);
  for (const [x, z, h] of [
    [-15418, -6803, 1.133],
    [-15414, -6799, 0.866],
    [-15416, -6796, 0.647],
  ])
    cairn(x, z, h, 0.638);
  flush('子梅垭口 · 风马旗与石垒');

  const blocking = (x, z, w, d, y) => obstacles.push([x - w, z - d, x + w, z + d, y]);
  function finial(s = 1) {
    turn(
      gold,
      [
        [0.33, 0],
        [0.365, 0.16],
        [0.197, 0.25],
        [0.252, 0.621],
        [0.133, 0.868],
        [0.031, 1.432],
      ],
      16,
    );
  }
  function stupa(x, z, s) {
    const y = ground(x, z);
    blocking(x, z, s * 3.7, s * 3.7, y + s * 12.9);
    at(
      x,
      y,
      z,
      0,
      () => {
        box(m.base, 0, -0.744, 0, 7.45, 3.09, 7.45);
        for (let j = 0; j < 4; j++) {
          box(j === 0 ? maroon : white, 0, 1.17 + 0.431 * j, 0, 7.21 - j * 0.806, 0.47, 7.21 - j * 0.806);
          box(gold, 0, 1.302 + 0.431 * j, 0, 7.26 - j * 0.806, 0.079, 7.26 - j * 0.806);
        }
        box(white, 0, 3.23, 0, 4.38, 1.846, 4.38);
        turn(
          white,
          [
            [2.491, 4.029],
            [2.366, 4.386],
            [1.704, 4.726],
            [1.926, 5.821],
            [1.981, 6.372],
            [1.668, 7.126],
            [1.19, 7.422],
          ],
          24,
        );
        for (let k = 0; k < 4; k++)
          at(0, 0, 0, (k * pi) / 2, () => {
            box(maroon, 0, 3.112, 2.24, 1.612, 1.472, 0.11);
            box(gold, 0, 3.138, 2.319, 1.127, 0.937, 0.155);
            box(m.dark, 0, 3.191, 2.399, 0.867, 0.731, 0.11);
            box(maroon, 0, 5.785, 1.954, 1.107, 1.696, 0.152);
            oval(gold, 0, 5.813, 2.062, 0.382, 0.601, 0.145);
          });
        box(maroon, 0, 7.539, 0, 2.865, 0.37, 2.865);
        for (let j = 0; j < 13; j++)
          pillar(gold, 0, 7.839 + 0.202 * j, 0, 1.19 - j * 0.063, 1.08 - j * 0.061, 0.219, 16);
        turn(
          gold,
          [
            [0.399, 10.33],
            [0.946, 10.546],
            [0.971, 10.65],
            [0.348, 10.88],
          ],
          21,
        );
        at(0, 10.88, 0, 0, finial);
      },
      s,
    );
  }

  // Recessed wooden windows, perimeter mouldings and a flat stone roof.
  function house(x, y, z, w, d, levels, yaw, temple = false) {
    const a = Math.abs(Math.cos(yaw)),
      b = Math.abs(Math.sin(yaw)),
      h = levels * 3.219;
    blocking(x, z, (w * a + d * b) * 0.5, (w * b + d * a) * 0.5, y + h + 1);
    at(x, y, z, yaw, () => {
      box(m.base, 0, -3.378, 0, w + 0.529, 8.46, d + 0.48);
      box(temple ? white : m.weathered, 0, h * 0.5 + 0.419, 0, w, h, d);
      for (const [width, depth, angle] of [
        [w, d, 0],
        [d, w, pi / 2],
        [d, w, -pi / 2],
        [w, d, pi],
      ])
        at(0, 0, 0, angle, () => {
          const Z = depth * 0.5;
          const n = Math.max(2, Math.floor(width / 2.79));
          for (let j = 0; j < levels; j++) {
            const Y = 2.169 + j * 3.219;
            for (let k = 0; k < n; k++) {
              const X = ((k + 0.5 - n * 0.5) * (width - 0.859)) / n;
              const door = j === 0 && angle === 0 && Math.abs(X) < 1.47;
              box(m.dark, X, Y - 0.072, Z + 0.069, 2.281, door ? 3.05 : 2.39, 0.181);
              box(m.timber, X, Y + 0.066, Z + 0.181, 1.825, 1.857, 0.114);
              box(
                door ? m.frame : m.blackGlass,
                X,
                door ? Y - 0.441 : Y + 0.062,
                Z + 0.255,
                1.545,
                door ? 2.936 : 1.56,
                0.122,
              );
              for (const c of [-1, 0, 1])
                box(m.timber, X + c * 0.42, Y + 0.07, Z + 0.325, 0.066, 1.68, 0.061);
              box(temple ? maroon : m.pine, X, Y + 1.043, Z + 0.224, 2.349, 0.243, 0.519);
              box(temple ? gold : m.paint, X, Y + 1.177, Z + 0.284, 2.481, 0.074, 0.437);
              box(m.timber, X, Y + 0.396, Z + 0.347, 1.779, 0.082, 0.078);
            }
            box(m.frame, 0, Y + 1.364, Z + 0.123, width + 0.33, 0.107, 0.324);
          }
        });
      for (let j = 0; j < 4; j++)
        box(
          [m.frame, maroon, m.paint, m.tile][j],
          0,
          h + 0.61 + j * 0.25,
          0,
          w + 0.705 + j * 0.147,
          0.279,
          d + 0.705 + j * 0.147,
        );
      if (temple) {
        for (const side of [-1, 1])
          for (const side2 of [-1, 1])
            at(side * (w * 0.5 - 0.347), h + 1.505, side2 * (d * 0.5 - 0.347), 0, finial);
        for (let k = -Math.floor(w * 0.6); k <= Math.floor(w * 0.6); k++)
          oval(gold, k * 0.783, h + 0.897, d * 0.5 + 0.472, 0.106, 0.108, 0.082);
      } else box(m.weathered, w * 0.23, h + 1.898, -d * 0.27, 0.797, 1.924, 0.749);
    });
  }
  const hx = -6924,
    hz = 2717,
    hy = -150.53;
  house(hx, hy, hz, 22.8, 13.62, 3, pi / 2, true);
  house(hx + 9, hy, hz - 17.61, 30.1, 8.342, 2, 0, true);
  house(hx + 9, hy, hz + 17.61, 30.1, 8.342, 2, pi, true);
  house(hx, hy + 11.027, hz, 17.52, 9.23, 1, pi / 2, true);
  for (const s of [-1, 1]) house(-6900, hy, hz + 9.78 * s, 12.009, 6.41, 2, pi / 2, true);
  at(-6899, hy, hz, pi / 2, () => {
    box(m.paving[0], 0, -0.091, -7.11, 26.8, 0.497, 22.431);
    for (const s of [-1, 1]) {
      for (const k of [0, 1]) box(m.frame, s * 3.39, 2.41, k * 3.44 - 1.72, 0.557, 5.71, 0.535);
      box(m.frame, s * 2.61, 2.317, 1.79, 1.138, 4.683, 0.241);
      for (let j = 0; j < 7; j++) box(m.timber, s * (2.12 + 0.158 * j), 2.776, 1.926, 0.091, 3.515, 0.063);
      for (let k = 0; k < 4; k++) oval(gold, s * 2.35, 1.597 + k * 0.49, 1.982, 0.061, 0.061, 0.059);
    }
    box(maroon, 0, 5.416, 0, 9.438, 1.723, 4.547);
    box(m.tile, 0, 6.462, 0, 10.635, 0.467, 5.653);
    box(m.paint, 0, 6.116, 0, 9.736, 0.239, 4.817);
    panel(m.lettering('古贡嘎寺', 'plaque'), 0, 5.347, 2.293, 5.812, 1.343);
    for (let j = 0; j < 7; j++) {
      box(m.paving[j % 4], 0, 0.013 - j * 0.123, 2.822 + j * 0.587, 9.06, 0.382, 0.621);
    }
  });
  for (const s of [-1, 1]) {
    stupa(-6897, hz + s * 24.513, 0.562);
    const pole = mast(-6892, hz + s * 10.176, 9.51);
    string(pole, [-6922, -135.632, hz + s * 7.14], 61, 0.847, 0.481);
    string(pole, [-6897, -144.604, hz + s * 24.513], 35, 0.594, 0.411);
  }
  flush('古贡嘎寺 · 大门与木廊');
  for (const [x, z, w, d, r] of [
    [-8454, 6794, 14, 10, 0.164],
    [-8449, 6818, 15, 11, 0.11],
    [-8425, 6803, 13, 12, -0.207],
    [-8421, 6821, 9, 8, 0.2],
    [-8454, 6752, 10, 8, -0.475],
    [-8397, 6761, 12, 9, 0.121],
    [-8411, 6750, 16, 10, 0.079],
  ])
    house(x, ground(x, z) - 0.151, z, w, d, 2, r);
  label(-8399, ground(-8399, 6811), 6811, '上子梅', 0.311, 2.843);
  flush('上子梅 · 石墙村屋');
  stupa(12376, 4337, 1.133);
  for (const [x, z] of [
    [12369, 4215],
    [12373, 4289],
  ]) {
    const y = ground(x, z);
    blocking(x, z, 3.67, 3.67, y + 9);
    at(x, y, z, 0, () => {
      box(m.base, 0, -0.48, 0, 7.869, 2.94, 7.869);
      box(white, 0, 1.7, 0, 6.122, 1.681, 6.122);
      for (let k = 0; k < 4; k++)
        at(0, 0, 0, (k * pi) / 2, () => {
          box(maroon, 0, 3.879, 1.962, 4.16, 3.211, 0.513);
          oval(gold, 0, 4.892, 2.306, 0.564, 0.617, 0.448);
          oval(gold, 0, 3.825, 2.296, 0.79, 0.993, 0.489);
          oval(gold, 0, 3.212, 2.531, 1.133, 0.371, 0.541);
        });
      turn(
        gold,
        [
          [3.66, 5.672],
          [3.916, 5.87],
          [1.121, 6.91],
          [0.081, 7.61],
        ],
        8,
      );
      at(0, 7.426, 0, 0, finial);
    });
  }
  at(12343, -320.4, 4368, pi / 2, () => {
    box(m.base, 0, 0.337, 0, 6.68, 1.398, 4.79);
    box(dark, 0, 2.776, 0, 3.16, 4.019, 1.263);
    panel(m.lettering('登山英雄纪念碑', 'gold', true), 0, 2.803, 0.649, 0.574, 3.478);
  });
  blocking(12343, 4368, 2.4, 3.5, -315);
  for (const [x, z, labelText, yaw] of [
    [12341, 4015, '贡嘎之龙', 0.32],
    [12250, 4053, '贡嘎之恋', 1.31],
    [12334, 4123, '贡嘎之凤', 0.56],
    [12431, 4434, '星河长滩', 0.186],
    [14113, 2447, '城门洞', 0.47],
    [-116, 12890, '巴王海', -0.533],
  ])
    label(x, ground(x, z), z, labelText, yaw, 3.08);
  flush('海螺沟 · 胜乐金刚塔与登山英雄纪念碑');
}
