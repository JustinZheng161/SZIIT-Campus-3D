# 深圳信息职业技术大学 · 3D 校园

私有源码归档（V8，含三处步行近景）。以校方公开照片对照外观，以公开地图确定建筑足迹、道路和岸线；JavaScript 与 Three.js 生成网页中的模型。不是学校官方导览、现场测绘成果、室内建筑图或实际导航服务。

## 查看

在仓库根目录运行 `python -m http.server 8000`，浏览器打开 `http://localhost:8000/dist/`。也可以用任何静态文件服务托管整个 `dist/`。从网页切换北门、湖岸、校园全景并查看小地图等交互。源代码不需要构建或联网拉取依赖。

## 范围与许可

- 源包刻意不收录原始参考照片、私人调查记录、浏览器材料或登录信息。
- `dist/osm-campus.json` 及其 JS 数据封装是独立的 OpenStreetMap 派生地理层。© OpenStreetMap contributors：[版权与 ODbL](https://www.openstreetmap.org/copyright)。地图数据许可不改变其他源码的可见范围。
- Three.js 依赖为 r171，MIT 许可见 `dist/three-license.txt`。其他外观与交互实现为此项目源码。
