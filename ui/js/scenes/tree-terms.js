/**
 * 3D 演示：树的基本术语（第 5 章 5.1）
 * 一棵三层的一般树（子结点可以多于两个）：
 *            A
 *         /  |  \
 *        B   C   D
 *      / | \  |
 *     E  F  G H
 * 逐步演示：根 / 结点的度 / 树的度 / 叶子与分支结点 / 层次 / 高度 /
 * 路径与路径长度 / 结点数 = 度之和 + 1 / 有序树与无序树。
 * 每一步都按声明式重放整棵树的着色与标注，来回拖动也保持一致。
 */
import {
  THREE, SceneHost, grid, dataNode, tube, textSprite, createPlayer, glow,
} from './_runtime.js';

/* ------------------------- 布局常量 ------------------------- */
const R = 0.52;
const LV = [2.5, 0.9, -0.7];        // 三层结点的 y

// v 值、世界坐标、父结点下标（-1 为根）、度（孩子个数）
const NODES = [
  { v: 'A', x: 0.00, y: LV[0], p: -1, deg: 3, lv: 1 },
  { v: 'B', x: -3.20, y: LV[1], p: 0, deg: 3, lv: 2 },
  { v: 'C', x: 0.20, y: LV[1], p: 0, deg: 1, lv: 2 },
  { v: 'D', x: 3.20, y: LV[1], p: 0, deg: 0, lv: 2 },
  { v: 'E', x: -4.40, y: LV[2], p: 1, deg: 0, lv: 3 },
  { v: 'F', x: -2.90, y: LV[2], p: 1, deg: 0, lv: 3 },
  { v: 'G', x: -1.50, y: LV[2], p: 1, deg: 0, lv: 3 },
  { v: 'H', x: 1.30, y: LV[2], p: 2, deg: 0, lv: 3 },
];
const IDX = {};
NODES.forEach((n, i) => { IDX[n.v] = i; });

/* ------------------------- 浅色语义配色 ------------------------- */
const C_NODE = 0xA9C9F0;   // 普通结点（浅蓝）
const C_ROOT = 0xFFC061;   // 当前讲解的结点（琥珀）
const C_LEAF = 0x9FE0B8;   // 叶子结点（浅绿）
const C_EDGE = 0xBFCEDD;   // 树边（浅灰蓝）
const C_PATH = 0xE8A33D;   // 路径高亮

/* -------------------------------- 代码步进面板 -------------------------------- */
const CODE = [
  '// 树 T 是 n(n≥0) 个结点的有限集，n = 0 时称为空树',                 // 0
  '// 有且仅有一个根；其余结点分成 m 个互不相交的子集 T1..Tm',           // 1
  'typedef struct TNode {',                                            // 2
  '    ElemType data;',                                                // 3
  '    struct TNode *child[MAX_DEG];  // 孩子指针数组，个数即该点的度',  // 4
  '    int deg;                       // 度 = 实际孩子个数',            // 5
  '} TNode;',                                                          // 6
  '',                                                                  // 7
  '// 结点的度 = 孩子数；树的度 = max{ 各结点的度 }',                    // 8
  '// 层次从根(第 1 层)算起；树的高度(深度) = max{ 各结点的层次 }',      // 9
  '// 结点数 = 所有结点的度之和 + 1',                                   // 10
  '',                                                                  // 11
  '// 有序树：子树从左到右有次序，交换后是另一棵树',                     // 12
  '// 无序树：子树之间没有次序要求，交换后还是同一棵树',                 // 13
];

