/**
 * 3D 演示：二叉树的四种遍历（第 5 章 树与二叉树）
 * 一棵 7 结点的完全二叉树（编号 1~7）：
 *          1
 *        /   \
 *       2     3
 *      / \   / \
 *     4   5 6   7
 * 依次演示 先序(NLR) / 中序(LNR) / 后序(LRN) / 层序(逐层)：
 * 每一步按访问次序点亮结点（已访问=浅绿、当前=琥珀且抬起），
 * 底部输出槽从左到右实时填出「访问序列」。
 * 回退时按步骤声明式重放整棵树的着色与输出，保证任意时刻状态一致。
 */
import {
  THREE, SceneHost, grid, dataNode, dataCell, tube,
  textSprite, createPlayer, glow,
} from './_runtime.js';

/* ------------------------- 布局常量 ------------------------- */
const LV_Y = [2.35, 0.85, -0.65];   // 三层结点的 y
const R = 0.62;                      // 结点半径
const OUT_Y = -2.15;                 // 输出槽所在高度
const OUT_GAP = 0.78;                // 输出槽水平间距

// 结点：v 值，x/y 世界坐标，p 父结点下标（-1 为根）
const NODES = [
  { v: 1, x: 0.00, y: LV_Y[0], p: -1 },
  { v: 2, x: -2.10, y: LV_Y[1], p: 0 },
  { v: 3, x: 2.10, y: LV_Y[1], p: 0 },
  { v: 4, x: -3.20, y: LV_Y[2], p: 1 },
  { v: 5, x: -1.05, y: LV_Y[2], p: 1 },
  { v: 6, x: 1.05, y: LV_Y[2], p: 2 },
  { v: 7, x: 3.20, y: LV_Y[2], p: 2 },
];

/* ------------------------- 浅色语义配色 ------------------------- */
const C_NODE = 0xA9C9F0;   // 未访问结点（浅蓝）
const C_DONE = 0x9FE0B8;   // 已访问结点（浅绿）
const C_CUR = 0xFFC061;    // 当前访问结点（琥珀）
const C_EDGE = 0xBFCEDD;   // 树边（浅灰蓝）
const C_SLOT = 0xE1E7EE;   // 输出空槽
const C_FILL = 0xBCE9CE;   // 输出已填

/* ------------------------- 四种遍历序列（存结点下标） ------------------------- */
// 下标 i 对应结点值 i+1；序列即「被访问的先后顺序」
const ORDERS = [
  { short: '先序', full: '先序遍历 (NLR：根 → 左 → 右)', seq: [0, 1, 3, 4, 2, 5, 6] },
  { short: '中序', full: '中序遍历 (LNR：左 → 根 → 右)', seq: [3, 1, 4, 0, 5, 2, 6] },
  { short: '后序', full: '后序遍历 (LRN：左 → 右 → 根)', seq: [3, 4, 1, 5, 6, 2, 0] },
  { short: '层序', full: '层序遍历 (逐层、从左到右)', seq: [0, 1, 2, 3, 4, 5, 6] },
];
const ORDER_DESC = [
  '先访问<b>根结点</b>，再递归遍历<b>左子树</b>，最后递归遍历<b>右子树</b>。',
  '先递归遍历<b>左子树</b>，再访问<b>根结点</b>，最后递归遍历<b>右子树</b>。',
  '先递归遍历<b>左子树</b>，再递归遍历<b>右子树</b>，最后访问<b>根结点</b>。',
  '借助<b>队列</b>从根开始，逐层、每层从左到右依次访问（广度优先 BFS）。',
];

/* -------------------------------- 代码步进面板 -------------------------------- */
// 行号 0 起，供 step.line 引用；mode：0 先序、1 中序、2 后序
const CODE_BT = [
  '// 二叉树遍历：先序 / 中序 / 后序 / 层序',
  'typedef struct Node { int v; struct Node *l, *r; } Node;',
  'void traverse(Node* t, int mode) {   // 0 先序 1 中序 2 后序',
  '    if (!t) return;',
  '    if (mode == 0) visit(t);          // 先序：先访问根',
  '    traverse(t->l, mode);             // 递归左子树',
  '    if (mode == 1) visit(t);          // 中序：根在中间',
  '    traverse(t->r, mode);             // 递归右子树',
  '    if (mode == 2) visit(t);          // 后序：最后访问根',
  '}',
  'void levelOrder(Node* t) {           // 层序：队列逐层访问',
  '    Node* q[100]; int h = 0, tl = 0;  // h 队头，tl 队尾',
  '    if (t) q[tl++] = t;               // 根入队',
  '    while (h < tl) {',
  '        Node* p = q[h++];             // 出队',
  '        visit(p);                     // 访问当前结点',
  '        if (p->l) q[tl++] = p->l;     // 左孩子入队',
  '        if (p->r) q[tl++] = p->r;     // 右孩子入队',
  '    }',
  '}',
];

// 每种遍历对应的代码行：引领帧 / 首次访问 / 后续访问
const ORDER_LINES = [
  { intro: [2, 4], first: [2, 3, 4], visit: 4 },
  { intro: [2, 6], first: [2, 3, 6], visit: 6 },
  { intro: [2, 8], first: [2, 3, 8], visit: 8 },
  { intro: [10, 11, 12], first: [12, 13, 14, 15], visit: 15 },
];

