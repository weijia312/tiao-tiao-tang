### 1.3 轻量组件与动效引擎

共享库文件内的 `Parts`、`Motion` 为唯一运行时，直接按需调用。新增时先读这两个对象和注册表中相近的例子。允许混用自绘路径、原稿和定制动作，保持每个物件独有的比例、神态与动势。只改一枚图标时不改共享默认值。

- `Parts.svg(名称,内容)` 采用 100 × 100 坐标。可复用 `oval(x,y,rx,ry,颜色,透明度)`、`panel(x,y,宽,高,圆角,颜色)`、`shadow(x,y,半宽,颜色,透明度)`、`pair(中心x,半间距,(x,左右符号)=>片段)`。动物和装饰可用 `ear`、`eyes`、`blush`、`paw`、`heart`，参照 `bear(o)`。其他画幅保留原 viewBox。
- `Motion.phase(o,起点,终点)` 推导局部进度。`blink(o)` 返回睁眼比例，`tilt(o,角度,附加角度)`、`swing(o,幅度,频次)`、`wave(o,幅度)` 返回角度，`bounce(o,高度)` 返回位移量，`open(o,终点)` 返回翻盖缩放比，`scan(o)` 返回扫描进度，`sparkle(o)` 返回缩放比。预览与导出共用 `Motion.progress` 及预计算时间表，默认速度下每轮 1 秒，预览与导出使用同一组 50 帧，速度在 0.5× 到 2× 间调整，幅度按 0–100% 缩放。GIF 以 10 ms 为最小时间步，Lottie 循环由宿主播放器决定。沿用现成 `play`，不用另外创建动画循环。

### 功能图标

使用 Glyph.frame(内容) 构建 24×24 画幅。Glyph.line(d,颜色,线宽)、Glyph.disc(x,y,r,颜色)、Glyph.block(x,y,w,h,圆角,颜色)、Glyph.chevron(x,y,角度) 与 Glyph.rays(x,y,进度) 返回 SVG 片段。默认线宽 1.65。Glyph.colors 是双色色板，Glyph.solid 是面性色板。使用 Motion.sequence(o,序号,总数)、Motion.spring(o) 和 Motion.idle(o) 组合动作，保留自定义绘制函数。

### 参数与持久化

已发布页面将收藏、分组、导入文件和保存的版本放在 studio 集合，删除状态独立存储在 trash 集合。离线副本使用 localStorage。数据库内容不进入安装包。同步版本时保留 db、downloads 以及写入权限。网页保存的是当前主题、动效参数和 SVG 原稿快照。恢复时保留原有收藏和分组，包含恢复前自动备份在内，每枚图标保留最近 6 个版本。