/* ------------------------- 步骤帧（声明式） ------------------------- */
// tone: 每帧重设的结点颜色；show: 需要显示的标注
const FRAMES = [
  {
    cap: '这是一棵<b>一般树</b>：共 <b>8</b> 个结点，编号 A~H。注意它不是二叉树——A 有三个孩子。下面逐个讲清树的名词。',
    line: [0, 1],
    show: [],
  },
  {
    cap: '<b>根结点 A</b>：全树只有它没有双亲（前驱）。除根以外，每个结点<b>有且仅有一个</b>双亲。',
    line: [0, 1],
    show: [],
    tone: { A: C_ROOT },
  },
  {
    cap: '<b>结点的度 = 孩子个数</b>：A 有 3 个、B 有 3 个、C 有 1 个、D 有 0 个。度只看<b>直接</b>孩子，孙辈不算。',
    line: [4, 5],
    show: ['deg'],
  },
  {
    cap: '<b>树的度 = 各结点度的最大值 = 3</b>。所以这是一棵「三叉」树；若最大值是 2，就是二叉树。',
    line: [8],
    show: ['deg'],
    tone: { A: C_ROOT },
  },
  {
    cap: '度为 <b>0</b> 的结点叫<b>叶子结点</b>（E、F、G、H、D），度大于 <b>0</b> 的叫<b>分支结点</b>（A、B、C）。',
    line: [8],
    show: ['deg'],
    tone: { E: C_LEAF, F: C_LEAF, G: C_LEAF, H: C_LEAF, D: C_LEAF },
  },
  {
    cap: '<b>结点的层次</b>从根算起：根是第 <b>1</b> 层，它的孩子是第 2 层，孙辈是第 3 层。层次从 1 起，不是 0。',
    line: [9],
    show: ['level'],
  },
  {
    cap: '<b>树的高度（深度）= 最大层次 = 3</b>。高度和深度在树里数值相同，只是数的方向不同（高度自下往上、深度自上往下）。',
    line: [9],
    show: ['level', 'height'],
  },
  {
    cap: '<b>路径 A→B→E</b> 由 <b>2</b> 条边组成，所以<b>路径长度 = 2</b>（路径长度是边数，不是结点数）。A 是 E 的<b>祖先</b>，E 是 A 的<b>子孙</b>。',
    line: [1],
    show: ['level', 'path'],
    tone: { A: C_ROOT, B: C_ROOT, E: C_ROOT },
  },
  {
    cap: '互相之间：B 与 C 同双亲，是<b>兄弟</b>；E 与 H 双亲不同但同层，是<b>堂兄弟</b>。这些关系全靠双亲定，与左右无关。',
    line: [1],
    show: ['level', 'deg'],
    tone: { B: C_ROOT, C: C_ROOT },
  },
  {
    cap: '必背恒等式：<b>结点数 = 所有结点的度之和 + 1</b>。这里 3+3+1+0+0+0+0+0 = 7，再加根这一条「凭空多出来的 1」，正好 8。',
    line: [10],
    show: ['deg'],
  },
  {
    cap: '<b>有序树</b>：把 B 和 C 的次序对调，得到的是<b>另一棵</b>树；若题目说这是<b>无序树</b>，对调后仍是同一棵树。二叉树一定是有序树。',
    line: [12, 13],
    show: ['level'],
    tone: { B: C_ROOT, C: C_ROOT },
  },
  {
    cap: '一句话收尾：<b>度看孩子、层次看根、高度看最大层、路径长度看边数、结点数 = 度之和 + 1</b>。这五条覆盖了树这一节的全部客观题。',
    line: [],
    show: ['deg', 'level', 'height'],
  },
];

const STEPS = FRAMES.map((f) => ({ cap: f.cap, line: f.line }));

