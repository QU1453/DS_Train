/**
 * getnext-trace.js —— 4.3 第 5 节：getnext 逐轮推演（二维演示）
 * 契约：<div class="anim2d" data-anim="getnext-trace"></div>
 *
 * 用 t = "abaabcac" 完整推出 next = -1 0 0 1 1 2 0 1。
 * 三样东西同时在场：
 *   ① t 行：绿底 = 已确认的前缀区 t[0..k-1]；被比的两格按相等/不等闪色
 *   ② j / k 两根指针：j 指向"正在求 next[j]"，k 指向"当前想复用的前缀长度"
 *   ③ next 行：边算边填，未算的显示 ?
 * 目的：把 k = next[k] 的"退而求其次"从一行代码变成一条看得见的退路。
 */
import { Host2D, createPlayer2d, txt, svgEl } from './_runtime.js';

const T = 'abaabcac';
const NEXT = [-1, 0, 0, 1, 1, 2, 0, 1];
const M = T.length;

const X0 = 88;
const W = 48;
const GAP = 7;
const H = 44;
const YT = 48;
const YN = 146;
const cx = (i) => X0 + i * (W + GAP);

const C_PRE = '#EAF6F3';
const C_EQ = '#E4F5EA';
const C_BAD = '#FCECEA';

export async function mount(node) {
  const host = new Host2D(node, { label: 'getnext · 逐轮推演 t = "abaabcac"' });
  const p = host.p;
  const g = host.stage;

  host.hint('绿底 = 已确认的前缀区 t[0..k−1]<br>两根指针 = j 待求位 / k 前缀长度');

  host.code([
    'void getnext(char *t)',
    '{',
    '    int j = 0, k = -1;',
    '    next[0] = -1;            // 哨兵，永远固定',
    '    while (j < m - 1)',
    '    {',
    '        if ((k == -1) || (t[j] == t[k]))',
    '        {   j++;  k++;  next[j] = k;  }   // 前缀延长成功',
    '        else',
    '            k = next[k];                   // 退到更短的前缀',
    '    }',
    '}',
  ], { title: 'getnext 逐轮推演' });

  /* ---------------- 固定骨架 ---------------- */
  txt(g, 't', { x: 42, y: YT + H / 2, size: 15, fill: p.text1, anchor: 'middle', weight: 700 });
  txt(g, 'next', { x: 42, y: YN + H / 2, size: 13, fill: p.accent, anchor: 'middle', weight: 700 });

  /* t 行与 next 行的格子 */
  const tCell = [];
  const nCell = [];
  for (let i = 0; i < M; i++) {
    tCell.push({
      r: svgEl('rect', {
        x: cx(i), y: YT, width: W, height: H, rx: 5,
        fill: p.surface2, stroke: p.line2, 'stroke-width': 1.2,
      }, g),
      s: txt(g, T[i], { x: cx(i) + W / 2, y: YT + H / 2 + 1, size: 18, fill: p.text1, weight: 600 }),
      i,
    });
    nCell.push({
      r: svgEl('rect', {
        x: cx(i), y: YN, width: W, height: H, rx: 5,
        fill: p.surface, stroke: p.line2, 'stroke-width': 1.2,
      }, g),
      s: txt(g, '', { x: cx(i) + W / 2, y: YN + H / 2 + 1, size: 15, fill: p.accent, weight: 700 }),
      i,
    });
  }

  /* 下标行 */
  for (let i = 0; i < M; i++) {
    txt(g, String(i), { x: cx(i) + W / 2, y: YT - 11, size: 10.5, fill: p.text3 });
  }

  /* j / k 指针（三角形 + 字母），挂在 t 行下方 */
  const mkPtr = (label, color) => {
    const tri = svgEl('polygon', {
      points: '0,0 0,0 0,0', fill: color, opacity: 0,
    }, g);
    const lx = txt(g, label, { x: 0, y: 0, size: 12, fill: color, weight: 700, opacity: 0 });
    return {
      at(i) {
        if (i < 0) { tri.setAttribute('opacity', 0); lx.setAttribute('opacity', 0); return; }
        const x = cx(i) + W / 2;
        const tip = YT + H + 2;
        tri.setAttribute('points', `${x},${tip} ${x - 6},${tip + 8} ${x + 6},${tip + 8}`);
        tri.setAttribute('opacity', 1);
        lx.setAttribute('x', x);
        lx.setAttribute('y', tip + 19);
        lx.setAttribute('opacity', 1);
      },
    };
  };
  const ptrJ = mkPtr('j', p.def);
  const ptrK = mkPtr('k', p.accent2);

  /* ---------------- 右侧面板 ---------------- */
  svgEl('rect', {
    x: 544, y: 26, width: 386, height: 190, rx: 10,
    fill: p.surface2, stroke: p.line2, 'stroke-width': 1,
  }, g);
  txt(g, 'GETNEXT TRACE', { x: 564, y: 48, size: 10.5, fill: p.text3, anchor: 'start', weight: 700, spacing: 1.2 });

  const pRound = txt(g, '', { x: 564, y: 74, size: 12.5, fill: p.text2, anchor: 'start' });
  const pJk = txt(g, '', { x: 564, y: 106, size: 14, fill: p.text1, anchor: 'start', weight: 700 });
  const pCmp = txt(g, '', { x: 564, y: 138, size: 12, fill: p.text2, anchor: 'start', mono: false });
  const pAct = txt(g, '', { x: 564, y: 168, size: 12.5, fill: p.accent, anchor: 'start', mono: false, weight: 700 });
  const pFilled = txt(g, '', { x: 564, y: 198, size: 11, fill: p.text3, anchor: 'start' });

  /* 底部一句话 */
  const pEnd = txt(g, '', { x: 480, y: 262, size: 12.5, fill: p.text2, mono: false });

  /* ---------------- 绘制 ---------------- */
  function paint(s) {
    const k = s.k;
    const kind = s.cmp;

    for (let i = 0; i < M; i++) {
      const c = tCell[i];
      const isJ = i === s.j;
      const isK = k >= 0 && i === k;
      const inPre = k > 0 && i < k;
      let fill = p.surface2;
      let stroke = p.line2;
      let sw = 1.2;

      if (inPre) { fill = C_PRE; stroke = p.ok; }
      if (isJ || isK) {
        if (kind === 'eq') { fill = C_EQ; stroke = p.ok; sw = 2.4; }
        else if (kind === 'ne') { fill = C_BAD; stroke = p.err; sw = 2.4; }
        else { fill = '#FFF6E0'; stroke = p.accent2; sw = 2.4; }
      }
      c.r.setAttribute('fill', fill);
      c.r.setAttribute('stroke', stroke);
      c.r.setAttribute('stroke-width', sw);
      c.r.setAttribute('stroke-dasharray', '');
      c.s.setAttribute('fill', inPre ? p.ok : p.text1);
    }

    for (let i = 0; i < M; i++) {
      const c = nCell[i];
      if (i < s.filled) {
        c.s.textContent = String(NEXT[i]);
        c.r.setAttribute('fill', p.surface);
        c.r.setAttribute('stroke', p.accent);
        c.r.setAttribute('stroke-width', i === s.filled - 1 ? 2.2 : 1.2);
        c.s.setAttribute('fill', p.accent);
      } else {
        c.s.textContent = '?';
        c.r.setAttribute('fill', p.surface);
        c.r.setAttribute('stroke', p.line);
        c.r.setAttribute('stroke-width', 1);
        c.r.setAttribute('stroke-dasharray', '3 4');
        c.s.setAttribute('fill', p.text3);
      }
    }

    ptrJ.at(s.j);
    ptrK.at(k);

    pRound.textContent = s.round > 0 ? `第 ${s.round} 轮` : '起手';
    pJk.textContent = k >= 0 ? `j = ${s.j}    k = ${k}` : `j = ${s.j}    k = −1（已退到底）`;
    pCmp.textContent = s.cmpText;
    pAct.textContent = s.act;
    pFilled.textContent = `next 已填 ${s.filled} / ${M} 项`;
    pEnd.textContent = s.end || '';
  }

  /* ---------------- 状态序列 ---------------- */
  const SK = [6, 7];
  const NE = [8, 9];
  const HIT = [6, 7];

  const STEPS = [
    {
      cap: '起手先钉两颗钉子：<code>next[0] = −1</code>（哨兵）、<code>j = 0</code>、<code>k = −1</code>。<strong><code>j</code> 是"我现在要算 next[j]"，<code>k</code> 是"我想复用的那个前缀有多长"</strong> —— 这一节的难点全在 <code>k</code> 身上。',
      line: [2, 3],
      enter() {
        paint({ round: 0, j: 0, k: -1, filled: 1, cmp: 'none', cmpText: '先写死 next[0] = −1', act: 'j = 0, k = −1', end: '' });
      },
    },
    {
      cap: '第 1 轮：<code>k == −1</code>，连可退的前缀都没有。<strong>跳过比较，<code>j</code>、<code>k</code> 一起加 1，并把 <code>k</code> 写进 <code>next[j]</code></strong> —— 于是 <code>next[1] = 0</code>。',
      line: SK,
      enter() {
        paint({ round: 1, j: 0, k: -1, filled: 1, cmp: 'skip', cmpText: 'k == −1，无需比较', act: 'j→1, k→0, next[1] = 0', end: 'k = −1 是"从头再来"的暗号：直接认账，不试' });
      },
    },
    {
      cap: '第 2 轮：<code>t[1] = \'b\'</code> 对上 <code>t[0] = \'a\'</code>，<strong>不等</strong>。前缀延长失败，<code>k</code> 顺着 <code>next[0]</code> 退到 <strong>−1</strong>。',
      line: NE,
      enter() {
        paint({ round: 2, j: 1, k: 0, filled: 2, cmp: 'ne', cmpText: "t[1]='b' ≠ t[0]='a'", act: 'k = next[0] = −1', end: '比较失败不重来，只把 k 退到更短的前缀' });
      },
    },
    {
      cap: '退到 −1 之后又走"认账"分支：<code>j→2, k→0, next[2] = 0</code>。注意 <code>j</code> 从 1 走到 2，<strong>只用了两轮</strong> —— 因为中间那趟白退。',
      line: SK,
      enter() {
        paint({ round: 3, j: 1, k: -1, filled: 2, cmp: 'skip', cmpText: 'k == −1，无需比较', act: 'j→2, k→0, next[2] = 0', end: '' });
      },
    },
    {
      cap: '第 4 轮：<code>t[2] = \'a\' == t[0] = \'a\'</code>，<strong>前缀终于长到 1</strong>。绿底那格就是"已确认的前缀区"。<code>next[3] = 1</code>。',
      line: HIT,
      enter() {
        paint({ round: 4, j: 2, k: 0, filled: 3, cmp: 'eq', cmpText: "t[2]='a' == t[0]='a'", act: 'j→3, k→1, next[3] = 1', end: '绿底 = 前缀区，长度就是 k 的值' });
      },
    },
    {
      cap: '第 5 轮：<code>t[3] = \'a\'</code> 对 <code>t[1] = \'b\'</code>，不等。<code>k</code> 从 1 退到 <code>next[1] = 0</code> —— <strong>前缀区从 1 格缩回 0 格</strong>，你看绿底那格消失了。',
      line: NE,
      enter() {
        paint({ round: 5, j: 3, k: 1, filled: 4, cmp: 'ne', cmpText: "t[3]='a' ≠ t[1]='b'", act: 'k = next[1] = 0', end: 'k = next[k]：退到一个更短、但仍可能成立的候选' });
      },
    },
    {
      cap: '退到 0 之后再试一次：<code>t[3] = \'a\' == t[0] = \'a\'</code>，成功。<code>next[4] = 1</code>。这就是"退而求其次"的价值 —— <strong>没有从 −1 重来</strong>。',
      line: HIT,
      enter() {
        paint({ round: 6, j: 3, k: 0, filled: 4, cmp: 'eq', cmpText: "t[3]='a' == t[0]='a'", act: 'j→4, k→1, next[4] = 1', end: '退一次就命中，省掉了整整一轮' });
      },
    },
    {
      cap: '第 7 轮一路顺：<code>t[4] = \'b\' == t[1] = \'b\'</code>，前缀从 1 长到 <strong>2</strong>。这是全表最大的值：<code>next[5] = 2</code>，对应 <code>"abaab"</code> 的首尾 <code>"ab"</code>。',
      line: HIT,
      enter() {
        paint({ round: 7, j: 4, k: 1, filled: 5, cmp: 'eq', cmpText: "t[4]='b' == t[1]='b'", act: 'j→5, k→2, next[5] = 2', end: 'next[5] = 2 是全表最大值' });
      },
    },
    {
      cap: '第 8 轮：<code>t[5] = \'c\'</code> 对 <code>t[2] = \'a\'</code>，崩。前缀从 2 退到 <code>next[2] = 0</code>。',
      line: NE,
      enter() {
        paint({ round: 8, j: 5, k: 2, filled: 6, cmp: 'ne', cmpText: "t[5]='c' ≠ t[2]='a'", act: 'k = next[2] = 0', end: '' });
      },
    },
    {
      cap: '退到 0 又崩一次：<code>t[5] = \'c\' ≠ t[0] = \'a\'</code>，<code>k</code> 只能退到 −1。<strong>一条退路要退两次才见底</strong> —— 这就是为什么 <code>k = next[k]</code> 写在 <code>else</code> 分支里、而不是 <code>if</code> 里。',
      line: NE,
      enter() {
        paint({ round: 9, j: 5, k: 0, filled: 6, cmp: 'ne', cmpText: "t[5]='c' ≠ t[0]='a'", act: 'k = next[0] = −1', end: 'k 一路退到 −1 才认输' });
      },
    },
    {
      cap: '第 10 轮：<code>k == −1</code> 认账，<code>next[6] = 0</code>。<code>j</code> 走到 6，只差最后一个。',
      line: SK,
      enter() {
        paint({ round: 10, j: 5, k: -1, filled: 6, cmp: 'skip', cmpText: 'k == −1，无需比较', act: 'j→6, k→0, next[6] = 0', end: '' });
      },
    },
    {
      cap: '最后一轮：<code>t[6] = \'a\' == t[0] = \'a\'</code> 成功，<code>next[7] = 1</code>。此时 <code>j = 7 = m − 1</code>，<code>while (j &lt; m − 1)</code> 退出。',
      line: HIT,
      enter() {
        paint({ round: 11, j: 6, k: 0, filled: 7, cmp: 'eq', cmpText: "t[6]='a' == t[0]='a'", act: 'j→7, k→1, next[7] = 1', end: '' });
      },
    },
    {
      cap: '收工：<code>next = −1 0 0 1 1 2 0 1</code>，和正文手算表完全一致。<strong>注意 <code>j</code> 只增不减、<code>k</code> 只减不增</strong> —— 两者的总变化量都不超过 <code>m</code>，所以整个 getnext 是 <code>O(m)</code>。',
      line: [4, 10],
      enter() {
        paint({ round: 11, j: 7, k: 1, filled: 8, cmp: 'none', cmpText: 'j = 7 = m − 1，循环结束', act: 'next = −1 0 0 1 1 2 0 1', end: 'j 只增、k 只减 → 摊还下来是 O(m)' });
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 2.8 });
}
