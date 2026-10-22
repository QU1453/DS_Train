/**
 * 3D 演示：顺序栈的入栈与出栈（第 3.1 节）
 *
 * 一个竖直的「栈筒」，MaxSize = 5，元素从底部往上堆。
 * 左侧红色箭头是 top 指针，随每次 push / pop 上下移动。
 * 重点演示：top 先自增再写入、栈满上溢、出栈后 top 自减。
 */
import {
  THREE, SceneHost, grid, box, textSprite, dataCell, arrow,
  createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

const MAX = 5;
const SP = 1.06;
const BASE_Y = 0.62;
const CW = 0.92;

const TOKEN = 0xC6D9F5;
const TOPC = 0xE4703F;
const FULL = 0x9FE0B8;
const WARN = 0xE0575B;

// 代码步进面板：行号 0 起，供 step.line 引用
const CODE_STACK = [
  '// 顺序栈：数组 + 栈顶下标 top，MaxSize = 5',
  '#define MaxSize 5',
  'typedef struct {',
  '    ElemType data[MaxSize];   // 静态数组存放元素',
  '    int top;                  // 栈顶元素下标，空栈为 -1',
  '} SqStack;',
  '',
  'bool Push(SqStack* S, ElemType x) {',
  '    if (S->top == MaxSize - 1) return false;  // 栈满上溢',
  '    S->data[++S->top] = x;                    // 先 ++top 再写入',
  '    return true;',
  '}',
  '',
  'bool Pop(SqStack* S, ElemType* x) {',
  '    if (S->top == -1) return false;           // 栈空下溢',
  '    *x = S->data[S->top];                     // 先取出栈顶元素',
  '    --S->top;                                 // 再让 top 自减',
  '    return true;',
  '}',
];

const STEPS = [
  { cap: '空栈：<b>top = -1</b>，栈中没有任何元素。顺序栈用一个数组 <code>data[MaxSize]</code> 加一个 <code>top</code> 下标就能实现。', op: null, line: [1, 3, 4] },
  { cap: '<code>Push(a)</code>：<b>top 先加 1（-1 → 0）</b>，再执行 <code>data[top] = x</code>。入栈永远只在<b>栈顶</b>发生。', op: ['push', 'a'], line: [8, 9] },
  { cap: '<code>Push(b)</code>：top = 1，b 压在 a 上面。<b>后进</b>的元素<b>先出</b>，这就是 LIFO。', op: ['push', 'b'], line: 9 },
  { cap: '<code>Push(c)</code>：top = 2。注意栈内元素顺序 a、b、c，越靠上越「新」。', op: ['push', 'c'], line: 9 },
  { cap: '<code>Push(d)</code>：top = 3。四个元素依次压栈。', op: ['push', 'd'], line: 9 },
  { cap: '<code>Push(e)</code>：top = 4 = <b>MaxSize − 1</b>，此时<b>栈满</b>，再没有任何空位。', op: ['push', 'e'], line: [8, 9] },
  { cap: '<b>上溢</b>：栈满还要入栈，<code>Push</code> 里会判 <code>if (top == MaxSize-1)</code> 然后报错退出。这是顺序栈的固有缺陷。', op: ['overflow'], line: 8 },
  { cap: '<code>Pop()</code>：先取出 <code>data[top]</code> 的值，再 <b>top 自减（4 → 3）</b>。弹栈也只能在栈顶。', op: ['pop'], line: [15, 16] },
  { cap: '再 <code>Pop()</code>：d 出栈，top = 2。出栈顺序 <b>e、d</b>，正好与入栈顺序相反。', op: ['pop'], line: [15, 16] },
  { cap: '再 <code>Pop()</code>：c 出栈，top = 1。<b>入栈出栈都只改 top 一个变量，时间复杂度 O(1)</b>。', op: ['pop'], line: [14, 15, 16] },
  { cap: '小结：顺序栈用「数组 + 栈顶下标」实现，<b>栈空 top = −1，栈满 top = MaxSize − 1</b>，入栈先 <code>++top</code> 再赋值，出栈先取值再 <code>--top</code>。', op: null, line: [4, 9, 16] },
];

export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [5.4, 5.4, 10.4],
    target: [0.2, 2.0, 0],
    minDist: 6,
    maxDist: 26,
    label: 'SEQUENTIAL STACK · PUSH / POP',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(18));

  // 底座 + 左右侧壁，形成「栈筒」
  const baseW = CW + 0.55;
  const base = box(baseW, 0.18, 0.82, p.surface3, { roughness: 0.7, edgeOpacity: 0.12 });
  base.position.set(0, BASE_Y - 0.58, 0);
  host.scene.add(base);

  const railH = MAX * SP + 0.55;
  for (const sx of [-1, 1]) {
    const rail = box(0.1, railH, 0.82, p.surface3, { roughness: 0.6, edgeOpacity: 0.1, opacity: 0.75 });
    rail.position.set(sx * (CW / 2 + 0.22), BASE_Y - 0.5 + railH / 2, 0);
    host.scene.add(rail);
  }

  // 标题与计数
  const title = textSprite('栈底', { height: 0.44, color: p.text3 });
  title.position.set(-2.55, BASE_Y - 0.55, 0);
  host.scene.add(title);

  const counter = textSprite('top = -1    MaxSize − 1 = 4', { height: 0.5, color: p.text2 });
  counter.position.set(-0.1, BASE_Y + MAX * SP + 0.9, 0);
  host.scene.add(counter);

  const warnSprite = textSprite('⚠ 上溢 OVERFLOW', { height: 0.66, color: '#B3261E', bg: '#FDE7E6', border: '#E0575B' });
  warnSprite.position.set(2.9, BASE_Y + 2.4, 0);
  warnSprite.visible = false;
  host.scene.add(warnSprite);

  let mark = null;
  let stack = [];

  function setTopMark(level) {
    if (mark) { host.scene.remove(mark); disposeGroup(mark); mark = null; }
    counter.setText(`top = ${level}    MaxSize − 1 = 4`);
    if (level < 0) {
      const g = new THREE.Group();
      g.add(arrow(new THREE.Vector3(-2.0, BASE_Y - 0.55, 0), new THREE.Vector3(-0.68, BASE_Y - 0.55, 0), TOPC, { headLen: 0.28, headR: 0.1 }));
      const lb = textSprite('top', { height: 0.42, color: '#C0392B', weight: 700 });
      lb.position.set(-2.42, BASE_Y - 0.55, 0);
      g.add(lb);
      host.scene.add(g);
      mark = g;
      return;
    }
    const y = BASE_Y + level * SP;
    const g = new THREE.Group();
    g.add(arrow(new THREE.Vector3(-2.0, y, 0), new THREE.Vector3(-0.68, y, 0), TOPC, { headLen: 0.28, headR: 0.1 }));
    const lb = textSprite('top', { height: 0.42, color: '#C0392B', weight: 700 });
    lb.position.set(-2.42, y, 0);
    g.add(lb);
    host.scene.add(g);
    mark = g;
  }

  function clearStack() {
    stack.forEach((t) => { host.scene.remove(t); disposeGroup(t); });
    stack = [];
    warnSprite.visible = false;
    setTopMark(-1);
  }

  function applyOp(op, animate) {
    if (!op) return;
    const [kind, ch] = op;

    if (kind === 'push') {
      const i = stack.length;
      if (i >= MAX) return;
      const t = dataCell(ch, TOKEN, { w: CW, h: CW, d: 0.5, textHeight: 0.56, roughness: 0.4 });
      t.position.set(0, BASE_Y + i * SP + 2.3, 0);
      host.scene.add(t);
      stack.push(t);
      const target = BASE_Y + i * SP;
      if (animate) tw.to(t.position, { y: target }, 0.5);
      else t.position.y = target;
      setTopMark(i);
      if (i === MAX - 1) {
        stack.forEach((s) => glow(s.face, FULL, 0.35));
      }
      return;
    }

    if (kind === 'pop') {
      const t = stack.pop();
      if (!t) return;
      const up = t.position.y;
      t.face.material.color.setHex(0xFFC98A);
      glow(t.face, 0xFFB454, 0.5);
      const drop = () => { host.scene.remove(t); disposeGroup(t); };
      if (animate) tw.to(t.position, { y: up + 2.1 }, 0.42, { onDone: drop });
      else drop();
      setTopMark(stack.length - 1);
      stack.forEach((s) => { s.face.material.emissiveIntensity = 0.0; });
      return;
    }

    if (kind === 'overflow') {
      warnSprite.visible = true;
      stack.forEach((s) => { s.face.material.color.setHex(0xF2B8B6); glow(s.face, WARN, 0.5); });
      if (animate) {
        tw.to(warnSprite.position, { x: 2.9, y: BASE_Y + 2.9 }, 0.35);
        tw.to(warnSprite.position, { x: 2.9, y: BASE_Y + 2.4 }, 0.35, { delay: 0.35 });
      }
    }
  }

  let applied = -1;
  function setIndex(i) {
    if (i > applied) {
      for (let k = applied + 1; k <= i; k++) applyOp(STEPS[k].op, k === i);
    } else if (i < applied) {
      clearStack();
      for (let k = 1; k <= i; k++) applyOp(STEPS[k].op, false);
    }
    applied = i;
  }

  host.hint('拖动旋转 · 滚轮缩放<br>看清 <b>top</b> 指针的每一次移动');
  host.code(CODE_STACK, { title: '顺序栈 · 入栈 / 出栈' });
  createPlayer(host, STEPS, { dwell: 1.35, onIndex: setIndex });
}
