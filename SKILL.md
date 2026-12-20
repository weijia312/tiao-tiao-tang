---
name: tiao-tiao-tang
description: 使用跳跳糖创建、修改、聚合、删除和恢复动态功能图标。复用同一图标库网页，支持多主题预览以及静态 SVG、动态 SVG、PNG、GIF 和 Lottie JSON 导出。
metadata:
  display_name: 跳跳糖
  icon: "🍬"
  id: "c8061c35058848af922577a0585fb618"
---

# 跳跳糖

交付能在产品实际尺寸下辨认、与现有图标同屏协调的矢量图标。没有品牌依据时，采用糖果色扁平风格。动效应帮助用户理解物件，静止时也要能看懂。

## 工作流程

1. 明确用户范围。只评审时不改文件。已有 SVG 优先保留静止画面、画幅、线宽与层序。只给功能时先按下表选风格，再选同类别中最接近的现有图标作为参照。只有缺少必要对象或歧义影响操作时才追问。
2. 每次都复用原图标库，不按图标生成 H5。修改前读网页最新版本、本地库与回收站，保留两侧内容。迁移到其他项目时不要操作原页面。同步、删除和恢复按 [库管理](references/library.md) 执行。删除功能图标和删除已有条目必须区分。
3. 参考 [组件及参数](references/components.md)。仅需特殊造型、分层、遮挡、动效时查 [设计细节](references/design.md)。组件无法保留辨识度时直接自绘。已有业务仓库按真实接口接入，导出兼容性查 [工程与验收](references/engineering.md)。
4. 优先在副本注册并验收，同一键仅更新原条目。保留稳定节点和路径拓扑、同屏尺寸与主题色角色。静止态在 24 和 28 px 下可辨。默认进入 560 ms，回程 420 ms，支持减少动态效果。优先使用现有时间线。自定义播放模式、速度、幅度及循环按用户选择。
5. 验证后更新同一网页并核对版本，保留数据库与下载权限。每次库文件改变都重新打包，不用过期压缩包覆盖新库。回复给图标库地址和关键结果。只按需另交付文件，说明未验证项。

## 选风格

明确指定优先，其次是参考图、同组图标，最后才用默认值。原稿按原样处理，不因分组重绘。

| 风格 | 适用场景与识别点 | 动效 |
|---|---|---|
| linear 线性 | 24 方格、圆端圆角、1.65 线宽，可参考 music | 局部位移、转动 |
| filled 面性 | 实心轮廓，负形分隔，单主色 | 按压或轻弹 |
| duotone 双色 | 前后两级色块，深浅可分 | 分层错时 |
| candy 糖果 | 默认彩色功能图标，参考 gamepad、mail | 物件固有动作 |
| mascot 萌宠 | 表情和物种特征，参考 bear、fox | 眨眼、摆尾、歪头 |
| original 原稿 | 用户 SVG 或品牌图，保留原始路径和配色 | 优先动原部件，导入自动动效可调 |

## 注册、校验与打包

脚本在 Skill 根目录运行，默认使用旁边的 icon-library.html。也可通过 --library 指向同步副本。可信 JS 定义绘制函数 fn(o)，接收 0 到 1 的进度并返回 SVG 字符串。色值占位为 @0 至 @9。线性、面性、双色可直接用内置色板，彩色自定义提供 fnColors(t,c,mix)。不执行外来 JS。静态加 --static。原稿可从网页直接导入。特殊动作可沿用第七列进度函数。

```sh
python3 scripts/register.py note.js --key note --name 音符 --category 线性 --fn note --style linear --check
node scripts/verify.cjs --key note
python3 scripts/pack.py --output ../tiao-tiao-tang.zip
```

首条去掉 --check 才写入。--mode 支持 linear、filled、custom，--style 可细分六种风格。未指定时按分类、配色函数与现有同类条目推断。脚本需要 Python 3 和 Node.js。验收依赖 playwright 与 lottie-web，可在包目录执行 npm install，需本机 Chrome 或 Playwright Chromium。新增条目按键增量验证；共享功能变动时省略 --key 进行全库验证。检查生成的接触表及 Lottie 对比图。打包脚本从 icon-library.html 的标记区提取图标数据，同步生成 catalog.js 与独立外壳，避免复制旧数据。网页个人记录不随包迁移。
