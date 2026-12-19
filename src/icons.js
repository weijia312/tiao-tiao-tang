/*
 * 跳跳糖示例图标定义
 * 同一份几何同时供交互预览、静态 SVG 与 Lottie 导出使用。
 * 坐标系遵循 SKILL.md：viewBox="0 -2 31 29"，视觉中心 (15.5, 12.5)。
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TiaoTiaoTang = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const n = (v) => Number(v.toFixed(3));

  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return [
      `M${n(x + r)} ${n(y)}`, `H${n(x + w - r)}`, `Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}`,
      `V${n(y + h - r)}`, `Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}`,
      `H${n(x + r)}`, `Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}`,
      `V${n(y + r)}`, `Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}`, 'Z'
    ].join(' ');
  }

  function circle(cx, cy, r) {
    const k = 0.5522847498 * r;
    return [
      `M${n(cx - r)} ${n(cy)}`,
      `C${n(cx - r)} ${n(cy - k)} ${n(cx - k)} ${n(cy - r)} ${n(cx)} ${n(cy - r)}`,
      `C${n(cx + k)} ${n(cy - r)} ${n(cx + r)} ${n(cy - k)} ${n(cx + r)} ${n(cy)}`,
      `C${n(cx + r)} ${n(cy + k)} ${n(cx + k)} ${n(cy + r)} ${n(cx)} ${n(cy + r)}`,
      `C${n(cx - k)} ${n(cy + r)} ${n(cx - r)} ${n(cy + k)} ${n(cx - r)} ${n(cy)}`, 'Z'
    ].join(' ');
  }

  function ellipse(cx, cy, rx, ry) {
    const kx = 0.5522847498 * rx;
    const ky = 0.5522847498 * ry;
    return [
      `M${n(cx - rx)} ${n(cy)}`,
      `C${n(cx - rx)} ${n(cy - ky)} ${n(cx - kx)} ${n(cy - ry)} ${n(cx)} ${n(cy - ry)}`,
      `C${n(cx + kx)} ${n(cy - ry)} ${n(cx + rx)} ${n(cy - ky)} ${n(cx + rx)} ${n(cy)}`,
      `C${n(cx + rx)} ${n(cy + ky)} ${n(cx + kx)} ${n(cy + ry)} ${n(cx)} ${n(cy + ry)}`,
      `C${n(cx - kx)} ${n(cy + ry)} ${n(cx - rx)} ${n(cy + ky)} ${n(cx - rx)} ${n(cy)}`, 'Z'
    ].join(' ');
  }

  const line = (x1, y1, x2, y2) => `M${n(x1)} ${n(y1)} L${n(x2)} ${n(y2)}`;

  // fill/stroke: [语义类别, 彩色主题色值]。单色主题按类别映射，paper/mark 保持白色材质或标记。
  const el = (id, d, fill, extra = {}) => Object.assign({ id, d, fill }, extra);
  const shadow = (id = 'shadow') => el(id, ellipse(15.5, 24.1, 9.6, 1.25), ['deep', '#5B4A68'], { opacity: 0.14 });

  const ICONS = [
    {
      id: 'folder', name: '文件', object: '文件夹', action: '前片沿底部打开，纸张探出',
      elements(o) {
        const topY = lerp(10.1, 13.7, o);
        const spread = lerp(0, 0.8, o);
        return [
          shadow(),
          el('back', 'M4 20.9 V7.4 Q4 5.2 6.2 5.2 H10.8 L13.1 7.7 H24.8 Q27 7.7 27 9.9 V20.9 Q27 23.1 24.8 23.1 H6.2 Q4 23.1 4 20.9 Z', ['main', '#FFC51A']),
          el('back-inner', rr(5.4, 9.0, 20.2, 12.7, 1.5), ['deep', '#E79A00']),
          el('paper', rr(7.2, 8.4, 16.6, 12.4, 1.2), ['paper', '#FFFFFF'], {
            transform: { x: 0, y: -3.8 * o, r: -2 * o, ax: 15.5, ay: 14.5 }
          }),
          el('paper-line-1', line(10.2, 12.2, 20.8, 12.2), null, {
            stroke: ['accent', '#8DDEF3'], sw: 1.6, linecap: 'round',
            transform: { x: 0, y: -3.8 * o, r: -2 * o, ax: 15.5, ay: 14.5 }
          }),
          el('paper-line-2', line(10.2, 15.4, 17.8, 15.4), null, {
            stroke: ['accent', '#FFB3BA'], sw: 1.6, linecap: 'round',
            transform: { x: 0, y: -3.8 * o, r: -2 * o, ax: 15.5, ay: 14.5 }
          }),
          el('front', `M${n(4.7 - spread)} ${n(topY + 1.2)} Q${n(4.7 - spread)} ${n(topY - 0.7)} ${n(6.6 - spread)} ${n(topY - 0.5)} H${n(24.4 + spread)} Q${n(26.3 + spread)} ${n(topY - 0.7)} ${n(26.3 + spread)} ${n(topY + 1.2)} L25.7 20.8 Q25.4 23.1 23.1 23.1 H7.9 Q5.6 23.1 5.3 20.8 Z`, ['light', '#FFD84D']),
          el('front-label', rr(8.0, lerp(15.2, 17.0, o), 7.2, 2.5, 1.25), ['mark', '#FFFFFF'], { opacity: 0.92 })
        ];
      }
    },
    {
      id: 'envelope', name: '消息', object: '信封', action: '先掀开封盖，再露出信纸',
      elements(o) {
        const flapP = clamp(o / 0.55);
        const paperP = clamp((o - 0.5) / 0.5);
        const tipY = flapP < 0.5 ? lerp(16.5, 6.1, flapP * 2) : lerp(6.1, 0.1, (flapP - 0.5) * 2);
        const sideY = lerp(8.9, 6.4, flapP);
        const flap = `M4.2 6.4 Q4.2 5.0 5.8 5.0 H25.2 Q26.8 5.0 26.8 6.4 L26.8 ${n(sideY)} L15.5 ${n(tipY)} L4.2 ${n(sideY)} Z`;
        const paperT = { x: 0, y: -4.9 * paperP, r: -1.4 * paperP, ax: 15.5, ay: 14 };
        return [
          shadow(),
          el('body', rr(4, 5.8, 23, 17.3, 2.2), ['deep', '#D93B47']),
          // 封盖翻过铰链时切换前后两份同形图层；切换点封盖几乎压成一条线，不会跳。
          el('flap-back', flap, ['main', '#FF5056'], { opacity: flapP >= 0.5 ? 1 : 0 }),
          el('paper', rr(7.7, 7.4, 15.6, 13.2, 1.2), ['paper', '#FFFFFF'], { transform: paperT }),
          el('paper-line-1', line(10.1, 11.0, 20.9, 11.0), null, { stroke: ['accent', '#8DDEF3'], sw: 1.6, linecap: 'round', transform: paperT }),
          el('paper-line-2', line(10.1, 14.1, 18.2, 14.1), null, { stroke: ['accent', '#FFB3BA'], sw: 1.6, linecap: 'round', transform: paperT }),
          el('pocket', 'M4 7.7 L15.5 15.9 L27 7.7 V20.9 Q27 23.1 24.8 23.1 H6.2 Q4 23.1 4 20.9 Z', ['light', '#FF7A7F']),
          el('fold-left', 'M4 7.7 L15.5 15.9 L10.8 23.1 H6.2 Q4 23.1 4 20.9 Z', ['main', '#FF5056'], { opacity: 0.55 }),
          el('fold-right', 'M27 7.7 L15.5 15.9 L20.2 23.1 H24.8 Q27 23.1 27 20.9 Z', ['main', '#FF5056'], { opacity: 0.35 }),
          el('flap-front', flap, ['main', '#FF5056'], { opacity: flapP < 0.5 ? 1 : 0 })
        ];
      }
    },
    {
      id: 'calendar', name: '日程', object: '日历', action: '当前页翻开，露出下一页',
      elements(o) {
        const pageT = { x: 0, y: 0, r: -1.5 * o, sy: 1 - 0.86 * o, ax: 15.5, ay: 11.2 };
        const dots = [];
        const nextDots = [];
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 4; col++) {
            const x = 8.7 + col * 4.55;
            const y = 15.0 + row * 4.2;
            nextDots.push(el(`next-dot-${row}-${col}`, circle(x, y, 1.25), ['accent', row === 0 && col === 2 ? '#FF5056' : '#BFE9F7']));
            dots.push(el(`dot-${row}-${col}`, circle(x, y, 1.25), ['accent', row === 1 && col === 1 ? '#FFC51A' : '#D8D2F2'], { transform: pageT }));
          }
        }
        return [
          shadow(),
          el('back-page', rr(6.0, 5.4, 20.6, 17.6, 2.2), ['deep', '#2E9CC4'], { transform: { r: 3, ax: 15.5, ay: 14 } }),
          el('next-page', rr(4.7, 4.9, 21.6, 18.2, 2.2), ['paper', '#FFFFFF']),
          el('next-band', 'M4.7 7.1 Q4.7 4.9 6.9 4.9 H24.1 Q26.3 4.9 26.3 7.1 V11.2 H4.7 Z', ['main', '#4FC3E0']),
          ...nextDots,
          el('current-page', rr(4.7, 11.2, 21.6, 11.9, 1.6), ['paper', '#FFFFFF'], { transform: pageT }),
          el('current-shade', rr(4.7, 11.2, 21.6, 11.9, 1.6), ['light', '#DFF5FC'], { opacity: 0.55 * o, transform: pageT }),
          ...dots,
          el('ring-left', rr(8.4, 2.9, 2.5, 5.2, 1.25), ['deep', '#2E9CC4']),
          el('ring-right', rr(20.1, 2.9, 2.5, 5.2, 1.25), ['deep', '#2E9CC4']),
          el('ring-hole-left', circle(9.65, 7.9, 1.15), ['mark', '#FFFFFF']),
          el('ring-hole-right', circle(21.35, 7.9, 1.15), ['mark', '#FFFFFF'])
        ];
      }
    },
    {
      id: 'chest', name: '奖励', object: '宝箱', action: '箱盖沿铰链抬起，金币探出',
      elements(o) {
        const lidT = { x: 0, y: 0, r: -13 * o, ax: 5.0, ay: 12.8 };
        return [
          shadow(),
          el('glow', ellipse(15.5, 11.8, 8.6, 3.2), ['accent', '#FFE58A'], { opacity: 0.55 * o }),
          el('coin-1', circle(11.8, 13.2, 2.7), ['accent', '#FFC51A'], { opacity: o, transform: { y: -6.0 * o } }),
          el('coin-2', circle(16.8, 13.5, 3.1), ['accent', '#FFD84D'], { opacity: o, transform: { y: -6.8 * o } }),
          el('coin-3', circle(21.6, 13.2, 2.7), ['accent', '#FFB443'], { opacity: o, transform: { y: -6.0 * o } }),
          el('body', rr(4.5, 12.4, 22, 10.7, 2.2), ['deep', '#B45A32']),
          el('body-front', rr(4.5, 15.0, 22, 8.1, 2.0), ['main', '#E07B39']),
          el('band-left', rr(8.0, 12.4, 2.6, 10.7, 0.8), ['accent', '#FFC51A']),
          el('band-right', rr(20.4, 12.4, 2.6, 10.7, 0.8), ['accent', '#FFC51A']),
          el('lid', 'M4.5 13.0 V10.2 Q4.5 4.7 15.5 4.7 Q26.5 4.7 26.5 10.2 V13.0 Z', ['main', '#F08A3C'], { transform: lidT }),
          el('lid-band-left', 'M8.0 12.9 V7.4 Q8.0 6.0 9.3 5.5 Q10.6 6.0 10.6 7.4 V12.9 Z', ['accent', '#FFC51A'], { transform: lidT }),
          el('lid-band-right', 'M20.4 12.9 V7.4 Q20.4 6.0 21.7 5.5 Q23.0 6.0 23.0 7.4 V12.9 Z', ['accent', '#FFC51A'], { transform: lidT }),
          el('lid-seam', line(4.8, 13.0, 26.2, 13.0), null, { stroke: ['deep', '#8A3F22'], sw: 1.0, linecap: 'round', opacity: 1 - o }),
          el('lock-plate', rr(13.2, 11.4, 4.6, 5.8, 1.3), ['accent', '#FFC51A']),
          el('keyhole', circle(15.5, 13.7, 1.05), ['ink', '#7A3418']),
          el('keyhole-stem', line(15.5, 14.4, 15.5, 16.0), null, { stroke: ['ink', '#7A3418'], sw: 1.5, linecap: 'round' })
        ];
      }
    },
    {
      id: 'lock', name: '安全', object: '锁', action: '锁身轻弹一次，始终保持闭锁',
      elements(o) {
        const bounce = -1.7 * Math.sin(Math.PI * o) - 0.7 * o;
        const bodyT = { y: bounce, r: 3.2 * Math.pow(1 - o, 2) * Math.sin(2 * Math.PI * o) - 1.6 * o, ax: 15.5, ay: 17.5 };
        return [
          shadow(),
          el('shackle', 'M9.6 12.2 V9.6 A5.9 5.9 0 0 1 21.4 9.6 V12.2', null, {
            stroke: ['deep', '#7C4DBD'], sw: 3.3, linecap: 'round',
            transform: { y: bounce * 0.35 }
          }),
          el('body', rr(5.4, 11.4, 20.2, 11.9, 2.6), ['main', '#A273D9'], { transform: bodyT }),
          el('body-light', rr(5.4, 11.4, 20.2, 5.4, 2.6), ['light', '#BE9BE8'], { transform: bodyT }),
          el('keyhole', circle(15.5, 16.2, 1.75), ['mark', '#FFFFFF'], { transform: bodyT }),
          el('keyhole-stem', line(15.5, 17.4, 15.5, 20.0), null, {
            stroke: ['mark', '#FFFFFF'], sw: 2.2, linecap: 'round', transform: bodyT
          })
        ];
      }
    },
    {
      id: 'clock', name: '历史', object: '时钟', action: '指针向前走一小段',
      elements(o) {
        const cx = 15.5, cy = 12.5;
        const hand = (deg, len) => {
          const rad = (deg - 90) * Math.PI / 180;
          return line(cx, cy, cx + Math.cos(rad) * len, cy + Math.sin(rad) * len);
        };
        const ticks = [0, 90, 180, 270].map((deg, i) => {
          const rad = (deg - 90) * Math.PI / 180;
          return el(`tick-${i}`, line(
            cx + Math.cos(rad) * 7.3, cy + Math.sin(rad) * 7.3,
            cx + Math.cos(rad) * 8.7, cy + Math.sin(rad) * 8.7
          ), null, { stroke: ['ink', '#256B4A'], sw: 1.6, linecap: 'round' });
        });
        return [
          shadow(),
          el('rim', circle(cx, cy, 11.5), ['main', '#5BC980']),
          el('rim-light', 'M6.2 7.2 A11.5 11.5 0 0 1 15.5 1.0 L15.5 12.5 Z', ['light', '#8AD86B'], { opacity: 0.55 }),
          el('face', circle(cx, cy, 9.2), ['paper', '#FFFFFF']),
          ...ticks,
          el('hour-hand', hand(lerp(305, 318, o), 5.1), null, { stroke: ['deep', '#2E8B57'], sw: 2.6, linecap: 'round' }),
          el('minute-hand', hand(lerp(55, 125, o), 7.4), null, { stroke: ['ink', '#1F5138'], sw: 2.0, linecap: 'round' }),
          el('center', circle(cx, cy, 1.55), ['accent', '#FFC51A'])
        ];
      }
    }
  ];

  const MONO_THEMES = {
    bluegray: {
      main: '#6F87B5', deep: '#4E648D', light: '#A9BCD8', accent: '#D7E3F5',
      ink: '#33415C', paper: '#FFFFFF', mark: '#FFFFFF'
    },
    black: {
      main: '#2E3036', deep: '#17191D', light: '#777D88', accent: '#C9CDD3',
      ink: '#2E3036', paper: '#FFFFFF', mark: '#FFFFFF'
    }
  };

  function resolveColor(spec, theme) {
    if (!spec) return 'none';
    const [category, color] = spec;
    if (theme === 'color' || !MONO_THEMES[theme]) return color;
    return MONO_THEMES[theme][category] || color;
  }

  function transformString(t) {
    if (!t) return '';
    const x = t.x || 0, y = t.y || 0, r = t.r || 0;
    const sx = t.sx == null ? 1 : t.sx;
    const sy = t.sy == null ? 1 : t.sy;
    const ax = t.ax || 0, ay = t.ay || 0;
    const parts = [];
    if (x || y) parts.push(`translate(${n(x)} ${n(y)})`);
    if (r) parts.push(`rotate(${n(r)} ${n(ax)} ${n(ay)})`);
    if (sx !== 1 || sy !== 1) parts.push(`translate(${n(ax)} ${n(ay)}) scale(${n(sx)} ${n(sy)}) translate(${n(-ax)} ${n(-ay)})`);
    return parts.join(' ');
  }

  return { ICONS, MONO_THEMES, clamp, lerp, resolveColor, transformString };
});
