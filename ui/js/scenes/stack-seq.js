/**
 * 3D 演示：出栈序列枚举（第 3.1 节）
 *
 * 输入序列固定 a b c，让 a、b、c 依次进栈；进栈与出栈允许交替。
 * 底部按钮可切换 5 种合法出栈序列，逐个动画演示「什么时候进、什么时候出」。
 * 结论：3 个元素共 5 种合法出栈序列（cab 不可能）。
 */
import {
  SceneHost, grid, box, textSprite, dataCell,
  createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

const ORDER = ['a', 'b', 'c'];
const IN_X = [-4.7, -3.7, -2.7];
const OUT_X = [2.3, 3.3, 4.3];
const IN_Y = 2.5;
const BASE_Y = 0.62;
const SP = 1.06;
const CW = 0.9;
const VARIANT = ['abc', 'acb', 'bac', 'bca', 'cba'];

const COLORS = { a: 0xC6D9F5, b: 0xBCE7CE, c: 0xF8D9A8 };

// 代码步进面板：行号 0 起，供 step.line 引用
const CODE_STACK_SEQ = [
  '// 出栈序列枚举：a、b、c 依次进栈，进栈与出栈可以交替',
  'bool Push(SeqStack* S, ElemType x) {',
  '    if (S->top == MaxSize - 1) return false;   // 栈满',
  '    S->data[++S->top] = x;                     // 进栈：先 ++top 再写入',
  '    return true;',
  '}',
  '',
  'bool Pop(SeqStack* S, ElemType* x) {',
  '    if (S->top == -1) return false;            // 栈空',
  '    *x = S->data[S->top];                      // 取出栈顶元素',
  '    --S->top;                                  // 再让 top 自减',
  '    return true;',
  '}',
  '',
  '// 按目标出栈序列 out[] 模拟：栈顶不等于 out[k] 就继续进栈',
  'for (int k = 0; k < n; ++k) {',
  '    while (S.top == -1 || S.data[S.top] != out[k])',
  '        Push(&S, in[next++]);                  // 还有元素就继续进栈',
  '    Pop(&S, &x);                               // 栈顶正是 out[k]，弹出',
  '}',
];

function makeSteps(out) {
  const steps = [];
  const chars = out.split('');
  steps.push({
    cap: `目标出栈序列：<b>${chars.join(' ')}</b>。三个元素<b>依次进栈</b>，中间可以随时出栈。`,
    op: null,
    line: [0, 15],
  });
  let next = 0;
  const st = [];
  let printed = 0;
  for (const ch of chars) {
    while (next < ORDER.length && (st.length === 0 || st[st.length - 1] !== ch)) {
      const c = ORDER[next++];
      st.push(c);
      steps.push({ cap: `把 <b>${c}</b> 压入栈顶（栈内：${st.join(' ')}）。`, op: ['in', c], line: [16, 17] });
    }
    const top = st.pop();
    printed++;
    steps.push({ cap: `栈顶正是 <b>${top}</b>，弹出 → 输出序列第 ${printed} 个元素。`, op: ['out', top], line: [9, 10, 18] });
  }
  steps.push({
    cap: `得到 <b>${chars.join(' ')}</b>。3 个元素的合法出栈序列共 <b>5</b> 种：abc、acb、bac、bca、cba；<b>cab 不可能</b>——c 先出说明 a、b 都已进栈，出完 c 后栈顶必是 b。`,
    op: null,
    line: [14, 18],
  });
  return steps;
}

export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0.4, 5.6, 12.6],
    target: [0, 1.4, 0],
    minDist: 8,
    maxDist: 30,
    maxPolarAngle: Math.PI * 0.49,
    label: 'STACK PERMUTATIONS · a b c',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(22));

  function platform(cx, w, label) {
    const pl = box(w, 0.14, 1.5, p.surface3, { roughness: 0.75, edgeOpacity: 0.1 });
    pl.position.set(cx, 0.06, 0);
    host.scene.add(pl);
    const lb = textSprite(label, { height: 0.42, color: p.text3 });
    lb.position.set(cx, 0.62, 1.15);
    host.scene.add(lb);
  }
  platform(-3.7, 3.4, '输入序列（进栈顺序）');
  platform(0, 1.9, '栈 STACK');
  platform(3.3, 3.4, '输出序列（出栈顺序）');

  const counter = textSprite('出栈序列：', { height: 0.56, color: p.text2, weight: 700 });
  counter.position.set(0.4, BASE_Y + 3.95, 0);
  host.scene.add(counter);

  const tokens = {};
  let stackArr = [];
  let outArr = [];

  function sceneReset() {
    Object.values(tokens).forEach((t) => { host.scene.remove(t); disposeGroup(t); });
    ORDER.forEach((ch, i) => {
      const t = dataCell(ch, COLORS[ch], { w: CW, h: CW, d: 0.48, textHeight: 0.55, roughness: 0.4 });
      t.position.set(IN_X[i], IN_Y, 0);
      t.userData.base = COLORS[ch];
      host.scene.add(t);
      tokens[ch] = t;
    });
    stackArr = [];
    outArr = [];
    counter.setText('出栈序列：');
  }

  function toSlot(t, x, y, animate) {
    if (animate) tw.to(t.position, { x, y }, 0.5);
    else t.position.set(x, y, t.position.z);
  }

  function applyOp(op, animate) {
    if (!op) return;
    const [kind, ch] = op;
    const t = tokens[ch];
    if (!t) return;
    if (kind === 'in') {
      const idx = stackArr.length;
      stackArr.push(ch);
      t.face.material.color.setHex(0xFFCF9A);
      glow(t.face, 0xFFB454, 0.5);
      toSlot(t, 0, BASE_Y + idx * SP, animate);
      counter.setText('入栈 → ' + stackArr.join(' '));
      return;
    }
    if (kind === 'out') {
      const idx = stackArr.lastIndexOf(ch);
      if (idx >= 0) stackArr.splice(idx, 1);
      outArr.push(ch);
      const slot = outArr.length - 1;
      t.face.material.color.setHex(COLORS[ch]);
      glow(t.face, 0x2E9E6B, 0.3);
      toSlot(t, OUT_X[slot] != null ? OUT_X[slot] : 4.3, BASE_Y, animate);
      counter.setText('出栈 → ' + outArr.join(' '));
    }
  }

  let player = null;
  let stepList = [];
  let applied = -1;
  let current = 'abc';
  let variantBtns = [];

  function setIndex(i) {
    if (i > applied) {
      for (let k = applied + 1; k <= i; k++) applyOp(stepList[k].op, k === i);
    } else if (i < applied) {
      sceneReset();
      for (let k = 1; k <= i; k++) applyOp(stepList[k].op, false);
    }
    applied = i;
  }

  function paintVariants() {
    variantBtns.forEach((b) => b.classList.toggle('is-active', b.dataset.variant === current));
  }

  function attachVariantButtons() {
    const bar = host.node.querySelector('.scene__bar');
    if (!bar) return;
    variantBtns = VARIANT.map((v) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scene__btn' + (v === current ? ' is-active' : '');
      b.dataset.variant = v;
      b.textContent = v;
      b.addEventListener('click', () => start(v));
      return b;
    });
    variantBtns.slice().reverse().forEach((b) => bar.prepend(b));
  }

  function start(v) {
    if (player) player.pause();
    current = v;
    stepList = makeSteps(v);
    sceneReset();
    applied = -1;
    player = createPlayer(host, stepList, { dwell: 1.3, onIndex: setIndex });
    attachVariantButtons();
    paintVariants();
  }

  host.hint('拖动旋转 · 滚轮缩放<br>按钮切换 5 种合法出栈序列');
  // 各分支共用同一套进栈 / 出栈算法，面板只需写一次
  host.code(CODE_STACK_SEQ, { title: '出栈序列枚举 · 进栈 / 出栈' });
  start('abc');
}
