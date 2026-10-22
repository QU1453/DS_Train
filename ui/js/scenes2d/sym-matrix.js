/**
 * sym-matrix.js —— 3.4 特殊矩阵：对称矩阵的压缩存储（二维演示）
 * 契约：<div class="anim2d" data-anim="sym-matrix"></div>
 */
import { Host2D, createPlayer2d, svgEl, txt, cell } from './_runtime.js';

/* 代码步进面板对应的算法：下三角行优先压缩 + 下标换算 */
const CODE_SYM = [
  '// 对称矩阵压缩：只存下三角，共 n(n+1)/2 个',
  '#define N 5',
  'int B[N * (N + 1) / 2];             // 一维数组，n = 5 时 15 个',
  '// 下三角 a[i][j] 的下标（行优先）',
  'int indexLower(int i, int j) {',
  '    return i * (i + 1) / 2 + j;     // 前 i 行共 i(i+1)/2 个',
  '}',
  '// 读取任意 a[i][j]：上三角折到下三角',
  'int get(int A[N][N], int i, int j) {',
  '    if (i >= j)',
  '        return B[indexLower(i, j)];',
  '    return B[indexLower(j, i)];     // a[i][j] = a[j][i]',
  '}',
  '// 空间：n² → n(n+1)/2，几乎省一半',
];

