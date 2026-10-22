/**
 * string-basic.js —— 4.1 串的基本概念（二维演示）
 * 契约：<div class="anim2d" data-anim="string-basic"></div>
 */
import { Host2D, createPlayer2d, svgEl, txt, cell } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: 'STRING · 串的基本概念' });
  const p = host.p;
  const g = host.stage;

  host.hint('串长 = 字符个数；<b>空格也算字符</b>');

  /* 右侧代码面板：顺序存储的串与子串、相等判断（与字幕逐步对应） */
  host.code([
    '// 串：零个或多个字符的有限序列，长度存 ch[0]',
    'typedef struct { char ch[MAXLEN + 1]; } SqString;',
    'int StrLength(SqString S) { return S.ch[0]; }   // 空格也计数，0 即空串',
    '',
    'int SubString(SqString S, int pos, int len, SqString* T) {',
    '    if (pos < 1 || pos + len - 1 > S.ch[0]) return 0;',
    '    T->ch[0] = len;                     // 位序从 1 起算',
    '    for (int i = 1; i <= len; ++i)',
    '        T->ch[i] = S.ch[pos + i - 1];   // 连续取 len 个',
    '    return 1;',
    '}',
    '',
    'int StrEqual(SqString A, SqString B) {',
    '    if (A.ch[0] != B.ch[0]) return 0;   // 长度不同必不等',
    '    for (int i = 1; i <= A.ch[0]; ++i)',
    '        if (A.ch[i] != B.ch[i]) return 0;',
    '    return 1;',
    '}',
  ], { title: '串 · 顺序存储与子串定位' });

  const S = 'datastructure';
  const CH = S.split('');
  const N = CH.length;

  const W = 36;
  const GAP = 5;
  const X0 = 216;
  const Y = 44;
  const H = 46;
  const cx = (i) => X0 + i * (W + GAP);

  const cells = CH.map((ch, i) =>
    cell(g, {
      x: cx(i), y: Y, w: W, h: H, text: ch,
      fill: p.surface, stroke: p.line2, sw: 1.4, size: 17, rx: 6,
    })
  );

  /* 位序下标行 */
  const ords = CH.map((_, i) =>
    txt(g, String(i + 1), { x: cx(i) + W / 2, y: Y + H + 16, size: 10, fill: p.text3 })
  );

  /* 子串括号 */
  const brGrp = svgEl('g', { opacity: 0 }, g);
  const bx1 = cx(4);
  const bx2 = cx(9) + W;
  svgEl('path', {
    d: `M ${bx1} ${Y + H + 34} L ${bx1} ${Y + H + 40} L ${bx2} ${Y + H + 40} L ${bx2} ${Y + H + 34}`,
    fill: 'none', stroke: p.accent, 'stroke-width': 1.6,
  }, brGrp);
  txt(brGrp, '子串 struct · 位序 5', {
    x: bx2 + 12, y: Y + H + 40, size: 12, fill: p.accent, anchor: 'start', mono: false,
  });

  /* 空串 / 空格串 */
  const cmp = svgEl('g', { opacity: 0 }, g);
  txt(cmp, '空串 ""', { x: 186, y: 156, size: 12, fill: p.text2, mono: false });
  cell(cmp, {
    x: 166, y: 170, w: 40, h: 34, text: '', fill: p.surface2,
    stroke: p.line2, dash: '4 3', sw: 1.2, rx: 6,
  });
  txt(cmp, '长度 0', { x: 186, y: 226, size: 12, fill: p.warn, mono: false });

  txt(cmp, '空格串（3 个空格）', { x: 452, y: 156, size: 12, fill: p.text2, mono: false });
  [0, 1, 2].forEach((k) => {
    const c = cell(cmp, {
      x: 404 + k * 32, y: 170, w: 28, h: 34, text: '',
      fill: p.surface, stroke: p.accent2, sw: 1.4, rx: 6,
    });
    txt(c, '·', { x: 418 + k * 32, y: 189, size: 16, fill: p.text3 });
  });
  txt(cmp, '长度 3', { x: 452, y: 226, size: 12, fill: p.accent2, mono: false });

  /* 相等判断 */
  const eqGrp = svgEl('g', { opacity: 0 }, g);
  txt(eqGrp, '相等 = 长度相同 + 每位字符相同', {
    x: 786, y: 186, size: 13, fill: p.text2, mono: false,
  });
  txt(eqGrp, 'abc  ≠  "abc "（多一个空格）', {
    x: 786, y: 216, size: 13, fill: p.warn, mono: false,
  });

  /* ---------------- 渲染 ---------------- */
  function paint(focus, color) {
    const set = new Set(focus);
    cells.forEach((c, i) => {
      const on = set.has(i);
      c.setFill(on ? '#EAF6F3' : p.surface);
      c.setStroke(on ? color || p.accent : p.line2, on ? 2.1 : 1.4);
      c.setColor(on ? p.text1 : p.text2);
    });
    ords.forEach((t, i) => t.setAttribute('fill', set.has(i) ? p.accent : p.text3));
  }

  const STEPS = [
    {
      cap: '串是零个或多个字符组成的<b>有限序列</b>，S = a1 a2 … an，n 是串长（这里 n = <b>13</b>）',
      line: [0, 1],
      enter() {
        brGrp.setAttribute('opacity', 0);
        cmp.setAttribute('opacity', 0);
        eqGrp.setAttribute('opacity', 0);
        paint([]);
      },
    },
    {
      cap: '空格也是字符，占一个存储单元：串 a b（中间一个空格）的串长是 <b>3</b>，不是 2',
      line: [2],
      enter() { paint([]); },
    },
    {
      cap: '空串长度 <b>0</b>，写作 ""；空格串由一个或多个空格组成，长度 ≥ 1 —— 两者<b>完全不同</b>',
      line: [2],
      enter() {
        paint([]);
        host.tween(0, 1, 0.45, (v) => cmp.setAttribute('opacity', v));
      },
    },
    {
      cap: '子串：主串中任意<b>连续</b>字符组成的子序列 —— struct 是 datastructure 的子串',
      line: [4, 8],
      enter() {
        cmp.setAttribute('opacity', 1);
        paint([4, 5, 6, 7, 8, 9], p.accent);
        host.tween(0, 1, 0.45, (v) => brGrp.setAttribute('opacity', v));
      },
    },
    {
      cap: '位置：子串第 1 个字符在主串中的<b>位序</b>（从 1 起算），struct 的位置是 <b>5</b>',
      line: [5, 6],
      enter() {
        brGrp.setAttribute('opacity', 1);
        paint([4, 5, 6, 7, 8, 9], p.accent);
        cells[4].setStroke(p.warn, 2.6);
        ords[4].setAttribute('fill', p.warn);
      },
    },
    {
      cap: '必须连续：只取第 1 个 d 和第 3 个 t 拼成 dt，那只是<b>子序列</b>，不是子串',
      line: [7, 8],
      enter() {
        brGrp.setAttribute('opacity', 1);
        paint([0, 2], p.warn);
      },
    },
    {
      cap: '两串相等要求长度相同且每个位置字符都相同 —— abc 与 "abc "（多一个空格）<b>不相等</b>',
      line: [12, 13, 15],
      enter() {
        paint([]);
        host.tween(0, 1, 0.45, (v) => eqGrp.setAttribute('opacity', v));
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 2.8 });
}
