// 5.3 二叉树的存储结构 —— 顺序存储 / 二叉链表 / 三叉链表
// 11 步；主线：顺序存储只对完全树友好 → 链式存储的空指针域 n+1 → 三叉链表 n+2
import { Host2D, createPlayer2d, txt, svgEl, arrow, cell } from './_runtime.js';

export async function mount(node) {
const host = new Host2D(node, { label: '二叉树的存储结构' });
const p = host.p;
const g = host.stage;

host.hint('顺序存储吃<b>下标</b>，链式存储吃<b>指针</b>；「空指针域 n + 1」是选择题原题');

host.code(
  [
    '// ① 顺序存储：完全二叉树按层序存进一维数组（下标从 1 开始）',
    '//    结点 i 的双亲 = ⌊i/2⌋，左孩子 = 2i，右孩子 = 2i+1',
    '#define MaxSize 100',
    'typedef struct { ElemType data[MaxSize]; int n; } SqBiTree;',
    '//    缺点：非完全二叉树得先补空，单支树高度 h 要开 2^h - 1 格',
    '',
    '// ② 二叉链表（最常用）',
    'typedef struct BiTNode {',
    '    ElemType data;',
    '    struct BiTNode *lchild, *rchild;',
    '} BiTNode, *BiTree;',
    '//    n 个结点 → 2n 个指针域，n-1 个指向孩子，剩 n+1 个为空',
    '',
    '// ③ 三叉链表：多一个 parent，找双亲不用从头找',
    'typedef struct TriTNode {',
    '    ElemType data;',
    '    struct TriTNode *lchild, *rchild, *parent;',
    '} TriTNode, *TriTree;',
    '//    3n 个域：n-1 指孩子、n-1 指双亲，空 3n - 2(n-1) = n+2 个',
  ],
  { title: '二叉树三种存储结构（C++ 定义）' }
);

/* ---------------- 绘图助手 ---------------- */
const R = 17;

function mkNode(parent, x, y, text, opts = {}) {
  const o = Object.assign(
    { r: R, size: 15, fill: '#DCE9FA', stroke: '#0A66C2', sw: 1.8, dash: null, opacity: 1, color: '#16202B' },
    opts
  );
  const gg = svgEl('g', {}, parent);
  const c = svgEl(
    'circle',
    { cx: x, cy: y, r: o.r, fill: o.fill, stroke: o.stroke, 'stroke-width': o.sw, opacity: o.opacity },
    gg
  );
  if (o.dash) c.setAttribute('stroke-dasharray', o.dash);
  const t = txt(gg, text, { x, y: y + 1, size: o.size, fill: o.color, weight: 700 });
  return { g: gg, c, t, x, y, r: o.r };
}

function mkEdge(parent, a, b, opts = {}) {
  const o = Object.assign({ ra: a.r || 0, rb: b.r || 0, stroke: '#9AA9B8', w: 1.7, dash: null }, opts);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  const ln = arrow(parent, a.x + ux * o.ra, a.y + uy * o.ra, b.x - ux * o.rb, b.y - uy * o.rb, o.stroke, {
    width: o.w,
    head: 8,
  });
  if (o.dash && ln && ln.setAttribute) ln.setAttribute('stroke-dasharray', o.dash);
  return ln;
}

/* ---------------- ① 顺序存储（完全二叉树 n = 6） ---------------- */
const seqG = svgEl('g', {}, g);
const SEQ_POS = [
  [150, 46],
  [100, 112],
  [200, 112],
  [72, 178],
  [128, 178],
  [184, 178],
];
const SEQ_PAR = [-1, 0, 0, 1, 1, 2];
const SEQ_DATA = ['A', 'B', 'C', 'D', 'E', 'F'];
const SEQ_NODES = SEQ_POS.map(([x, y], i) => mkNode(seqG, x, y, SEQ_DATA[i]));
SEQ_PAR.forEach((par, i) => {
  if (par < 0) return;
  mkEdge(seqG, SEQ_NODES[par], SEQ_NODES[i], { stroke: p.line2 });
});
SEQ_NODES.forEach((nd, i) => {
  txt(seqG, String(i + 1), { x: nd.x + 16, y: nd.y - 15, size: 10.5, fill: p.accent2, weight: 700 });
});

const SEQ_CELLS = [];
(() => {
  const X0 = 330;
  const Y = 62;
  const W = 44;
  const H = 38;
  const PITCH = 50;
  for (let i = 1; i <= 12; i++) {
    const filled = i <= 6;
    const c = cell(seqG, {
      x: X0 + (i - 1) * PITCH,
      y: Y,
      w: W,
      h: H,
      text: filled ? SEQ_DATA[i - 1] : '',
      size: 15,
      fill: filled ? '#DCE9FA' : p.surface2,
      stroke: filled ? '#0A66C2' : p.line2,
      sw: filled ? 1.8 : 1.2,
      dash: filled ? null : '4 4',
      color: p.text1,
    });
    SEQ_CELLS.push(c);
    txt(seqG, String(i), { x: X0 + (i - 1) * PITCH + W / 2, y: Y + H + 14, size: 10.5, fill: p.text3 });
  }
})();
txt(seqG, '下标', { x: 300, y: 62 + 38 + 14, size: 10.5, fill: p.text3, anchor: 'end' });

const SEQ_NOTE = [];
(() => {
  const x = 330;
  const rows = [
    [152, '存的是<b>层序编号</b>，一个指针都不存', p.text2],
    [176, '结点 i ：双亲 ⌊i/2⌋　左孩子 2i　右孩子 2i+1', p.text1],
    [206, 'n = 6 只用前 6 格；7 号以后空着也合法', p.memo],
  ];
  rows.forEach(([y, s, col]) => {
    SEQ_NOTE.push(txt(seqG, s, { x, y, size: 12.5, fill: col, anchor: 'start', mono: false }));
  });
})();

/* ---------------- ② 单支树：顺序存储的灾难 ---------------- */
const badG = svgEl('g', {}, g);
badG.setAttribute('opacity', '0');
const BAD_POS = [
  [110, 34],
  [148, 86],
  [186, 138],
  [224, 190],
];
const BAD_DATA = ['A', 'B', 'C', 'D'];
const BAD_IDX = [1, 2, 4, 8];
const BAD_NODES = BAD_POS.map(([x, y], i) =>
  mkNode(badG, x, y, BAD_DATA[i], { r: 15, size: 14, fill: '#FCEFD9', stroke: p.accent2 })
);
for (let i = 1; i < 4; i++) {
  mkEdge(badG, BAD_NODES[i - 1], BAD_NODES[i], { stroke: p.line2 });
}
BAD_NODES.forEach((nd, i) => {
  txt(badG, String(BAD_IDX[i]), { x: nd.x + 14, y: nd.y - 13, size: 10, fill: p.accent2, weight: 700 });
});

const BAD_CELLS = [];
(() => {
  const X0 = 30;
  const Y = 214;
  const W = 56;
  const PITCH = 60;
  for (let i = 1; i <= 15; i++) {
    const k = BAD_IDX.indexOf(i);
    const filled = k >= 0;
    const c = cell(badG, {
      x: X0 + (i - 1) * PITCH,
      y: Y,
      w: W,
      h: 38,
      text: filled ? BAD_DATA[k] : '',
      size: 14,
      fill: filled ? '#FCEFD9' : p.surface2,
      stroke: filled ? p.accent2 : p.line2,
      sw: filled ? 1.8 : 1.1,
      dash: filled ? null : '4 4',
      color: p.text1,
    });
    BAD_CELLS.push(c);
    txt(badG, String(i), { x: X0 + (i - 1) * PITCH + W / 2, y: Y + 38 + 14, size: 10, fill: p.text3 });
  }
})();

const BAD_NOTE = [];
(() => {
  const rows = [
    [64, '单支树：每层只有左孩子，高度 h = 4，却只有 4 个结点', p.text2, 12],
    [92, '2⁴ − 1 = 15 格必须开满，因为下标要用 1、2、4、8', p.text1, 12],
    [124, '15 格里 11 格是空的 —— 浪费 73%', p.warn, 12.5],
    [164, '完全二叉树没有洞，下标天然连续，才不会浪费', p.memo, 12],
    [188, '所以：顺序存储只对完全二叉树友好', p.text1, 12],
  ];
  rows.forEach(([y, s, col, size]) => {
    BAD_NOTE.push(txt(badG, s, { x: 370, y, size, fill: col, anchor: 'start', mono: false }));
  });
})();

/* ---------------- ③ 二叉链表 ---------------- */
const linkG = svgEl('g', {}, g);
linkG.setAttribute('opacity', '0');

function mkBox(parent, x, y, data, opts = {}) {
  const o = Object.assign(
    { pw: 44, dw: 46, h: 44, stroke: '#0A66C2', sw: 1.6, fill: '#FFFFFF', ptr: ['∧', '∧'], ptrFill: '#9AA9B8' },
    opts
  );
  const gg = svgEl('g', {}, parent);
  const w = o.pw * 2 + o.dw;
  const rect = svgEl(
    'rect',
    { x, y, width: w, height: o.h, rx: 7, fill: o.fill, stroke: o.stroke, 'stroke-width': o.sw },
    gg
  );
  svgEl('line', { x1: x + o.pw, y1: y, x2: x + o.pw, y2: y + o.h, stroke: o.stroke, 'stroke-width': 1.1 }, gg);
  svgEl(
    'line',
    { x1: x + o.pw + o.dw, y1: y, x2: x + o.pw + o.dw, y2: y + o.h, stroke: o.stroke, 'stroke-width': 1.1 },
    gg
  );
  const left = txt(gg, o.ptr[0], { x: x + o.pw / 2, y: y + o.h / 2 + 1, size: 13, fill: o.ptrFill });
  const right = txt(gg, o.ptr[1], {
    x: x + o.pw + o.dw + o.pw / 2,
    y: y + o.h / 2 + 1,
    size: 13,
    fill: o.ptrFill,
  });
  const dataT = txt(gg, data, { x: x + o.pw + o.dw / 2, y: y + o.h / 2 + 1, size: 16, fill: p.text1, weight: 700 });
  return {
    g: gg,
    rect,
    left,
    right,
    data: dataT,
    x,
    y,
    w,
    h: o.h,
    lx: x + o.pw / 2,
    rx: x + o.pw + o.dw + o.pw / 2,
    cx: x + w / 2,
    ly: y + o.h / 2,
    top: y,
    bottom: y + o.h,
  };
}

const BOX_A = mkBox(linkG, 300, 40, 'A', { fill: '#DCE9FA', ptr: ['•', '•'], ptrFill: p.def });
const BOX_B = mkBox(linkG, 120, 156, 'B', { fill: '#DCE9FA' });
const BOX_C = mkBox(linkG, 520, 156, 'C', { fill: '#DCE9FA' });
arrow(linkG, BOX_A.lx + 4, BOX_A.ly, BOX_B.cx, BOX_B.top - 4, p.def, { width: 1.7, head: 9 });
arrow(linkG, BOX_A.rx - 4, BOX_A.ly, BOX_C.cx, BOX_C.top - 4, p.def, { width: 1.7, head: 9 });
arrow(linkG, BOX_B.lx, BOX_B.bottom - 2, BOX_A.cx - 6, BOX_A.top + 4, p.def, { width: 1.4, head: 8 });

const LINK_NOTE = [];
(() => {
  const rows = [
    [46, 'lchild', p.text3, 11, 322],
    [46, 'data', p.text3, 11, 367],
    [46, 'rchild', p.text3, 11, 412],
    [250, 'n 个结点 → 2n 个指针域；其中 n − 1 个指向孩子（就是 n − 1 条边）', p.text1, 12.5, 300],
    [274, '剩 2n − (n − 1) = n + 1 个指针域一定是空的', p.warn, 12.5, 300],
    [300, '「∧」就是空指针域，n = 3 时为空 4 个', p.text3, 11.5, 300],
  ];
  rows.forEach(([y, s, col, size, x]) => {
    LINK_NOTE.push(txt(linkG, s, { x, y, size, fill: col, anchor: 'start', mono: false }));
  });
})();

/* ---------------- ④ 三叉链表 ---------------- */
const plinkG = svgEl('g', {}, g);
plinkG.setAttribute('opacity', '0');

function mkBox3(parent, x, y, data, opts = {}) {
  const o = Object.assign({ pw: 44, dw: 44, h: 44, stroke: '#0A66C2', sw: 1.6, fill: '#DCE9FA', ptrFill: '#9AA9B8' }, opts);
  const gg = svgEl('g', {}, parent);
  const w = o.pw * 3 + o.dw;
  svgEl('rect', { x, y, width: w, height: o.h, rx: 7, fill: o.fill, stroke: o.stroke, 'stroke-width': o.sw }, gg);
  for (let k = 1; k <= 2; k++) {
    svgEl(
      'line',
      { x1: x + o.pw * k + (k > 1 ? o.dw : 0), y1: y, x2: x + o.pw * k + (k > 1 ? o.dw : 0), y2: y + o.h, stroke: o.stroke, 'stroke-width': 1.1 },
      gg
    );
  }
  const left = txt(gg, '∧', { x: x + o.pw / 2, y: y + o.h / 2 + 1, size: 13, fill: o.ptrFill });
  const dataT = txt(gg, data, { x: x + o.pw + o.dw / 2, y: y + o.h / 2 + 1, size: 15, fill: p.text1, weight: 700 });
  const right = txt(gg, '∧', { x: x + o.pw + o.dw + o.pw / 2, y: y + o.h / 2 + 1, size: 13, fill: o.ptrFill });
  const par = txt(gg, '•', { x: x + o.pw * 2 + o.dw + o.pw / 2, y: y + o.h / 2 + 1, size: 13, fill: p.key });
  return { g: gg, left, data: dataT, right, par, x, y, w, h: o.h, cx: x + w / 2 };
}

const T_A = mkBox3(plinkG, 300, 40, 'A');
const T_B = mkBox3(plinkG, 120, 176, 'B');
T_B.par.setAttribute('opacity', '0');
T_B.left.setAttribute('opacity', '0');
arrow(plinkG, T_A.cx - 90, T_A.y + T_A.h + 2, T_B.cx + 40, T_B.y - 4, p.def, { width: 1.7, head: 9 });
arrow(plinkG, T_B.cx + 66, T_B.y + 6, T_A.cx + 60, T_A.y + T_A.h + 6, p.key, { width: 1.7, head: 9 });

const PLINK_NOTE = [];
(() => {
  const rows = [
    [40, 'lchild', p.text3, 11, 322],
    [40, 'data', p.text3, 11, 366],
    [40, 'rchild', p.text3, 11, 410],
    [40, 'parent', p.key, 11, 454],
    [30, '↑ 多出来的就是它', p.key, 11, 454],
    [250, '3n 个指针域：n − 1 个指孩子、n − 1 个指双亲', p.text1, 12.5, 300],
    [274, '空的 = 3n − 2(n − 1) = n + 2 个', p.warn, 12.5, 300],
    [300, '代价：每个结点多 1 个指针；收益：找双亲 O(1)，不用从根走', p.memo, 11.5, 300],
  ];
  rows.forEach(([y, s, col, size, x]) => {
    PLINK_NOTE.push(txt(plinkG, s, { x, y, size, fill: col, anchor: 'start', mono: false }));
  });
})();

/* ---------------- 视图切换与高亮 ---------------- */
const VIEWS = [
  ['seq', seqG],
  ['bad', badG],
  ['link', linkG],
  ['plink', plinkG],
];

function showOnly(key) {
  VIEWS.forEach(([k, vg]) => vg.setAttribute('opacity', k === key ? '1' : '0'));
}

function resetSeq() {
  SEQ_CELLS.forEach((c, k) => {
    const filled = k < 6;
    c.setFill(filled ? '#DCE9FA' : p.surface2);
    c.setStroke(filled ? '#0A66C2' : p.line2);
    c.setColor(p.text1);
  });
  SEQ_NODES.forEach(nd => {
    nd.c.setAttribute('fill', '#DCE9FA');
    nd.c.setAttribute('stroke', '#0A66C2');
  });
}

function seqFocus(list, kind) {
  list.forEach(i => {
    const c = SEQ_CELLS[i - 1];
    if (kind === 'accent') {
      c.setFill('#D2EEE9');
      c.setStroke(p.accent);
    } else if (kind === 'warn') {
      c.setFill('#FADFDB');
      c.setStroke(p.warn);
    } else {
      c.setFill('#DCE9FA');
      c.setStroke('#0A66C2');
    }
  });
}

function resetBad() {
  BAD_CELLS.forEach((c, k) => {
    const filled = BAD_IDX.indexOf(k + 1) >= 0;
    c.setFill(filled ? '#FCEFD9' : p.surface2);
    c.setStroke(filled ? p.accent2 : p.line2);
  });
  BAD_NODES.forEach(nd => {
    nd.c.setAttribute('fill', '#FCEFD9');
    nd.c.setAttribute('stroke', p.accent2);
  });
}

function resetLink() {
  BOX_A.left.setAttribute('fill', p.def);
  BOX_A.right.setAttribute('fill', p.def);
  [BOX_B, BOX_C].forEach(bx => {
    bx.left.setAttribute('fill', p.line2);
    bx.right.setAttribute('fill', p.line2);
  });
}

function resetPlink() {
  T_A.par.setAttribute('fill', p.line2);
  T_B.par.setAttribute('fill', p.key);
}

function resetAll() {
  resetSeq();
  resetBad();
  resetLink();
  resetPlink();
}

/* ---------------- 分步 ---------------- */
const STEPS = [
  {
    cap: '顺序存储：把完全二叉树按<b>层序编号</b>直接塞进一维数组，一个指针都不存',
    line: [0, 3],
    enter() {
      showOnly('seq');
    },
  },
  {
    cap: '结点 i 的关系全靠下标算：双亲 ⌊i/2⌋、左孩子 2i、右孩子 2i+1 —— 结点 1 的两个孩子就是 2 和 3',
    line: [1],
    enter() {
      showOnly('seq');
      resetSeq();
      seqFocus([1], 'accent');
      seqFocus([2, 3], 'def');
    },
  },
  {
    cap: 'n = 6 的完全树只占前 6 格，7 号以后空着也合法 —— 省空间的前提是「没有洞」',
    line: [1, 3],
    enter() {
      showOnly('seq');
      resetSeq();
      seqFocus([7, 8, 9, 10, 11, 12], 'warn');
    },
  },
  {
    cap: '换成单支树就崩了：高度 4、只有 4 个结点，但下标要用到 8，必须开 2⁴ − 1 = 15 格',
    line: [4],
    enter() {
      showOnly('bad');
      resetBad();
    },
  },
  {
    cap: '15 格里 11 格空着 —— 非完全二叉树做顺序存储，空间按「补成满树」算，所以只适合完全二叉树',
    line: [4],
    enter() {
      showOnly('bad');
      resetBad();
      BAD_CELLS.forEach((c, k) => {
        if (BAD_IDX.indexOf(k + 1) < 0) c.setStroke(p.warn);
      });
    },
  },
  {
    cap: '于是最常用的是二叉链表：每个结点 3 个域 —— 左指针 | 数据 | 右指针',
    line: [7, 8, 9, 10],
    enter() {
      showOnly('link');
      resetLink();
    },
  },
  {
    cap: 'n 个结点有 2n 个指针域，其中 n − 1 个用来指孩子 —— 正好等于 n − 1 条边',
    line: [9, 11],
    enter() {
      showOnly('link');
      resetLink();
      BOX_A.left.setAttribute('fill', p.def);
      BOX_A.right.setAttribute('fill', p.def);
    },
  },
  {
    cap: '剩下 2n − (n − 1) = <b>n + 1</b> 个指针域一定是空的（图中 ∧）—— 这题年年考',
    line: [11],
    enter() {
      showOnly('link');
      resetLink();
      [BOX_B, BOX_C].forEach(bx => {
        bx.left.setAttribute('fill', p.warn);
        bx.right.setAttribute('fill', p.warn);
      });
    },
  },
  {
    cap: '要频繁「往上找双亲」就用三叉链表：在二叉链表后面再加一个 parent 域',
    line: [13, 14, 16, 17],
    enter() {
      showOnly('plink');
      resetPlink();
    },
  },
  {
    cap: '三叉链表 3n 个指针域，空的 = 3n − 2(n − 1) = <b>n + 2</b> 个；多花一个指针，换 O(1) 找双亲',
    line: [18],
    enter() {
      showOnly('plink');
      resetPlink();
      T_A.par.setAttribute('fill', p.warn);
      T_B.par.setAttribute('fill', p.warn);
    },
  },
  {
    cap: '选型口诀：完全二叉树 / 静态 → 顺序；一般二叉树 / 常插删 → 二叉链表；要往上走 → 三叉链表',
    line: [0, 7, 13],
    enter() {
      showOnly('link');
      resetLink();
    },
  },
];

createPlayer2d(host, STEPS, { dwell: 3.3 });
}
