/**
 * 3D 演示：图的基本概念（第 6 章 6.1）
 * 5 个顶点 A~E、6 条边的无向图，逐步切换成有向图、非连通图、完全图、生成树、网。
 *            A
 *         / / \ \
 *        B--C  D  E
 *            \/
 * 逐步演示：图的定义 / 顶点的度 / 握手定理 / 有向图的入度出度 / 路径与回路 /
 * 连通与连通分量 / 完全图的边数 / 生成树 / 带权图（网）。
 * 每帧按声明式重放，来回拖动也保持一致。
 */
import {
  THREE, SceneHost, grid, dataNode, tube, arrow, line, textSprite, createPlayer, glow,
} from './_runtime.js';

/* ------------------------- 布局常量 ------------------------- */
const R = 0.52;

const NODES = [
  { v: 'A', x: 0.0, y: 3.0 },
  { v: 'B', x: -3.4, y: 0.9 },
  { v: 'C', x: -2.1, y: -2.5 },
  { v: 'D', x: 2.1, y: -2.5 },
  { v: 'E', x: 3.4, y: 0.9 },
];
const IDX = {};
NODES.forEach((n, i) => { IDX[n.v] = i; });

/** 无向边 (v,w)：6 条 */
const EDGES = [
  ['A', 'B', 3], ['A', 'C', 5], ['A', 'D', 2],
  ['A', 'E', 7], ['B', 'C', 4], ['C', 'D', 6],
];
/** 有向弧 <v,w>：同样 6 条，方向重排 */
const ARCS = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['A', 'D'], ['D', 'C'], ['A', 'E']];
/** 无向图各顶点的度 */
const DEG = { A: 4, B: 2, C: 3, D: 2, E: 1 };
/** 有向图的出度 / 入度 */
const OD = { A: 3, B: 1, C: 1, D: 1, E: 0 };
const ID = { A: 1, B: 1, C: 2, D: 1, E: 1 };
/** 完全图缺少的 4 条边（5 顶点共 10 条） */
const MISSING = [['B', 'D'], ['B', 'E'], ['C', 'E'], ['D', 'E']];
/** 生成树用到的 4 条边（A 为中心的一棵生成树） */
const TREE = ['A-B', 'A-C', 'A-D', 'A-E'];
/** 回路 A→B→C→A 的三条边 */
const CYCLE = ['A-B', 'B-C', 'A-C'];

/* ------------------------- 浅色语义配色 ------------------------- */
const C_NODE = 0xA9C9F0;
const C_HOT = 0xFFC061;
const C_DIM = 0xC8D6E4;
const C_EDGE = 0xBFCEDD;
const C_PATH = 0xE8A33D;
const C_ARC = 0x8FB3DA;
const C_MISS = 0xC9B7A0;

/* ------------------------- 代码步进面板 ------------------------- */
const CODE = [
  '// 图 G = (V, E)：V 是顶点集，E 是边集，|V| 不能为 0',            // 0
  '// 无向图：边记作 (v,w)；有向图：弧记作 <v,w>，带方向',            // 1
  '#define MaxVertexNum 100',                                        // 2
  'typedef char VertexType;',                                        // 3
  '',                                                                // 4
  'typedef struct {',                                                // 5
  '    VertexType vex[MaxVertexNum];          // 顶点表',              // 6
  '    int edge[MaxVertexNum][MaxVertexNum];  // 邻接矩阵',            // 7
  '    int vexnum, arcnum;                    // 顶点数、边数',        // 8
  '} MGraph;',                                                       // 9
  '',                                                                // 10
  '// 握手定理：无向图 Σdeg(v) = 2|E|；有向图 Σ出度 = Σ入度 = |E|',   // 11
  '// 完全图：无向 n(n-1)/2 条边；有向 n(n-1) 条弧',                  // 12
  '// 生成树：含全部 n 个顶点、只有 n-1 条边、无回路',                 // 13
];

