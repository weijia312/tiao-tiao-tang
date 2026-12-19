import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { ICONS, resolveColor, transformString } = require('../src/icons.js');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const examples = path.join(root, 'examples');
fs.mkdirSync(path.join(examples, 'icons'), { recursive: true });
fs.mkdirSync(path.join(examples, 'lottie'), { recursive: true });

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function elementSvg(element, theme = 'color') {
  const attrs = [
    `d="${element.d}"`,
    `fill="${resolveColor(element.fill, theme)}"`
  ];
  if (element.stroke) {
    attrs.push(`stroke="${resolveColor(element.stroke, theme)}"`);
    attrs.push(`stroke-width="${element.sw || 1}"`);
    attrs.push(`stroke-linecap="${element.linecap || 'round'}"`);
    attrs.push('stroke-linejoin="round"');
  }
  if (element.opacity != null && element.opacity !== 1) attrs.push(`opacity="${Number(element.opacity.toFixed(3))}"`);
  const transform = transformString(element.transform);
  if (transform) attrs.push(`transform="${transform}"`);
  return `<path ${attrs.join(' ')}/>`;
}

function iconGroup(icon, o, theme = 'color') {
  return icon.elements(o).map((element) => elementSvg(element, theme)).join('\n      ');
}

// ---------- 静态 SVG ----------
for (const icon of ICONS) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -2 31 29" width="124" height="116" role="img" aria-labelledby="title desc">
  <title id="title">${esc(icon.name)} · ${esc(icon.object)}</title>
  <desc id="desc">跳跳糖糖果色扁平图标，静止态。</desc>
  ${iconGroup(icon, 0)}