export async function mount(node) {
  const host = new Host2D(node, { label: 'MATRIX · 对称矩阵压缩' });
  const p = host.p;
  const g = host.stage;

  host.hint('a[i][j] = a[j][i] → 只存下三角，共 <b>n(n+1)/2</b> 个');

  host.code(CODE_SYM, { title: '对称矩阵 · 压缩存储' });

  const N = 5;
  const A = [
    [5, 7, 3, 4, 1],
    [7, 1, 9, 8, 5],
    [3, 9, 2, 6, 7],
    [4, 8, 6, 0, 3],
    [1, 5, 7, 3, 9],
  ];
  const B = [5, 7, 1, 3, 9, 2, 4, 8, 6, 0, 1, 5, 7, 3, 9];

  /* ---------------- 左：n 阶矩阵 ---------------- */
  const GW = 46;
  const GH = 28;
  const GX = 56;
  const GY = 56;
  const gx = (j) => GX + j * 52;
  const gy = (i) => GY + i * 34;

  for (let j = 0; j < N; j++) {
    txt(g, String(j), { x: gx(j) + GW / 2, y: 40, size: 10, fill: p.text3 });
  }
  for (let i = 0; i < N; i++) {
    txt(g, String(i), { x: 38, y: gy(i) + GH / 2, size: 10, fill: p.text3, anchor: 'end' });
  }
  txt(g, '列 j', { x: gx(2) + GW / 2, y: 24, size: 10, fill: p.text3, mono: false });
  txt(g, '行 i', { x: 26, y: gy(2) + GH / 2 - 14, size: 10, fill: p.text3, anchor: 'end', mono: false });

  const gridCells = [];
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const c = cell(g, {
        x: gx(j), y: gy(i), w: GW, h: GH, text: String(A[i][j]),
        fill: p.surface, stroke: p.line2, sw: 1.2, size: 14, rx: 5,
      });
      gridCells.push({ c, i, j });
    }
  }

  /* ---------------- 右：一维数组 B ---------------- */
  const BW = 34;
  const BH = 36;
  const BGAP = 3;
  const BX = 356;
  const BY = 104;
  const bx = (k) => BX + k * (BW + BGAP);

  txt(g, '一维数组 B（行优先存下三角）', {
    x: BX + (15 * (BW + BGAP) - BGAP) / 2, y: 82, size: 11, fill: p.text3, mono: false,
  });

  const bGrp = svgEl('g', { opacity: 0 }, g);
  const bCells = B.map((v, k) => {
    const c = cell(bGrp, {
      x: bx(k), y: BY, w: BW, h: BH, text: String(v),
      fill: p.surface, stroke: p.accent2, sw: 1.3, size: 14, rx: 5,
    });
    txt(bGrp, String(k), { x: bx(k) + BW / 2, y: BY + BH + 14, size: 10, fill: p.text3 });
    return c;
  });

  const formula = txt(g, 'k = i(i+1)/2 + j    ( i ≥ j )', {
    x: 632, y: 182, size: 15, fill: p.key, weight: 700, opacity: 0,
  });
  const annot = txt(g, '', { x: 632, y: 214, size: 13, fill: p.text2, opacity: 0, mono: false });

  /* ---------------- 渲染 ---------------- */
  function paint(focus, bFocus, note) {
    const map = new Map(focus.map(([i, j, c]) => [`${i},${j}`, c]));
    gridCells.forEach(({ c, i, j }) => {
      const lower = i >= j;
      const f = map.get(`${i},${j}`);
      if (f) {
        c.setFill('#FFF6E0');
        c.setStroke(f, 2.4);
        c.setColor(p.text1);
        c.setOpacity(1);
      } else if (lower) {
        c.setFill(p.surface);
        c.setStroke(p.accent2, 1.4);
        c.setColor(p.text1);
        c.setOpacity(1);
      } else {
        c.setFill(p.surface3);
        c.setStroke(p.line2, 1.2);
        c.setColor(p.text3);
        c.setOpacity(0.55);
      }
    });
    bCells.forEach((c, k) => {
      const on = k === bFocus;
      c.setFill(on ? '#FFF6E0' : p.surface);
      c.setStroke(on ? p.warn : p.accent2, on ? 2.4 : 1.3);
      c.setColor(on ? p.text1 : p.text2);
    });
    annot.setText(note || '');
  }

  const STEPS = [
    {
      cap: '对称矩阵满足 <b>a[i][j] = a[j][i]</b>：上三角与下三角完全重复，其实只需要存一半',
      line: [9, 11],
      enter() {
        bGrp.setAttribute('opacity', 0);
        formula.setAttribute('opacity', 0);
        annot.setAttribute('opacity', 0);
        paint([], -1, '');
      },
    },
    {
      cap: '5 阶矩阵共 <b>25</b> 个元素，下三角（含对角线）只有 <b>15</b> 个，上三角那 10 个不必存',
      line: [2],
      enter() { paint([], -1, '1 + 2 + 3 + 4 + 5 = 15'); annot.setAttribute('opacity', 1); },
    },
    {
      cap: '按<b>行优先</b>把下三角压进一维数组 B：第 0 行 1 个、第 1 行 2 个……第 4 行 5 个',
      line: [4, 5],
      enter() {
        paint([], -1, '');
        host.tween(0, 1, 0.55, (v) => bGrp.setAttribute('opacity', v));
      },
    },
    {
      cap: '下标换算：<b>k = i(i+1)/2 + j</b>（i ≥ j）—— 前面 i 行恰好有 1+2+…+i = i(i+1)/2 个元素',
      line: [5],
      enter() {
        paint([], -1, '前 i 行共 i(i+1)/2 个，故 a[i][j] 是第 i(i+1)/2 + j 个（从 0 数）');
        annot.setAttribute('opacity', 1);
        host.tween(0, 1, 0.4, (v) => formula.setAttribute('opacity', v));
      },
    },
    {
      cap: '求 <b>a[3][1]</b>：k = 3×4/2 + 1 = <b>7</b>，说明它存在 B[7]',
      line: [5, 10],
      enter() {
        paint([[3, 1, p.warn]], 7, 'k = 3×4/2 + 1 = 7 →  B[7] = 8 = a[3][1]');
        annot.setAttribute('opacity', 1);
        formula.setAttribute('opacity', 1);
      },
    },
    {
      cap: '求 <b>a[1][3]</b>：它在<b>上三角</b>没有单独存储，按 a[1][3] = a[3][1] 折到同一位置，k 仍是 <b>7</b>',
      line: [11],
      enter() {
        paint([[3, 1, p.warn], [1, 3, p.exam]], 7, '上三角元素先转置再套公式：a[1][3] → a[3][1] → k = 7');
        annot.setAttribute('opacity', 1);
        formula.setAttribute('opacity', 1);
      },
    },
    {
      cap: '空间从 n² = <b>25</b> 降到 n(n+1)/2 = <b>15</b>，省下 40%；n 越大省得越多',
      line: [13],
      enter() {
        paint([], -1, 'n² → n(n+1)/2：n = 5 时 25 → 15，n 很大时几乎省一半');
        annot.setAttribute('opacity', 1);
        formula.setAttribute('opacity', 1);
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.0 });
}
