// 5.7 哈夫曼编码与解码 —— 边标 0/1、顶部位带、沿树行走的光标、已输出字符
// 8 步：标 0/1 → 读编码表 → 编码 "dab" → 解码逐位走树 → 输出全部字符
import { Host2D, createPlayer2d, txt, svgEl, cell } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: '哈夫曼编码与解码' });
  const p = host.p;
  const g = host.stage;

  host.hint(
    '规则：<b>左分支记 0、右分支记 1</b>。编码 = 从根走到叶子路上读到的 0/1；解码反过来，<b>每走到一个叶子就输出该字符并回到根</b>'
  );

  host.code(
    [
      '// 编码：从根到叶，左 0 右 1',
      'void huffmanCode(Node* p, string path) {',
      '    if (!p) return;',
      '    if (!p->lchild && !p->rchild)  cout << p->ch << " : " << path;',
      '    huffmanCode(p->lchild, path + "0");',
      '    huffmanCode(p->rchild, path + "1");',
      '}',
      '',
      '// 解码：一位一位往下走，碰到叶子就输出并回到根',
      'Node* q = root;',
      'for (char b : bits) {',
      '    q = (b == \'0\') ? q->lchild : q->rchild;',
      '    if (!q->lchild && !q->rchild) { cout << q->ch; q = root; }',
      '}',
    ],
    { title: '哈夫曼编码与解码（C++）' }
  );

  /* ---------------- 配色 ---------------- */
  const R = 16;
  const EDGE = '#9AA9B8';
  const LEAF_F = '#EAF2FB';
  const LEAF_S = '#6E8FB5';
  const IN_F = '#F2F6FB';
  const IN_S = '#8FA8C4';

  /* ---------------- 树 ---------------- */
  const POS = {
    18: [240, 100],
    7: [160, 158],
    11: [320, 158],
    5: [265, 214],
    6: [375, 214],
    2: [320, 268],
    4: [430, 268],
  };
  const CH = { 7: 'a', 5: 'b', 2: 'c', 4: 'd' };
  const LINKS = [
    ['18', '7', '0'],
    ['18', '11', '1'],
    ['11', '5', '0'],
    ['11', '6', '1'],
    ['6', '2', '0'],
    ['6', '4', '1'],
  ];
  const ALL = ['18', '11', '7', '6', '5', '4', '2'];

  const T = {};
  ALL.forEach((k) => {
    const [x, y] = POS[k];
    const gg = svgEl('g', { opacity: 0 }, g);
    const c = svgEl(
      'circle',
      { cx: x, cy: y, r: R, fill: LEAF_F, stroke: LEAF_S, 'stroke-width': 1.8 },
      gg
    );
    txt(gg, k, { x, y: y + 1, size: 13, fill: p.text1, weight: 700 });
    if (CH[k]) txt(gg, CH[k], { x: x + 22, y: y + 1, size: 11.5, fill: p.text3, weight: 700, anchor: 'start' });
    T[k] = {
      g: gg,
      show(v) { gg.setAttribute('opacity', v ? 1 : 0); },
      paint(leaf) {
        c.setAttribute('fill', leaf ? LEAF_F : IN_F);
        c.setAttribute('stroke', leaf ? LEAF_S : IN_S);
      },
    };
  });

  const E = {};
  const LBL = {};
  LINKS.forEach(([a, b, bit]) => {
    const A = POS[a];
    const B = POS[b];
    const gg = svgEl('g', { opacity: 0 }, g);
    const dx = B[0] - A[0];
    const dy = B[1] - A[1];
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    svgEl('line', {
      x1: A[0] + ux * R, y1: A[1] + uy * R,
      x2: B[0] - ux * (R + 3), y2: B[1] - uy * (R + 3),
      stroke: EDGE, 'stroke-width': 1.8, 'stroke-linecap': 'round',
    }, gg);
    E[`${a}-${b}`] = { g: gg, show(v) { gg.setAttribute('opacity', v ? 1 : 0); } };
    // 边上的 0/1 标签，沿垂直方向让开 11px
    const lg = svgEl('g', { opacity: 0 }, g);
    txt(lg, bit, {
      x: (A[0] + B[0]) / 2 - uy * 11,
      y: (A[1] + B[1]) / 2 + ux * 11,
      size: 12, fill: p.accent2, weight: 700,
    });
    LBL[`${a}-${b}`] = {
      g: lg,
      show(v) { lg.setAttribute('opacity', v ? 1 : 0); },
      hot(on) { lg.setAttribute('opacity', on ? 1 : 0.25); },
    };
  });

  /* ---------------- 光标 ---------------- */
  const cur = svgEl('circle', { cx: POS[18][0], cy: POS[18][1], r: 6, fill: p.accent, opacity: 0 }, g);
  function curSet(key) {
    cur.setAttribute('cx', POS[key][0]);
    cur.setAttribute('cy', POS[key][1]);
  }
  function curGo(key, dur) {
    const x0 = +cur.getAttribute('cx');
    const y0 = +cur.getAttribute('cy');
    const [x1, y1] = POS[key];
    host.tween(0, 1, dur ?? 0.42, (u) => {
      cur.setAttribute('cx', (x0 + (x1 - x0) * u).toFixed(2));
      cur.setAttribute('cy', (y0 + (y1 - y0) * u).toFixed(2));
    });
  }

  /* ---------------- 顶部位带 ---------------- */
  const BITS = ['1', '1', '1', '0', '1', '0'];
  const tape = BITS.map((b, i) => {
    const c = cell(g, {
      x: 40 + i * 40, y: 12, w: 34, h: 30,
      text: b, size: 15, fill: '#FFFFFF', stroke: p.line2, sw: 1.2,
    });
    c.setOpacity(0);
    return c;
  });

  function tapeShow(n) {
    tape.forEach((c, i) => c.setOpacity(i < n ? 1 : 0));
  }
  function tapeReset() {
    tape.forEach((c) => { c.setOpacity(0); c.setFill('#FFFFFF'); c.setStroke(p.line2, 1.2); });
  }
  function tapeHot(i) {
    tape.forEach((c, k) => {
      if (k === i) { c.setFill('#FFEAD1'); c.setStroke(p.accent2, 2.4); }
      else { c.setFill('#FFFFFF'); c.setStroke(p.line2, 1.2); }
    });
  }

  /* ---------------- 右侧编码表 ---------------- */
  txt(g, '编码表', { x: 520, y: 72, size: 11.5, fill: p.text3, anchor: 'start', mono: false });
  const ROWS = [
    ['a', '0'],
    ['b', '10'],
    ['c', '110'],
    ['d', '111'],
  ];
  const tbl = ROWS.map(([ch, code], i) => {
    const y = 92 + i * 32;
    const gg = svgEl('g', { opacity: 0 }, g);
    cell(gg, { x: 520, y, w: 34, h: 26, text: ch, size: 13, fill: '#FFFFFF', stroke: p.line2, sw: 1.2 });
    txt(gg, code, { x: 568, y: y + 13, size: 13, fill: p.text1, weight: 700, anchor: 'start' });
    return gg;
  });

  /* ---------------- 右侧已输出 ---------------- */
  txt(g, '已输出', { x: 520, y: 224, size: 11.5, fill: p.text3, anchor: 'start', mono: false });
  const OUT = ['d', 'a', 'b'];
  const outc = OUT.map((ch, i) => {
    const c = cell(g, {
      x: 520 + i * 54, y: 236, w: 44, h: 28,
      text: ch, size: 14, fill: '#D8F0E2', stroke: p.memo, sw: 1.4,
    });
    c.setOpacity(0);
    return c;
  });
  function outShow(n) {
    outc.forEach((c, i) => c.setOpacity(i < n ? 1 : 0));
  }

  /* ---------------- 底部状态行 ---------------- */
  let footT = null;
  function foot(s, color) {
    if (footT) { footT.remove(); footT = null; }
    if (!s) return;
    footT = txt(g, s, { x: 480, y: 306, size: 13, fill: color || p.text2, weight: 600 });
  }

  /* ---------------- 复位 ---------------- */
  function resetAll() {
    host.clearTweens();
    ALL.forEach((k) => { T[k].show(false); T[k].paint(!!CH[k]); });
    Object.keys(E).forEach((k) => E[k].show(false));
    Object.keys(LBL).forEach((k) => LBL[k].show(false));
    cur.setAttribute('opacity', 0);
    curSet('18');
    tapeReset();
    tbl.forEach((gg) => gg.setAttribute('opacity', 0));
    outShow(0);
    foot('');
  }

  function showTree(withLabel) {
    ALL.forEach((k) => { T[k].show(true); T[k].paint(!!CH[k]); });
    Object.keys(E).forEach((k) => E[k].show(true));
    if (withLabel) Object.keys(LBL).forEach((k) => LBL[k].show(true));
  }

  /* ---------------- 8 步 ---------------- */
  const STEPS = [
    {
      cap: '先给每条边标方向：<b>左 0、右 1</b>。因为四个字符全在叶子上，从根到叶的路径互不为前缀——这就是前缀码的来源',
      line: [0],
      enter() {
        resetAll();
        showTree(true);
        foot('左 0、右 1：编码就是「根到叶」的路径', p.def);
      },
    },
    {
      cap: '沿着路径读出来：<b>a = 0、b = 10、c = 110、d = 111</b>。右侧编码表逐行出现——权值大的 a 只有 1 位，权值小的 c、d 要 3 位',
      line: [1, 2, 3, 4, 5, 6],
      enter() {
        resetAll();
        showTree(true);
        tbl.forEach((gg, i) => host.after(0.22 * i, () => gg.setAttribute('opacity', 1)));
        foot('码长 1 / 2 / 3 / 3，权值大的码短', p.accent2);
      },
    },
    {
      cap: '把电文 <b>d a b</b> 编码：111 + 0 + 10 = <b>111010</b>，共 6 位。定长编码同样这 3 个字符要 6 位，但整篇电文越长、哈夫曼越省',
      line: [0],
      enter() {
        resetAll();
        showTree(true);
        tbl.forEach((gg) => gg.setAttribute('opacity', 1));
        tape.forEach((c, i) => host.after(0.16 * i, () => c.setOpacity(1)));
        outc.forEach((c, i) => host.after(0.2 + 0.24 * i, () => c.setOpacity(1)));
        foot('d → 111　a → 0　b → 10　⇒　111010', p.def);
      },
    },
    {
      cap: '现在只看位带、不看原电文，把 <b>111010</b> 解回去。光标回到根，从左往右读：<b>读到 0 往左，读到 1 往右</b>',
      line: [9],
      enter() {
        resetAll();
        showTree(true);
        tapeShow(6);
        tapeHot(0);
        cur.setAttribute('opacity', 1);
        curSet('18');
        foot('光标在根，准备读第 1 位', p.accent);
      },
    },
    {
      cap: '第 1、2 位都是 <b>1</b>：根 → 11 → 6，光标一路往右下走。此时停在 <b>非叶结点</b>，所以还不能输出任何字符',
      line: [10, 11],
      enter() {
        resetAll();
        showTree(true);
        tapeShow(6);
        cur.setAttribute('opacity', 1);
        curSet('18');
        tapeHot(0);
        host.after(0.15, () => curGo('11', 0.4));
        host.after(0.62, () => { tapeHot(1); curGo('6', 0.4); });
        foot('111 的前两位走完：停在内部结点 6', p.text2);
      },
    },
    {
      cap: '第 3 位还是 <b>1</b> → 走到叶子 <b>d</b>，输出 d，光标 <b>立刻回到根</b>。这一步是解码的全部精髓：到叶子就断开，不可能切错',
      line: [11, 12],
      enter() {
        resetAll();
        showTree(true);
        tapeShow(6);
        cur.setAttribute('opacity', 1);
        curSet('6');
        tapeHot(2);
        host.after(0.2, () => curGo('4', 0.4));
        host.after(0.7, () => outShow(1));
        host.after(1.15, () => curSet('18'));
        foot('111 → 叶子 d，输出 d，回根', p.memo);
      },
    },
    {
      cap: '第 4 位是 <b>0</b> → 一步就落到叶子 <b>a</b>，输出 a。注意这里不会歧义：<code>0</code> 不可能是 <code>10</code> 或 <code>110</code> 的开头',
      line: [12],
      enter() {
        resetAll();
        showTree(true);
        tapeShow(6);
        cur.setAttribute('opacity', 1);
        curSet('18');
        tapeHot(3);
        host.after(0.2, () => curGo('7', 0.4));
        host.after(0.7, () => outShow(2));
        host.after(1.15, () => curSet('18'));
        foot('0 → 叶子 a，输出 a，回根', p.memo);
      },
    },
    {
      cap: '最后两位 <b>1 0</b> → 走到叶子 <b>b</b>，输出 b。6 位读完，得到 <b>dab</b>，与原电文完全一致——<b>全程没有任何分隔符</b>',
      line: [12, 13],
      enter() {
        resetAll();
        showTree(true);
        tapeShow(6);
        cur.setAttribute('opacity', 1);
        curSet('18');
        tapeHot(4);
        host.after(0.15, () => curGo('11', 0.35));
        host.after(0.6, () => { tapeHot(5); curGo('5', 0.35); });
        host.after(1.05, () => outShow(3));
        foot('111010 → d a b：前缀码可无分隔符唯一解码', p.memo);
      },
    },
  ];

  resetAll();
  createPlayer2d(host, STEPS, { dwell: 3.2 });
}
