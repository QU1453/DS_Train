// 6.2 邻接矩阵 —— 同一张 5 顶点图，右边逐格填 n×n 二维数组
// 11 步：空矩阵 → 填一条边看对称 → 全填 → 数 1 的个数 → 空间代价 → 行和=度 → 全部行和
//        → 有向图不再对称 → 行和出度/列和入度 → 判边 O(1) 但邻接点 O(n) → 稀疏图引出邻接表
import { Host2D, createPlayer2d, txt, svgEl, cell } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: '邻接矩阵 · 图的顺序存储' });
  const p = host.p;
  const g = host.stage;

  host.hint(
    '一个 n×n 的二维数组 <b>edge[i][j]</b>：为 1 表示 i 到 j 有边，为 0 表示没有。<br>' +
      '无向图的矩阵<b>关于主对角线对称</b>，一条边要写两个格子'
  );

  host.code(
    [
      '#define MaxVertexNum 100',
      'typedef char VertexType;',
      'typedef int  EdgeType;',
      '',
      'typedef struct {',
      '    VertexType vex[MaxVertexNum];               // 顶点表',
      '    EdgeType   edge[MaxVertexNum][MaxVertexNum]; // 邻接矩阵',
      '    int vexnum, arcnum;                          // 顶点数、边数',
      '} MGraph;',
      '',
      'int LocateVex(MGraph G, VertexType v) {          // 查顶点下标 O(n)',
      '    for (int i = 0; i < G.vexnum; i++)',
      '        if (G.vex[i] == v) return i;',
      '    return -1;',
      '}',
      '',
      'void AddEdge(MGraph &G, VertexType u, VertexType v) {',
      '    int i = LocateVex(G, u), j = LocateVex(G, v);',
      '    G.edge[i][j] = 1;',
      '    G.edge[j][i] = 1;                            // 无向图：两个格子都写',
      '}',
    ],
    { title: '邻接矩阵（C++）' }
  );

  /* ---------------------------------------------------- 数据 */
  const V = ['A', 'B', 'C', 'D', 'E'];
  const POS = { A: [170, 73], B: [258, 137], C: [224, 239], D: [116, 239], E: [82, 137] };
  // 无向边（与 6.1 同一张图）
  const UEDGE = [['A', 'B'], ['A', 'C'], ['A', 'D'], ['A', 'E'], ['B', 'C'], ['C', 'D']];
  // 有向弧（与 6.1 同一张图）
  const ARC = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'D'], ['D', 'C'], ['A', 'E']];

  const idx = (v) => V.indexOf(v);
  const ekey = (a, b) => (a < b ? a + '-' + b : b + '-' + a);

  /* ---------------------------------------------------- 配色 */
  const R = 20;
  const C_NODE_F = '#E8F1FA';
  const C_NODE_S = '#5C86B3';
  const C_EDGE = '#A9B8C8';
  const C_ON = p.def;
  const C_HL = p.accent2;
  const CELL_ONE_F = '#E8F1FA';
  const CELL_HL_F = '#FFF1D8';

  /* ---------------------------------------------------- 左：图 */
  const G_NODE = {};
  V.forEach((v) => {
    const [x, y] = POS[v];
    const gg = svgEl('g', {}, g);
    const c = svgEl('circle', { cx: x, cy: y, r: R, fill: C_NODE_F, stroke: C_NODE_S, 'stroke-width': 1.8 }, gg);
    const t = txt(gg, v, { x, y: y + 1, size: 14, fill: p.text1, weight: 700 });
    G_NODE[v] = { g: gg, c, t };
  });

  const shrink = (a, b, padA, padB) => {
    const [x1, y1] = POS[a];
    const [x2, y2] = POS[b];
    const ang = Math.atan2(y2 - y1, x2 - x1);
    return [x1 + Math.cos(ang) * padA, y1 + Math.sin(ang) * padA, x2 - Math.cos(ang) * padB, y2 - Math.sin(ang) * padB];
  };

  const headPts = (x, y, ang, h) => {
    const q = (d) => `${(x - Math.cos(ang + d) * h).toFixed(1)},${(y - Math.sin(ang + d) * h).toFixed(1)}`;
    return `${x.toFixed(1)},${y.toFixed(1)} ${q(0.44)} ${q(-0.44)}`;
  };

  const EDGE_EL = {};
  UEDGE.forEach(([a, b]) => {
    const [x1, y1, x2, y2] = shrink(a, b, R + 2, R + 2);
    EDGE_EL[ekey(a, b)] = svgEl(
      'line',
      { x1, y1, x2, y2, stroke: C_EDGE, 'stroke-width': 1.8, 'stroke-linecap': 'round' },
      g
    );
  });

  const ARC_EL = {};
  ARC.forEach(([a, b]) => {
    const [x1, y1] = POS[a];
    const [x2, y2] = POS[b];
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const [sx, sy, ex, ey] = shrink(a, b, R + 2, R + 11);
    const gg = svgEl('g', { opacity: 0 }, g);
    const ln = svgEl('line', { x1: sx, y1: sy, x2: ex, y2: ey, stroke: C_EDGE, 'stroke-width': 1.8 }, gg);
    const hd = svgEl('polygon', { points: headPts(ex, ey, ang, 9), fill: C_EDGE }, gg);
    ARC_EL[a + '>' + b] = { g: gg, ln, hd };
  });

  txt(g, 'V = {A,B,C,D,E}', { x: 170, y: 298, size: 12, fill: p.text3, weight: 600 });

  /* ---------------------------------------------------- 右：矩阵 */
  const MX = 486;
  const MY = 116;
  const CW = 46;
  const CH = 32;
  const GAP = 2;
  const colX = (j) => MX + j * (CW + GAP);
  const rowY = (i) => MY + i * (CH + GAP);

  // 列头
  V.forEach((v, j) => {
    txt(g, v, { x: colX(j) + CW / 2, y: 96, size: 13, fill: p.text2, weight: 700 });
  });
  // 行头
  V.forEach((v, i) => {
    txt(g, v, { x: MX - 14, y: rowY(i) + CH / 2, size: 13, fill: p.text2, weight: 700, anchor: 'end' });
  });
  txt(g, '列 j →', { x: MX + (5 * 48 - GAP) / 2, y: 74, size: 11.5, fill: p.text3, weight: 600 });
  txt(g, '行 i', { x: MX - 46, y: 74, size: 11.5, fill: p.text3, weight: 600, anchor: 'middle' });

  const MC = [];
  for (let i = 0; i < 5; i++) {
    MC[i] = [];
    for (let j = 0; j < 5; j++) {
      MC[i][j] = cell(g, {
        x: colX(j), y: rowY(i), w: CW, h: CH,
        text: '0', size: 14, rx: 3,
        fill: i === j ? p.surface2 : '#FFFFFF',
        stroke: p.line2, sw: 1.2, color: p.text3,
      });
    }
  }

  // 行和 / 列和
  const RSUM = V.map((v, i) =>
    cell(g, { x: MX + 5 * 48 + 8, y: rowY(i) + 4, w: 40, h: CH - 8, text: '', size: 13, rx: 5, stroke: p.line2, sw: 1.2, opacity: 0 })
  );
  const CSUM = V.map((v, j) =>
    cell(g, { x: colX(j), y: MY + 5 * 34 + 4, w: CW, h: 22, text: '', size: 12.5, rx: 3, stroke: p.line2, sw: 1.2, opacity: 0 })
  );
  txt(g, 'Σ', { x: MX + 5 * 48 + 28, y: 100, size: 12, fill: p.text3, weight: 700 });

  // 底部状态行（放在图区下方，避免压住顶点）
  const footT = txt(g, '', { x: 170, y: 280, size: 12.5, fill: p.accent2, weight: 700 });
  const footT2 = txt(g, '', { x: 170, y: 302, size: 12.5, fill: p.accent2, weight: 700 });
  footT.setAttribute('opacity', 0);
  footT2.setAttribute('opacity', 0);

  // 右侧固定提示
  const NOTES = [
    { t: '空间 O(n²)', y: 180, key: 'mem' },
    { t: '判边 O(1)', y: 214, key: 'probe' },
    { t: '邻接点 O(n)', y: 248, key: 'adj' },
  ];
  const NOTE_EL = NOTES.map((n) => txt(g, n.t, { x: 820, y: n.y, size: 13, fill: p.text3, weight: 600, anchor: 'start' }));
  txt(g, '—— 邻接矩阵的代价 ——', { x: 820, y: 148, size: 12, fill: p.text3, weight: 600, anchor: 'start', spacing: 1 });

  /* ---------------------------------------------------- 帧定义 */
  const FRAMES = [
    {
      cap: '邻接矩阵 = 一个 <b>n×n 二维数组</b>。n 个顶点就要 n² 个单元，先全部置 0，表示一条边都没有',
      line: [5, 6], mode: 'u', fill: 0,
    },
    {
      cap: '填第一条边 A–B：无向图里 (A,B) 和 (B,A) 是<b>同一条边</b>，所以 (A,B) 与 (B,A) <b>两个格子同时置 1</b>',
      line: [18, 19], mode: 'u', fill: 1, pair: ['A', 'B'],
    },
    {
      cap: '按同一规则把 6 条边全部填完。无向图的矩阵一定<b>关于主对角线对称</b>——对角线本身全 0（简单图无自环）',
      line: 19, mode: 'u', fill: 2,
    },
    {
      cap: '数一数：1 的个数 = <b>12 = 2|E|</b>。每条边被记了两遍，这就是无向图用矩阵存储的「翻倍」代价',
      line: 19, mode: 'u', fill: 2, countOne: true,
    },
    {
      cap: '空间复杂度 <b>O(n²)</b>，与边数无关。n = 1000 就要 10⁶ 个 int（约 4 MB），哪怕图里只有 3 条边',
      line: 6, mode: 'u', fill: 2, note: 'mem',
    },
    {
      cap: '求度：第 i 行所有 1 相加。A 行和 = 4，正好是 A 在图里连的 4 条边 —— <b>行和就是度</b>',
      line: [10], mode: 'u', fill: 2, rowSum: 'A',
    },
    {
      cap: '五行全加起来 4+2+3+2+1 = 12 = 2|E|。6.1 的握手定理，在矩阵里就变成了「<b>所有行和之和</b>」',
      line: [10], mode: 'u', fill: 2, rowSum: 'ALL',
    },
    {
      cap: '换成有向图：一条弧只填<b>一个</b>格子。A→B 只有 (A,B) 是 1，(B,A) 仍是 0 —— 矩阵<b>不再对称</b>',
      line: 18, mode: 'd', fill: 3,
    },
    {
      cap: '有向图：<b>行和 = 出度，列和 = 入度</b>。A 出度 3、入度 1；E 出度 0、入度 1（6.1 那张图的数一模一样）',
      line: [10], mode: 'd', fill: 3, rowSum: 'A', colSum: true,
    },
    {
      cap: '判边 O(1)：问「A 到 E 有弧吗」，直接查 edge[0][4]。但「A 的所有邻接点」要扫一整行，是 <b>O(n)</b>',
      line: [10, 18], mode: 'd', fill: 3, pair: ['A', 'E'], probe: true,
    },
    {
      cap: '稀疏图（边数远小于 n²）用矩阵太浪费 —— 只存实际存在的边，就有了<b>邻接表</b>',
      line: 6, mode: 'd', fill: 3, warn: true,
    },
  ];

  const STEPS = FRAMES.map((f) => ({ cap: f.cap, line: f.line }));

  /* ---------------------------------------------------- 渲染 */
  function setCellOne(c, on, hl) {
    if (hl) {
      c.setFill(CELL_HL_F);
      c.setStroke(C_HL, 1.8);
      c.setColor(C_HL);
    } else if (on) {
      c.setFill(CELL_ONE_F);
      c.setStroke(C_ON, 1.5);
      c.setColor(C_ON);
    } else {
      c.setFill(p.surface2);
      c.setStroke(p.line2, 1.2);
      c.setColor(p.text3);
    }
  }

  function renderAt(i) {
    const f = FRAMES[i];
    const dir = f.mode === 'd';

    /* 1) 全复位 */
    V.forEach((v) => {
      const n = G_NODE[v];
      n.c.setAttribute('fill', C_NODE_F);
      n.c.setAttribute('stroke', C_NODE_S);
      n.c.setAttribute('stroke-width', 1.8);
      n.t.setAttribute('fill', p.text1);
    });
    Object.keys(EDGE_EL).forEach((k) => {
      const e = EDGE_EL[k];
      e.setAttribute('stroke', C_EDGE);
      e.setAttribute('stroke-width', 1.8);
      e.setAttribute('opacity', dir ? 0 : 1);
    });
    Object.keys(ARC_EL).forEach((k) => {
      ARC_EL[k].g.setAttribute('opacity', dir ? 1 : 0);
      ARC_EL[k].ln.setAttribute('stroke', C_EDGE);
      ARC_EL[k].ln.setAttribute('stroke-width', 1.8);
      ARC_EL[k].hd.setAttribute('fill', C_EDGE);
    });
    for (let a = 0; a < 5; a++) {
      for (let b = 0; b < 5; b++) {
        MC[a][b].setText('0');
        MC[a][b].setFill(a === b ? p.surface2 : '#FFFFFF');
        MC[a][b].setStroke(p.line2, 1.2);
        MC[a][b].setColor(p.text3);
      }
    }
    RSUM.forEach((c) => { c.setOpacity(0); c.setText(''); });
    CSUM.forEach((c) => { c.setOpacity(0); c.setText(''); });
    NOTE_EL.forEach((t) => { t.setAttribute('fill', p.text3); t.setAttribute('font-weight', 600); });

    /* 2) 本帧填充的格子 */
    let pairs = [];
    if (f.fill === 1) pairs = [['A', 'B']];
    else if (f.fill === 2) pairs = UEDGE;
    else if (f.fill === 3) pairs = ARC;

    pairs.forEach(([a, b]) => {
      const ia = idx(a), ib = idx(b);
      MC[ia][ib].setText('1');
      setCellOne(MC[ia][ib], true, false);
      if (f.fill === 2) {           // 无向：镜像格
        MC[ib][ia].setText('1');
        setCellOne(MC[ib][ia], true, false);
      }
    });

    /* 3) 高亮一对格 + 点亮对应边/弧 */
    if (f.pair) {
      const [a, b] = f.pair;
      const ia = idx(a), ib = idx(b);
      const hlKey = f.warn ? null : [MC[ia][ib], dir ? null : MC[ib][ia]];
      hlKey.forEach((c) => { if (c) setCellOne(c, true, true); });
      if (dir) {
        const ae = ARC_EL[a + '>' + b];
        if (ae) { ae.ln.setAttribute('stroke', C_HL); ae.ln.setAttribute('stroke-width', 2.6); ae.hd.setAttribute('fill', C_HL); }
        G_NODE[a].c.setAttribute('stroke', C_HL);
        G_NODE[a].c.setAttribute('stroke-width', 2.6);
        G_NODE[b].c.setAttribute('stroke', C_HL);
        G_NODE[b].c.setAttribute('stroke-width', 2.6);
      } else {
        const be = EDGE_EL[ekey(a, b)];
        if (be) { be.setAttribute('stroke', C_HL); be.setAttribute('stroke-width', 2.6); }
        [a, b].forEach((v) => {
          G_NODE[v].c.setAttribute('stroke', C_HL);
          G_NODE[v].c.setAttribute('stroke-width', 2.6);
        });
      }
    }

    /* 4) 行和 / 列和 */
    const deg = {};
    pairs.forEach(([a, b]) => {
      deg[a] = (deg[a] || 0) + 1;
      if (f.fill === 2) deg[b] = (deg[b] || 0) + 1;
    });
    if (f.rowSum) {
      const list = f.rowSum === 'ALL' ? V : [f.rowSum];
      list.forEach((v) => {
        const k = idx(v);
        const val = f.mode === 'd' ? (f.fill === 3 ? (deg[v] || 0) : 0) : deg[v] || 0;
        RSUM[k].setText(String(val));
        RSUM[k].setOpacity(1);
        RSUM[k].setStroke(C_HL, 1.6);
        RSUM[k].setColor(C_HL);
      });
    }
    if (f.colSum) {
      V.forEach((v, j) => {
        let s = 0;
        ARC.forEach(([a, b]) => { if (b === v) s++; });
        CSUM[j].setText(String(s));
        CSUM[j].setOpacity(1);
        CSUM[j].setStroke(C_HL, 1.6);
        CSUM[j].setColor(C_HL);
      });
      CSUM.forEach((c) => { c.setColor(C_HL); });
    }

    /* 5) 底部状态行 */
    if (f.countOne) {
      footT.textContent = '1 的个数 = 12';
      footT.setAttribute('opacity', 1);
      footT2.textContent = '2|E| = 2 × 6 = 12';
      footT2.setAttribute('opacity', 1);
    } else if (f.probe) {
      footT.textContent = 'edge[0][4] = 1 → 有弧';
      footT.setAttribute('opacity', 1);
      footT2.setAttribute('opacity', 0);
    } else {
      footT.setAttribute('opacity', 0);
      footT2.setAttribute('opacity', 0);
    }

    /* 6) 右侧提示高亮 */
    if (f.note === 'mem' || f.warn) {
      NOTE_EL[0].setAttribute('fill', p.warn);
      NOTE_EL[0].setAttribute('font-weight', 700);
    }
    if (f.probe || f.warn) {
      NOTE_EL[1].setAttribute('fill', f.probe ? p.memo : p.warn);
      NOTE_EL[1].setAttribute('font-weight', 700);
    }
    if (f.warn) {
      NOTE_EL[2].setAttribute('fill', p.warn);
      NOTE_EL[2].setAttribute('font-weight', 700);
    }

    /* 7) 有向/无向整体色调：无向图把两侧顶点淡一点，突出对称 */
    if (f.fill === 2) {
      MC.forEach((row, a) => {
        row.forEach((c, b) => {
          if (a !== b && MC[a][b].txt.textContent === '1') {
            c.setStroke(p.def, 1.2);
          }
        });
      });
    }
  }

  createPlayer2d(host, STEPS, { dwell: 3.0, onIndex: renderAt });
}
