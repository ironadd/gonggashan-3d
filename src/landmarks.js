import { workshop } from './geometry.js';
import { finishes } from './finishes.js';
import { tracks, walkwayHeight } from './paths.js';
import { boardwalk } from './boardwalk.js';
import { shrines } from './shrines.js';
import { waters } from './waters.js';
import { pastures } from './pastures.js';
import { icefields } from './icefields.js';
import { buildCable } from './ropeway.js';

export function buildLandmarks({ scene, height }) {
  const g = workshop(scene),
    m = finishes(),
    obstacles = [],
    views = [];
  boardwalk(g, m, height, obstacles);
  shrines(g, m, height, obstacles);
  const reflect = waters(scene, g, m, height);
  pastures(scene, g, m, height, obstacles);
  icefields(scene, g, m, height);
  const cable = buildCable(scene, g, m, height, obstacles);
  const view = (route, id, name, eye, target, fov, desc, wide = false) =>
    views.push({ route, id, name, eye, target, fov, desc, wide });
  view(
    0,
    'zimei',
    '子梅垭口日照金山',
    [-11731, 660.38, 8025],
    [-11690, 662.037, 8002],
    22.6,
    '从子梅垭口向东北看，贡嘎主峰从群峰间升起。傍晚的阳光照在西坡，山谷已沉入阴影。',
  );
  view(
    0,
    'pass',
    '垭口石垒',
    [-11707, 658.81, 8008],
    [-11695, 658.38, 8000],
    40,
    '石垒与彩幡立在山脊上，山脚下是子梅村和莫溪沟谷地。',
    true,
  );
  view(
    0,
    'summit',
    '木雅贡嘎',
    [563, 3021, 1405],
    [3587, 2825, -650],
    29,
    '贡嘎山主峰木雅贡嘎海拔 7,508.9 米。西南脊上的积雪沿陡峭岩肋向下延伸。',
  );
  view(
    0,
    'range',
    '贡嘎群峰',
    [-4038, 3292, 3778],
    [4463, 2336, -1812],
    31,
    '从主脊西南侧远看，中山峰、贡嘎山、龙山和朱山在冰川槽谷上方依次展开。',
  );
  view(
    1,
    'lengga',
    '冷嘎措倒影',
    [-15412, 634.847, -6809],
    [3587, 1156, -650],
    26,
    '从西岸向东看，贡嘎群峰横过湖面。风平时，主峰与落日的暖色倒映在冷嘎措中。',
  );
  view(
    1,
    'reeds',
    '冷嘎措西岸',
    [-15425, 638, -6784],
    [-15344, 636, -6770],
    43,
    '高山草甸在这里退成碎石滩。湖泊贴着山坡，浅水沿石岸弯曲。',
  );
  view(
    1,
    'sanen',
    '三恩措',
    [-15215, 985, -8322],
    [-14795, 624, -8492],
    48,
    '从冷嘎措向北，另一片高山湖泊藏在岭间，近岸露出浅色石滩。',
  );
  view(
    6,
    'village',
    '上子梅',
    [-8368, -414, 6842],
    [-8434, -433, 6787],
    41,
    '山坡下的聚落以石墙和木窗为主。牛群在村舍外的草地上觅食。',
    true,
  );
  view(
    6,
    'meadow',
    '子梅牧场',
    [-8385, -434.151, 6805],
    [-8392, -435.488, 6803],
    47,
    '沿村路走到牧草地边，长毛牦牛在村屋旁低头吃草。',
  );
  view(
    2,
    'monastery',
    '古贡嘎寺',
    [-6856, -142.73, 2721],
    [-6910, -144.57, 2717],
    43,
    '贡嘎寺位于主峰西侧的山坡。白塔和经幡分列山门两旁，门后是木廊围成的院落。',
    true,
  );
  view(
    2,
    'gate',
    '山寺门楼',
    [-6883, -147.444, 2717],
    [-6899, -146.49, 2717],
    47,
    '黑底金字门匾下露出内院，赭红横梁下可以看见一排排木窗。',
    true,
  );
  view(
    2,
    'west',
    '西坡冰谷',
    [-7036, -49, 2796],
    [3430, 1326, -448],
    36,
    '站在寺院后方看贡嘎西坡，林地在谷底转弯，高处的冰川汇向下方。',
  );
  view(
    5,
    'bawang',
    '巴王海',
    [-94, -774.6, 13291],
    [-244, -774.73, 12937],
    43,
    '湖水覆盖着狭长的谷底，水中露出枯木和浅灰色卵石，两岸森林向山坡上延伸。',
  );
  view(
    5,
    'shore',
    '林间湖湾',
    [-98, -777, 12685],
    [-195, -777, 12862],
    43,
    '湖边木道贴着东岸起伏，沿湖看向南面的谷地。',
  );
  view(
    4,
    'forest',
    '贡嘎之堂',
    [15453, -949, 1486],
    [15439, -956, 1429],
    42,
    '海螺沟三号营地。栈道一端通往干河坝，另一端绕过森林和月牙湖，接近冰川末端。',
    true,
  );
  view(
    4,
    'station',
    '干河坝索道站',
    [14605, -855, 1760],
    [14648, -865, 1800],
    43,
    '干河坝索道下站位于海螺沟东侧。缆车从这里跨过冰川前缘的峡谷。',
    true,
  );
  view(
    4,
    'cable',
    '海螺沟冰川索道',
    [13246.54, cable.example[1] - 0.656, 3257.583],
    [13239.01, cable.example[1] - 2.212, 3254.51],
    44,
    '缆车沿索线往返两站。向西望去，冰碛横过谷底，岸边露出灰褐色的山岩。',
  );
  view(
    4,
    'moon',
    '月牙湖',
    [14612, -915.72, 2352],
    [14678, -953.1, 2411],
    44,
    '山脚下的月牙湖靠近冰川步道，湖水被坡脚的石滩分成深浅两色。',
  );
  view(
    4,
    'portal',
    '城门洞',
    [14146, -838, 2512],
    [14060, -849.2, 2547],
    41,
    '在林端观察冰川末端的消融洞口和融水。碎石覆盖的冰舌持续变化，洞口只作地貌示意。',
  );
  view(
    3,
    'hall',
    '贡嘎之厅',
    [12290, -330.2, 4191],
    [12352, -351.2, 4153],
    44,
    '四号营地紧邻冰川索道上站，栈道沿山脊伸向几个不同方向的观景点。',
    true,
  );
  view(
    3,
    'dragon',
    '贡嘎之龙',
    [12349, -374.11, 4012],
    [9676, 396, 2521],
    45,
    '大冰瀑布观景台。上游粒雪盆中的冰流向下加速，冰面在陡坎上裂成冰塔。',
  );
  view(
    3,
    'icefall',
    '海螺沟大冰瀑布',
    [11386, 441, 3251],
    [9864, 428, 2634],
    52,
    '由东向西看一号冰川的陡降段。冰体在两侧岩壁之间变窄，表面出现成片的纵横裂隙。',
  );
  view(
    3,
    'tongue',
    '一号冰川',
    [12683, 124, 3766],
    [12108, -316, 3390],
    44,
    '从高处俯瞰，冰流由白转灰，沿山谷转向东北。冰舌两边的深色条带来自随冰移动的岩屑。',
  );
  view(
    3,
    'red',
    '星河长滩与金刚塔',
    [12439, -291, 4446],
    [12378, -318, 4337],
    36,
    '四号营地南侧的红石与冰碛混在一起。向北看，可以找到金刚塔、纪念碑和沿山坡下行的栈道。',
    true,
  );
  function path(i, name, nodes) {
    const t = tracks[i];
    return {
      name,
      walk: t.walk,
      viewId: views.find((v) => v.route === i).id,
      start: nodes[0][0],
      end: nodes.at(-1)[0],
      stops: nodes.map(([label, k]) => [label, t.point(k)]),
    };
  }
  const trails = [
    path(0, '子梅垭口 · 西坡山脊', [
      ['山脊南口', 0],
      ['垭口', 3],
      ['题牌', 4],
      ['石垒', 6],
      ['经幡', 8],
      ['群峰远眺', 11],
    ]),
    path(1, '冷嘎措 · 西岸小径', [
      ['湖东', 0],
      ['南岸', 3],
      ['砾石湾', 5],
      ['倒影', 7],
      ['北岸', 9],
      ['林线上方', 11],
    ]),
    path(2, '贡嘎寺 · 山门外道', [
      ['山谷上沿', 0],
      ['朝山路', 3],
      ['南塔', 6],
      ['古贡嘎寺', 8],
      ['北塔', 10],
      ['雪山远眺', 13],
    ]),
    path(3, '海螺沟 · 四号营地', [
      ['星河长滩', 0],
      ['登山英雄纪念碑', 4],
      ['金刚塔', 5],
      ['四面观音', 6],
      ['四面佛', 8],
      ['贡嘎之厅', 10],
      ['贡嘎之凤', 12],
      ['贡嘎之龙', 17],
      ['贡嘎之恋', 20],
      ['二号冰川远眺', 21],
    ]),
    path(4, '海螺沟 · 干河坝至城门洞', [
      ['索道下站', 0],
      ['干河坝', 2],
      ['高空步道', 7],
      ['三号营地', 15],
      ['冰川步道', 21],
      ['密林', 26],
      ['月牙湖', 31],
      ['冰碛地', 35],
      ['城门洞远眺', 38],
    ]),
    path(5, '巴王海 · 林下湖岸', [
      ['北端林地', 0],
      ['东岸', 3],
      ['湖湾', 5],
      ['枯木', 7],
      ['南岸', 10],
      ['湖口', 12],
    ]),
    path(6, '上子梅 · 牧场村道', [
      ['村口', 0],
      ['草坡', 2],
      ['牦牛', 4],
      ['石墙村屋', 6],
      ['林间小路', 9],
      ['牧场边缘', 11],
    ]),
  ];
  let previous;
  function update(t, camera, mode, renderer, quality) {
    cable(t);
    reflect(t, camera, mode, renderer, quality);
    if (mode === previous) return;
    previous = mode;
    const night = mode === 'night';
    m.lamp.emissive.setHex(night ? 0xffad57 : 0x361605);
    m.lamp.emissiveIntensity = night ? 2.46 : 0.18;
    m.blackGlass.emissive.setHex(night ? 0xf59a36 : 0);
    m.blackGlass.emissiveIntensity = night ? 0.72 : 0;
  }
  return { walk: trails[0].walk, trails, views, walkwayHeight, obstacles, update, cable: cable.track };
}