</svg>
`;
  fs.writeFileSync(path.join(examples, 'icons', `${icon.id}.svg`), svg);
}

// ---------- Lottie ----------
const SCALE = 10;
const point = ([x, y]) => [Number((x * SCALE).toFixed(3)), Number(((y + 2) * SCALE).toFixed(3))];

function parsePath(d) {
  const tokens = d.match(/[MLHVCQAZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
  let i = 0;
  let cmd = '';
  let current = [0, 0];
  let start = [0, 0];
  const segments = []; // [p0,c1,c2,p1]
  let closed = false;
  const num = () => Number(tokens[i++]);
  const cubic = (c1, c2, p1) => { segments.push([current, c1, c2, p1]); current = p1; };
  const lineTo = (p1) => cubic(
    [current[0] + (p1[0] - current[0]) / 3, current[1] + (p1[1] - current[1]) / 3],
    [current[0] + 2 * (p1[0] - current[0]) / 3, current[1] + 2 * (p1[1] - current[1]) / 3],
    p1
  );
  function arcTo(rx, ry, rotation, largeArc, sweep, p1) {
    // SVG endpoint arc -> cubic segments (standard conversion).
    const phi = rotation * Math.PI / 180;
    const cosPhi = Math.cos(phi), sinPhi = Math.sin(phi);
    const dx = (current[0] - p1[0]) / 2, dy = (current[1] - p1[1]) / 2;
    const x1p = cosPhi * dx + sinPhi * dy;
    const y1p = -sinPhi * dx + cosPhi * dy;
    let rx2 = rx * rx, ry2 = ry * ry;
    const lambda = x1p * x1p / rx2 + y1p * y1p / ry2;
    if (lambda > 1) { rx *= Math.sqrt(lambda); ry *= Math.sqrt(lambda); rx2 = rx * rx; ry2 = ry * ry; }
    const sign = largeArc !== sweep ? 1 : -1;
    const co = sign * Math.sqrt(Math.max(0, (rx2 * ry2 - rx2 * y1p * y1p - ry2 * x1p * x1p) / (rx2 * y1p * y1p + ry2 * x1p * x1p)));
    const cxp = co * rx * y1p / ry;
    const cyp = -co * ry * x1p / rx;
    const cx = cosPhi * cxp - sinPhi * cyp + (current[0] + p1[0]) / 2;
    const cy = sinPhi * cxp + cosPhi * cyp + (current[1] + p1[1]) / 2;
    const angle = (ux, uy, vx, vy) => {
      const dot = ux * vx + uy * vy;
      const len = Math.sqrt((ux * ux + uy * uy) * (vx * vx + vy * vy));
      let a = Math.acos(Math.min(1, Math.max(-1, dot / len)));
      if (ux * vy - uy * vx < 0) a = -a;
      return a;
    };
    const theta1 = angle(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry);
    let dTheta = angle((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
    if (!sweep && dTheta > 0) dTheta -= 2 * Math.PI;
    if (sweep && dTheta < 0) dTheta += 2 * Math.PI;
    const count = Math.max(1, Math.ceil(Math.abs(dTheta) / (Math.PI / 2)));
    const delta = dTheta / count;
    const k = 4 / 3 * Math.tan(delta / 4);
    let theta = theta1;
    const at = (t) => [
      cx + rx * Math.cos(t) * cosPhi - ry * Math.sin(t) * sinPhi,
      cy + rx * Math.cos(t) * sinPhi + ry * Math.sin(t) * cosPhi
    ];
    const deriv = (t) => [
      -rx * Math.sin(t) * cosPhi - ry * Math.cos(t) * sinPhi,
      -rx * Math.sin(t) * sinPhi + ry * Math.cos(t) * cosPhi
    ];
    for (let s = 0; s < count; s++) {
      const t2 = theta + delta;
      const p0 = at(theta), p3 = at(t2), d0 = deriv(theta), d3 = deriv(t2);
      cubic([p0[0] + k * d0[0], p0[1] + k * d0[1]], [p3[0] - k * d3[0], p3[1] - k * d3[1]], p3);
      theta = t2;
    }
    current = p1;
  }

  while (i < tokens.length) {
    if (/^[MLHVCQAZ]$/i.test(tokens[i])) cmd = tokens[i++].toUpperCase();
    if (cmd === 'M') {
      current = [num(), num()];
      start = current;
      cmd = 'L';
    } else if (cmd === 'L') {
      lineTo([num(), num()]);
    } else if (cmd === 'H') {
      lineTo([num(), current[1]]);
    } else if (cmd === 'V') {
      lineTo([current[0], num()]);
    } else if (cmd === 'C') {
      cubic([num(), num()], [num(), num()], [num(), num()]);
    } else if (cmd === 'Q') {
      const q = [num(), num()], p1 = [num(), num()];
      cubic(
        [current[0] + 2 / 3 * (q[0] - current[0]), current[1] + 2 / 3 * (q[1] - current[1])],
        [p1[0] + 2 / 3 * (q[0] - p1[0]), p1[1] + 2 / 3 * (q[1] - p1[1])],
        p1
      );
    } else if (cmd === 'A') {
      const rx = num(), ry = num(), rot = num(), large = num(), sweep = num();
      arcTo(rx, ry, rot, large, sweep, [num(), num()]);
    } else if (cmd === 'Z') {
      closed = true;
      lineTo(start); // 始终保留闭合段，保证形变路径顶点数一致
      current = start;
      cmd = '';
    } else {
      throw new Error(`Unsupported path token near ${tokens[i]} in ${d}`);
    }
  }

  const vertices = [];
  const inTangents = [];
  const outTangents = [];
  if (!segments.length) return { i: [], o: [], v: [], c: closed };
  vertices.push(point(segments[0][0]));
  outTangents.push(point([
    segments[0][1][0] - segments[0][0][0],
    segments[0][1][1] - segments[0][0][1] - 2 // point() 的 y 偏移不适用于切线，下面修正
  ]));
  // 切线是相对量：直接缩放，不加画布偏移。
  outTangents[0] = [
    Number(((segments[0][1][0] - segments[0][0][0]) * SCALE).toFixed(3)),
    Number(((segments[0][1][1] - segments[0][0][1]) * SCALE).toFixed(3))
  ];
  inTangents.push([0, 0]);
  segments.forEach((segment, index) => {
    const [, , c2, p1] = segment;
    const isLast = index === segments.length - 1;
    if (closed && isLast) {
      inTangents[0] = [
        Number(((c2[0] - p1[0]) * SCALE).toFixed(3)),
        Number(((c2[1] - p1[1]) * SCALE).toFixed(3))
      ];
    } else {
      vertices.push(point(p1));
      inTangents.push([
        Number(((c2[0] - p1[0]) * SCALE).toFixed(3)),
        Number(((c2[1] - p1[1]) * SCALE).toFixed(3))
      ]);
      const next = segments[index + 1];
      outTangents.push(next ? [
        Number(((next[1][0] - next[0][0]) * SCALE).toFixed(3)),
        Number(((next[1][1] - next[0][1]) * SCALE).toFixed(3))
      ] : [0, 0]);
    }
  });
  return { i: inTangents, o: outTangents, v: vertices, c: closed };
}

function hexToRgb(hex) {
  const value = parseInt(hex.slice(1), 16);
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255, 1]
    .map((v) => Number(v.toFixed(4)));
}

function cubicBezier(x1, y1, x2, y2) {
  const sample = (t, a, b) => {
    const u = 1 - t;
    return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
  };
  return (x) => {
    let lo = 0, hi = 1;
    for (let i = 0; i < 32; i++) {
      const mid = (lo + hi) / 2;
      if (sample(mid, x1, x2) < x) lo = mid; else hi = mid;
    }
    return sample((lo + hi) / 2, y1, y2);
  };
}
const easeIn = cubicBezier(0.28, 0.15, 0.35, 1);
const easeOut = cubicBezier(0.25, 0.4, 0.35, 1);
const progressAtFrame = (frame) => frame <= 28
  ? easeIn(frame / 28)
  : 1 - easeOut((frame - 28) / 21);

function animated(values, frames, wrapPath = false) {
  const first = JSON.stringify(values[0]);
  if (values.every((value) => JSON.stringify(value) === first)) {
    return { a: 0, k: wrapPath ? values[0] : values[0] };
  }
  return {
    a: 1,
    k: frames.map((frame, index) => {
      const keyframe = {
        t: frame,
        s: wrapPath ? [values[index]] : values[index]
      };
      if (index < frames.length - 1) {
        keyframe.e = wrapPath ? [values[index + 1]] : values[index + 1];
        // 已按共享进度采样，帧间用线性插值，避免再次缓动。
        keyframe.o = { x: [0.167], y: [0.167] };
        keyframe.i = { x: [0.833], y: [0.833] };
      }
      return keyframe;
    })
  };
}

for (const icon of ICONS) {
  const frames = [];
  for (let f = 0; f <= 48; f += 2) frames.push(f);
  if (!frames.includes(28)) frames.push(28);
  frames.push(49);
  frames.sort((a, b) => a - b);
  const samples = frames.map((frame) => icon.elements(progressAtFrame(frame)));
  const layers = icon.elements(0).map((base, elementIndex) => {
    const sampled = samples.map((elements) => elements[elementIndex]);
    const paths = sampled.map((element) => parsePath(element.d));
    const opacities = sampled.map((element) => [Number(((element.opacity == null ? 1 : element.opacity) * 100).toFixed(3))]);
    const rotations = sampled.map((element) => [Number(((element.transform && element.transform.r) || 0).toFixed(3))]);
    const positions = sampled.map((element) => {
      const t = element.transform || {};
      const ax = t.ax || 0, ay = t.ay || 0;
      return point([ax + (t.x || 0), ay + (t.y || 0)]);
    });
    const scales = sampled.map((element) => {
      const t = element.transform || {};
      return [Number(((t.sx == null ? 1 : t.sx) * 100).toFixed(3)), Number(((t.sy == null ? 1 : t.sy) * 100).toFixed(3)), 100];
    });
    const anchorBase = base.transform || {};
    const items = [
      { ty: 'sh', nm: base.id, ks: animated(paths, frames, true) }
    ];
    if (base.fill) {
      items.push({ ty: 'fl', nm: 'fill', c: { a: 0, k: hexToRgb(resolveColor(base.fill, 'color')) }, o: { a: 0, k: 100 }, r: 1 });
    }
    if (base.stroke) {
      items.push({
        ty: 'st', nm: 'stroke', c: { a: 0, k: hexToRgb(resolveColor(base.stroke, 'color')) },
        o: { a: 0, k: 100 }, w: { a: 0, k: (base.sw || 1) * SCALE }, lc: 2, lj: 2
      });
    }
    items.push({
      ty: 'tr',
      p: animated(positions, frames),
      a: { a: 0, k: point([anchorBase.ax || 0, anchorBase.ay || 0]) },
      s: animated(scales, frames),
      r: animated(rotations, frames),
      o: { a: 0, k: 100 }
    });
    return {
      ddd: 0, ind: elementIndex + 1, ty: 4, nm: base.id, sr: 1,
      ks: {
        o: animated(opacities, frames),
        r: { a: 0, k: 0 },
        p: { a: 0, k: [0, 0, 0] },
        a: { a: 0, k: [0, 0, 0] },
        s: { a: 0, k: [100, 100, 100] }
      },
      ao: 0,
      shapes: [{ ty: 'gr', nm: base.id, it: items }],
      ip: 0, op: 50, st: 0, bm: 0
    };
  }).reverse();

  const lottie = {
    v: '5.7.4', fr: 50, ip: 0, op: 50, w: 310, h: 290,
    nm: `跳跳糖 · ${icon.name}`,
    ddd: 0, assets: [], layers,
    markers: [
      { tm: 0, cm: '静止', dr: 0 },
      { tm: 28, cm: '悬停', dr: 0 },
      { tm: 49, cm: '回到静止', dr: 0 }
    ]
  };
  fs.writeFileSync(path.join(examples, 'lottie', `${icon.id}.json`), `${JSON.stringify(lottie)}\n`);
}

// ---------- 预览网格 SVG（再渲染为 preview.png） ----------
{
  const cellW = 400, cellH = 330;
  const cells = ICONS.map((icon, index) => {
    const x = (index % 3) * cellW;
    const y = Math.floor(index / 3) * cellH;
    const scale = 4.2;
    return `
    <g transform="translate(${x + 28} ${y + 28})">
      <rect width="344" height="274" rx="28" fill="#FFFFFF"/>
      <g transform="translate(38 42) scale(${scale})">${iconGroup(icon, 0)}</g>
      <g transform="translate(196 42) scale(${scale})">${iconGroup(icon, 1)}</g>
      <text x="102" y="205" text-anchor="middle" font-size="19" fill="#8A8194">静止</text>
      <text x="260" y="205" text-anchor="middle" font-size="19" fill="#8A8194">悬停</text>
      <text x="172" y="248" text-anchor="middle" font-size="25" font-weight="700" fill="#2E3036">${esc(icon.name)} · ${esc(icon.object)}</text>
    </g>`;
  }).join('');
  const preview = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 716" width="1200" height="716" font-family="'PingFang SC','Microsoft YaHei','Noto Sans CJK SC',sans-serif">
  <rect width="1200" height="716" fill="#FFF7E8"/>
  <text x="56" y="58" font-size="38" font-weight="800" fill="#2E3036">🍬 跳跳糖</text>
  <text x="246" y="58" font-size="22" fill="#8A8194">糖果色扁平图标 · 静止 / 悬停两态</text>
  <g transform="translate(0 56)">${cells}</g>
</svg>
`;
  fs.writeFileSync(path.join(examples, 'preview.svg'), preview);
}

