import * as T from 'three';

function route(points, id) {
  const path = new T.CatmullRomCurve3(
    points.map(([x, y, z]) => new T.Vector3(x, 0, z)),
    false,
    'catmullrom',
    0.32,
  );
  const stations = [],
    anchors = [];
  const end = points.length - 1;
  for (let i = 0; i < end; i++) {
    anchors.push(stations.length);
    const a = points[i],
      b = points[i + 1];
    const span = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const segments = Math.max(
      Math.ceil(span / (id === 4 ? 0.712 : 0.395)),
      Math.ceil(Math.abs(b[1] - a[1]) / 0.184),
    );
    const rises = Math.round(Math.abs(b[1] - a[1]) / 0.169);
    const count = Math.max(segments, rises);
    // Space risers uniformly along each flight even where the curve slows.
    const lut = [0];
    let prev = path.getPoint(i / end);
    for (let j = 1; j <= 100; j++) {
      const q = path.getPoint((i + j / 100) / end);
      lut.push(lut[j - 1] + q.distanceTo(prev));
      prev = q;
    }
    let k = 0;
    for (let j = 0; j < count; j++) {
      const d = (lut[100] * j) / count;
      while (lut[k + 1] < d) k++;
      const s = (k + (d - lut[k]) / (lut[k + 1] - lut[k])) / 100;
      const p = path.getPoint((i + s) / end);
      const y = a[1] + (rises ? Math.round((rises * j) / count) / rises : 0) * (b[1] - a[1]);
      stations.push({ x: p.x, z: p.z, y, part: i });
    }
  }
  anchors.push(stations.length);
  const [x, y, z] = points[end];
  stations.push({ x, y, z, part: end });
  for (let i = 0; i < stations.length; i++) {
    const p = stations[i],
      a = stations[Math.max(i - 1, 0)],
      b = stations[Math.min(i + 1, stations.length - 1)];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    p.dx = (b.x - a.x) / len;
    p.dz = (b.z - a.z) / len;
    p.w = [1.794, 1.43, 1.77, 1.788, 1.731, 1.688, 1.633][id];
    p.hanging = id === 3 || id === 4 || id === 5;
    p.id = id;
  }
  const walk = stations.map((p) => [p.x, p.y, p.z]);
  return { stations, walk, anchors, point: (i) => walk[anchors[i]] };
}
// Independent viewpoints and walks. No public path onto the glaciers.
export const tracks = [
  [
    [-11784, 657, 8088],
    [-11770, 655, 8056],
    [-11751, 656, 8041],
    [-11731, 657, 8030],
    [-11706, 657, 8022],
    [-11685, 657, 8011],
    [-11683, 657, 7996],
    [-11689, 657, 7986],
    [-11709, 657, 7975],
    [-11728, 658, 7950],
    [-11747, 660, 7917],
    [-11768, 663, 7893],
  ],
  [
    [-15207, 632, -6748],
    [-15248, 633, -6714],
    [-15298, 634, -6707],
    [-15334, 635, -6711],
    [-15372, 635, -6720],
    [-15401, 634, -6744],
    [-15425, 634, -6771],
    [-15430, 634, -6804],
    [-15417, 635, -6840],
    [-15383, 637, -6861],
    [-15342, 639, -6871],
    [-15310, 641, -6897],
  ],
  [
    [-6980, -123, 2889],
    [-6960, -128, 2864],
    [-6930, -136, 2840],
    [-6908, -142, 2816],
    [-6892, -149, 2795],
    [-6884, -150, 2767],
    [-6884, -150, 2747],
    [-6887, -150, 2730],
    [-6889, -150, 2716],
    [-6885, -150, 2702],
    [-6884, -150, 2686],
    [-6891, -146, 2672],
    [-6906, -134, 2649],
    [-6918, -117, 2619],
  ],
  [
    [12446, -307, 4452],
    [12419, -310, 4430],
    [12397, -314, 4412],
    [12374, -317, 4388],
    [12355, -319, 4366],
    [12356, -326, 4333],
    [12359, -335, 4290],
    [12355, -345, 4250],
    [12353, -349, 4215],
    [12342, -356, 4181],
    [12315, -358, 4157],
    [12310, -362, 4135],
    [12326, -365, 4121],
    [12337, -367, 4099],
    [12358, -370, 4075],
    [12365, -372, 4046],
    [12359, -374, 4022],
    [12349, -376, 4012],
    [12322, -380, 4005],
    [12294, -380, 4013],
    [12255, -365, 4046],
    [12234, -362, 4075],
  ],
  [
    [14632, -868, 1784],
    [14609, -865, 1766],
    [14625, -863, 1735],
    [14712, -881, 1664],
    [14783, -892, 1618],
    [14820, -898, 1549],
    [14881, -902, 1501],
    [14929, -908, 1535],
    [14982, -912, 1578],
    [15068, -914, 1573],
    [15121, -906, 1520],
    [15171, -932, 1482],
    [15261, -944, 1451],
    [15322, -948, 1432],
    [15398, -957, 1451],
    [15444, -960, 1457],
    [15469, -964, 1501],
    [15453, -965, 1561],
    [15412, -969, 1615],
    [15374, -969, 1686],
    [15388, -977, 1763],
    [15371, -990, 1841],
    [15346, -995, 1907],
    [15296, -997, 1990],
    [15238, -996, 2050],
    [15148, -987, 2097],
    [15084, -980, 2163],
    [15041, -977, 2256],
    [14943, -973, 2261],
    [14855, -967, 2308],
    [14727, -955, 2358],
    [14670, -952, 2367],
    [14594, -947, 2367],
    [14501, -933, 2361],
    [14423, -917, 2372],
    [14355, -899, 2387],
    [14267, -880, 2415],
    [14187, -863, 2448],
    [14115, -849, 2456],
  ],
  [
    [-141, -778, 12438],
    [-95, -779, 12506],
    [-84, -782, 12580],
    [-93, -783, 12676],
    [-114, -782, 12763],
    [-112, -781, 12848],
    [-88, -780, 12952],
    [-97, -782, 13064],
    [-90, -782, 13163],
    [-71, -782, 13215],
    [-51, -783, 13298],
    [-29, -783, 13362],
    [-19, -782, 13455],
  ],
  [
    [-8367, -448, 6964],
    [-8393, -444, 6921],
    [-8406, -440, 6870],
    [-8411, -437, 6827],
    [-8406, -436, 6806],
    [-8413, -436, 6782],
    [-8428, -436, 6769],
    [-8447, -436, 6768],
    [-8478, -431, 6753],
    [-8500, -429, 6712],
    [-8510, -433, 6673],
    [-8483, -439, 6611],
  ],
].map(route);
const occupied = new Set();
const sector = (x, z) => Math.floor(x / 64) * 1024 + Math.floor(z / 64);
for (const t of tracks)
  for (const p of t.stations)
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) occupied.add(sector(p.x, p.z) + a * 1024 + b);
export const nearWalk = (x, z) => occupied.has(sector(x, z));
const grid = new Map();
const key = (x, z) => Math.floor(x / 8) * 8192 + Math.floor(z / 8);
for (const { stations } of tracks)
  for (const p of stations) {
    const id = key(p.x, p.z);
    if (!grid.has(id)) grid.set(id, []);
    grid.get(id).push(p);
  }
export function nearest(x, z, r = 8) {
  if (!nearWalk(x, z)) return null;
  let q = null,
    d2 = r * r;
  const id = key(x, z);
  const range = Math.ceil(r / 8);
  for (let i = -range; i <= range; i++)
    for (let j = -range; j <= range; j++) {
      const items = grid.get(id + i * 8192 + j);
      if (!items) continue;
      for (const p of items) {
        const dd = (p.x - x) ** 2 + (p.z - z) ** 2;
        if (dd < d2) {
          q = p;
          d2 = dd;
        }
      }
    }
  return q ? { p: q, d: Math.sqrt(d2) } : null;
}
export function walkwayHeight(x, z) {
  const hit = nearest(x, z, 2.01);
  return hit && hit.d <= hit.p.w ? hit.p.y : null;
}
