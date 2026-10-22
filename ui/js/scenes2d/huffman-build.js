// 5.7 哈夫曼树的构造 —— 每轮取森林中最小的两棵合并，直到只剩一棵
// 10 步：左上「森林池」逐轮收缩、下方树逐轮生长、右上角实时累加「非叶结点权值和」
import { Host2D, createPlayer2d, txt, svgEl, cell } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: '哈夫曼树的构造' });
  const p = host.p;
  const g = host.stage;

  host.hint(
    '叶子权值 <b>a:7&nbsp;&nbsp;b:5&nbsp;&nbsp;c:2&nbsp;&nbsp;d:4</b>。规则只有一句：<b>每轮把森林中最小的两棵树合并</b>，新根权值 = 两者之和'
  );

  host.code(
    [
      '// 哈夫曼树：使 WPL = Σ(叶子权值 × 路径长度) 最小的二叉树',
      '// 本例叶子权值   a:7   b:5   c:2   d:4',
      '',
      '// ① 先把 n 个权值各看成一棵只有一个结点的树，组成森林',
      'while (森林中树的个数 > 1) {',
      '    x = 森林中权值最小的树;',
      '    y = 森林中权值次小的树;',
      '    z = new Node(weight = x.weight + y.weight);',
      '    z->lchild = x;  z->rchild = y;   // 左右可交换 → 哈夫曼树不唯一',
      '    从森林中删去 x、y，并把 z 加入森林;',
      '}',
      '// 剩下的唯一一棵树就是哈夫曼树',
      '',
      '// ② 两条必考性质',
      '//   WPL = 所有「非叶结点」权值之和（叶子每被合并一次就向上走一层）',
      '//   4 个字符定长编码要 ⌈log₂4⌉ = 2 位 → WPL = 2 × 18 = 36 > 35',
    ],
    { title: '哈夫曼树的构造（C++）' }
  );

  /* ---------------- 配色 ---------------- */
  const R = 17;
  const EDGE = '#9AA9B8';
  const BASE_FILL = '#F2F6FB';
  const BASE_STROKE = '#8FA8C4';
  const WARM = '#FFEAD1';
  const GREEN = '#D8F0E2';
  const BLUE = '#DCE9FA';
  const RED = '#FADBD8';
  const LEAF_F = '#EAF2FB';
  const LEAF_S = '#6E8FB5';

  const KIND = {
    idle: { f: BASE_FILL, s: BASE_STROKE },
    leaf: { f: LEAF_F, s: LEAF_S },
    def: { f: BLUE, s: p.def },
    accent2: { f: WARM, s: p.accent2 },
    warn: { f: RED, s: p.warn },
    memo: { f: GREEN, s: p.memo },
  };

  /* ---------------- 坐标：位置一次给定，合并只做淡入，不重排 ---------------- */
  const POS = {
    18: [470, 88],
    7: [380, 146],
    11: [560, 146],
    5: [500, 204],
    6: [620, 204],
    2: [560, 262],
    4: [680, 262],
  };
  const CH = { 7: 'a', 5: 'b', 2: 'c', 4: 'd' };
  const LINKS = [
    ['18', '7'], ['18', '11'],
    ['11', '5'], ['11', '6'],
    ['6', '2'], ['6', '4'],
  ];
  const ALL = ['18', '11', '7', '6', '5', '4', '2'];

  /* ---------------- 树的结点与边 ---------------- */
  function mkNode(key) {
    const [x, y] = POS[key];
    const gg = svgEl('g', { opacity: 0 }, g);
    const c = svgEl(
      'circle',
      { cx: x, cy: y, r: R, fill: LEAF_F, stroke: LEAF_S, 'stroke-width': 1.8 },
      gg
    );
    const t = txt(gg, key, { x, y: y + 1, size: 14, fill: p.text1, weight: 700 });
    if (CH[key]) txt(gg, CH[key], { x: x + 24, y: y + 1, size: 12, fill: p.text3, weight: 700, anchor: 'start' });
    return {
      g: gg,
      c,
      show(v) { gg.setAttribute('opacity', v ? 1 : 0); },
      paint(kind) {
        const k = KIND[kind] || KIND.idle;
        c.setAttribute('fill', k.f);
        c.setAttribute('stroke', k.s);
      },
      bump() {
        host.tween(0, 1, 0.4, (u) => {
          c.setAttribute('r', (R * (1 + 0.22 * Math.sin(Math.PI * u))).toFixed(2));
        }, { onDone: () => c.setAttribute('r', R) });
      },
    };
  }

  function mkEdge(a, b) {
    const A = POS[a];
    const B = POS[b];
    const gg = svgEl('g', { opacity: 0 }, g);
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    const ln = svgEl('line', {
      x1: A[0] + ux * R, y1: A[1] + uy * R,
      x2: B[0] - ux * (R + 3), y2: B[1] - uy * (R + 3),
      stroke: EDGE, 'stroke-width': 1.8, 'stroke-linecap': 'round',
    }, gg);
    return {
      g: gg,
      set(v) { gg.setAttribute('opacity', v ? 1 : 0); },
      color(c) { ln.setAttribute('stroke', c); },
      width(w) { ln.setAttribute('stroke-width', w); },
    };
  }

  const T = {};
  Object.keys(POS).forEach((k) => { T[k] = mkNode(k); });
  const E = {};
  LINKS.forEach(([a, b]) => { E[`${a}-${b}`] = mkEdge(a, b); });

  /* ---------------- 森林池 ---------------- */
  const POOL_Y = 24;
  const POOL_W = 46;
  const POOL_H = 32;
  const POOL_GAP = 6;
  const POOL_X0 = 26;
  const POOL = {};
  ['2', '4', '5', '7', '6', '11', '18'].forEach((k) => {
    const c = cell(g, {
      x: POOL_X0, y: POOL_Y, w: POOL_W, h: POOL_H, rx: 7,
      text: k, size: 14, fill: BASE_FILL, stroke: BASE_STROKE, sw: 1.5,
    });
    c.setOpacity(0);
    POOL[k] = c;
  });

  txt(g, '森林：每轮取权值最小的两棵合并', {
    x: 240, y: 40, size: 11.5, fill: p.text3, anchor: 'start', mono: false,
  });

  function setPool(keys) {
    Object.keys(POOL).forEach((k) => POOL[k].setOpacity(0));
    keys.forEach((k, i) => {
      const c = POOL[k];
      c.setOpacity(1);
      const nx = POOL_X0 + i * (POOL_W + POOL_GAP);
      const sx = c.ox;
      if (Math.abs(sx - nx) < 0.5) return;
      host.tween(0, 1, 0.32, (u) => c.move(sx + (nx - sx) * u, POOL_Y));
    });
  }

  function mark(keys) {
    keys.forEach((k) => {
      POOL[k].setFill(WARM);
      POOL[k].setStroke(p.accent2, 2.4);
    });
  }

  /* ---------------- 右上角：非叶结点权值和 ---------------- */
  txt(g, '非叶结点权值和', { x: 700, y: 16, size: 11, fill: p.text3, anchor: 'start', mono: false });
  let wplT = txt(g, '0', { x: 700, y: 42, size: 20, fill: p.text2, weight: 700, anchor: 'start' });
  function setWpl(v, hot) {
    if (wplT) wplT.remove();
    wplT = txt(g, String(v), {
      x: 700, y: 42, size: 20,
      fill: hot ? p.accent2 : p.text2, weight: 700, anchor: 'start',
    });
  }

  /* ---------------- 底部状态行 ---------------- */
  const footG = svgEl('g', {}, g);
  let footT = null;
  function foot(s, color) {
    if (footT) { footT.remove(); footT = null; }
    if (!s) return;
    footT = txt(footG, s, { x: 480, y: 306, size: 13, fill: color || p.text2, weight: 600 });
  }

  /* ---------------- 「左右可交换」标注 ---------------- */
  const swapG = svgEl('g', { opacity: 0 }, g);
  txt(swapG, '⇄ 左右可换', { x: 470, y: 124, size: 11.5, fill: p.text3, weight: 500, mono: false });

  /* ---------------- 复位 ---------------- */
  function resetAll() {
    host.clearTweens();
    ALL.forEach((k) => { T[k].show(false); T[k].paint('idle'); });
    Object.keys(E).forEach((k) => { E[k].set(false); E[k].color(EDGE); E[k].width(1.8); });
    Object.keys(POOL).forEach((k) => {
      POOL[k].setOpacity(0);
      POOL[k].setFill(BASE_FILL);
      POOL[k].setStroke(BASE_STROKE, 1.5);
      POOL[k].move(POOL_X0, POOL_Y);
    });
    swapG.setAttribute('opacity', 0);
    foot('');
    setWpl(0, false);
  }

  /** 整棵树都在：叶子用 leafKind，内部结点用 innerKind */
  function showTree(leafKind, innerKind) {
    ALL.forEach((k) => {
      T[k].show(true);
      T[k].paint(CH[k] ? leafKind : innerKind);
    });
    Object.keys(E).forEach((k) => E[k].set(true));
  }

  /** 只显示指定结点与边（局部生长的中间态） */
  function showPart(nodes, edges, kinds) {
    nodes.forEach((k) => { T[k].show(true); T[k].paint((kinds && kinds[k]) || (CH[k] ? 'leaf' : 'idle')); });
    edges.forEach((k) => E[k].set(true));
  }

  /* ---------------- 10 步 ---------------- */
  const STEPS = [
    {
      cap: '<b>WPL</b>（带权路径长度）= Σ 叶子权值 × 它的路径长度。哈夫曼树是所有形态里 <b>WPL 最小</b>的那棵',
      line: [0, 1, 3],
      enter() {
        resetAll();
        setPool(['2', '4', '5', '7']);
        foot('四个字符 ↑ 各是一棵单结点树，先组成森林', p.def);
      },
    },
    {
      cap: '第一轮：森林里最小的是 <b>2</b> 和 <b>4</b>（c 和 d），合并成一棵新树，新根权值 = 2 + 4 = <b>6</b>',
      line: [4, 5, 6, 7, 8],
      enter() {
        resetAll();
        setPool(['2', '4', '5', '7']);
        mark(['2', '4']);
        foot('取最小的两个：2 和 4 → 合成 6', p.accent2);
      },
    },
    {
      cap: '6 放回森林，森林变成 <b>{5, 6, 7}</b>。2 和 4 <b>已经离开森林</b>—— 它们成了 6 的两个孩子',
      line: [9],
      enter() {
        resetAll();
        showPart(['2', '4', '6'], ['6-2', '6-4']);
        T['6'].paint('memo');
        T['6'].bump();
        setPool(['5', '6', '7']);
        mark(['6']);
        setWpl(6, true);
        foot('新内部结点 6 出现：非叶权值和 = 6', p.memo);
      },
    },
    {
      cap: '第二轮：森林 {5, 6, 7} 里最小的是 <b>5</b> 和 <b>6</b>—— 刚造出来的树也要参与比较，合并成 <b>11</b>',
      line: [4, 5, 6, 7],
      enter() {
        resetAll();
        showPart(['2', '4', '5', '6'], ['6-2', '6-4']);
        setPool(['5', '6', '7']);
        mark(['5', '6']);
        setWpl(6, false);
        foot('取 5 和 6 → 合成 11', p.accent2);
      },
    },
    {
      cap: '11 入森林，森林只剩 <b>{7, 11}</b>。树已经有两层，可 a(7) 还孤零零地待在森林里',
      line: [9],
      enter() {
        resetAll();
        showPart(['2', '4', '5', '6', '11'], ['6-2', '6-4', '11-5', '11-6']);
        T['11'].paint('memo');
        T['11'].bump();
        setPool(['7', '11']);
        mark(['11']);
        setWpl(17, true);
        foot('非叶权值和 = 6 + 11 = 17', p.memo);
      },
    },
    {
      cap: '第三轮：只剩 <b>7</b> 和 <b>11</b>，合并成 <b>18</b>—— 这棵就是整棵哈夫曼树的根',
      line: [4, 5, 6, 7],
      enter() {
        resetAll();
        showPart(['2', '4', '5', '6', '7', '11'], ['6-2', '6-4', '11-5', '11-6']);
        setPool(['7', '11']);
        mark(['7', '11']);
        setWpl(17, false);
        foot('取 7 和 11 → 合成 18', p.accent2);
      },
    },
    {
      cap: '森林只剩一棵树 → <b>构造结束</b>。全程只合并了 <b>3</b> 次，一个叶子的合并次数就是它的路径长度',
      line: [9, 11],
      enter() {
        resetAll();
        showTree('leaf', 'idle');
        T['18'].paint('memo');
        T['18'].bump();
        setPool(['18']);
        mark(['18']);
        setWpl(35, true);
        foot('非叶权值和 = 6 + 11 + 18 = 35', p.memo);
      },
    },
    {
      cap: '看形状：权值最大的 a(7) 直接挂在根下，<b>路径长度 1</b>；权值最小的 c(2) 被压到最底层，<b>路径长度 3</b>',
      line: [0],
      enter() {
        resetAll();
        showTree('leaf', 'idle');
        T['7'].paint('accent2');
        T['2'].paint('warn');
        T['4'].paint('warn');
        E['18-7'].color(p.accent2); E['18-7'].width(2.8);
        E['18-11'].color(p.warn); E['18-11'].width(2.2);
        E['11-6'].color(p.warn); E['11-6'].width(2.2);
        E['6-2'].color(p.warn); E['6-2'].width(2.2);
        setPool(['18']);
        setWpl(35, false);
        foot('a 走 1 步、c 走 3 步：权值大的放上面，总代价才小', p.accent2);
      },
    },
    {
      cap: 'WPL 有两条算法，结果必须相同：<b>叶子法</b> Σ 权值 × 路径长度；<b>结点法</b> Σ 非叶结点权值。结点法只需把 6、11、18 加起来',
      line: [14],
      enter() {
        resetAll();
        showTree('leaf', 'accent2');
        T['18'].bump();
        setPool(['18']);
        setWpl(35, true);
        foot('叶子法 7×1 + 5×2 + 2×3 + 4×3 = 35 ＝ 结点法 6 + 11 + 18', p.accent2);
      },
    },
    {
      cap: '与定长编码比：4 个字符至少要 ⌈log₂4⌉ = 2 位，WPL = 2 × 18 = <b>36</b> &gt; 35。左右孩子交换后 WPL 仍是 35 → <b>哈夫曼树不唯一，WPL 唯一</b>',
      line: [15, 8],
      enter() {
        resetAll();
        showTree('leaf', 'def');
        setPool(['18']);
        setWpl(35, true);
        swapG.setAttribute('opacity', 1);
        foot('定长 2 位 = 36　哈夫曼 = 35　→ 每个字符省 1 位', p.def);
      },
    },
  ];

  resetAll();
  createPlayer2d(host, STEPS, { dwell: 3.4 });
}
