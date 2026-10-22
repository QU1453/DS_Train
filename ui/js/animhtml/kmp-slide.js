/**
 * animhtml/kmp-slide.js —— 失配之后 i 不动、j 回退，模式串整体右移
 * 对应 4.3 §2，例题 s = "ababcabcacbab"、t = "abcac"。
 *
 * 关键是「滑动」本身：t 那一行放在 group 里，用 transform 平移，
 * 让「右移 4−1=3 格」变成肉眼可见的动作，而不是一句文字。
 */
import {
  HostAH, createPlayerAH, group, box_, chip, strip, counter,
  paint, appear, moveTo, shake, stamp, pulse,
} from './_runtime.js';

const W = 960;
const H = 312;

const S = 'ababcabcacbab'.split('');
const T = 'abcac'.split('');
const NEXT = [-1, 0, 0, 0, 1];
const M = T.length;

const SX = 104;
const SY = 76;
const TX = 104;
const TY = 182;
const PITCH = 48;
const BW = 44;
const BH = 44;

/** 画一帧。st: { start, prev, j, bad, cmp, pcmp, hit, note, noteTone } */
function build(host, st) {
  const {
    start = 0, prev = null, j = 0, bad = false,
    cmp = 0, pcmp = 0, hit = null, note = '', noteTone = 'def',
  } = st;
  host.reset();

  /* 行标 */
  chip(host.stage, { x: 68, y: SY + 13, text: 's', tone: 'ghost', size: 12 });
  chip(host.stage, { x: 68, y: TY + 13, text: 't', tone: 'ghost', size: 12 });

  /* 主串 */
  const sG = group(host.stage, SX, SY);
  const sBox = S.map((ch, k) => box_(sG, {
    x: k * PITCH, y: 0, w: BW, h: BH, text: ch, sub: String(k), size: 19,
  }));

  /* 模式串（可整体平移） */
  const tG = group(host.stage, TX + (prev == null ? start : prev) * PITCH, TY);
  const tBox = T.map((ch, k) => box_(tG, {
    x: k * PITCH, y: 0, w: BW, h: BH, text: ch, sub: String(k), size: 19,
  }));

  /* 匹配上色的那一截 */
  const okN = hit != null ? M : j;
  for (let k = 0; k < okN; k++) {
    if (start + k < S.length) paint(sBox[start + k], 'ok');
    paint(tBox[k], 'ok');
  }
  if (bad && start + j < S.length) {
    paint(sBox[start + j], 'warn');
    paint(tBox[j], 'warn');
  }

  /* 指针 */
  const iPos = Math.min(start + j, S.length - 1);
  const ci = chip(sG, {
    x: iPos * PITCH + BW / 2, y: -26, text: `i=${start + j}`, tone: 'def', size: 11.5,
  });
  ci.style.transform = 'translateX(-50%)';
  const cj = chip(tG, {
    x: Math.min(j, M - 1) * PITCH + BW / 2, y: -26, text: `j=${j}`, tone: 'accent', size: 11.5,
  });
  cj.style.transform = 'translateX(-50%)';

  /* 右侧记分板 */
  const c1 = counter(host.stage, { x: 754, y: 92, label: '起点 start', value: String(start), tone: 'accent', w: 80 });
  c1.num.textContent = String(start);
  const c2 = counter(host.stage, { x: 850, y: 92, label: '比较次数', value: '0', tone: 'def', w: 80 });
  host.roll(c2.num, pcmp, cmp, { dur: 0.65 });

  if (hit != null) {
    const v = chip(host.stage, { x: 754, y: 196, text: `命中 @ ${hit}`, tone: 'ok', size: 13 });
    stamp(v, { delay: 220 });
    pulse(v, { delay: 640 });
  }

  if (note) {
    const s = strip(host.stage, { x: 104, y: 240, w: 826, h: 32, text: note, tone: noteTone, size: 12.5 });
    appear(s, { y: 8, delay: 90 });
  }

  /* 滑动 / 抖动 */
  if (prev != null && prev !== start) {
    moveTo(tG, { dx: (start - prev) * PITCH, dur: 620, delay: 60 });
  }
  if (bad) {
    shake(sBox[start + j], { delay: 240, amp: 4 });
    shake(tBox[j], { delay: 240, amp: 4 });
  }
  return { sBox, tBox };
}

export function mount(node) {
  const host = new HostAH(node, { w: W, h: H, label: 'KMP · 滑动' });

  const steps = [
    {
      cap: `主串 s（13 字）与模式串 t（5 字）左端对齐，i = j = 0。`,
      enter() {
        build(host, { start: 0, j: 0, cmp: 0, pcmp: 0, note: '一趟的规则：s[i] == t[j] 就双双右移；不等就动 j。' });
      },
    },
    {
      cap: '第 1 趟：<b>a b</b> 对上，到 <b>t[2]=c</b> 撞上 s[2]=a —— 失配。',
      enter() {
        build(host, {
          start: 0, prev: 0, j: 2, bad: true, cmp: 3, pcmp: 0,
          note: '已比较 3 次，第 3 次失配。',
        });
      },
    },
    {
      cap: '回退：<b>next[2] = 0</b> ⇒ j 归零，<b>i 停在 2 不动</b>；模式串相对右移 2 格。',
      enter() {
        build(host, {
          start: 2, prev: 0, j: 0, cmp: 3, pcmp: 3,
          note: '注意：主串 i 一格没退，退的只是模式串 —— 这就是 KMP 省下的开销。',
        });
      },
    },
    {
      cap: '第 2 趟：从 (i=2, j=0) 连对 5 个，在 <b>s[6]=b vs t[4]=c</b> 失配。',
      enter() {
        build(host, {
          start: 2, prev: 2, j: 4, bad: true, cmp: 8, pcmp: 3,
          note: '这一趟白比了 5 次，但前 4 个字符「abca」自己给出了答案。',
        });
      },
    },
    {
      cap: '关键一步：<b>next[4] = 1</b> ⇒ j 从 4 退到 1，i 仍停在 6；模式串右移 <b>4 − 1 = 3</b> 格。',
      enter() {
        build(host, {
          start: 5, prev: 2, j: 1, cmp: 8, pcmp: 8, noteTone: 'accent',
          note: '右移量 = j − next[j] = 4 − 1 = 3，而不是 BF 的「整体退回起点 + 1」。',
        });
      },
    },
    {
      cap: '第 3 趟：只需再比 4 次，<b>j 走满 5</b> ⇒ 命中，起点 = i − m = 10 − 5 = <b>5</b>。',
      enter() {
        build(host, {
          start: 5, prev: 5, j: 5, cmp: 12, pcmp: 8, hit: 5, noteTone: 'ok',
          note: 's[5..9] = "abcac" 命中。全程 3 趟、12 次比较（BF 要 6 趟 16 次）。',
        });
      },
    },
  ];

  createPlayerAH(host, steps, { dwell: 3.2 });
}
