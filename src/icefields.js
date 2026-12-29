import * as T from 'three';
import { seedRandom, noise, smooth, clamp } from './height.js';
import { levelAt } from './terrain.js';
function surface(scene, name, mat, n, k, emit) {
  const p = [],
    uv = [],
    color = [],
    indices = [];
  for (let j = 0; j <= k; j++)
    for (let i = 0; i <= n; i++) {
      const [x, y, z, c] = emit(i / n, j / k);
      p.push(x, y, z);
      color.push(clamp(c.r), clamp(c.g), clamp(c.b));
      uv.push(x * 0.044 + 0.047 * y, z * 0.063 - 0.028 * y);
      const b = i + j * (n + 1);
      if (j && i) indices.push(b - n - 2, b - 1, b, b - n - 2, b, b - n - 1);
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(color, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  mat.name = name;
  mat.vertexColors = true;
  mat.side = T.DoubleSide;
  const mesh = new T.Mesh(geometry, mat);
  mesh.name = name;
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}

export function icefields(scene, g, m, height) {
  const { flush, pillar, oval, tube, box, at, sheet } = g;
  const rand = seedRandom(43491),
    yAt = (x, z) => levelAt(x, z, height);
  const ash = new T.Color(0x816f64),
    shade = new T.Color(0x436b88),
    fresh = new T.Color(0xeff6f4),
    gray = new T.Color(0x99998a),
    color = new T.Color();
  function tongue(title, points, steps, sections, main = false) {
    const guide = new T.CatmullRomCurve3(
      points.map(([x, z, w]) => new T.Vector3(x, w, z)),
      false,
      'catmullrom',
      0.4,
    );
    const mat = m.ice.clone();
    mat.map = null;
    mat.color.setHex(0xffffff);
    mat.roughness = 0.559;
    const refs = Array.from({ length: steps + 1 }, (_, i) => guide.getPoint(i / steps));
    function sample(u, v) {
      const d = v * 2 - 1,
        p = refs[Math.round(u * steps)];
      const x = p.x + 37 * d * d + 9 * Math.sin(2.82 * d + u * 17);
      const z = p.z + p.y * d + 18 * noise(x * 0.0034, d * 2.26);
      const f = noise(x * 0.017, z * 0.014),
        grit = noise(x * 0.082, z * 0.069);
      const q =
        Math.abs(d) +
        0.141 * f +
        0.213 * noise(x * 0.0048, z * 0.0051) +
        0.133 * noise(x * 0.0147, z * 0.0317);
      const mask = smooth(0.008, 0.139, u) * (1 - smooth(0.837, 1, u)) * (1 - smooth(0.728, 1.012, q));
      // Bent crevasses follow the convex icefall. Long lateral bands carry
      // weathered debris onto the lower tongue from the mountain flanks.
      const bend = x + 84 * d * d + 35 * noise(z * 0.004, x * 0.004) + 11 * f;
      const depth = 1 - smooth(0.005, 0.185, Math.abs(noise(0.046 * bend, z * 0.0031) + 0.102 * grit));
      const seam = 1 - smooth(0.022, 0.263, Math.abs(noise(x * 0.007, z * 0.022) + 0.191 * f));
      const broken = smooth(0.27, 0.46, u) * (1 - smooth(0.68, 0.81, u));
      const field = (broken * 0.64 + 0.35) * (6.18 * f + 5.74 * grit - 17 * depth - 8 * seam);
      const base = yAt(x, z);
      const y =
        base -
        11 +
        mask *
          (main ? 29 + field * 0.696 + 4.42 * noise(x * 0.023, z * 0.018) : 20 + 0.54 * field + 6.03 * f);
      const dirt = clamp(
        0.973 * smooth(0.47, 0.818, u) + 0.854 * smooth(0.231, 0.938, q) + 0.17 * grit + 0.216 * f,
      );
      color.copy(fresh).lerp(shade, clamp(depth * 0.937 + seam * 0.34 - 0.123 * f));
      color.lerp(ash, dirt * 0.943).lerp(gray, dirt * (0.187 + 0.198 * noise(x * 0.021, z * 0.033)));
      color.multiplyScalar((0.764 + 0.163 * f + 0.191 * grit) * (1 - 0.35 * dirt));
      return [x, y, z, color];
    }
    surface(scene, title, mat, steps, sections, sample);
    if (!main) return;
    // Angular blocks break off in the steep central cascade.
    for (let k = 0; k < 1028; k++) {
      const d = rand() * 0.682 + 0.154,
        u = 0.373 + 0.248 * rand();
      const [x, y, z] = sample(u, d);
      if (y < yAt(x, z) + 3) continue;
      const a = rand() * 1.172 - 0.59,
        w = 1.738 + rand() ** 2 * 6.81;
      at(x, y - 2, z, a, () => {
        pillar(k % 3 ? m.snow : m.ice, 0, -1.3, 0, w * 1.45, 0.73 * w, w * 2.688 + 4, 5);
        oval(m.snow, 0, w * 1.049, 0, w * 0.828, 0.487 * w, 0.913 * w, a, 5, 4);
      });
    }
    flush('大冰瀑布 · 碎裂冰塔与悬冰');
  }
  tongue(
    '海螺沟一号冰川 · 粒雪盆至冰舌',
    [
      [4300, 70, 191],
      [5170, -153, 415],
      [6260, -337, 508],
      [6968, 260, 732],
      [7689, 1152, 871],
      [8340, 1701, 703],
      [9130, 2253, 541],
      [9877, 2570, 294],
      [10572, 2742, 238],
      [11173, 3112, 346],
      [11686, 3436, 512],
      [12193, 3454, 447],
      [12666, 3290, 398],
      [13170, 2931, 330],
      [13764, 2647, 179],
      [14083, 2536, 89],
    ],
    806,
    104,
    true,
  );
  tongue(
    '海螺沟二号冰川 · 支流',
    [
      [7467, 4257, 177],
      [7877, 4536, 296],
      [8312, 4395, 221],
      [8934, 4347, 337],
      [9352, 4477, 277],
      [9974, 3833, 234],
      [10241, 3614, 131],
    ],
    332,
    49,
  );
  tongue(
    '贡巴冰川 · 西坡悬谷',
    [
      [2820, -1245, 177],
      [2077, -893, 341],
      [1113, -480, 454],
      [293, -780, 391],
      [-836, -1011, 368],
      [-1239, -622, 295],
      [-1716, -266, 215],
      [-2575, 471, 140],
      [-3210, 1015, 111],
    ],
    437,
    63,
  );
  tongue(
    '燕子沟冰川 · 北坡',
    [
      [3100, -4588, 301],
      [3025, -5594, 364],
      [3590, -6782, 452],
      [4347, -8241, 334],
      [5149, -9504, 258],
    ],
    342,
    49,
  );
  const soot = m.dark.clone();
  soot.color.setHex(0x123547);
  const x0 = 14064,
    z0 = 2547,
    y0 = -861;
  const dark = m.weathered.clone();
  dark.color.setHex(0x838279);
  const icy = m.ice.clone();
  icy.color.setHex(0xb1c9d6);
  // An undercut ice portal faces the downstream channel. Concentric
  // vaults recede into deep shadow, with an irregular debris cap.
  for (let n = 0; n < 4; n++) {
    sheet([icy, m.deepIce, soot, m.charcoal][n], 36, 7, (u, v) => {
      const a = Math.PI * (1 - u),
        r = 16.33 - n * 1.294 - v * 0.913;
      return [
        x0 + 6.7 - 5.31 * (v + n) + 0.76 * Math.cos(19 * a),
        y0 + Math.sin(a) * r * 1.03 + 0.31 * Math.cos(a * 17) - 1.076 * n,
        z0 + r * Math.cos(a),
      ];
    });
  }
  oval(soot, x0 - 12, y0 + 1, z0, 3.471, 10.98, 13.367, 0, 18, 11);

  // A common, continuous face over the opening. Roughness is carved at
  // three scales, with debris sticking out from the exposed ice behind.
  const sill = (s) => (s > 16.8 || s < -16.8 ? -7 : Math.sqrt(1 - (s / 16.8) ** 2) * 16.85);
  const ridge = (s) =>
    5.1 + 21 * (1 - smooth(24, 87, Math.abs(s))) + 5 * noise(s * 0.104, 3) + 3.63 * noise(s * 0.35, 8);
  const side = (u, v) => {
    const s = 152 * u - 76,
      h = sill(s) * (1 - v) + ridge(s) * v;
    const f = noise(s * 0.083, h * 0.149),
      r = noise(s * 0.38, h * 0.37);
    return [x0 + 5.1 - 14.18 * v + 3.19 * f + 1.83 * r, y0 + h + 0.776 * r, z0 + s + 0.86 * f];
  };
  sheet(icy, 144, 31, side);
  sheet(dark, 144, 31, (u, v) => {
    const [x, y, z] = side(u, 1);
    return [x - 54 * v, y + 7.7 * v + v * noise(x * 0.211, z * 0.143) * 6.23, z];
  });
  for (let i = 0; i < 688; i++) {
    const [x, y, z] = side(rand(), rand()),
      r = 0.207 + rand() ** 2 * 2.781;
    oval(
      i % 5 > 1 ? dark : i % 7 ? icy : m.rock,
      x - 0.686 * r,
      y,
      z,
      r * 1.157,
      r * 1.26,
      r,
      rand() - 0.5,
      6,
      4,
    );
  }
  for (let k = 0; k < 167; k++) {
    const a = 0.08 + 2.98 * rand(),
      r = 16.74 + rand() ** 2 * 6.322;
    oval(
      k % 3 ? icy : m.ice,
      x0 + 3.89 + rand() * 2.19,
      y0 + Math.sin(a) * r,
      z0 + Math.cos(a) * r,
      1.8 + rand() * 2.84,
      0.793 + rand() * 1.294,
      1.83,
      a,
      6,
      4,
    );
  }
  const trailWater = new T.MeshStandardMaterial({ roughness: 0.19, metalness: 0.112 });
  surface(scene, '城门洞 · 冰川融水', trailWater, 61, 14, (u, v) => {
    const x = x0 - 8 + 154 * u,
      z = z0 + 12 * Math.sin(u * 6.5) + 0.86 * noise(u * 15, v * 3) + (v - 0.5) * 17;
    return [
      x,
      yAt(x, z) + 0.32 + 0.086 * noise(x * 0.41, z * 0.893) - Math.abs(v - 0.5) ** 7 * 197,
      z,
      color.copy(shade).lerp(fresh, clamp(0.29 + 0.45 * noise(x * 0.315, z * 0.199))),
    ];
  });
  flush('城门洞 · 冰拱与表碛');
}
