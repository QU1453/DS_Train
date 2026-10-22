/**
 * 3D 演示：算符优先法求中缀表达式的值（第 3.3 节）
 *
 * 左侧「运算符栈 OPTR」，右侧「操作数栈 OPND」，地面上一排待扫描的字符。
 * 演示 (3+4)*2 的完整扫描过程：数字直接入操作数栈、运算符按优先级入栈、
 * 遇到右括号连续退栈计算、扫描结束后弹完剩余运算符。
 */
import {
  THREE, SceneHost, grid, box, textSprite, dataCell,
  createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

const OPX = -3.0;
const NUMX = 1.1;
const BASE_Y = 0.86;
const SP = 1.04;
const CW = 0.86;

const TOKENS = ['(', '3', '+', '4', ')', '*', '2'];
const TOK_X0 = -3.9;
const TOK_SP = 1.18;
const TOK_Z = 3.55;

const NUMC = 0xC6D9F5;
const OPC = 0xFFD9B0;
const PAREN = 0xCFE3D6;
const RES = 0x9FE0B8;

// 代码步进面板：行号 0 起，供 step.line 引用
const CODE_EXPR = [
  '// 算符优先法：OPTR 存运算符，OPND 存操作数',
  'double Evaluate(char* expr) {',
  '    char ch; InitStack(optr); InitStack(opnd);      // 两个栈初始化',
  '    for (int i = 0; (ch = expr[i]) != \'\\0\'; ++i) { // 逐个扫描字符',
  '        if (ch >= \'0\' && ch <= \'9\') {              // 数字：直接入操作数栈',
  '            Push(opnd, ch - \'0\');',
  '        } else if (ch == \'(\') {                    // 左括号：直接入运算符栈',
  '            Push(optr, ch);',
  '        } else if (ch == \')\') {                    // 右括号：算到 ( 为止',
  '            while (Top(optr) != \'(\') Calc(optr, opnd);',
  '            Pop(optr, ch);                         // 弹出 ( 丢弃',
  '        } else {                                   // 运算符：比较优先级',
  '            while (!Empty(optr) && !Lower(Top(optr), ch))',
  '                Calc(optr, opnd);                  // 栈顶优先级高则先算',
  '            Push(optr, ch);',
  '        }',
  '    }',
  '    while (!Empty(optr)) Calc(optr, opnd);         // 扫完弹尽剩余运算符',
  '    return Top(opnd);                              // 栈顶即结果',
  '}',
];

const STEPS = [
  { cap: '中缀表达式 <b>(3+4)*2</b>，从左到右逐个扫描。准备两个栈：<b>运算符栈 OPTR</b> 存运算符和括号，<b>操作数栈 OPND</b> 存数字。', op: [['scan', -1]], line: [2, 3] },
  { cap: '扫到 <b>(</b>：左括号<b>直接压入运算符栈</b>，它相当于「开启一个更高优先级的区间」。', op: [['scan', 0], ['pushOp', '(']], line: [6, 7] },
  { cap: '扫到 <b>3</b>：数字<b>直接压入操作数栈</b>，不参与任何优先级比较。', op: [['scan', 1], ['pushNum', '3']], line: [4, 5] },
  { cap: '扫到 <b>+</b>：与栈顶 <b>(</b> 比较。<b>左括号在栈内优先级最低</b>，所以 + 直接入栈。', op: [['scan', 2], ['pushOp', '+']], line: [11, 12, 14] },
  { cap: '扫到 <b>4</b>：压入操作数栈。此刻操作数栈 3、4，运算符栈 (、+。', op: [['scan', 3], ['pushNum', '4']], line: [4, 5] },
  { cap: '扫到 <b>)</b>：<b>连续弹运算符并计算，直到遇见 (</b> —— 弹 +、弹 4 和 3，算出 <b>3+4 = 7</b> 压回操作数栈，最后把 ( 弹出丢弃。', op: [['scan', 4], ['calc', '*', 3, 4, 7, '+'], ['popOp', '(']], line: [8, 9, 10] },
  { cap: '扫到 <b>*</b>：运算符栈已<b>空</b>，* 直接入栈。', op: [['scan', 5], ['pushOp', '*']], line: [11, 14] },
  { cap: '扫到 <b>2</b>：压入操作数栈。', op: [['scan', 6], ['pushNum', '2']], line: [4, 5] },
  { cap: '扫描结束：<b>把剩余运算符全部弹完</b> —— 弹 *、弹 2 和 7，算出 <b>7*2 = 14</b>。', op: [['scan', -1], ['calc', '*', 7, 2, 14, '*']], line: 17 },
  { cap: '操作数栈中<b>只剩一个数</b>，它就是结果 <b>14</b>。<b>时间复杂度 O(n)</b>：每个数字、每个运算符至多进栈出栈各一次。', op: [['result', 14]], line: 18 },
];

export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0, 7.6, 13.2],
    target: [0, 2.3, 0.9],
    minDist: 9,
    maxDist: 30,
    maxPolarAngle: Math.PI * 0.47,
    label: 'EXPRESSION EVALUATION · TWO STACKS',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(22));

  /* ---------------- 两块栈底座 ---------------- */
  [[OPX, '运算符栈 OPTR'], [NUMX, '操作数栈 OPND']].forEach(([x, name]) => {
    const plinth = box(1.34, 0.16, 1.06, p.surface3, { roughness: 0.7, edgeOpacity: 0.12 });
    plinth.position.set(x, BASE_Y - 0.62, 0);
    host.scene.add(plinth);
    const lb = textSprite(name, { height: 0.48, color: p.text2 });
    lb.position.set(x, BASE_Y - 1.16, 0);
    host.scene.add(lb);
  });

  /* ---------------- 待扫描字符条 ---------------- */
  const tokCells = TOKENS.map((ch, i) => {
    const c = dataCell(ch, 0xE9EEF5, {
      w: 0.92, h: 0.92, d: 0.4, textHeight: 0.5,
      pos: [TOK_X0 + i * TOK_SP, 0.72, TOK_Z],
    });
    host.scene.add(c);
    return c;
  });
  const scanTag = textSprite('↓ 扫描位置', { height: 0.42, color: '#B3261E' });
  scanTag.position.set(TOK_X0, 0.16, TOK_Z);
  host.scene.add(scanTag);

  /* ---------------- 状态 ---------------- */
  const opStack = [];
  const numStack = [];
  const trash = [];

  const resultTag = textSprite('结果 = ?', { height: 0.72, color: p.text2 });
  resultTag.position.set(0, 5.4, 0);
  host.scene.add(resultTag);

  function kill(t, animate) {
    if (!t) return;
    const drop = () => {
      host.scene.remove(t);
      disposeGroup(t);
      const k = trash.indexOf(t);
      if (k >= 0) trash.splice(k, 1);
    };
    if (animate) {
      trash.push(t);
      tw.to(t.position, { y: t.position.y + 1.9 }, 0.36, { onDone: drop });
      tw.to(t.scale, { x: 0.01, y: 0.01, z: 0.01 }, 0.36);
    } else drop();
  }

  function pushCell(arr, x, text, color, animate) {
    const i = arr.length;
    const t = dataCell(text, color, { w: CW, h: CW, d: 0.46, textHeight: 0.5 });
    t.position.set(x, BASE_Y + i * SP + 1.9, 0);
    host.scene.add(t);
    arr.push(t);
    const y = BASE_Y + i * SP;
    if (animate) tw.to(t.position, { y }, 0.4);
    else t.position.y = y;
    return t;
  }

  function restack(arr, x, animate) {
    arr.forEach((t, i) => {
      const y = BASE_Y + i * SP;
      if (animate) tw.to(t.position, { y }, 0.3);
      else t.position.y = y;
    });
  }

  function clearAll() {
    [...opStack, ...numStack, ...trash].forEach((t) => {
      host.scene.remove(t);
      disposeGroup(t);
    });
    opStack.length = 0;
    numStack.length = 0;
    trash.length = 0;
    resultTag.setText('结果 = ?');
    tokCells.forEach((c) => {
      c.face.material.color.setHex(0xE9EEF5);
      c.face.material.emissiveIntensity = 0;
    });
  }

  function applyOp(op, animate) {
    const kind = op[0];

    if (kind === 'scan') {
      const idx = op[1];
      tokCells.forEach((c, i) => {
        c.face.material.color.setHex(i === idx ? 0xFFC98A : 0xE9EEF5);
        glow(c.face, 0xFFB454, i === idx ? 0.5 : 0);
      });
      const x = idx >= 0 ? TOK_X0 + idx * TOK_SP : TOK_X0;
      if (animate) tw.to(scanTag.position, { x }, 0.28);
      else scanTag.position.x = x;
      return;
    }

    if (kind === 'pushOp') {
      const ch = op[1];
      pushCell(opStack, OPX, ch, ch === '(' ? PAREN : OPC, animate);
      return;
    }

    if (kind === 'pushNum') {
      pushCell(numStack, NUMX, op[1], NUMC, animate);
      return;
    }

    if (kind === 'popOp') {
      const t = opStack.pop();
      kill(t, animate);
      return;
    }

    if (kind === 'calc') {
      const [, opCh, , , res, opSym] = op;
      const b = numStack.pop();
      const a = numStack.pop();
      const o = opStack.pop();
      if (o) { o.value.setText(opSym || opCh); glow(o.face, 0xFF8A3D, 0.7); }
      kill(b, animate);
      kill(a, animate);
      kill(o, animate);
      const cell = dataCell(String(res), RES, { w: CW, h: CW, d: 0.46, textHeight: 0.5 });
      cell.position.set(NUMX, BASE_Y + numStack.length * SP + 2.2, 0);
      host.scene.add(cell);
      numStack.push(cell);
      const y = BASE_Y + (numStack.length - 1) * SP;
      if (animate) tw.to(cell.position, { y }, 0.45);
      else cell.position.y = y;
      glow(cell.face, RES, 0.25);
      restack(numStack, NUMX, animate);
      return;
    }

    if (kind === 'result') {
      resultTag.setText('结果 = ' + op[1]);
      resultTag.material.needsUpdate = true;
      if (numStack[0]) {
        numStack[0].face.material.color.setHex(RES);
        glow(numStack[0].face, 0x2E9E6B, 0.6);
        numStack[0].scale.setScalar(1.25);
        if (animate) tw.to(numStack[0].scale, { x: 1, y: 1, z: 1 }, 0.5);
        else numStack[0].scale.setScalar(1);
      }
    }
  }

  let applied = -1;
  function setIndex(i) {
    if (i > applied) {
      for (let k = applied + 1; k <= i; k++) {
        STEPS[k].op.forEach((o, j) => applyOp(o, k === i && j === STEPS[k].op.length - 1));
      }
    } else if (i < applied) {
      tw.clear();
      clearAll();
      for (let k = 0; k <= i; k++) STEPS[k].op.forEach((o) => applyOp(o, false));
    }
    applied = i;
  }

  host.hint('拖动旋转观察两个栈的消长<br>字幕会给出每一步的<b>优先级判断</b>');
  host.code(CODE_EXPR, { title: '算符优先法 · 两个栈求值' });
  createPlayer(host, STEPS, { dwell: 1.55, onIndex: setIndex });
}