/* ------------------------- 挂载 ------------------------- */
export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0.6, 5.2, 14.4],
    target: [0, 0.7, 0],
    minDist: 8,
    maxDist: 28,
    maxPolarAngle: Math.PI * 0.49,
    label: 'GENERAL TREE · TERMS',
  });
  const p = host.p;
  host.scene.add(grid(28));

  /* --- 静态：树边（父 → 子） --- */
  NODES.forEach((n) => {
    if (n.p < 0) return;
    const par = NODES[n.p];
    host.scene.add(tube(
      [new THREE.Vector3(par.x, par.y, 0), new THREE.Vector3(n.x, n.y, 0)],
      C_EDGE, 0.032, { emissiveIntensity: 0.1 },
    ));
  });

  /* --- 静态：高亮路径 A→B→E（默认隐藏） --- */
  const pathTubes = [[0, 1], [1, 4]].map(([a, b]) => {
    const A = NODES[a];
    const B = NODES[b];
    const m = tube(
      [new THREE.Vector3(A.x, A.y, 0.02), new THREE.Vector3(B.x, B.y, 0.02)],
      C_PATH, 0.06, { emissiveIntensity: 0.45 },
    );
    m.visible = false;
    host.scene.add(m);
    return m;
  });

  /* --- 静态：8 个结点 --- */
  const nodes = NODES.map((n) => {
    const g = dataNode(n.v, C_NODE, {
      r: R, pos: [n.x, n.y, 0], textHeight: 0.6, valueColor: '#16202B',
    });
    host.scene.add(g);
    return g;
  });

  /* --- 静态：每个结点的「度」标注（默认隐藏） --- */
  const degLabels = NODES.map((n) => {
    const s = textSprite(`度 ${n.deg}`, { height: 0.4, color: p.text2 });
    s.position.set(n.x, n.y + R + 0.36, 0.36);
    s.visible = false;
    host.scene.add(s);
    return s;
  });

  /* --- 静态：三层层次标注（默认隐藏） --- */
  const levelLabels = LV.map((y, li) => {
    const s = textSprite(`第 ${li + 1} 层`, { height: 0.44, color: p.text3 });
    s.position.set(-6.1, y, 0.4);
    s.visible = false;
    host.scene.add(s);
    return s;
  });

  /* --- 静态：三条结论标注（默认隐藏） --- */
  const heightLabel = textSprite('树的高度 = 最大层次 = 3', { height: 0.46, color: p.accent, weight: 700 });
  heightLabel.position.set(4.6, -1.85, 0.4);
  heightLabel.visible = false;
  host.scene.add(heightLabel);

  const pathLabel = textSprite('A→B→E 路径长度 = 2（边数）', { height: 0.44, color: p.accent2, weight: 700 });
  pathLabel.position.set(-3.1, -1.95, 0.4);
  pathLabel.visible = false;
  host.scene.add(pathLabel);

  const headLabel = textSprite('一般树：一个双亲，可有多个孩子', { height: 0.46, color: p.text3 });
  headLabel.position.set(0, 3.45, 0.4);
  host.scene.add(headLabel);

  /* --- 声明式渲染：按帧 i 重设整棵树 --- */
  function renderAt(i) {
    const f = FRAMES[i];
    // 1) 全部复位
    nodes.forEach((g) => {
      g.ball.material.color.setHex(C_NODE);
      g.ball.material.emissive.setHex(0x000000);
      g.ball.material.emissiveIntensity = 0;
    });
    degLabels.forEach((s) => { s.visible = false; });
    levelLabels.forEach((s) => { s.visible = false; });
    pathTubes.forEach((m) => { m.visible = false; });
    heightLabel.visible = false;
    pathLabel.visible = false;

    // 2) 显示本帧要求的标注
    const show = f.show || [];
    if (show.includes('deg')) degLabels.forEach((s) => { s.visible = true; });
    if (show.includes('level')) levelLabels.forEach((s) => { s.visible = true; });
    if (show.includes('height')) heightLabel.visible = true;
    if (show.includes('path')) {
      pathTubes.forEach((m) => { m.visible = true; });
      pathLabel.visible = true;
    }

    // 3) 本帧高亮的结点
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

  host.hint('拖动旋转 · 滚轮缩放<br>度 = 孩子个数，与双亲个数无关<br>层次从根的第 1 层算起');
  host.code(CODE, { title: '树的结构定义与四条必背结论' });
  player = createPlayer(host, STEPS, { dwell: 3.0, onIndex: renderAt });
}