/* ------------------------- 由遍历序列生成步骤帧 ------------------------- */
// 每帧：short 当前遍历名；name 显示名；seq+k 表示已访问前缀；cap 字幕
const FRAMES = [
  { short: null, cap: '这棵二叉树共 <b>7</b> 个结点，编号 1~7。下面依次演示四种遍历，注意结点<b>被访问的先后次序</b>。', line: [0, 1] },
];
ORDERS.forEach((o, oi) => {
  FRAMES.push({
    short: o.short,
    cap: `<b>${o.full}</b>：${ORDER_DESC[oi]}`,
    line: ORDER_LINES[oi].intro,
  });
  o.seq.forEach((idx, k) => {
    const vals = o.seq.slice(0, k + 1).map((x) => NODES[x].v);
    FRAMES.push({
      short: o.short,
      seq: o.seq,
      k,
      cap: `${o.short}：访问结点 <b>${NODES[idx].v}</b>，访问序列 = <b>${vals.join(' → ')}</b>`,
      line: k === 0 ? ORDER_LINES[oi].first : ORDER_LINES[oi].visit,
    });
  });
});
const STEPS = FRAMES.map((f) => ({ cap: f.cap, line: f.line }));

/* ------------------------- 挂载 ------------------------- */
export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0.4, 4.6, 12.4],
    target: [0, 0.55, 0],
    minDist: 7,
    maxDist: 26,
    maxPolarAngle: Math.PI * 0.49,
    label: 'BINARY TREE · TRAVERSAL',
  });
  const p = host.p;
  host.scene.add(grid(24));

  /* --- 静态：树边（父 → 子），用细管表现 --- */
  NODES.forEach((n) => {
    if (n.p < 0) return;
    const par = NODES[n.p];
    const a = new THREE.Vector3(par.x, par.y, 0);
    const b = new THREE.Vector3(n.x, n.y, 0);
    host.scene.add(tube([a, b], C_EDGE, 0.035, { emissiveIntensity: 0.1 }));
  });

  /* --- 静态：三层层次标注 --- */
  LV_Y.forEach((y, li) => {
    const lb = textSprite(`第 ${li + 1} 层`, { height: 0.42, color: p.text3 });
    lb.position.set(-4.7, y, 0.4);
    host.scene.add(lb);
  });

  /* --- 静态：7 个结点（保持常驻，仅改色/位移） --- */
  const nodes = NODES.map((n) => {
    const g = dataNode(String(n.v), C_NODE, {
      r: R, pos: [n.x, n.y, 0], textHeight: 0.62, valueColor: '#16202B',
    });
    host.scene.add(g);
    return g;
  });

  /* --- 静态：底部输出槽（下标 0..6） --- */
  const outs = [];
  for (let k = 0; k < 7; k++) {
    const c = dataCell('', C_SLOT, {
      w: 0.62, h: 0.62, d: 0.4, textHeight: 0.5, name: String(k), nameHeight: 0.4,
      valueColor: '#16202B',
    });
    c.position.set((k - 3) * OUT_GAP, OUT_Y, 0);
    host.scene.add(c);
    outs.push(c);
  }

  /* --- 顶部标题与图例（随步骤原地改字） --- */
  const orderSprite = textSprite('遍历方式：请选择', { height: 0.56, color: p.text1, weight: 700 });
  orderSprite.position.set(0, 3.62, 0.5);
  host.scene.add(orderSprite);

  const legend = textSprite('先序=根左右 · 中序=左根右 · 后序=左右根 · 层序=逐层', {
    height: 0.4, color: p.text3,
  });
  legend.position.set(0, 3.05, 0.5);
  host.scene.add(legend);

  const outTitle = textSprite('访问序列（按被访问的先后顺序）', { height: 0.44, color: p.text2 });
  outTitle.position.set(0, -1.55, 0.4);
  host.scene.add(outTitle);

  /* --- 声明式渲染：根据帧 i 重设整棵树与输出 --- */
  let cur = -1;   // 当前被访问结点下标（用于逐帧呼吸高亮）
  function renderAt(i) {
    const f = FRAMES[i];
    cur = -1;
    // 复位结点
    nodes.forEach((g, k) => {
      g.ball.material.color.setHex(C_NODE);
      g.ball.material.emissive.setHex(0x000000);
      g.ball.material.emissiveIntensity = 0;
      g.position.y = NODES[k].y;
    });
    // 清空输出槽
    outs.forEach((c) => {
      c.value.setText('');
      c.face.material.color.setHex(C_SLOT);
      c.face.material.emissiveIntensity = 0;
    });
    orderSprite.setText('遍历方式：' + (f.short ? f.short + '遍历' : '请选择'));

    if (!f.seq) return;               // 引导帧 / 引领帧：不点亮结点
    const seq = f.seq;
    for (let j = 0; j <= f.k; j++) {
      const idx = seq[j];
      const g = nodes[idx];
      if (j < f.k) {                  // 之前的结点：浅绿
        g.ball.material.color.setHex(C_DONE);
        glow(g.ball, C_DONE, 0.35);
      } else {                        // 当前结点：琥珀并抬起
        g.ball.material.color.setHex(C_CUR);
        glow(g.ball, C_CUR, 0.6);
        g.position.y = NODES[idx].y + 0.35;
        cur = idx;
      }
      // 填出输出
      const c = outs[j];
      c.value.setText(String(NODES[idx].v));
      c.face.material.color.setHex(C_FILL);
      glow(c.face, C_FILL, 0.35);
    }
  }

  // 当前结点做轻微呼吸高亮（不影响状态一致性）
  host.onTick((t) => {
    if (cur < 0) return;
    nodes[cur].ball.material.emissiveIntensity = 0.55 + 0.35 * Math.sin(t * 6);
  });

  host.hint('拖动旋转 · 滚轮缩放<br>先序/中序/后序 = 深度优先（递归）<br>层序 = 广度优先（队列）');
  host.code(CODE_BT, { title: '二叉树遍历（递归 + 层序队列）' });
  createPlayer(host, STEPS, { dwell: 2.2, onIndex: renderAt });
}
