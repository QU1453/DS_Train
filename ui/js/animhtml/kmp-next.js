/**
 * animhtml/kmp-next.js —— next[j] 只有三档取值
 * 对应 4.3 §3，例题 t = "abcac" → next = −1 0 0 0 1。
 *
 * 把「最长相等前后缀」画成 t[0] 与 t[3] 的同色对照 + 两条虚引线，
 * 让 next[4] = 1 成为一个能看见的对齐，而不是记住的结论。
 */
import {
  HostAH, createPlayerAH, box_, chip, card, strip,
  paint, appear, stagger, pulse, stamp,
} from './_runtime.js';

const W = 960;
const H = 300;

const T = 'abcac'.split('');
const NEXT = [-1, 0, 0, 0, 1];

const X0 = 250;
const PITCH = 70;
const BW = 64;
const TY = 84;
const NY = 164;

/** upto: next 已算出到哪一位；cur: 当前 j；hi: 需要同色对照的下标 */
function draw(host, { upto = -1, cur = -1, hi = [], prefix = false } = {}) {
  host.reset();

  const tBox = T.map((ch, k) => box_(host.stage, {
    x: X0 + k * PITCH, y: TY, w: BW, h: 64, text: ch, sub: String(k), size: 24,
  }));
  hi.forEach((k) => paint(tBox[k], 'accent'));
  if (cur >= 0 && hi.length === 0) paint(tBox[cur], 'key');

  T.forEach((_, k) => {
    const done = k <= upto;
    const b = box_(host.stage, {
      x: X0 + k * PITCH, y: NY, w: BW, h: 42,
      text: done ? String(NEXT[k]) : '?',
      tone: done ? (k === 0 ? 'key' : 'ok') : 'ghost',
      size: 18, cls: 'ah-next',
    });
    if (k === cur && done) pulse(b, { delay: 120 });
  });

  chip(host.stage, { x: 214, y: TY + 22, text: 't', tone: 'ghost', size: 12 });
  chip(host.stage, { x: 190, y: NY + 12, text: 'next', tone: 'ghost', mono: false, size: 11 });

  if (prefix) {
    const a = chip(host.stage, { x: X0 + 6, y: TY - 34, text: '前缀 a', tone: 'accent', size: 11.5 });
    const b = chip(host.stage, { x: X0 + 3 * PITCH + 6, y: TY - 34, text: '后缀 a', tone: 'accent', size: 11.5 });
    appear(a, { delay: 60, y: 6 });
    appear(b, { delay: 160, y: 6 });
  }
  return tBox;
}

export function mount(node) {
  const host = new HostAH(node, { w: W, h: H, label: 'next 数组' });

  /** 右侧常驻口诀 / 末步换成三档卡片 */
  const motto = () => chip(host.stage, {
    x: 640, y: 96, text: 'next[j] = 最长相等前后缀的长度',
    tone: 'ghost', mono: false, size: 11.5,
  });

  const steps = [
    {
      cap: 'next 只跟模式串自己有关。先摆出 t，下面留空等填。',
      enter() {
        draw(host, {});
        motto();
      },
    },
    {
      cap: '第 1 位是<b>规定</b>：<b>next[0] = −1</b>，用来标记「模式串已经退到头」。',
      enter() {
        draw(host, { upto: 0, cur: 0 });
        motto();
        const t = strip(host.stage, {
          x: 250, y: 226, w: 680, h: 34,
          text: 'next[0] = −1 是人为约定的哨兵，不是算出来的。',
          tone: 'key', size: 12.5,
        });
        appear(t, { y: 8, delay: 120 });
      },
    },
    {
      cap: '前缀换成 <b>b</b>、<b>bc</b>… 后缀永远对不上 ⇒ 中间三位全是 <b>0</b>。',
      enter() {
        draw(host, { upto: 3 });
        motto();
        const boxes = [...host.stage.querySelectorAll('.ah-next')].slice(1, 4);
        stagger(boxes, { delay: 120, step: 120, y: 10 });
        const t = strip(host.stage, {
          x: 250, y: 226, w: 680, h: 34,
          text: 't[0..j−1] 没有相等的真前缀与真后缀 ⇒ next[j] = 0。',
          tone: 'def', size: 12.5,
        });
        appear(t, { y: 8, delay: 200 });
      },
    },
    {
      cap: 'j = 4：t[0..3] = "abca"，<b>前缀 a == 后缀 a</b>，长度 1 ⇒ <b>next[4] = 1</b>。',
      enter() {
        draw(host, { upto: 4, cur: 4, hi: [0, 3], prefix: true });
        motto();
        const t = strip(host.stage, {
          x: 250, y: 226, w: 680, h: 34,
          text: '相等前后缀长度 k = 1 ⇒ next[4] = 1：失配时 j 退到 1，而不是退回 0。',
          tone: 'accent', size: 12.5,
        });
        appear(t, { y: 8, delay: 220 });
        const b = host.stage.querySelectorAll('.ah-next')[4];
        if (b) stamp(b, { delay: 420, deg: 0 });
      },
    },
    {
      cap: '三档收齐：<b>j=0 规定 −1</b>；<b>无相等前后缀取 0</b>；<b>有长度 k 取 k</b>。',
      enter() {
        draw(host, { upto: 4 });
        const c = card(host.stage, {
          x: 628, y: 64, w: 300, h: 146, no: 'RULE', title: 'next[j] 只有三档',
          body: [
            '① j = 0 ⇒ next = −1（规定）',
            '② 无相等前后缀 ⇒ 0',
            '③ 有长度 k 的相等前后缀 ⇒ k',
          ],
          tone: 'accent', size: 12,
        });
        appear(c, { x: 16, y: 0, delay: 100 });
        const t = strip(host.stage, {
          x: 250, y: 226, w: 680, h: 34,
          text: '把这份 next 交给匹配过程：失配时 <b>j ← next[j]</b>，i 永不回退。',
          tone: 'ok', size: 12.5,
        });
        appear(t, { y: 8, delay: 260 });
      },
    },
  ];

  createPlayerAH(host, steps, { dwell: 3.0 });
}