/* ------------------------- 步骤帧 ------------------------- */
const FRAMES = [
  {
    cap: '图 <b>G = (V, E)</b>：V 是顶点集（这里 5 个，A~E），E 是边集（这里 6 条）。<b>|V| 不能为 0</b>——图里必须有顶点，但可以一条边都没有。',
    line: [0],
    show: ['cnt'],
  },
  {
    cap: '这是<b>无向图</b>：边记作 <code>(v,w)</code>，<b>(v,w) 与 (w,v) 是同一条边</b>。所以连线上不画箭头，方向无意义。',
    line: [1],
    show: ['cnt'],
  },
  {
    cap: '<b>顶点的度 deg(v) = 与该点关联的边数</b>。A 连了 4 条边所以度是 4，E 只有 1 条边所以度是 1。度只看<b>挨着的边</b>，不看走几步能到别人。',
    line: [11],
    show: ['deg'],
    tone: { A: C_HOT },
  },
  {
    cap: '<b>握手定理：Σdeg(v) = 2|E|</b>。4+2+3+2+1 = 12，正好是 6 条边的两倍——每条边给两端各记 1 度。<b>推论：奇度顶点的个数一定是偶数</b>（这里只有 C、E 两个）。',
    line: [11],
    show: ['deg'],
    tone: { C: C_PATH, E: C_PATH },
  },
  {
    cap: '同一个骨架换成<b>有向图</b>：边变成<b>弧 <code>&lt;v,w&gt;</code></b>，<b>带方向、不能反着读</b>。<code>&lt;v,w&gt;</code> 与 <code>&lt;w,v&gt;</code> 是两条不同的弧。',
    line: [1],
    show: ['arc'],
    dir: true,
  },
  {
    cap: '有向图要分<b>出度</b>（从该点出去的弧数）和<b>入度</b>（进来的弧数）。A 出度 3、入度 1；E 出度 0、入度 1（只进不出）。',
    line: [11],
    show: ['inout'],
    dir: true,
    tone: { A: C_HOT, E: C_HOT },
  },
  {
    cap: '有向图的握手定理：<b>Σ出度 = Σ入度 = |E|</b>。3+1+1+1+0 = 6，1+1+2+1+1 = 6，都等于弧数 6——每条弧只贡献一个出度、一个入度。',
    line: [11],
    show: ['inout'],
    dir: true,
  },
  {
    cap: '<b>路径</b>是顶点序列，路径长度 <b>按边数算</b>。A→B→C→A 首尾相同，是<b>回路</b>，长度 3；若路径上顶点不重复，叫<b>简单路径</b>。',
    line: [1],
    show: ['cnt', 'cycle'],
    cyc: true,
    tone: { A: C_PATH, B: C_PATH, C: C_PATH },
  },
  {
    cap: '<b>连通</b>：任意两个顶点之间都有路径。这张图是连通的，所以只有 <b>1 个连通分量</b>——连通分量是<b>极大</b>连通子图，能加就继续加。',
    line: [1],
    show: ['cnt'],
  },
  {
    cap: '删掉 C 的三条边，C 就<b>孤立</b>了：图分成 <b>{A,B,D,E}</b> 和 <b>{C}</b> 两个<b>连通分量</b>，这张图变成<b>非连通图</b>。孤立顶点本身也算一个连通分量。',
    line: [1],
    show: ['comp'],
    hide: ['A-C', 'B-C', 'C-D'],
    tone: { C: C_DIM },
  },
  {
    cap: '<b>完全图</b>：任意两个顶点之间都有边。n 个顶点的无向完全图有 <b>n(n-1)/2</b> 条边，5 个顶点就是 5×4/2 = <b>10</b> 条——现在缺 4 条，虚线补上。',
    line: [12],
    show: ['cnt'],
    dash: true,
    tone: {},
  },
  {
    cap: '<b>生成树</b>：包含全部 n 个顶点、只有 <b>n-1</b> 条边、且无回路的子图。5 个顶点就要 4 条边，A 为中心这 4 条边正好满足——少一条不连通，多一条就有回路。',
    line: [13],
    show: ['genre'],
    hide: ['B-C', 'C-D'],
    tree: true,
    tone: { A: C_HOT },
  },
  {
    cap: '边上带数字（权）的图叫<b>网</b>，权可以是距离、时间、代价。带权之后，「最短路径」问的是<b>权和最小</b>，不再是边数最少——这是 6.5 的主题。',
    line: [13],
    show: ['weight'],
    tone: {},
  },
];