// ---------- 交互预览页 ----------
const iconsSource = fs.readFileSync(path.join(root, 'src', 'icons.js'), 'utf8');
const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>跳跳糖 · 图标例子</title>
<style>
  :root {
    --bg: #fff7e8; --card: #ffffff; --ink: #2e3036; --muted: #8a8194;
    --line: #f0e4cf; --accent: #ff5056; --icon-size: 48px;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 40px 20px 56px; background: var(--bg); color: var(--ink);
    font-family: "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", system-ui, sans-serif;
  }
  main { max-width: 980px; margin: 0 auto; }
  header { display: flex; flex-wrap: wrap; align-items: end; justify-content: space-between; gap: 18px; }
  h1 { margin: 0; font-size: 34px; letter-spacing: .02em; }
  .sub { margin: 8px 0 0; color: var(--muted); line-height: 1.6; }
  .controls { display: flex; flex-wrap: wrap; gap: 10px; }
  .segmented { display: inline-flex; padding: 4px; gap: 2px; background: #fff; border: 1px solid var(--line); border-radius: 999px; }
  .segmented button {
    border: 0; background: transparent; color: var(--muted); cursor: pointer;
    padding: 7px 14px; border-radius: 999px; font: inherit; font-size: 14px;
  }
  .segmented button[aria-pressed="true"] { background: var(--ink); color: #fff; }
  .segmented button:focus-visible, .card:focus-visible { outline: 3px solid #8ddef3; outline-offset: 3px; }
  .grid {
    display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
    gap: 16px; margin-top: 28px;
  }
  .card {
    appearance: none; text-align: center; cursor: pointer; font: inherit; color: inherit;
    background: var(--card); border: 1px solid var(--line); border-radius: 24px;
    padding: 30px 18px 22px; transition: transform .25s ease, box-shadow .25s ease;
  }
  .card:hover, .card:focus-visible { transform: translateY(-3px); box-shadow: 0 14px 34px rgba(122, 82, 20, .12); }
  .card svg { width: var(--icon-size); height: var(--icon-size); display: block; margin: 0 auto; overflow: visible; }
  .card svg path { transition: fill .28s ease, stroke .28s ease; }
  .name { margin-top: 18px; font-weight: 700; font-size: 17px; }
  .action { margin-top: 6px; color: var(--muted); font-size: 13.5px; line-height: 1.55; }
  .author { margin-top: 42px; }
  .author h2 { margin: 0; font-size: 24px; }
  .author .sub { margin-bottom: 18px; }
  .author-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 16px; }
  .author-card {
    text-align: center; background: var(--card); border: 1px dashed #e8cfa3;
    border-radius: 24px; padding: 30px 18px 22px;
  }
  .author-card img { width: calc(var(--icon-size) * 3.4); max-width: 100%; height: auto; display: block; margin: 0 auto; border-radius: 18px; }
  footer { margin-top: 30px; color: var(--muted); font-size: 13.5px; line-height: 1.7; }
  code { background: #fff; border: 1px solid var(--line); border-radius: 6px; padding: 1px 6px; }
</style>
</head>
<body>
<main>
  <header>
    <div>
      <h1>🍬 跳跳糖</h1>
      <p class="sub">糖果色扁平图标例子。把鼠标放上去，或用 Tab 聚焦卡片，看每枚图标的悬停形变。</p>
    </div>
    <div class="controls" aria-label="预览设置">
      <div class="segmented" id="theme" role="group" aria-label="主题">
        <button type="button" data-theme="color" aria-pressed="true">彩色</button>
        <button type="button" data-theme="bluegray" aria-pressed="false">蓝灰</button>
        <button type="button" data-theme="black" aria-pressed="false">黑色</button>
      </div>
      <div class="segmented" id="size" role="group" aria-label="尺寸">
        <button type="button" data-size="24" aria-pressed="false">24px</button>
        <button type="button" data-size="28" aria-pressed="false">28px</button>
        <button type="button" data-size="48" aria-pressed="true">48px</button>
      </div>
    </div>
  </header>
  <section class="grid" id="grid" aria-label="图标例子"></section>
  <section class="author" aria-label="作者本地生成的例子">
    <h2>作者本地生成的例子</h2>
    <p class="sub">这两枚是作者在本地用 GPT-6.3 按本 Skill 生成的，下方 GIF 是动态效果演示（循环播放）；原始 SVG 文件原样保留在 <code>examples/author/</code>。生成内容的质量与所用模型有关，换模型生成同一需求，结果会有差别。</p>
    <div class="author-grid">
      <article class="author-card">
        <img src="author/kitten.gif" alt="抬爪的小猫（GIF 动画演示）" width="320" height="320">
        <div class="name">小猫</div>
        <div class="action">抬爪、眨眼、摆尾 · GPT-6.3 生成 · GIF 演示 <code>examples/author/kitten.gif</code>，原文件 <code>kitten.svg</code></div>
      </article>
      <article class="author-card">
        <img src="author/puppy.gif" alt="摇尾巴的小狗（GIF 动画演示）" width="320" height="320">
        <div class="name">小狗</div>
        <div class="action">摇尾巴、耳朵联动、吐舌头 · GPT-6.3 生成 · GIF 演示 <code>examples/author/puppy.gif</code>，原文件 <code>puppy.svg</code></div>
      </article>
    </div>
  </section>
  <footer>
    进入 560ms <code>cubic-bezier(0.28, 0.15, 0.35, 1)</code>，移出 420ms
    <code>cubic-bezier(0.25, 0.4, 0.35, 1)</code>，所有部件由同一共享进度驱动；
    系统开启「减少动态效果」时直接切换到对应端点。触屏点按卡片可切换两态。
  </footer>
</main>
<script>
${iconsSource}
</script>
<script>
(function () {
  'use strict';
  var api = window.TiaoTiaoTang;
  var theme = 'color';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var grid = document.getElementById('grid');
  var states = [];

  function cubicBezier(x1, y1, x2, y2) {
    function sample(t, a, b) {
      var u = 1 - t;
      return 3 * u * u * t * a + 3 * u * t * t * b + t * t * t;
    }
    return function (x) {
      var lo = 0, hi = 1;
      for (var i = 0; i < 32; i++) {
        var mid = (lo + hi) / 2;
        if (sample(mid, x1, x2) < x) lo = mid; else hi = mid;
      }
      return sample((lo + hi) / 2, y1, y2);
    };
  }
  var easeIn = cubicBezier(0.28, 0.15, 0.35, 1);
  var easeOut = cubicBezier(0.25, 0.4, 0.35, 1);

  function render(state) {
    var elements = state.icon.elements(state.o);
    elements.forEach(function (element, index) {
      var node = state.nodes[index];
      node.setAttribute('d', element.d);
      node.setAttribute('fill', api.resolveColor(element.fill, theme));
      if (element.stroke) {
        node.setAttribute('stroke', api.resolveColor(element.stroke, theme));
        node.setAttribute('stroke-width', element.sw || 1);
      } else {
        node.removeAttribute('stroke');
      }
      node.setAttribute('opacity', element.opacity == null ? 1 : element.opacity);
      var transform = api.transformString(element.transform);
      if (transform) node.setAttribute('transform', transform);
      else node.removeAttribute('transform');
    });
  }

  function animateTo(state, target) {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.target = target;
    if (reduced.matches) {
      state.o = target;
      render(state);
      return;
    }
    var from = state.o;
    var distance = Math.abs(target - from);
    if (distance < 0.001) { state.o = target; render(state); return; }
    var duration = (target === 1 ? 560 : 420) * distance;
    var ease = target === 1 ? easeIn : easeOut;
    var started = performance.now();
    function frame(now) {
      var t = Math.min(1, (now - started) / duration);
      state.o = from + (target - from) * ease(t);
      render(state);
      if (t < 1) state.raf = requestAnimationFrame(frame);
      else state.raf = null;
    }
    state.raf = requestAnimationFrame(frame);
  }

  api.ICONS.forEach(function (icon) {
    var card = document.createElement('button');
    card.type = 'button';
    card.className = 'card';
    card.setAttribute('aria-label', icon.name + '：' + icon.action);
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 -2 31 29');
    svg.setAttribute('aria-hidden', 'true');
    var nodes = icon.elements(0).map(function () {
      var node = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      node.setAttribute('stroke-linecap', 'round');
      node.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(node);
      return node;
    });
    var name = document.createElement('div');
    name.className = 'name';
    name.textContent = icon.name + ' · ' + icon.object;
    var action = document.createElement('div');
    action.className = 'action';
    action.textContent = icon.action;
    card.append(svg, name, action);
    grid.appendChild(card);

    var state = { icon: icon, nodes: nodes, o: 0, target: 0, raf: null };
    states.push(state);
    render(state);
    card.addEventListener('mouseenter', function () { animateTo(state, 1); });
    card.addEventListener('mouseleave', function () { animateTo(state, 0); });
    card.addEventListener('focus', function () { animateTo(state, 1); });
    card.addEventListener('blur', function () { animateTo(state, 0); });
    card.addEventListener('click', function () {
      // 触屏没有悬停：点按切换；鼠标点击时已处于悬停态，不做反向切换。
      if (window.matchMedia('(hover: none)').matches) animateTo(state, state.target === 1 ? 0 : 1);
    });
  });

  document.getElementById('theme').addEventListener('click', function (event) {
    var button = event.target.closest('button[data-theme]');
    if (!button) return;
    theme = button.dataset.theme;
    this.querySelectorAll('button').forEach(function (item) {
      item.setAttribute('aria-pressed', String(item === button));
    });
    states.forEach(render);
  });
  document.getElementById('size').addEventListener('click', function (event) {
    var button = event.target.closest('button[data-size]');
    if (!button) return;
    document.documentElement.style.setProperty('--icon-size', button.dataset.size + 'px');
    this.querySelectorAll('button').forEach(function (item) {
      item.setAttribute('aria-pressed', String(item === button));
    });
  });
  reduced.addEventListener('change', function () {
    states.forEach(function (state) {
      if (state.raf) cancelAnimationFrame(state.raf);
      state.raf = null;
      state.o = state.target;
      render(state);
    });
  });
})();
</script>
</body>
</html>
`;
fs.writeFileSync(path.join(examples, 'index.html'), html);
console.log(`Built ${ICONS.length} icons: static SVG, Lottie JSON, preview.svg, index.html`);
