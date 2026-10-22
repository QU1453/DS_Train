/**
 * animhtml/huffman-kary.js —— k 叉哈夫曼：先补虚叶，再合并
 * 对应 5.7 §7。左边是「森林池子」逐轮缩水，右边是 r = (n−1) mod (k−1) 的现场推导。
 */
import {
  HostAH, createPlayerAH, box_, chip, card, strip,
  pulse, stamp,
} from './_runtime.js';

const W = 960;
const H = 312;

const ROW_Y = [44, 120, 196];
const RH = 34, RW = 54, PITCH = 68, X0 = 120;

/** 一行池子：items = [{t, s, tone, fresh}] */
function row(host, r, items, label) {
  const y = ROW_Y[r];
  chip(host.stage, { x: 22, y: y + 6, text: label, tone: 'ghost', mono: false, size: 11 });
  items.forEach((it, k) => {
    const b = box_(host.stage, {
      x: X0 + k * PITCH, y, w: RW, h: RH,
      text: it.t, sub: it.s, tone: it.tone || 'memo', size: 16,
    });
    if (it.fresh) { stamp(b, { delay: 220, deg: 0 }); pulse(b, { delay: 660 }); }
  });
}

function draw(host, st) {
  host.reset();
  const { pool, r1 = false, r2 = false, virt = false, body = [] } = st;

  row(host, 0, pool, virt ? '叶子 + 虚叶' : '叶子');
  if (r1) row(host, 1, [{ t: '6', s: '新', tone: 'accent', fresh: true }, { t: '5', s: 'b' }, { t: '7', s: 'a' }], '第 1 轮 0+2+4');
  if (r2) row(host, 2, [{ t: '18', s: '根', tone: 'ok', fresh: true }], '第 2 轮 5+6+7');

  card(host.stage, {
    x: 486, y: 30, w: 450, h: 186, no: '公式', title: 'k 叉哈夫曼：先补齐，再合并',
    body, tone: 'def', size: 11.5,
  });
}

const L1 = 'n = 4（真实叶子），k = 3（每次合并 3 个）';
const L2 = 'r = (n − 1) mod (k − 1) = 3 mod 2 = 1';
const L3 = 'r ≠ 0 ⇒ 先补 k − 1 − r = 1 个权为 0 的虚叶 ⇒ n′ = 5';
const L4 = '合并次数 = (n′ − 1) / (k − 1) = 4 / 2 = 2';
const L5 = '结点总数 = (n′k − 1) / (k − 1) = 14 / 2 = 7';

const LEAVES = [
  { t: '2', s: 'c' },
  { t: '4', s: 'd' },
  { t: '5', s: 'b' },
  { t: '7', s: 'a' },
];

export function mount(node) {
  const host = new HostAH(node, { w: W, h: H, label: '哈夫曼 · k 叉' });

  const note = (text, tone) => {
    const s = strip(host.stage, { x: 30, y: 240, w: 900, h: 32, text, tone, size: 12.5 });
    pulse(s, { delay: 400, dur: 380 });
  };

  const steps = [
    {
      cap: '四个叶子、三叉树。一次要合 3 个，但 4 不是「3、1、3、1…」的节奏。',
      enter() {
        draw(host, { pool: LEAVES, body: [L1, 'k = 3 ⇒ 每个内部结点必须有 3 个孩子'] });
        note('4 个叶子，若直接合并：先拿 3 个，剩 1 个孤儿 —— 度为 1 的结点，非法。', 'warn');
      },
    },
    {
      cap: '先算缺口 r = (n−1) mod (k−1) = 3 mod 2 = <b>1</b>。',
      enter() {
        draw(host, { pool: LEAVES, body: [L1, 'k = 3 ⇒ 每个内部结点必须有 3 个孩子', L2] });
        note('r 就是「凑不满」的那个余数。r = 0 说明恰好铺平，不用补。', 'def');
      },
    },
    {
      cap: 'r = 1 ≠ 0 ⇒ 补 k − 1 − r = <b>1</b> 个虚叶（权 0），池子变成 5 个。',
      enter() {
        draw(host, {
          pool: [{ t: '0', s: '虚', tone: 'warn', fresh: true }, ...LEAVES],
          virt: true, body: [L1, 'k = 3 ⇒ 每个内部结点必须有 3 个孩子', L2, L3],
        });
        note('虚叶只占位置、不带权：0 不影响任何 WPL，却把 n 补成了能整除的形状。', 'accent');
      },
    },
    {
      cap: '第 1 轮：0 + 2 + 4 ⇒ 6。池子剩 6 / 5 / 7。',
      enter() {
        draw(host, {
          pool: [{ t: '0', s: '虚', tone: 'warn' }, ...LEAVES],
          virt: true, r1: true, body: [L1, 'k = 3 ⇒ 每个内部结点必须有 3 个孩子', L2, L3, L4],
        });
        note('每轮都挑最小的 3 个 —— 虚叶权 0，必然第一个被吃掉。', 'accent');
      },
    },
    {
      cap: '第 2 轮：5 + 6 + 7 ⇒ 18，只剩一棵。结点 7 个，合并 2 次。',
      enter() {
        draw(host, {
          pool: [{ t: '0', s: '虚', tone: 'warn' }, ...LEAVES],
          virt: true, r1: true, r2: true, body: [L1, 'k = 3 ⇒ 每个内部结点必须有 3 个孩子', L2, L3, L4, L5],
        });
        note('4 个真实叶子 + 1 个虚叶 + 2 个内部结点 = 7 个结点，与公式一致。', 'ok');
      },
    },
  ];

  createPlayerAH(host, steps, { dwell: 3.4 });
}
