/**
 * pop-seq.js —— 3.1 栈：判断出栈序列是否合法（二维模拟）
 * 契约：<div class="anim2d" data-anim="pop-seq"></div>
 */
import { Host2D, createPlayer2d, txt, cell } from './_runtime.js';

/* 代码步进面板对应的算法：用栈模拟出栈序列 */
const CODE_POP = [
  '// 判断出栈序列是否合法：用栈模拟',
  'bool checkPop(int in[], int out[], int n) {',
  '    SqStack st;',
  '    InitStack(&st);',
  '    int j = 0;                      // 目标序列指针',
  '    for (int i = 0; i < n; ++i) {',
  '        Push(&st, in[i]);           // 按 1→n 顺序进栈',
  '        while (!StackEmpty(st)) {',
  '            int top;',
  '            GetTop(st, &top);',
  '            if (top != out[j]) break;   // 栈顶不是下一个要出的',
  '            Pop(&st, NULL);         // 栈顶命中，出栈',
  '            ++j;',
  '        }',
  '    }',
  '    return j == n && StackEmpty(st);    // 全部出完且栈空',
  '}',
];

export async function mount(node) {
  const host = new Host2D(node, { label: 'STACK · 出栈序列合法性' });
  const p = host.p;
  const g = host.stage;

  host.code(CODE_POP, { title: '出栈序列 · 栈模拟' });

  const IN = [1, 2, 3, 4];
  const TARGET = [2, 3, 4, 1];

  /* 顶部：输入序列 */
  txt(g, '输入序列（只能按 1→4 的顺序进栈）', { x: 340, y: 16, size: 11, fill: p.text3, anchor: 'start', mono: false });
  const inCells = IN.map((v, i) =>
    cell(g, { x: 340 + i * 66, y: 32, w: 54, h: 38, text: v, fill: p.surface, stroke: p.line2, color: p.text1 })
  );

  /* 左侧：栈 */
  txt(g, '栈（后进先出）', { x: 150, y: 16, size: 11, fill: p.text3, anchor: 'start', mono: false });
  const SW = 96;
  const SH = 42;
  const slotY = (i) => 200 - i * 46;
  const slots = [0, 1, 2, 3].map((i) =>
    cell(g, { x: 150, y: slotY(i), w: SW, h: SH, text: '', fill: p.surface2, stroke: p.line2, dash: '4 3', sw: 1.2 })
  );
  const topTag = txt(g, 'top', { x: 150 + SW + 10, y: slotY(0) + SH / 2, size: 11, fill: p.accent, weight: 700, anchor: 'start', opacity: 0 });
  txt(g, 'bottom', { x: 150 + SW + 10, y: slotY(0) + SH / 2 + 26, size: 10.5, fill: p.text3, anchor: 'start' });

  /* 底部：已出栈 */
  txt(g, '已出栈（目标序列 2 3 4 1）', { x: 340, y: 236, size: 11, fill: p.text3, anchor: 'start', mono: false });
  const outCells = [0, 1, 2, 3].map((i) =>
    cell(g, { x: 340 + i * 66, y: 252, w: 54, h: 38, text: '', fill: p.surface2, stroke: p.line2, dash: '4 3', sw: 1.2 })
  );

  /* 右侧：结论 */
  const targetTxt = txt(g, `目标：${TARGET.join(' ')}`, { x: 720, y: 120, size: 15, fill: p.accent2, weight: 700, opacity: 0, mono: false });
  const verdict = txt(g, '✓ 合法', { x: 720, y: 168, size: 18, fill: p.ok, weight: 700, opacity: 0, mono: false });

  const cxIn = (i) => 340 + i * 66 + 27;
  const cxOut = (i) => 340 + i * 66 + 27;

  function render(stackArr, outArr) {
    slots.forEach((s, i) => {
      const v = stackArr[i];
      const on = v != null;
      s.setText(on ? String(v) : '');
      s.setFill(on ? p.surface : p.surface2);
      s.setStroke(on ? p.accent2 : p.line2, on ? 1.8 : 1.2);
      s.setColor(p.text1);
    });
    outCells.forEach((c, i) => {
      const v = outArr[i];
      const on = v != null;
      c.setText(on ? String(v) : '');
      c.setFill(on ? '#EAF6F3' : p.surface2);
      c.setStroke(on ? p.ok : p.line2, on ? 1.8 : 1.2);
    });
    const done = new Set([...stackArr, ...outArr].filter((v) => v != null));
    inCells.forEach((c, i) => {
      const d = done.has(IN[i]);
      c.setFill(d ? p.surface3 : p.surface);
      c.setColor(d ? p.text3 : p.text1);
      c.setOpacity(1);
    });
    const top = stackArr.filter((v) => v != null).length - 1;
    if (top >= 0) {
      topTag.setAttribute('opacity', 1);
      topTag.setAttribute('y', slotY(top) + SH / 2);
    } else {
      topTag.setAttribute('opacity', 0);
    }
  }

  let seq = 0;
  function later(sec, fn) {
    const my = seq;
    host.after(sec, () => { if (my === seq) fn(); });
  }

  function fly(v, ax, ay, bx, by, color) {
    const t = txt(g, String(v), { x: ax, y: ay, size: 16, weight: 700, fill: color });
    host.tween(0, 1, 0.42, (ev) => {
      t.setAttribute('x', ax + (bx - ax) * ev);
      t.setAttribute('y', ay + (by - ay) * ev);
    }, { onDone: () => t.remove() });
  }

  /* 一次 push：从输入格飞到栈顶槽 */
  const STEPS = [
    {
      cap: '规则：输入只能按 <b>1→2→3→4</b> 依次进栈，每次只允许<b>栈顶</b>出栈，栈空不能出',
      line: [6, 9, 10, 11],
      enter() {
        seq += 1;
        render([], []);
        targetTxt.setAttribute('opacity', 0);
        verdict.setAttribute('opacity', 0);
      },
    },
    {
      cap: '题目：给定出栈序列 <b>2 3 4 1</b>，用栈模拟判断它是否合法',
      line: [1, 4],
      enter() {
        seq += 1;
        render([], []);
        targetTxt.setAttribute('opacity', 1);
        verdict.setAttribute('opacity', 0);
      },
    },
    {
      cap: '要第一个出 2：先把 <b>1、2</b> 压栈，再弹栈顶 2 ✓',
      line: [6, 9, 10, 11],
      enter() {
        seq += 1;
        render([], []);
        targetTxt.setAttribute('opacity', 1);
        fly(1, cxIn(0), 51, 198, slotY(0) + SH / 2, p.accent);
        later(0.45, () => {
          render([1], []);
          fly(2, cxIn(1), 51, 198, slotY(1) + SH / 2, p.accent);
        });
        later(0.95, () => {
          render([1, 2], []);
          fly(2, 198, slotY(1) + SH / 2, cxOut(0), 271, p.ok);
        });
        later(1.5, () => render([1], [2]));
      },
    },
    {
      cap: '要出 3：把 <b>3</b> 压进去，栈顶正好是 3 ✓（1 被压在下面出不来）',
      line: [6, 9, 11],
      enter() {
        seq += 1;
        render([1], [2]);
        targetTxt.setAttribute('opacity', 1);
        fly(3, cxIn(2), 51, 198, slotY(1) + SH / 2, p.accent);
        later(0.45, () => {
          render([1, 3], [2]);
          fly(3, 198, slotY(1) + SH / 2, cxOut(1), 271, p.ok);
        });
        later(1.0, () => render([1], [2, 3]));
      },
    },
    {
      cap: '要出 4：压 <b>4</b> 再弹 ✓ —— 想先出 4 就必须让 1、3 一直压在栈里',
      line: [6, 9, 11],
      enter() {
        seq += 1;
        render([1], [2, 3]);
        targetTxt.setAttribute('opacity', 1);
        fly(4, cxIn(3), 51, 198, slotY(1) + SH / 2, p.accent);
        later(0.45, () => {
          render([1, 4], [2, 3]);
          fly(4, 198, slotY(1) + SH / 2, cxOut(2), 271, p.ok);
        });
        later(1.0, () => render([1], [2, 3, 4]));
      },
    },
    {
      cap: '最后只剩 1，弹出 ✓；输入用完、栈也空了 —— 该序列<b>合法</b>',
      line: [11, 12, 15],
      enter() {
        seq += 1;
        render([1], [2, 3, 4]);
        targetTxt.setAttribute('opacity', 1);
        fly(1, 198, slotY(0) + SH / 2, cxOut(3), 271, p.ok);
        later(0.5, () => {
          render([], TARGET);
          host.tween(0, 1, 0.5, (v) => verdict.setAttribute('opacity', v));
        });
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 2.9 });
}
