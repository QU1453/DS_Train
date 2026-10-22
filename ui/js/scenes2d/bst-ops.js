// 5.6 二叉排序树（BST）—— 查找 / 插入 / 删除三种情形 / 退化
// 13 步；整棵树位置固定，删除用「复制前驱 + 隐藏结点」表现，不重排，便于对照
import { Host2D, createPlayer2d, txt, svgEl } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: '二叉排序树的查找、插入与删除' });
  const p = host.p;
  const g = host.stage;

  host.hint(
    '只有一条规矩：<b>左子树全部 &lt; 根，右子树全部 &gt; 根</b>。于是<b>中序遍历一定递增</b>，查找时每比较一次就砍掉一整棵子树'
  );

  host.code(
    [
      '// 二叉排序树（BST）：左 < 根 < 右，中序遍历必然递增',
      'typedef struct BSTNode {',
      '    int key;',
      '    struct BSTNode *lchild, *rchild;',
      '} BSTNode, *BSTree;',
      '',
      '// 查找：每比较一次砍掉一整棵子树，O(h)',
      'while (T && key != T->key)',
      '    T = (key < T->key) ? T->lchild : T->rchild;',
      '// T == NULL → 查找失败',
      '',
      '// 插入：走到空指针就挂上（空位即插入位）',
      'if (!T) T = new BSTNode{key, NULL, NULL};',
      'else if (key < T->key) Insert(T->lchild, key);',
      'else if (key > T->key) Insert(T->rchild, key);',
      '// key 已存在 → 插入失败，不重复插',
      '',
      '// 删除（三种情形）',
      '//   叶子 / 只有一个孩子 → 直接摘掉或用孩子顶替',
      '//   两个孩子 → 用中序前驱（左子树最大）替换，再删前驱',
    ],
    { title: '二叉排序树（C++）' }
  );

  /* ---------------- 常量与坐标 ---------------- */
  const R = 18;
  const EDGE = '#9AA9B8';
  const BASE_FILL = '#F2F6FB';
  const BASE_STROKE = '#8FA8C4';
  const KIND = {
    idle: { f: BASE_FILL, s: BASE_STROKE, t: null },
    def: { f: '#DCE9FA', s: p.def, t: null },
    accent2: { f: '#FFEAD1', s: p.accent2, t: null },
    warn: { f: '#FADBD8', s: p.warn, t: null },
    memo: { f: '#D8F0E2', s: p.memo, t: null },
  };

  // 8 个结点按中序编号排 x：20 30 40 45 50 60 70 80
  const POS = {
    20: [88, 190],
    30: [194, 118],
    40: [300, 190],
    45: [406, 262],
    50: [512, 46],
    60: [618, 190],
    70: [724, 118],
    80: [830, 190],
  };
  const LINKS = [
    ['50', '30'], ['50', '70'],
    ['30', '20'], ['30', '40'],
    ['70', '60'], ['70', '80'],
    ['40', '45'],
  ];

  /* ---------------- 绘图助手 ---------------- */
  function mkNode(key) {
    const [x, y] = POS[key];
    const gg = svgEl('g', {}, g);
    const c = svgEl(
      'circle',
      { cx: x, cy: y, r: R, fill: BASE_FILL, stroke: BASE_STROKE, 'stroke-width': 1.8 },
      gg
    );
    const t = txt(gg, key, { x: x, y: y + 1, size: 14, fill: p.text1, weight: 700 });
    return {
      g: gg, c, t, key, x, y,
      paint(kind) {
        const k = KIND[kind] || KIND.idle;
        c.setAttribute('fill', k.f);
        c.setAttribute('stroke', k.s);
        t.setAttribute('fill', p.text1);
      },
      reset() {
        this.paint('idle');
        c.setAttribute('r', R);
        t.setAttribute('y', y + 1);
      },
      show(v) { gg.setAttribute('opacity', v ? 1 : 0); },
      setText(s) { t.textContent = s; },
      bump() {
        const r0 = R;
        host.tween(0, 1, 0.35, (u) => {
          const k = 1 + 0.22 * Math.sin(Math.PI * u);
          c.setAttribute('r', (r0 * k).toFixed(2));
          t.setAttribute('y', (y + 1 + 1.2 * Math.sin(Math.PI * u)).toFixed(2));
        }, { onDone: () => { c.setAttribute('r', r0); t.setAttribute('y', y + 1); } });
      },
    };
  }

  function mkEdge(a, b) {
    const A = POS[a];
    const B = POS[b];
    const gg = svgEl('g', {}, g);
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    const x1 = A[0] + ux * R;
    const y1 = A[1] + uy * R;
    const x2 = B[0] - ux * (R + 4);
    const y2 = B[1] - uy * (R + 4);
    const ln = svgEl(
      'line',
      { x1, y1, x2, y2, stroke: EDGE, 'stroke-width': 1.8, 'stroke-linecap': 'round' },
      gg
    );
    return {
      g: gg,
      set(on) { gg.setAttribute('opacity', on ? 1 : 0); },
      color(c) { ln.setAttribute('stroke', c); },
      width(w) { ln.setAttribute('stroke-width', w); },
    };
  }

  const N = {};
  Object.keys(POS).forEach((k) => { N[k] = mkNode(k); });
  const E = {};
  LINKS.forEach(([a, b]) => { E[`${a}-${b}`] = mkEdge(a, b); });

  // 「空位」虚线圈：查找失败的位置，也是插入位置
  const slotG = svgEl('g', { opacity: 0 }, g);
  svgEl('circle', {
    cx: 406, cy: 262, r: R,
    fill: 'none', stroke: p.warn, 'stroke-width': 1.6, 'stroke-dasharray': '5 4',
  }, slotG);
  txt(slotG, '空', { x: 406, y: 263, size: 13, fill: p.warn, weight: 600 });

  // 底部状态行
  const footG = svgEl('g', {}, g);
  let footT = null;
  function setFoot(s, color) {
    if (footT) footT.remove();
    footT = txt(footG, s, { x: 480, y: 302, size: 13, fill: color || p.text2, weight: 600 });
  }

  function hl(key, kind) { N[key].paint(kind); }

  function pathColor(keys, color) {
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      const e = E[`${a}-${b}`] || E[`${b}-${a}`];
      if (e) { e.set(true); e.color(color); e.width(2.6); }
    }
  }

  function resetAll() {
    host.clearTweens();
    Object.keys(N).forEach((k) => { N[k].reset(); N[k].show(true); });
    N['50'].setText('50');
    N['45'].setText('45');
    N['45'].show(false);
    Object.keys(E).forEach((k) => { E[k].set(true); E[k].color(EDGE); E[k].width(1.8); });
    E['40-45'].set(false);
    slotG.setAttribute('opacity', 0);
    setFoot('');
  }

  /* ---------------- 13 步 ---------------- */
  const STEPS = [
    {
      cap: '<b>二叉排序树</b>（二叉搜索树）只有一条规矩：左子树所有结点小于根，右子树所有结点大于根',
      line: [0],
      enter() {
        resetAll();
        hl('50', 'def');
        setFoot('50 是根：左边都小于 50，右边都大于 50', p.def);
      },
    },
    {
      cap: '由定义立刻得到一条<b>更好用的推论</b>：对这棵树做中序遍历，序列<b>必然严格递增</b>',
      line: [0],
      enter() {
        resetAll();
        const order = ['20', '30', '40', '50', '60', '70', '80'];
        order.forEach((k, i) => host.after(0.18 * i, () => N[k].paint('accent2')));
        setFoot('中序：20 30 40 50 60 70 80 —— 递增', p.accent2);
      },
    },
    {
      cap: '查找 60：比 50 大就<b>只走右</b>，比 70 小就<b>只走左</b> —— 每一步都扔掉一整棵子树',
      line: [7, 8, 9],
      enter() {
        resetAll();
        pathColor(['50', '70', '60'], p.def);
        hl('50', 'def'); hl('70', 'def');
        hl('60', 'memo');
        N['60'].bump();
        setFoot('50 → 右 → 70 → 左 → 60，命中（3 次比较）', p.memo);
      },
    },
    {
      cap: '查找 45：50 → 左 → 30 → 右 → 40 → 右 → <b>空</b>，查找<b>失败</b>',
      line: [7, 9, 10],
      enter() {
        resetAll();
        pathColor(['50', '30', '40'], p.warn);
        hl('50', 'warn'); hl('30', 'warn'); hl('40', 'warn');
        slotG.setAttribute('opacity', 1);
        setFoot('走到空指针 → 45 不在树中', p.warn);
      },
    },
    {
      cap: '关键一步：<b>查找失败的那个空位，正是插入位置</b>。把 45 挂上去就完事',
      line: [11, 12, 13],
      enter() {
        resetAll();
        pathColor(['50', '30', '40', '45'], p.accent2);
        hl('40', 'accent2');
        N['45'].show(true);
        N['45'].paint('accent2');
        N['45'].bump();
        setFoot('插入只在叶子上发生：45 成为 40 的右孩子', p.accent2);
      },
    },
    {
      cap: '插入不破坏任何已有结构，所以中序依然递增：20 30 40 <b>45</b> 50 60 70 80',
      line: [0],
      enter() {
        resetAll();
        N['45'].show(true);
        E['40-45'].set(true);
        const order = ['20', '30', '40', '45', '50', '60', '70', '80'];
        order.forEach((k, i) => host.after(0.14 * i, () => N[k].paint('memo')));
        setFoot('中序：20 30 40 45 50 60 70 80 —— 仍然递增', p.memo);
      },
    },
    {
      cap: '删除情形一：<b>叶子结点</b> 80 直接摘掉，谁也不受影响',
      line: [17, 18],
      enter() {
        resetAll();
        N['45'].show(true);
        E['40-45'].set(true);
        hl('80', 'warn');
        N['80'].bump();
        host.after(0.55, () => {
          N['80'].show(false);
          E['70-80'].set(false);
        });
        setFoot('80 是叶子 → 直接删除', p.warn);
      },
    },
    {
      cap: '删除情形二：<b>只有一个孩子</b>的结点，让它的孩子直接顶替位置（图中 40 只有右孩子 45）',
      line: [18],
      enter() {
        resetAll();
        N['45'].show(true);
        E['40-45'].set(true);
        hl('40', 'warn'); hl('45', 'memo');
        E['30-40'].color(p.warn);
        E['40-45'].color(p.memo);
        setFoot('40 只有一个孩子 45 → 45 顶替 40', p.memo);
      },
    },
    {
      cap: '删除情形三：<b>有两个孩子</b>的 50 不能直接摘 —— 得先找<b>中序前驱</b>顶替它',
      line: [19],
      enter() {
        resetAll();
        N['45'].show(true);
        E['40-45'].set(true);
        hl('50', 'warn');
        hl('30', 'accent2'); hl('40', 'accent2'); hl('45', 'accent2');
        E['50-30'].color(p.accent2); E['50-30'].width(2.6);
        E['30-40'].color(p.accent2); E['30-40'].width(2.6);
        E['40-45'].color(p.accent2); E['40-45'].width(2.6);
        setFoot('中序前驱 = 左子树里最大的 = 一路向右到底 = 45', p.accent2);
      },
    },
    {
      cap: '把 45 <b>复制</b>到根结点，再删掉原来的 45 —— 它一定是叶子或只有一个孩子，于是回到前两种情形',
      line: [19],
      enter() {
        resetAll();
        N['45'].show(true);
        E['40-45'].set(true);
        N['50'].setText('45');
        hl('50', 'memo');
        host.after(0.5, () => {
          N['45'].show(false);
          E['40-45'].set(false);
        });
        setFoot('根变成 45，原 45 结点被摘掉', p.memo);
      },
    },
    {
      cap: '删完检查：中序 20 30 40 <b>45</b> 60 70 80 依然递增 —— BST 性质必须保住',
      line: [0],
      enter() {
        resetAll();
        N['50'].setText('45');
        N['80'].show(false);
        E['70-80'].set(false);
        N['45'].show(false);
        E['40-45'].set(false);
        ['20', '30', '40', '60', '70'].forEach((k) => hl(k, 'memo'));
        hl('50', 'accent2');
        setFoot('中序：20 30 40 45 60 70 80 —— 删除后仍有序', p.memo);
      },
    },
    {
      cap: '看代价：查找长度就是<b>比较次数</b>。8 个结点的这棵树，成功 ASL = (1×1 + 2×2 + 3×4 + 4×1) / 8 ≈ <b>2.63</b>',
      line: [7],
      enter() {
        resetAll();
        N['45'].show(true);
        E['40-45'].set(true);
        Object.keys(N).forEach((k) => hl(k, 'def'));
        setFoot('ASL = 21/8 ≈ 2.63，接近 log₂8 = 3，比顺序查找的 (n+1)/2 = 4.5 好得多', p.def);
      },
    },
    {
      cap: '但换成<b>有序序列</b> 20 30 40 … 逐个插入，BST 会退化成<b>单支树</b>，查找变回 O(n) —— 这就是平衡二叉树要解决的问题',
      line: [7],
      enter() {
        resetAll();
        const keep = ['50', '30', '20'];
        Object.keys(N).forEach((k) => { if (keep.indexOf(k) < 0) N[k].show(false); });
        Object.keys(E).forEach((k) => { if (k !== '50-30' && k !== '30-20') E[k].set(false); });
        keep.forEach((k) => hl(k, 'warn'));
        setFoot('单支树：ASL = (n + 1)/2，与顺序查找一样差', p.warn);
      },
    },
  ];

  resetAll();
  createPlayer2d(host, STEPS, { dwell: 3.3 });
}
