/**
 * next-array.js —— 4.3 KMP：next 数组的求解（二维演示）
 * 契约：<div class="anim2d" data-anim="next-array"></div>
 * 模式串 abaabcac（与本节正文手算表一致：0 起编号，next[0] = -1）
 */
import { Host2D, createPlayer2d, txt, cell } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: 'KMP · next 数组' });
  const p = host.p;
  const g = host.stage;

  host.hint('next[j] = P[0..j-1] 的<b>最长公共前后缀</b>长度，约定 next[0] = −1');

  /* 右侧代码面板对应的算法（定义法，与本动画逐 j 求值完全同步） */
  host.code([
    '// 求 P 的 next 数组（定义法）',
    'void getNext(char* P, int m, int* nxt) {',
    '    nxt[0] = -1;          // 哨兵',
    '    for (int j = 1; j < m; ++j) {',
    '        int L = 0;',
    '        for (int k = 1; k < j; ++k)',
    '            if (!strncmp(P, P + j - k, k))',
    '                L = k;    // 取最长',
    '        nxt[j] = L;',
    '    }',
    '}',
  ], { title: 'next 数组 · 定义法' });

  const P = ['a', 'b', 'a', 'a', 'b', 'c', 'a', 'c'];
  const NEXT = [-1, 0, 0, 1, 1, 2, 0, 1];
  const LEN = [0, 0, 0, 1, 1, 2, 0, 1];     // j 位之前那段的最长公共前后缀长度
  const HL = [
    null,
    null,
    null,
    { pre: [0, 0], suf: [2, 2] },
    { pre: [0, 0], suf: [3, 3] },
    { pre: [0, 1], suf: [3, 4] },
    null,
    { pre: [0, 0], suf: [6, 6] },
  ];

  const W = 52;
  const H = 44;
  const GAP = 8;
  const X0 = 96;
  const Y1 = 58;
  const Y2 = 136;
  const cx = (i) => X0 + i * (W + GAP);

  txt(g, 'j', { x: 76, y: 40, size: 11, fill: p.text3, anchor: 'end' });
  P.forEach((_, i) => {
    txt(g, String(i), { x: cx(i) + W / 2, y: 40, size: 11, fill: p.text3 });
  });
  txt(g, 'P', { x: 76, y: Y1 + H / 2, size: 17, fill: p.text2, anchor: 'end', weight: 700 });
  txt(g, 'next', { x: 76, y: Y2 + H / 2, size: 15, fill: p.text2, anchor: 'end', weight: 700 });

  const cells = P.map((ch, i) =>
    cell(g, {
      x: cx(i), y: Y1, w: W, h: H, text: ch,
      fill: p.surface, stroke: p.line2, sw: 1.4, size: 18, rx: 6,
    })
  );
  const nCells = P.map((_, i) =>
    cell(g, {
      x: cx(i), y: Y2, w: W, h: H, text: '',
      fill: p.surface2, stroke: p.line2, dash: '4 3', sw: 1.2, size: 17, rx: 6,
    })
  );

  const l1 = txt(g, '', { x: 600, y: 132, size: 12.5, fill: p.text2, mono: false });
  const l2 = txt(g, '', { x: 600, y: 168, size: 15, fill: p.key, weight: 700 });
  const l3 = txt(g, '', { x: 600, y: 202, size: 17, fill: p.accent, weight: 700 });
  const l4 = txt(g, '', { x: 600, y: 240, size: 12.5, fill: p.text3, mono: false, weight: 400 });

  /* ---------------- 渲染 ---------------- */
  function paint(j, hl) {
    const pre = hl ? hl.pre : null;
    const suf = hl ? hl.suf : null;
    const inR = (r, i) => r && i >= r[0] && i <= r[1];

    cells.forEach((c, i) => {
      if (inR(pre, i)) {
        c.setFill('#EAF6F3');
        c.setStroke(p.accent, 2.2);
        c.setColor(p.text1);
      } else if (inR(suf, i)) {
        c.setFill('#EAF6F3');
        c.setStroke(p.accent2, 2.2);
        c.setColor(p.text1);
      } else if (i === j) {
        c.setFill('#FFF6E0');
        c.setStroke(p.warn, 2.4);
        c.setColor(p.text1);
      } else if (i < j) {
        c.setFill(p.surface);
        c.setStroke(p.line2, 1.4);
        c.setColor(p.text2);
      } else {
        c.setFill(p.surface3);
        c.setStroke(p.line2, 1.2);
        c.setColor(p.text3);
      }
    });

    nCells.forEach((c, i) => {
      const done = i <= j;
      c.setText(done ? String(NEXT[i]) : '');
      c.setFill(!done ? p.surface2 : i === j ? '#FFF6E0' : p.surface);
      c.setStroke(!done ? p.line2 : i === j ? p.warn : p.accent2, !done ? 1.2 : i === j ? 2.4 : 1.4);
      c.setColor(done ? p.text1 : p.text3);
    });
  }

  function panel(j) {
    if (j === 0) {
      l1.setText('j = 0 之前没有字符');
      l2.setText('');
      l3.setText('约定：next[0] = −1');
      l4.setText('−1 是哨兵：表示这一位彻底放弃，主串后移');
      return;
    }
    const L = LEN[j];
    l1.setText(`P[0..${j - 1}] 的最长公共前后缀长度`);
    l2.setText(`L = ${L}  （真前缀 = 真后缀，不能取整段）`);
    l3.setText(`next[${j}] = ${NEXT[j]}`);
    l4.setText(NEXT[j] === -1 || j === 0 ? '' : '失配时 j 回到 next[j]，主串指针不动');
  }

  function go(j) {
    paint(j, HL[j]);
    panel(j);
  }

  const STEPS = [
    {
      cap: '失配时 j 要退回到哪一位？<b>next[j]</b> 记的就是这个位置（本节约定：0 起编号，next[0] = −1）',
      line: 1,
      enter() { paint(0, null); l1.setText(''); l2.setText(''); l3.setText(''); l4.setText(''); },
    },
    {
      cap: 'j = 0：前面没有字符可退，规定 <b>next[0] = −1</b>。它是个哨兵，表示「这一位放弃，主串往前走一步」',
      line: 2,
      enter() { go(0); },
    },
    {
      cap: 'j = 1：P[0..0] = a 只有一个字符，没有真前后缀，L = 0 → next[1] = <b>0</b>',
      line: [3, 4, 8],
      enter() { go(1); },
    },
    {
      cap: 'j = 2：P[0..1] = ab，前缀 a 与后缀 b 不等，L = 0 → next[2] = <b>0</b>',
      line: [5, 6, 8],
      enter() { go(2); },
    },
    {
      cap: 'j = 3：P[0..2] = aba，绿框前缀 a 与橙框后缀 a 相同，L = 1 → next[3] = <b>1</b>',
      line: [6, 7, 8],
      enter() { go(3); },
    },
    {
      cap: 'j = 4：P[0..3] = abaa，最长公共前后缀仍只有 a，L = 1 → next[4] = <b>1</b>',
      line: [6, 7, 8],
      enter() { go(4); },
    },
    {
      cap: 'j = 5：P[0..4] = abaab，前缀 ab = 后缀 ab，L = 2 → next[5] = <b>2</b>（这是全表最大值）',
      line: [6, 7, 8],
      enter() { go(5); },
    },
    {
      cap: 'j = 6：P[0..5] = abaabc，首 a 与尾 c 不等，也没有更长的首尾相同段，L = 0 → next[6] = <b>0</b>',
      line: [5, 6, 8],
      enter() { go(6); },
    },
    {
      cap: 'j = 7：P[0..6] = abaabca，首尾同为 a，L = 1 → next[7] = <b>1</b>。全表 −1 0 0 1 1 2 0 1',
      line: [6, 7, 8],
      enter() { go(7); },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.0 });
}
