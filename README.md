# 贡嘎山 · 中国山岳三维志 ｜ Mount Gongga

**[在线游览 · Live tour ↗](https://ironadd.github.io/gonggashan-3d/)**　·　[模型下载 · Blender + GLB](https://github.com/ironadd/gonggashan-3d/releases/latest/download/gonggashan-3d-models.zip)　·　[山河入境 · Explore China in 3D](https://ironadd.github.io/)

从子梅垭口看雪峰晚照，越过山脊看海螺沟冰川索道。<br>
[Visit the western shore of Lenggacuo](https://ironadd.github.io/gonggashan-3d/#lengga/walk/2/0) to see Mount Gongga reflected in the lake. Across the ridge, cable cars pass above Hailuogou Glacier.

[![从子梅垭口的石垒和经幡前眺望木雅贡嘎，场景渲染](docs/preview.jpg)](https://ironadd.github.io/gonggashan-3d/)

[地形数据许可](public/DATA.txt)

从子梅垭口向东北眺望，晚霞照亮木雅贡嘎的雪顶。去冷嘎措西岸，可以看见主峰映在湖里。沿西坡往下，古贡嘎寺的木廊围起一方院落，村屋外是牦牛吃草的牧场。山脊另一侧的海螺沟里，缆车越过冰碛，连接干河坝与四号营地。

这个 Three.js 场景提供 24 个观察机位和 7 段独立步道。可以切换日出、晴昼、晚霞与月夜，调整积雪、云量、画质和动画。高画质下，湖面会随光照切换更新倒影。网页中可以观察 24 辆缆车往返，沿步道则可近看白塔、经幡、转角木廊、冰塔与城门洞。

## 七段步道

|路线|模型长度|沿途所见|
|---|---:|---|
|[子梅垭口](https://ironadd.github.io/gonggashan-3d/#zimei/walk/1/0)|286 米|垭口、石垒、风马旗与西坡远眺|
|[冷嘎措](https://ironadd.github.io/gonggashan-3d/#lengga/walk/2/0)|451 米|沿南岸到西岸倒影处，再走到北侧草坡|
|[贡嘎寺](https://ironadd.github.io/gonggashan-3d/#monastery/walk/3/0)|329 米|南侧转弯、双塔与山门、寺外北坡|
|[海螺沟 · 四号营地](https://ironadd.github.io/gonggashan-3d/#hall/walk/4/0)|682 米|星河长滩、纪念碑、金刚塔、贡嘎之厅和三处冰川观景台|
|[海螺沟 · 干河坝至城门洞](https://ironadd.github.io/gonggashan-3d/#forest/walk/5/0)|3,027 米|索道下站、高空步道、三号营地、月牙湖和冰川末端|
|[巴王海](https://ironadd.github.io/gonggashan-3d/#bawang/walk/6/0)|1,052 米|林下水岸、湖湾与浅水枯木|
|[上子梅](https://ironadd.github.io/gonggashan-3d/#village/walk/7/0)|428 米|村口、牧草地、石砌房屋与林缘|

点底栏选择机位，左右方向键切换。鼠标或单指拖动环顾，滚轮或双指缩放。按 H 收起界面。「巡游」会依次展示各处风景。

进入「徒步」后可以选站、拖动高程图、展开路线图或开启自动前行。按 W 和 S 前后移动、A 和 D 小幅横移、Shift 加速、Esc 退出。手机可使用屏幕箭头。沿途可复制地址，从相近里程继续。扬声器控制程序合成的环境声，默认关闭。

## 本地运行和模型导出

推荐 Node.js 22、npm 与支持 WebGL 2 的浏览器。导出中文匾额需要本地中文字体。

```sh
npm ci
npm run dev
npm test
npm run build
npm run export
blender -b --factory-startup -P tools/blender_scene.py -- --glb exports/gonggashan-3d.glb
```

- 网站由 `dist/` 发布。网页直接载入高程和程序纹理，动态生成场景，无须下载 GLB。手机默认降低渲染分辨率。
- `tools/export.mjs` 生成 `exports/gonggashan-3d.glb`，包含约 36.86 公里见方的区域、内嵌材质和相机。远景植被经过简化，平面树冠在导出时换为实体几何。
- `tools/blender_scene.py` 面向 Blender 5.3。脚本设置傍晚天空、山体高度着色与大气透视，打包纹理并保存 .blend 和 JPG。只预览构图可追加 `--samples 16 --width 1280 --preview-only`。缆车运行、光照切换、体积云与水波动画由网页提供。
- `npm test` 检查地形、机位、路线里程、相机转场、网格索引和地表物嵌入深度。每 5 厘米检查步道与地表、障碍物的净空，另在中线和两侧以膝、胸、眼三种高度对场景三角网格采样。另沿两条索线检查车厢底部与地形、冰川三角网格的间隔。测试范围限于设定路线及相机转场，自由观察时仍可能遇到遮挡。

## 地形与重建范围

原点在北纬 29.590°、东经 101.842°。单位为米，X 向东、Z 向南、Y 向上，Y 为零时海拔为 3,900 米。Copernicus DEM GLO-30 经过局部平面投影，重采样为 1,537 × 1,537 个间距 24 米的高程点。网页与 Blender 外围覆盖约 36.86 公里见方的区域。仓库内已含派生数据。安装 NumPy、Pillow、SciPy 后，可以依次执行 `python tools/terrain.py` 与 `python tools/shade.py` 重新生成高程和山体遮蔽图。

模型将木雅贡嘎峰顶校至官方公布的海拔 7,508.9 米。数字高程模型会平滑尖脊、冰川边缘与林下地势，因此程序补出了岩肋、粒雪盆、冰塔和侧碛，对山门、索道站和步道附近地形作了局部调整。寺院、索道、冰川形态、融水洞口、村屋与植被为艺术化重建。晚霞色彩和积雪未指定观测日期。

路线只展示部分游览段，里程来自模型三维弧长。四号营地与干河坝之间以索道连接，场景使用机位切换，并未生成沿索线攀登、进入冰川或登顶的步道。本项目使用 AI 辅助编程和建模，仅供浏览与学习，不能用于导航、测绘、登山决策或冰川监测。

## 资料与照片参考

- [国家林业和草原局公布的山峰高程](https://www.forestry.gov.cn/c/www/lcdt/529413.jhtml)用于核对主峰海拔。[海螺沟景区官方游览攻略](https://www.hailuogou.com/zh/strategy/1013687873941323776)与[景区服务介绍](https://www.hailuogou.com/zh/)用于核对干河坝、贡嘎之厅、贡嘎之堂、月牙湖及城门洞的游览关系。
- [《行摄贡嘎》摄影图集](https://m.thepaper.cn/newsDetail_forward_31524673)用于观察西坡峰形、冷嘎措日落倒影和子梅垭口的云海。[贡嘎西南坡沿途图文](https://www.bingyanhuwai.cn/index.php/Activity/deal/id/581/sid/8522.html)用于观察垭口草坡、寺院匾额和木廊布局。
- [海螺沟实景图集](https://gs.ctrip.com/html5/you/travels/705/3950803.html)用于对照大冰瀑布、林线、红石与观景台栏杆。舌端和冰洞会随时间变化，模型只表达形态与空间关系。
- 位置参考 [OpenStreetMap](https://www.openstreetmap.org/#map=12/29.590/101.842)，© OpenStreetMap 贡献者。实景照片只用于观察和比对，未收入项目或制成贴图。

## 许可

原创代码与自建模型采用 [MIT](LICENSE)。Three.js 许可见 [THREE-LICENSE.txt](public/THREE-LICENSE.txt)。高程数据和含有地形的模型适用 [Copernicus 数据条款](public/DATA.txt)，再分发时请保留数据来源、许可和免责说明。

## 下一站 · Where to next?

<table>
<tr>
<td align="center" width="33%"><a href="https://ironadd.github.io/siguniangshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/siguniangshan.webp" alt="四姑娘山 · Mount Siguniang"><br><strong>四姑娘山</strong><br><sub>Mount Siguniang</sub></a><br><a href="https://github.com/ironadd/siguniangshan-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/daocheng-yading-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/daocheng-yading.webp" alt="稻城亚丁 · Daocheng Yading"><br><strong>稻城亚丁</strong><br><sub>Daocheng Yading</sub></a><br><a href="https://github.com/ironadd/daocheng-yading-3d">源码 · Code</a></td>
<td align="center" width="33%"><a href="https://ironadd.github.io/yulongxueshan-3d/"><img width="235" src="https://raw.githubusercontent.com/ironadd/ironadd.github.io/main/assets/yulongxueshan.webp" alt="玉龙雪山 · Jade Dragon Snow Mountain"><br><strong>玉龙雪山</strong><br><sub>Jade Dragon Snow Mountain</sub></a><br><a href="https://github.com/ironadd/yulongxueshan-3d">源码 · Code</a></td>
</tr>
</table>

**[山河入境 · 数字中国 3D 山河](https://ironadd.github.io/)**　·　[查找游线 · Find a route](https://ironadd.github.io/#routes)　·　[系列索引 · All 35 projects](https://github.com/ironadd/ironadd.github.io)

---

**[访问统计说明 · Privacy](https://ironadd.github.io/privacy.html)**　官方演示页只按日期和项目汇总浏览次数，不设置统计 Cookie。自行部署的副本不会上报。

The official demo counts page views by day and project. No analytics cookies. Self-hosted copies do not report.
