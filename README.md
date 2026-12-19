# 🍬 跳跳糖

一个给 AI agent 用的图标 Skill：根据产品仓库、功能清单或品牌参考图，创建、修改、聚合、删除和恢复动态功能图标，并始终维护同一个图标库网页——新增或修改都原位更新，不按批次另建预览页。没有品牌依据时，采用糖果色扁平风格——大色块、两层结构、静止能看懂，悬停时用一段形变帮用户理解物件。

![跳跳糖图标例子：六枚图标的静止态与悬停态](examples/preview.svg)

> 同一张预览图在本地目录另有 PNG 版 `examples/preview.png`；上方嵌入的是同内容的 SVG 版。

## 例子一览

六枚功能图标，同一套几何同时导出三种交付形式：

| 功能 | 物体 | 悬停动作 | 静态 SVG | Lottie |
|---|---|---|---|---|
| 文件 | 文件夹 | 前片沿底部打开，纸张探出 | [`folder.svg`](examples/icons/folder.svg) | [`folder.json`](examples/lottie/folder.json) |
| 消息 | 信封 | 先掀开封盖，再露出信纸 | [`envelope.svg`](examples/icons/envelope.svg) | [`envelope.json`](examples/lottie/envelope.json) |
| 日程 | 日历 | 当前页翻开，露出下一页 | [`calendar.svg`](examples/icons/calendar.svg) | [`calendar.json`](examples/lottie/calendar.json) |
| 奖励 | 宝箱 | 箱盖沿铰链抬起，金币探出 | [`chest.svg`](examples/icons/chest.svg) | [`chest.json`](examples/lottie/chest.json) |
| 安全 | 锁 | 锁身轻弹一次，始终保持闭锁 | [`lock.svg`](examples/icons/lock.svg) | [`lock.json`](examples/lottie/lock.json) |
| 历史 | 时钟 | 指针向前走一小段 | [`clock.svg`](examples/icons/clock.svg) | [`clock.json`](examples/lottie/clock.json) |

交互预览：直接用浏览器打开 [`examples/index.html`](examples/index.html)，可以悬停 / 键盘聚焦触发形变，切换彩色、蓝灰、黑色三套主题，以及 24 / 28 / 48px 三种尺寸。

### 作者本地生成的例子

这两枚是作者在本地用 GPT-6.3 按本 Skill 生成的，下方 GIF 是动态效果演示（循环播放）；原始 SVG 文件原样保留，未做修改。

<p>
  <img src="examples/author/kitten.gif" alt="抬爪的小猫（GIF 动画演示）" width="220">
  <img src="examples/author/puppy.gif" alt="摇尾巴的小狗（GIF 动画演示）" width="220">
</p>

- 小猫（抬爪）：GIF 演示 [`examples/author/kitten.gif`](examples/author/kitten.gif)，原文件 [`kitten.svg`](examples/author/kitten.svg)
- 小狗（摇尾巴）：GIF 演示 [`examples/author/puppy.gif`](examples/author/puppy.gif)，原文件 [`puppy.svg`](examples/author/puppy.svg)

一点提醒：生成内容的质量与所用模型有关。这两枚的造型完成度来自 GPT-6.3；换一个模型生成同样的需求，结果会有差别，Skill 规范能约束结构和验收标准，但替代不了模型本身的造型能力。

## 图标库与导出

默认交付是一个持续维护的统一图标库：同一绘制函数同时驱动列表、详情预览和文件导出，支持分类、全部播放、悬停/点击预览、多主题（原色、蓝灰、墨黑、蜜桃粉、薄荷绿、香芋紫、晴空蓝、柠檬黄）和删除/恢复（回收站，可撤销）。每次导出锁定点击时的图标、主题、格式与尺寸，预览底色不写入透明资产。

支持五种导出格式：

- **静态 SVG**：静止帧，独立文件、无外部依赖。例子在 [`examples/icons/`](examples/icons/)，统一 `viewBox="0 -2 31 29"`。
- **动态 SVG**：内嵌矢量动画的单文件。
- **PNG**：静止帧透明底，24 / 28 / 64 / 128 / 256 / 512px。
- **GIF**：循环播放透明底，同上六档尺寸。
- **Lottie JSON**：每枚图标一个透明背景 JSON，50fps 完整播放一次「静止 → 悬停 → 静止」：`ip=0`，第 28 帧到达悬停态，第 49 帧回到静止态，`op=50`，总时长 1 秒。例子在 [`examples/lottie/`](examples/lottie/)，六枚齐全。宿主做交互时可控制进入段、悬停定格与收回段；减少动态效果时直接定位端点。

嵌进产品时也可以交付 SVG + JS 交互组件：进入 560ms `cubic-bezier(0.28, 0.15, 0.35, 1)`，移出 420ms `cubic-bezier(0.25, 0.4, 0.35, 1)`，所有部件由同一共享进度 `o ∈ [0,1]` 驱动；键盘焦点同等触发，`prefers-reduced-motion` 时直接到位。例子见 [`examples/index.html`](examples/index.html)（示例页为早期三主题版，完整图标库以 Skill 规范为准）。

## 把 Skill 装进你的 agent

把仓库根目录的 [`SKILL.md`](SKILL.md) 放到你的 agent 的技能目录里即可，例如：

```bash
git clone https://github.com/weijia312/tiao-tiao-tang.git
mkdir -p ~/.claude/skills/tiao-tiao-tang
cp tiao-tiao-tang/SKILL.md ~/.claude/skills/tiao-tiao-tang/
```

其他 agent 同理：把 `SKILL.md` 放进它约定的 skills 目录，或在对话里直接把文件内容交给它。然后像这样提需求：

- 「按跳跳糖的规范，给设置页这几个入口做图标，更新到我的图标库里。」
- 「生成一只小狗，输出 Lottie。」
- 「把历史图标删掉」/「把刚才删的恢复回来。」
- 「这枚图标导出 256px 的 PNG 和循环 GIF。」

## 目录结构

```text
.
├── SKILL.md                  # Skill 本体（规范全文）
├── README.md
├── LICENSE                   # MIT
├── examples/
│   ├── index.html            # 交互预览页（悬停形变 / 主题 / 尺寸切换）
│   ├── preview.svg           # 预览网格（静止态 + 悬停态）
│   ├── preview.png           # 同上，PNG 版
│   ├── icons/                # 6 枚静态 SVG（静止态、默认彩色）
│   ├── lottie/               # 6 枚 Lottie JSON（50fps，静止→悬停→静止）
│   └── author/               # 作者本地生成的例子（小猫 / 小狗，原样收录）
├── src/
│   └── icons.js              # 六枚图标的共享几何定义（预览 / SVG / Lottie 共用）
└── scripts/
    └── build-examples.mjs    # 重新生成 examples 下的图标、Lottie 与预览页
```

重新生成例子：

```bash
node scripts/build-examples.mjs
```

## License

[MIT](LICENSE)
