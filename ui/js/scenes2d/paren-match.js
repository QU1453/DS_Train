/**
 * paren-match.js —— 3.1 栈的应用：括号匹配（二维演示）
 * 契约：<div class="anim2d" data-anim="paren-match"></div>
 */
import { Host2D, createPlayer2d, svgEl, txt, cell } from './_runtime.js';

/* 代码步进面板对应的算法：左括号入栈、右括号与栈顶配对 */
const CODE_PAREN = [
  '// 括号匹配：只允许 () [] {} 三类括号',
  'bool bracketMatch(char* S) {',
  '    SqStack st;',
  '    InitStack(&st);                 // 初始化空栈',
  '    for (int i = 0; S[i]; ++i) {',
  '        char c = S[i];',
  '        if (c == \'(\' || c == \'[\' || c == \'{\')',
  '            Push(&st, c);           // 左括号入栈',
  '        else {',
  '            if (StackEmpty(st)) return false;',
  '            char t;',
  '            Pop(&st, &t);           // 弹出栈顶',
  '            if (!Match(t, c)) return false;',
  '        }',
  '    }',
  '    return StackEmpty(st);          // 栈空才算匹配',
  '}',
];

export async function mount(node) {
  const host = new Host2D(node, { label: 'STACK · 括号匹配' });
  const p = host.p;
  const g = host.stage;

  host.code(CODE_PAREN, { title: '括号匹配 · 顺序栈' });

  const CH = ['(', '(', ')', '[', ']', ')'];
  const W = 46;
  const GAP = 16;
  const X0 = 236;
  const YS = 58;
  const chX = (i) => X0 + i * (W + GAP);

  txt(g, '待检查的括号串 S', { x: X0, y: 30, size: 11, fill: p.text3, anchor: 'start', mono: false });

  const chCells = CH.map((c, i) =>
    cell(g, { x: chX(i), y: YS, w: W, h: 44, text: c, fill: p.surface, stroke: p.line2, color: p.text1, size: 20 })
  );

  /* 扫描指针 */
  const ptr = svgEl('polygon', { points: `${chX(0) + W / 2 - 6},${YS + 52} ${chX(0) + W / 2 + 6},${YS + 52} ${chX(0) + W / 2},${YS + 44}`, fill: p.accent }, g);
  ptr.setAttribute('opacity', 0);

  /* 栈 */
  const SW = 88;
  const SH = 36;
  const SX = 690;
  const slotY = (i) => 214 - i * 40;
  txt(g, '栈（暂存左括号）', { x: SX, y: 30, size: 11, fill: p.text3, anchor: 'start', mono: false });
  const slots = [0, 1, 2, 3, 4, 5].map((i) =>
    cell(g, { x: SX, y: slotY(i), w: SW, h: SH, text: '', fill: p.surface2, stroke: p.line2, dash: '4 3', sw: 1.2, size: 18 })
  );

  const verdict = txt(g, '✓ 括号匹配', { x: 120, y: 210, size: 17, fill: p.ok, weight: 700, opacity: 0, mono: false });
  const note = txt(g, '', { x: 120, y: 244, size: 12, fill: p.text3, opacity: 0, mono: false });

  function render(stack, cur) {
    slots.forEach((s, i) => {
      const v = stack[i];
      const on = v != null;
      s.setText(on ? v : '');
      s.setFill(on ? p.surface : p.surface2);
      s.setStroke(on ? p.accent2 : p.line2, on ? 1.8 : 1.2);
    });
    chCells.forEach((c, i) => {
      const done = i < cur;
      const isCur = i === cur;
      c.setFill(isCur ? '#EAF6F3' : done ? p.surface3 : p.surface);
      c.setStroke(isCur ? p.accent : p.line2, isCur ? 2.2 : 1.5);
      c.setColor(done ? p.text3 : p.text1);
    });
    if (cur >= 0 && cur < CH.length) {
      ptr.setAttribute('opacity', 1);
      ptr.setAttribute('points', `${chX(cur) + W / 2 - 6},${YS + 52} ${chX(cur) + W / 2 + 6},${YS + 52} ${chX(cur) + W / 2},${YS + 44}`);
    } else {
      ptr.setAttribute('opacity', 0);
    }
  }

  let seq = 0;
  function later(sec, fn) {
    const my = seq;
    host.after(sec, () => { if (my === seq) fn(); });
  }

  function fly(ch, bx, by, color) {
    const t = txt(g, ch, { x: bx, y: by, size: 19, weight: 700, fill: color });
    return t;
  }

  /* 把某个字符从串里搬到栈顶槽（带飞行） */
  function pushChar(idx, depth) {
    const ax = chX(idx) + W / 2;
    const ay = YS + 22;
    const bx = SX + SW / 2;
    const by = slotY(depth - 1) + SH / 2;
    const t = fly(CH[idx], ax, ay, p.accent);
    host.tween(0, 1, 0.42, (v) => {
      t.setAttribute('x', ax + (bx - ax) * v);
      t.setAttribute('y', ay + (by - ay) * v);
      t.setAttribute('opacity', 1 - Math.max(0, v - 0.75) / 0.25);
    }, { onDone: () => t.remove() });
  }

  /* 弹出栈顶：从槽里飞出去并淡出 */
  function popChar(ch, depth) {
    const ax = SX + SW / 2;
    const ay = slotY(depth) + SH / 2;
    const t = fly(ch, ax, ay, p.ok);
    host.tween(0, 1, 0.4, (v) => {
      t.setAttribute('x', ax + v * 34);
      t.setAttribute('y', ay - v * 40);
      t.setAttribute('opacity', 1 - v);
    }, { onDone: () => t.remove() });
  }

  const STEPS = [
    {
      cap: '规则：左括号一律压栈；遇到右括号就与 <b>栈顶</b> 比较，同类则弹栈，不同类或栈空则失败',
      line: [6, 7, 11, 12],
      enter() { seq += 1; render([], 0); verdict.setAttribute('opacity', 0); note.setAttribute('opacity', 0); },
    },
    {
      cap: '扫描第 <b>1</b> 个字符 ( ：左括号，压栈',
      line: [6, 7],
      enter() { seq += 1; render(['('], 0); pushChar(0, 1); later(0.45, () => render(['('], 1)); },
    },
    {
      cap: '第 <b>2</b> 个字符 ( ：继续压栈，栈里已有 <i>2</i> 个待配对的左括号',
      line: [6, 7],
      enter() { seq += 1; render(['('], 1); pushChar(1, 2); later(0.45, () => render(['(', '('], 2)); },
    },
    {
      cap: '第 <b>3</b> 个字符 ) ：与栈顶 ( 同类，<b>配对成功</b>，弹出栈顶',
      line: [8, 11, 12],
      enter() {
        seq += 1;
        render(['(', '('], 2);
        popChar(')', 1);
        later(0.45, () => render(['('], 3));
      },
    },
    {
      cap: '第 <b>4</b> 个字符 [ ：左括号，压栈',
      line: [6, 7],
      enter() { seq += 1; render(['('], 3); pushChar(3, 2); later(0.45, () => render(['(', '['], 4)); },
    },
    {
      cap: '第 <b>5</b> 个字符 ] ：与栈顶 [ 同类，配对成功并弹出',
      line: [8, 11, 12],
      enter() {
        seq += 1;
        render(['(', '['], 4);
        popChar(']', 1);
        later(0.45, () => render(['('], 5));
      },
    },
    {
      cap: '第 <b>6</b> 个字符 ) ：与栈顶 ( 配对并弹出 —— 扫描结束且<b>栈空</b>，匹配成功',
      line: [8, 11, 12, 15],
      enter() {
        seq += 1;
        render(['('], 5);
        popChar(')', 0);
        later(0.5, () => {
          render([], 6);
          host.tween(0, 1, 0.5, (v) => verdict.setAttribute('opacity', v));
          note.setAttribute('opacity', 1);
          note.textContent = '右括号多 或 左括号多 都会让栈不空/中途失败';
        });
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 2.6 });
}
