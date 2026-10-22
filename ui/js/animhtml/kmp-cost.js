/**
 * animhtml/kmp-cost.js —— 用同一组数据给 BF 与 KMP 记账
 * 对应 4.3 §4「复杂度」。三个计数器同时翻滚，最后落到「i 回退次数 = 0」这条主因上。
 */
import {
  HostAH, createPlayerAH, card, strip, chip, counter, bar, appear, fillBar, stamp, pulse,
} from './_runtime.js';

const W = 960;
const H = 300;

const CY = 78;
const CH = 128;
const CW = 420;

const MAX = 16; // 条形图的共同刻度，取 BF 的比较次数

function panel(host, x, tone, tag, title, data) {
  const c = card(host.stage, {
    x, y: CY, w: CW, h: CH, no: tag, title, body: [], tone,
  });
  const bx = x + 20;
  const cols = [
    { label: '比较次数', v: data.cmp, x: bx },
    { label: '趟数', v: data.trip, x: bx + 132 },
    { label: 'i 回退次数', v: data.back, x: bx + 264 },
  ];
  const nums = cols.map((col) => {
    const o = counter(host.stage, {
      x: col.x, y: CY + 44, label: col.label, value: '0',
      tone: col.v === 0 ? 'ok' : tone, w: 118,
    });
    host.roll(o.num, 0, col.v, { dur: 0.9, delay: 0.15 });
    return o;
  });
  const b = bar(host.stage, { x: bx, y: CY + 104, w: CW - 40, h: 9, pct: 0, tone });
  fillBar(b.len, data.cmp / MAX, { dur: 900, delay: 150 });
  return { card: c, nums, barEl: b };
}

export function mount(node) {
  const host = new HostAH(node, { w: W, h: H, label: 'BF vs KMP · 记账' });

  const head = () => {
    const h = strip(host.stage, {
      x: 30, y: 26, w: 640, h: 32,
      text: '同一组 s、t：s 长 13，t 长 5。只换算法，看账本。',
      tone: 'ghost', size: 12,
    });
    return h;
  };

  const vs = () => {
    const v = chip(host.stage, { x: 462, y: CY + 52, text: 'VS', tone: 'key', size: 12 });
    return v;
  };

  const steps = [
    {
      cap: '两张白纸：左边 BF，右边 KMP。数据、机器、题目全都一样。',
      enter() {
        host.reset();
        head();
        const a = card(host.stage, {
          x: 30, y: CY, w: CW, h: CH, no: 'BF', title: '暴力匹配 —— i 逐位回退', tone: 'warn',
        });
        const b = card(host.stage, {
          x: 510, y: CY, w: CW, h: CH, no: 'KMP', title: 'KMP —— i 永不回退', tone: 'ok',
        });
        appear(a, { x: -14, y: 0, dur: 420 });
        appear(b, { x: 14, y: 0, dur: 420, delay: 120 });
        vs();
      },
    },
    {
      cap: 'BF：每失配一次就 <b>i 退回起点 + 1</b>，已经比对过的字符全部重比。',
      enter() {
        host.reset();
        head();
        panel(host, 30, 'warn', 'BF', '暴力匹配 —— i 逐位回退',
          { cmp: 16, trip: 6, back: 5 });
        card(host.stage, { x: 510, y: CY, w: CW, h: CH, no: 'KMP', title: 'KMP —— i 永不回退', tone: 'ghost' });
        const v = vs();
        pulse(v, { delay: 500 });
      },
    },
    {
      cap: 'KMP：i 一路向前，只让 <b>j 按 next 回退</b> ⇒ 比较 12 次、3 趟、<b>i 回退 0 次</b>。',
      enter() {
        host.reset();
        head();
        card(host.stage, { x: 30, y: CY, w: CW, h: CH, no: 'BF', title: '暴力匹配 —— i 逐位回退', tone: 'ghost' });
        panel(host, 510, 'ok', 'KMP', 'KMP —— i 永不回退',
          { cmp: 12, trip: 3, back: 0 });
        vs();
      },
    },
    {
      cap: '省下的 4 次只是这道题的表象；真正的差距是<b>量级</b>：i 不回退 ⇒ 每个字符最多进一次。',
      enter() {
        host.reset();
        head();
        panel(host, 30, 'warn', 'BF', '暴力匹配 —— i 逐位回退', { cmp: 16, trip: 6, back: 5 });
        panel(host, 510, 'ok', 'KMP', 'KMP —— i 永不回退', { cmp: 12, trip: 3, back: 0 });
        vs();
        const s = strip(host.stage, {
          x: 30, y: 222, w: 900, h: 36,
          text: 'BF：<b>O(n×m)</b>，最坏 13×5 = 65 次；KMP：预处理 <b>O(m)</b> + 匹配 <b>O(n)</b> = O(n+m)。',
          tone: 'accent', size: 12.5,
        });
        appear(s, { y: 10, delay: 260 });
        const t = chip(host.stage, { x: 694, y: 26, text: 'i 不回退 = 摊还 O(1)', tone: 'ok', size: 11.5 });
        stamp(t, { delay: 520 });
      },
    },
  ];

  createPlayerAH(host, steps, { dwell: 3.2 });
}