const STEPS = FRAMES.map((f) => ({ cap: f.cap, line: f.line }));

/* ------------------------- 挂载 ------------------------- */
export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0.4, 3.6, 13.6],
    target: [0, 0.2, 0],
    minDist: 8,
    maxDist: 26,
    maxPolarAngle: Math.PI * 0.49,
    label: 'GRAPH · BASIC CONCEPTS',
  });
  const p = host.p;
  host.scene.add(grid(26));

  const pos = (v) => new THREE.Vector3(NODES[IDX[v]].x, NODES[IDX[v]].y, 0);

  /* --- 无向边：6 条 tube --- */
  const edgeMesh = {};
  EDGES.forEach(([a, b]) => {
    const m = tube([pos(a), pos(b)], C_EDGE, 0.032, { emissiveIntensity: 0.1 });
    host.scene.add(m);
    edgeMesh[`${a}-${b}`] = m;
  });

  /* --- 回路高亮：A-B、B-C、A-C 三条粗管（默认隐藏） --- */
  const cycMesh = CYCLE.map((k) => {
    const [a, b] = k.split('-');
    const m = tube([pos(a).setZ(0.02), pos(b).setZ(0.02)], C_PATH, 0.062, { emissiveIntensity: 0.45 });
    m.visible = false;
    host.scene.add(m);
    return m;
  });

  /* --- 有向弧：6 条箭头（默认隐藏） --- */
  const arcMesh = ARCS.map(([a, b]) => {
    const va = pos(a);
    const vb = pos(b);
    const d = new THREE.Vector3().subVectors(vb, va).normalize();
    const p1 = va.clone().addScaledVector(d, R + 0.08);
    const p2 = vb.clone().addScaledVector(d, -(R + 0.22));
    const g = arrow(p1, p2, C_ARC, { headR: 0.11, headLen: 0.3 });
    g.visible = false;
    host.scene.add(g);
    return g;
  });

  /* --- 完全图缺的 4 条虚线（默认隐藏） --- */
  const missMesh = MISSING.map(([a, b]) => {
    const m = line([pos(a), pos(b)], C_MISS, { opacity: 0.85, dash: 0.16, gap: 0.12 });
    m.visible = false;
    host.scene.add(m);
    return m;
  });

  /* --- 顶点 --- */
  const nodes = NODES.map((n) => {
    const g = dataNode(n.v, C_NODE, {
      r: R, pos: [n.x, n.y, 0], textHeight: 0.6, valueColor: '#16202B',
    });
    host.scene.add(g);
    return g;
  });

  /* --- 度标注（无向） --- */
  const degLabels = NODES.map((n) => {
    const s = textSprite(`deg ${DEG[n.v]}`, { height: 0.4, color: p.text2 });
    s.position.set(n.x, n.y + R + 0.5, 0.4);
    s.visible = false;
    host.scene.add(s);
    return s;
  });

  /* --- 出度 / 入度标注（有向） --- */
  const ioLabels = NODES.map((n) => {
    const s = textSprite(`出 ${OD[n.v]} · 入 ${ID[n.v]}`, { height: 0.38, color: p.text2 });
    s.position.set(n.x, n.y + R + 0.5, 0.4);
    s.visible = false;
    host.scene.add(s);
    return s;
  });

  /* --- 权值标注（网） --- */
  const wLabels = EDGES.map(([a, b, w]) => {
    const A = NODES[IDX[a]];
    const B = NODES[IDX[b]];
    const s = textSprite(String(w), { height: 0.42, color: p.accent2, weight: 700 });
    s.position.set((A.x + B.x) / 2, (A.y + B.y) / 2 + 0.42, 0.45);
    s.visible = false;
    host.scene.add(s);
    return s;
  });

  /* --- 结论标注 --- */
  const mkLabel = (text, x, y, color, h = 0.44) => {
    const s = textSprite(text, { height: h, color, weight: 700 });
    s.position.set(x, y, 0.45);
    s.visible = false;
    host.scene.add(s);
    return s;
  };
  const cntLabel = mkLabel('|V| = 5，|E| = 6', 0, 4.0, p.text3);
  const cycLabel = mkLabel('A→B→C→A 是回路，长度 3', 3.7, -3.5, p.accent2);
  const compLabel = mkLabel('连通分量：{A, B, D, E} 与 {C}  →  非连通图', 0, -3.6, p.warn);
  const genreLabel = mkLabel('生成树：5 个顶点、4 条边、无回路', 0, -3.6, p.memo);
  const dashLabel = mkLabel('5 个顶点的无向完全图：5×4/2 = 10 条边', 0, -3.9, p.accent);
  const wLabel = mkLabel('网（带权图）：权 = 距离 / 时间 / 代价', 0, 4.0, p.accent2);

  /* --- 声明式渲染 --- */
  function renderAt(i) {
    const f = FRAMES[i];
    const dir = !!f.dir;
    const hide = f.hide || [];

    // 1) 顶点、边全部复位
    nodes.forEach((g) => {
      g.ball.material.color.setHex(C_NODE);
      g.ball.material.emissive.setHex(0x000000);
      g.ball.material.emissiveIntensity = 0;
    });
    Object.keys(edgeMesh).forEach((k) => {
      const m = edgeMesh[k];
      m.visible = !dir && hide.indexOf(k) < 0;
      m.material.color.setHex(C_EDGE);
      m.material.emissive.setHex(0x000000);
      m.material.emissiveIntensity = 0.1;
    });
    arcMesh.forEach((g) => { g.visible = dir; });
    missMesh.forEach((m) => { m.visible = false; });
    cycMesh.forEach((m) => { m.visible = false; });
    degLabels.forEach((s) => { s.visible = false; });
    ioLabels.forEach((s) => { s.visible = false; });
    wLabels.forEach((s) => { s.visible = false; });
    [cntLabel, cycLabel, compLabel, genreLabel, dashLabel, wLabel].forEach((s) => { s.visible = false; });

    // 2) 本帧要显示的标注
    const show = f.show || [];
    if (show.indexOf('cnt') >= 0) cntLabel.visible = true;
    if (show.indexOf('deg') >= 0) degLabels.forEach((s) => { s.visible = true; });
    if (show.indexOf('inout') >= 0) ioLabels.forEach((s) => { s.visible = true; });
    if (show.indexOf('arc') >= 0) cntLabel.visible = false;
    if (show.indexOf('cycle') >= 0) cycLabel.visible = true;
    if (show.indexOf('comp') >= 0) compLabel.visible = true;
    if (show.indexOf('genre') >= 0) genreLabel.visible = true;
    if (show.indexOf('weight') >= 0) wLabels.forEach((s) => { s.visible = true; });
    if (f.dash) {
      missMesh.forEach((m) => { m.visible = true; });
      dashLabel.visible = true;
    }
    if (f.cyc) cycMesh.forEach((m) => { m.visible = true; });

    // 3) 生成树：只留 4 条边并高亮
    if (f.tree) {
      Object.keys(edgeMesh).forEach((k) => {
        const on = TREE.indexOf(k) >= 0;
        const m = edgeMesh[k];
        m.visible = on;
        if (on) {
          m.material.color.setHex(C_PATH);
          m.material.emissive.setHex(C_PATH);
          m.material.emissiveIntensity = 0.4;
        }
      });
    }

    // 4) 本帧高亮的顶点
    if (f.tone) {
      Object.keys(f.tone).forEach((k) => {
        const g = nodes[IDX[k]];
        const c = f.tone[k];
        g.ball.material.color.setHex(c);
        glow(g.ball, c, 0.5);
      });
    }
  }

  let player = null;

  host.onTick((t) => {
    const f = (player && FRAMES[player.i]) || null;
    if (!f || !f.tone) return;
    Object.keys(f.tone).forEach((k) => {
      const g = nodes[IDX[k]];
      if (g.ball.material.emissive) {
        g.ball.material.emissiveIntensity = 0.5 + 0.3 * Math.sin(t * 5);
      }
    });
  });

  host.hint('拖动旋转 · 滚轮缩放<br>无向图看「度」，有向图分「出度 / 入度」<br>握手定理：Σdeg = 2|E|');
  host.code(CODE, { title: '图的定义与五条必背结论' });
  player = createPlayer(host, STEPS, { dwell: 3.0, onIndex: renderAt });
}
