/**
 * animhtml/huffman-prop.js —— 一棵哈夫曼树长出来，四条性质自己就露出来了
 * 对应 5.7 §2/§6。左边每合一次就把父结点「盖」上去，右边四条性质逐条点亮。
 */
import {
  HostAH, createPlayerAH, box_, chip, card, strip, conn,
  pulse, stamp, stagger, appear,
} from './_runtime.js';

const W = 960;
const H = 340;

/* 结点几何：cx 是中心横坐标 */
const N = {
  root: { cx: 240, y: 22 },
  a: { cx: 110, y: 84 },
  i11: { cx: 300, y: 84 },
  b: { cx: 220, y: 146 },
  i6: { cx: 380, y: 146 },
  c: { cx: 330, y: 208 },
  d: { cx: 450, y: 208 },
};
const BW = 58, BH = 32;

const box_leaf = (host, n, text, sub, tone) =>
  box_(host.stage, { x: n.cx - BW / 2, y: n.y, w: BW, h: BH, text, sub, tone, size: 15 });

const edge = (host, p, ch, tone = 'ghost') =>
  conn(host.stage, { x1: p.cx, y1: p.y + BH, x2: ch.cx, y2: ch.y, tone });

const PROPS = [
  { no: '①', title: '结点数 2n − 1', line: 'n = 4 个叶子 ⇒ 2×4 − 1 = 7 个结点' },
  { no: '②', title: '没有度为 1 的结点', line: '每次拿两棵当孩子 ⇒ 度只能是 0 或 2' },
  { no: '③', title: '父权 = 两子权之和', line: '6 = 2 + 4，11 = 5 + 6，18 = 7 + 11' },
  { no: '④', title: '权小 ⇒ 深度大 ⇒ 码长', line: 'c、d 在深度 3（码长 3）；a 只在深度 1' },
];

/** m: 已合并次数；hi: 本轮高亮的叶子与父结点 */
function draw(host, m, hi = []) {
  host.reset();
  const on = (k) => hi.includes(k);

  /* 四条叶子（边先画，结点压在上面） */
  const leaves = [
    { k: 'a', n: N.a, t: 'a', s: 'w=7' },
    { k: 'b', n: N.b, t: 'b', s: 'w=5' },
    { k: 'c', n: N.c, t: 'c', s: 'w=2' },
    { k: 'd', n: N.d, t: 'd', s: 'w=4' },
  ];

  /* 已出现的内部结点 */
  const inners = [];
  if (m >= 1) inners.push({ k: 'i6', n: N.i6, t: '6' });
  if (m >= 2) inners.push({ k: 'i11', n: N.i11, t: '11' });
  if (m >= 3) inners.push({ k: 'root', n: N.root, t: '18' });

  /* 连线 */
  if (m >= 3) { edge(host, N.root, N.a, on('a') ? 'accent' : 'ghost'); edge(host, N.root, N.i11, on('i11') ? 'accent' : 'ghost'); }
  if (m >= 2) { edge(host, N.i11, N.b, on('b') ? 'accent' : 'ghost'); edge(host, N.i11, N.i6, on('i6') ? 'accent' : 'ghost'); }
  if (m >= 1) { edge(host, N.i6, N.c, on('c') ? 'accent' : 'ghost'); edge(host, N.i6, N.d, on('d') ? 'accent' : 'ghost'); }

  /* 叶子 */
  leaves.forEach((lf) => {
    const b = box_leaf(host, lf.n, lf.t, lf.s, on(lf.k) ? 'ok' : 'memo');
    if (on(lf.k)) pulse(b, { delay: 40 });
  });

  /* 内部结点：最新那个盖章 */
  inners.forEach((nd, idx) => {
    const newest = idx === inners.length - 1;
    const b = box_(host.stage, {
      x: nd.n.cx - BW / 2, y: nd.n.y, w: BW, h: BH,
      text: nd.t, sub: '和', tone: newest ? 'warn' : 'accent', size: 15,
    });
    if (newest && on(nd.k)) { stamp(b, { delay: 220, deg: 0 }); pulse(b, { delay: 640 }); }
  });

  /* 右侧 */
  if (m >= 3) {
    const cards = PROPS.map((p, k) => {
      const c = card(host.stage, {
        x: 496, y: 22 + k * 68, w: 434, h: 62,
        no: p.no, title: p.title, body: [p.line], tone: 'accent', size: 11,
      });
      c.style.padding = '9px 12px 8px';
      const hd = c.querySelector('.ah-card__head');
      if (hd) hd.style.marginBottom = '4px';
      return c;
    });
    stagger(cards, { delay: 180, step: 110, y: 12 });
  } else {
    const c = card(host.stage, {
      x: 496, y: 60, w: 434, h: 140, no: '规则', title: '每次取最小的两棵',
      body: ['从森林里挑权最小的两棵树，', '合成一棵新树，新权 = 两者之和。', '重复 n − 1 次，只剩一棵 —— 就是根。'],
      tone: 'ghost', size: 11.5,
    });
    appear(c, { x: 14, delay: 100 });
  }
}

export function mount(node) {
  const host = new HostAH(node, { w: W, h: H, label: '哈夫曼 · 构造与性质' });

  const note = (text, tone) => {
    const s = strip(host.stage, { x: 30, y: 256, w: 440, h: 32, text, tone, size: 12 });
    appear(s, { y: 8, delay: 80 });
  };

  const steps = [
    {
      cap: '四个叶子，权 7 / 5 / 2 / 4。哈夫曼只做一件事：每次挑最小的两个合起来。',
      enter() {
        draw(host, 0);
        note('先只有叶子，森林里 4 棵树。', 'def');
      },
    },
    {
      cap: 'c(2) 与 d(4) 最小 ⇒ 合成 6。森林剩 3 棵。',
      enter() {
        draw(host, 1, ['c', 'd', 'i6']);
        note('合并 2 + 4 = 6。这棵新树回到森林里，权记 6。', 'accent');
      },
    },
    {
      cap: '5 与 6 最小 ⇒ 合成 11。森林剩 2 棵。',
      enter() {
        draw(host, 2, ['b', 'i6', 'i11']);
        note('合并 5 + 6 = 11。注意被用的不是单个字符，而是一整棵子树。', 'accent');
      },
    },
    {
      cap: '7 与 11 ⇒ 根 18。4 个叶子长成 7 个结点。',
      enter() {
        draw(host, 3, ['a', 'i11', 'root']);
        note('合并 7 + 11 = 18。合并了 3 次，正好 n − 1。', 'ok');
      },
    },
    {
      cap: '盯着这棵树，四条性质一眼就能读出来。',
      enter() {
        draw(host, 3, []);
        note('四条性质都是「合并」这一个动作的副作用 —— 不用背。', 'ok');
      },
    },
  ];

  createPlayerAH(host, steps, { dwell: 3.2 });
}
