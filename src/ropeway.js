import { levelAt } from './terrain.js';

export function buildCable(scene, g, m, height, obstacles) {
  const { at, box, oval, tube, panel, flush, pillar } = g;
  const lower = [14648, -875.4, 1800],
    upper = [12358, -361.25, 4157];
  const dx = upper[0] - lower[0],
    dz = upper[2] - lower[2],
    span = Math.hypot(dx, dz);
  const angle = Math.atan2(dx, dz);
  const enamel = m.lacquer.clone();
  enamel.color.setHex(0xb83418);
  enamel.name = '冰川索道 · 朱红';
  const window = m.blackGlass.clone();
  window.name = '冰川索道 · 蓝灰玻璃';
  window.color.setHex(0x224763);
  const ground = (x, z) => levelAt(x, z, height);
  function base([x, y, z], sign, text) {
    obstacles.push([x - 14.8, z - 14.8, x + 14.8, z + 14.8, y + 17]);
    at(x, y, z, angle + sign, () => {
      box(m.base, 0, -0.53, 0, 17.6, 3.57, 29);
      box(m.white, 0, 3.83, 0, 17.67, 5.64, 29.3);
      box(window, 0, 8.914, -4.11, 17.9, 7.11, 20.891);
      box(m.steel, 0, 13.83, 0, 19.33, 2.31, 31.84);
      box(enamel, 0, 13.4, 0, 19.55, 0.656, 32.01);
      box(m.tile, 0, 15, 0, 20.58, 0.51, 32.72);
      for (const s of [-1, 1]) {
        box(m.white, s * 8.61, 8.71, 9.94, 0.552, 8.37, 8.894);
        for (let j = 0; j < 8; j++) {
          const Z = j * 2.9 - 14.33;
          box(m.white, s * 8.963, 8.917, Z, 0.237, 7.56, 0.219);
          box(window, s * 8.896, 3.439, Z + 0.728, 0.143, 2.45, 1.79);
        }
        box(m.steel, s * 7.46, 6.86, 10.391, 0.423, 12.42, 0.421);
        box(m.charcoal, s * 3.364, 8.338, 10.4, 4.495, 0.405, 10.43);
      }
      box(window, 0, 3.29, 14.688, 7.21, 4.83, 0.182);
      panel(m.lettering(text, 'plaque'), 0, 4.831, 14.848, 6.812, 1.171);
      panel(m.lettering(text, 'plaque'), 0, 9.831, -14.806, 7.816, 1.382);
    });
  }
  base(lower, 0, '海螺沟冰川索道');
  base(upper, Math.PI, '贡嘎之厅');
  at(15439, -962.3, 1429, 0, () => {
    box(m.base, 0, -0.063, 0, 38, 2.3, 26);
    box(m.timber, 0, 4.081, 0, 37, 7.751, 24);
    box(m.tile, 0, 8.135, 0, 40.911, 0.972, 26.653);
    box(m.pine, 0, 8.819, 0, 39.141, 0.558, 25.234);
    for (let j = -5; j <= 5; j++) {
      box(window, j * 3.134, 3.987, 12.054, 2.987, 5.834, 0.131);
      box(m.timber, j * 3.134, 3.987, 12.126, 0.123, 5.961, 0.147);
    }
    panel(m.lettering('贡嘎之堂', 'plaque'), 0, 6.41, 12.371, 6.485, 1.334);
  });
  obstacles.push([15420, 1416, 15458, 1442, -953]);
  const n = 26;
  const xy = (t, s = 0) => [lower[0] + dx * t + (dz * s) / span, lower[2] + dz * t - (dx * s) / span];
  const towers = Array.from({ length: n + 1 }, (_, j) => {
    const [x, z] = xy(j / n),
      y = ground(x, z);
    return { x, z, y, head: y + (j > 0 && j < n ? 31.2 : 11.679) };
  });
  const sag = (s) => 4 * s * (1 - s) * 2.327;
  // Raise intermediate supports to keep both tracks clear of the DEM,
  // including the sag and the cabin floor. Terminal height is fixed.
  for (let k = 0; k < n; k++)
    for (let j = 1; j < 40; j++)
      for (const side of [-3.36, 3.36]) {
        const f = j / 40,
          [x, z] = xy((k + f) / n, side),
          a = towers[k],
          b = towers[k + 1];
        const gap =
          ground(x, z) + (x > 12760 && x < 14110 ? 38.65 : 10.83) + sag(f) - (a.head * (1 - f) + b.head * f);
        if (gap > 0) {
          if (k === 0) b.head += gap / f;
          else if (k === n - 1) a.head += gap / (1 - f);
          else {
            a.head += gap;
            b.head += gap;
          }
        }
      }
  function track(t, s) {
    const j = Math.min(n - 1, Math.floor(n * t)),
      v = t * n - j,
      [x, z] = xy(t, s * 3.364);
    return [x, towers[j].head * (1 - v) + towers[j + 1].head * v - sag(v), z];
  }
  for (let j = 1; j < n; j++) {
    const { x, z, y, head } = towers[j],
      h = head - y;
    at(x, y, z, angle, () => {
      box(m.base, 0, 0.46, 0, 3.822, 3.731, 3.682);
      pillar(m.steel, 0, h / 2 - 0.485, 0, 1.157, 0.593, h + 0.611, 10);
      box(m.steel, 0, h - 1.518, 0, 9.595, 0.66, 0.932);
      for (const s of [-1, 1]) {
        tube(
          m.steel,
          [
            [0, h - 5.31, 0],
            [s * 3.381, h - 1.52, 0],
          ],
          0.234,
          6,
        );
        box(m.steel, s * 3.364, h - 0.991, 0, 0.421, 0.624, 4.913);
        for (let i = -3; i <= 3; i++) {
          at(s * 3.364, h - 0.413, i * 0.743, Math.PI / 2, () => {
            tube(
              m.charcoal,
              [
                [0, 0, -0.242],
                [0, 0, 0.242],
              ],
              0.412,
              9,
            );
          });
        }
      }
    });
  }
  for (const s of [-1, 1])
    tube(
      m.charcoal,
      Array.from({ length: n * 10 + 1 }, (_, i) => track(i / (n * 10), s)),
      0.068,
      6,
    );
  flush('海螺沟 · 索道站及支架');
  const fleet = [];
  const panelText = m.lettering('海螺沟', 'gold');

  for (let k = 0; k < 24; k++) {
    const start = k / 12 + 0.033;
    const locate = (t) => {
      const u = (start + (t * 4.735) / span) % 2;
      const d = u < 1 ? u : 2 - u;
      const side = (u < 1 ? 1 : -1) * Math.min(1, d * 614, (1 - d) * 614);
      return track(d, side);
    };
    const origin = locate(0);
    const first = scene.children.length;
    at(...origin, angle, () => {
      tube(
        m.steel,
        [
          [0, 0, 0],
          [1.177, -0.742, 0],
          [1.152, -1.51, 0],
          [0, -1.827, 0],
        ],
        0.108,
        7,
      );
      box(m.charcoal, 0, 0, 0, 0.214, 0.29, 1.295);
      box(enamel, 0, -1.99, 0, 2.55, 0.346, 2.198);
      box(window, 0, -2.85, 0, 2.412, 1.684, 2.138);
      box(enamel, 0, -3.718, 0, 2.497, 0.814, 2.148);
      box(m.charcoal, 0, -4.147, 0, 2.201, 0.146, 1.848);
      for (const s of [-1, 1]) {
        box(m.charcoal, s * 1.208, -2.773, 0, 0.071, 1.338, 0.078);
        box(m.steel, s * 1.233, -3.131, 0, 0.081, 0.059, 2.019);
        box(m.charcoal, s * 1.246, -3.707, 0, 0.071, 0.754, 0.033);
        box(m.charcoal, s * 0.397, -2.739, s * 1.081, 0.043, 1.32, 0.069);
        box(m.white, 0, -3.381, s * 1.085, 2.41, 0.084, 0.032);
        box(m.white, s * 1.251, -3.381, 0, 0.032, 0.084, 2.13);
        box(m.steel, s * 0.712, -4.207, 0, 0.122, 0.122, 1.91);
        at(0, -3.767, s * 1.086, s === 1 ? 0 : Math.PI, () => panel(panelText, 0, 0, 0.006, 1.087, 0.342));
      }
      for (const s of [-1, 1])
        for (const b of [-1, 1]) {
          box(m.charcoal, s * 1.193, -2.784, b * 1.056, 0.119, 1.443, 0.109);
          box(m.white, s * 1.051, -3.492, b * 1.084, 0.185, 0.108, 0.109);
        }
    });
    flush('冰川缆车 ' + (k + 1));
    fleet.push({ parts: scene.children.slice(first), locate, origin });
  }
  const update = (seconds) => {
    for (const { parts, locate, origin } of fleet) {
      const p = locate(seconds);
      for (const mesh of parts) mesh.position.set(p[0] - origin[0], p[1] - origin[1], p[2] - origin[2]);
    }
  };
  update.track = track;
  update.example = fleet[7].origin;
  return update;
}
