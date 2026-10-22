// 5.6 平衡二叉树（AVL）—— 平衡因子 / 最小不平衡子树 / LL RR LR RL 四种旋转
// 11 步；左面板 = 当前树，右面板 = 旋转后；双旋转拆成「先转一次 → 变单旋型 → 再转」两步
import { Host2D, createPlayer2d, txt, svgEl, arrow, cell } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: 'AVL 树：平衡因子与四种旋转' });
  const p = host.p;
  const g = host.stage;

  host.hint(
    '四种失衡只认一件事：<b>新结点落在失衡结点的哪一格</b>。注意名字和方向是反的 —— <b>LL 要右旋、RR 要左旋</b>'
  );

  host.code(
    [
      '// AVL：任一结点左右子树高度差 |BF| ≤ 1',
      'int BF(AVLNode *T) {',
      '    return h(T->lchild) - h(T->rchild);',
      '}',
      '',
      '// 右单旋转（处理 LL）：左孩子上位，原根当它的右孩子',
      'AVLNode *R_Rotate(AVLNode *A) {',
      '    AVLNode *B = A->lchild;',
      '    A->lchild = B->rchild;   B->rchild = A;',
      '    return B;                // B 成为新的子树根',
      '}',
      '',
      '// 左单旋转（处理 RR）：右孩子上位，原根当它的左孩子',
      'AVLNode *L_Rotate(AVLNode *A) {',
      '    AVLNode *B = A->rchild;',
      '    A->rchild = B->lchild;   B->lchild = A;',
      '    return B;',
      '}',
      '',
      '// LR：先对左孩子左旋（变 LL），再对根右旋',
      '// RL：先对右孩子右旋（变 RR），再对根左旋',
      '// 只需修「最小不平衡子树」：从插入点往上第一个 |BF| = 2 的结点',
    ],
    { title: 'AVL 树的旋转（C++）' }
  );

  /* ---------------- 配色与常量 ---------------- */
  const R = 20;
  const EDGE = '#9AA9B8';
  const K = {
    idle: ['#F2F6FB', '#8FA8C4'],   // 普通结点
    rot: ['#DCE9FA', p.def],        // 旋转后的新根
    ins: ['#D8F0E2', p.memo],       // 新插入的结点
    bad: ['#FADBD8', p.warn],       // 失衡结点（|BF| = 2）
    mid: ['#FFEAD1', p.accent2],    // 双旋转时参与第一刀的两个结点
  };

  const lG = svgEl('g', {}, g);
  const aG = svgEl('g', {}, g);
  const rG = svgEl('g', {}, g);

  /* ---------------- 绘图助手 ---------------- */
  function clear(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function drawTree(holder, spec) {
    // 先画边再画结点，让圆压住线头
    (spec.links || []).forEach(([a, b]) => {
      const A = spec.nodes[a];
      const B = spec.nodes[b];
      const dx = B[0] - A[0];
      const dy = B[1] - A[1];
      const d = Math.hypot(dx, dy) || 1;
      const ux = dx / d;
      const uy = dy / d;
      svgEl('line', {
        x1: A[0] + ux * R, y1: A[1] + uy * R,
        x2: B[0] - ux * (R + 4), y2: B[1] - uy * (R + 4),
        stroke: EDGE, 'stroke-width': 1.8, 'stroke-linecap': 'round',
      }, holder);
    });
    Object.keys(spec.nodes).forEach((k) => {
      const [x, y] = spec.nodes[k];
      const [f, s] = K[(spec.hi && spec.hi[k]) || 'idle'] || K.idle;
      svgEl('circle', { cx: x, cy: y, r: R, fill: f, stroke: s, 'stroke-width': 1.9 }, holder);
      txt(holder, k, { x: x, y: y + 1, size: 15, fill: p.text1, weight: 700 });
      if (spec.bf && spec.bf[k] != null) {
        const v = spec.bf[k];
        const c = Math.abs(v) >= 2 ? p.warn : v === 0 ? p.text3 : p.accent2;
        txt(holder, (v > 0 ? '+' : '') + v, {
          x: x + R + 13, y: y - R + 2, size: 12, fill: c, weight: 700,
        });
      }
    });
  }

  function panel(holder, spec, title, tx) {
    if (!spec) return;
    drawTree(holder, spec);
    if (title) txt(holder, title, { x: tx, y: 34, size: 13, fill: p.text3, weight: 700, mono: false });
  }

  function notes(holder, lines, x) {
    clear(holder);
    lines.forEach((s, i) => {
      const t = typeof s === 'string' ? { t: s } : s;
      txt(holder, t.t, {
        x, y: 96 + i * 36, size: 14, fill: t.c || p.text2, weight: 600,
        anchor: 'start', mono: false,
      });
    });
  }

  function show(o) {
    clear(lG); clear(aG); clear(rG);
    panel(lG, o.left, o.lt === undefined ? '当前（失衡）' : o.lt, 206);
    panel(rG, o.right, o.rt === undefined ? '旋转后（平衡）' : o.rt, 700);
    if (o.arrow) {
      const c = o.arrowColor || p.accent2;
      arrow(aG, 400, 176, 556, 176, c, { width: 2.4, head: 12 });
      txt(aG, o.arrow, { x: 478, y: 148, size: 13, fill: c, weight: 700, mono: false });
    }
  }

  /* ---------------- 四种情形的树 ---------------- */
  // 旋转完统一长这样：20 为根、10 左、30 右
  function finalAt(dx, hi) {
    return {
      nodes: { 20: [220 + dx, 96], 10: [132 + dx, 172], 30: [308 + dx, 172] },
      links: [[20, 10], [20, 30]],
      bf: { 20: 0, 10: 0, 30: 0 },
      hi: hi || { 20: 'rot' },
    };
  }
  const FINAL = finalAt(480);

  const BAL = {
    nodes: { 20: [220, 96], 10: [132, 172], 30: [308, 172] },
    links: [[20, 10], [20, 30]],
    bf: { 20: 0, 10: 0, 30: 0 },
    hi: {},
  };

  // LL：插在 20 的左子树 → 一路向左连成斜链
  const LL_B = {
    nodes: { 30: [220, 96], 20: [132, 172], 10: [58, 248] },
    links: [[30, 20], [20, 10]],
    bf: { 30: 2, 20: 1, 10: 0 },
    hi: { 30: 'bad', 20: 'ins', 10: 'ins' },
  };

  // RR：插在 20 的右子树 → 一路向右连成斜链
  const RR_B = {
    nodes: { 10: [220, 96], 20: [308, 172], 30: [382, 248] },
    links: [[10, 20], [20, 30]],
    bf: { 10: -2, 20: -1, 30: 0 },
    hi: { 10: 'bad', 20: 'ins', 30: 'ins' },
  };

  // LR：20 是 10 的右孩子 → 先左旋 10 变成 LL
  const LR_B = {
    nodes: { 30: [230, 96], 10: [120, 172], 20: [185, 248] },
    links: [[30, 10], [10, 20]],
    bf: { 30: 2, 10: -1, 20: 0 },
    hi: { 30: 'bad', 20: 'ins' },
  };
  const LR_M = {
    nodes: { 30: [220, 96], 20: [132, 172], 10: [58, 248] },
    links: [[30, 20], [20, 10]],
    bf: { 30: 2, 20: 1, 10: 0 },
    hi: { 30: 'bad', 20: 'mid', 10: 'mid' },
  };

  // RL：20 是 30 的左孩子 → 先右旋 30 变成 RR
  const RL_B = {
    nodes: { 10: [190, 96], 30: [330, 172], 20: [238, 248] },
    links: [[10, 30], [30, 20]],
    bf: { 10: -2, 30: 1, 20: 0 },
    hi: { 10: 'bad', 20: 'ins' },
  };
  const RL_M = {
    nodes: { 10: [220, 96], 20: [308, 172], 30: [382, 248] },
    links: [[10, 20], [20, 30]],
    bf: { 10: -2, 20: -1, 30: 0 },
    hi: { 10: 'bad', 20: 'mid', 30: 'mid' },
  };

  /* ---------------- 判别表 ---------------- */
  function drawTable() {
    clear(lG); clear(aG); clear(rG);
    const cols = [
      { x: 128, w: 96, head: '类型' },
      { x: 232, w: 300, head: '新结点插在' },
      { x: 540, w: 330, head: '旋转动作' },
    ];
    const rows = [
      ['LL', '失衡结点的 左孩子的左子树', '右单旋转（左孩子上位）'],
      ['RR', '失衡结点的 右孩子的右子树', '左单旋转（右孩子上位）'],
      ['LR', '失衡结点的 左孩子的右子树', '先左旋左孩子 → 变 LL → 再右旋根'],
      ['RL', '失衡结点的 右孩子的左子树', '先右旋右孩子 → 变 RR → 再左旋根'],
    ];
    cols.forEach((c) => cell(lG, {
      x: c.x, y: 52, w: c.w, h: 34, text: c.head, fill: p.surface2,
      stroke: p.line2, color: p.text2, size: 13, weight: 700, mono: false,
    }));
    rows.forEach((row, i) => {
      row.forEach((s, j) => {
        const c = cols[j];
        cell(lG, {
          x: c.x, y: 90 + i * 46, w: c.w, h: 42, text: s, fill: '#FFFFFF',
          stroke: p.line, color: j === 0 ? p.warn : p.text2,
          size: 13, weight: j === 0 ? 700 : 600, mono: j !== 0,
        });
        if (j === 0) return;
      });
    });
  }

  /* ---------------- 11 步 ---------------- */
  const STEPS = [
    {
      cap: '<b>平衡因子 BF = 左子树高度 − 右子树高度</b>；AVL 树要求每个结点 |BF| ≤ 1',
      line: [0, 1, 2, 3],
      enter() {
        show({ left: BAL, lt: '平衡的 AVL 树（BF 全为 0）' });
        notes(rG, [
          { t: 'BF = 左子树高 − 右子树高', c: p.text2 },
          { t: 'BF = 0 或 ±1 → 平衡，合法', c: p.memo },
          { t: 'BF = ±2 → 失衡，必须旋转', c: p.warn },
          { t: '空树高度按 0 算', c: p.text3 },
        ], 540);
      },
    },
    {
      cap: '插入 10 后根 30 的左子树高 2、右子树空 → <b>BF = +2 失衡</b>；只要修<b>最小不平衡子树</b>',
      line: [21],
      enter() {
        show({ left: LL_B });
        notes(rG, [
          { t: 'BF(30) = 2 − 0 = +2  ← 失衡', c: p.warn },
          { t: 'BF(20) = 1 − 0 = +1', c: p.accent2 },
          { t: 'BF(10) = 0', c: p.text3 },
          { t: '从 10 往上第一个 ±2 就是 30', c: p.text2 },
        ], 520);
      },
    },
    {
      cap: 'LL 型：新结点在<b>左孩子的左子树</b> → <b>右单旋转</b>，把左孩子 20 提上来当根',
      line: [5, 6, 7, 8, 9, 10],
      enter() {
        show({ left: LL_B, right: FINAL, arrow: '右旋 30' });
      },
    },
    {
      cap: 'RR 型：新结点在<b>右孩子的右子树</b> —— 完全对称，<b>左单旋转</b>，右孩子上位',
      line: [12, 13, 14, 15, 16, 17],
      enter() {
        show({ left: RR_B, right: FINAL, arrow: '左旋 10' });
      },
    },
    {
      cap: 'LR 型：新结点在<b>左孩子的右子树</b>，一刀救不回来 —— 先对左孩子 10 <b>左旋</b>，变成 LL 型',
      line: [20],
      enter() {
        show({ left: LR_B, right: LR_M, arrow: '先左旋 10', arrowColor: p.def });
      },
    },
    {
      cap: '已经变成 LL 型了，再对根 30 <b>右旋</b> —— LR 就是「左旋 + 右旋」两刀',
      line: [20],
      enter() {
        show({ left: LR_M, lt: '先左旋后：已变 LL 型', right: FINAL, arrow: '再右旋 30' });
      },
    },
    {
      cap: 'RL 型：新结点在<b>右孩子的左子树</b> —— 先对右孩子 30 <b>右旋</b>，变成 RR 型',
      line: [21],
      enter() {
        show({ left: RL_B, right: RL_M, arrow: '先右旋 30', arrowColor: p.def });
      },
    },
    {
      cap: '再对根 10 <b>左旋</b> —— RL 就是「右旋 + 左旋」两刀',
      line: [21],
      enter() {
        show({ left: RL_M, lt: '先右旋后：已变 RR 型', right: FINAL, arrow: '再左旋 10' });
      },
    },
    {
      cap: '判别只看一件事：新结点落在失衡结点的<b>左左 / 左右 / 右右 / 右左</b>哪一格',
      line: [21],
      enter() {
        drawTable();
      },
    },
    {
      cap: '四种情况转完<b>形状一模一样</b>：20 当根、10 在左、30 在右 —— 因为<b>旋转不改变中序</b>',
      line: [5],
      enter() {
        show({ left: finalAt(0), lt: '四型旋转后的统一形状' });
        notes(rG, [
          { t: '中序：10 → 20 → 30 不变', c: p.memo },
          { t: '高度：3 → 2，BF 全回 0', c: p.def },
          { t: '旋转是把斜链「掰正」，不是重排', c: p.text2 },
        ], 520);
      },
    },
    {
      cap: '于是 AVL 高度 ≤ 1.44 log₂n，查找/插入/删除都是 <b>O(log n)</b>；插入最多一次旋转，删除要一路往上修',
      line: [0, 21],
      enter() {
        show({ left: BAL, lt: 'AVL 的代价与收益' });
        notes(rG, [
          { t: '查找  O(log n)   最好', c: p.memo },
          { t: '插入  最多 1 次旋转', c: p.def },
          { t: '删除  可能要 O(log n) 次', c: p.warn },
          { t: '对比：BST 退化后 O(n)', c: p.text2 },
        ], 520);
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.3 });
}
