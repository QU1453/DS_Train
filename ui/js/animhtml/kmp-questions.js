/**
 * animhtml/kmp-questions.js —— KMP 开篇：只回答三个问题
 * 对应 4.3 §1。三张卡片依次点亮，每张压下一个结论章，最后合成一句话。
 */
import {
  HostAH, createPlayerAH, card, strip, chip, pulse, stagger, appear, stamp,
} from './_runtime.js';

const W = 960;
const H = 300;

const QS = [
  {
    no: 'Q1',
    title: 'i 要不要回退？',
    body: ['朴素做法：i 退回本轮起点 +1、j 归零', 'KMP：i 原地不动，只动 j'],
    ans: 'i 只前进，不后退',
  },
  {
    no: 'Q2',
    title: '不回退，j 退到哪？',
    body: ['退到「最长相等前后缀」之后', '这个长度只跟模式串自己有关'],
    ans: 'j ← next[j]',
  },
  {
    no: 'Q3',
    title: 'next 怎么来？',
    body: ['与主串无关，只对模式串自己求', '预处理 O(m)，之后匹配 O(n)'],
    ans: '只算模式串',
  },
];

const CW = 270;
const CH = 150;
const CY = 68;
const CX = [30, 345, 660];

/** lit: 前 lit 张已完成；cur: 当前高亮的那张（-1 无）；ans: 前 ans 张已盖章 */
function draw(host, lit, cur, ans) {
  host.reset();
  CX.forEach((x, k) => {
    const on = k < lit;
    const c = card(host.stage, {
      x, y: CY, w: CW, h: CH,
      no: QS[k].no, title: QS[k].title, body: QS[k].body,
      tone: on ? 'accent' : 'ghost', size: 12.5,
    });
    if (k === cur) pulse(c, { delay: 60 });
    if (k < ans) {
      const t = chip(host.stage, {
        x: x + 16, y: CY + CH - 38, text: '⇒ ' + QS[k].ans, tone: 'ok', size: 12,
      });
      stamp(t, { delay: 140 });
    }
  });
}

export function mount(node) {
  const host = new HostAH(node, { w: W, h: H, label: 'KMP · 三个问题' });

  const top = () => strip(host.stage, {
    x: 30, y: 22, w: 900, h: 34,
    text: 'KMP 的全部内容，就是回答下面三个问题：',
    tone: 'def', size: 12.5,
  });

  const steps = [
    {
      cap: '先把三问摆出来 —— 每一问都会直接变形成一行代码。',
      enter() {
        draw(host, 0, -1, 0);
        const s = top();
        appear(s, { y: -8, dur: 380 });
        const cards = [...host.stage.querySelectorAll('.ah-card')];
        stagger(cards, { delay: 140, step: 90, y: 18 });
      },
    },
    {
      cap: '问题一：失配之后，<b>i 能不能不后退</b>？BF 的代价全花在 i 回退上。',
      enter() {
        draw(host, 1, 0, 0);
        top();
        pulse(host.stage.querySelector('.ah-card'), { delay: 80 });
      },
    },
    {
      cap: '问题二：i 不动，那 <b>j 退到哪</b>？退到「最长相等前后缀」之后，即 next[j]。',
      enter() {
        draw(host, 2, 1, 1);
        top();
      },
    },
    {
      cap: '问题三：next 只依赖模式串自身 —— 换个主串，next 一个字都不用改。',
      enter() {
        draw(host, 3, 2, 2);
        top();
      },
    },
    {
      cap: '三问合起来就是 KMP 的全部：<b>i 不回退 + j 按 next 回退</b> ⇒ 比较次数 O(n+m)。',
      enter() {
        draw(host, 3, -1, 3);
        top();
        const s = strip(host.stage, {
          x: 30, y: 230, w: 900, h: 34,
          text: 'i 不回退 + j 按 next 回退  ⇒  全程比较次数 <b>O(n+m)</b>',
          tone: 'accent', size: 13,
        });
        appear(s, { y: 10, dur: 420 });
      },
    },
  ];

  createPlayerAH(host, steps, { dwell: 2.8 });
}
