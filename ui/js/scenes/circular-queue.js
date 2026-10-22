/**
 * 3D 演示：循环队列的入队、出队与「假溢出」（第 3.2 节）
 *
 * 6 个队列单元排成一个圆环，front 指向队头元素，rear 指向队尾元素的下一格。
 * 重点演示：rear 走到数组末尾后靠 (rear+1)%MaxSize 折回 0，
 *          从而把出队腾出的空位重新利用，彻底消除顺序队列的假溢出。
 */
import {
  THREE, SceneHost, grid, textSprite, dataCell, arrow, ring,
  createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

const MAX = 6;
const R = 2.42;
const Y = 1.18;
const TAU = Math.PI * 2;

const EMPTY = 0xDDE5EE;
const TOKEN = 0xC6D9F5;
const FRONT_C = 0x2E9E6B;
const REAR_C = 0xE4703F;
const FULL_C = 0x9FE0B8;
const WARN_C = 0xE0575B;

// 代码步进面板：行号 0 起，供 step.line 引用
const CODE_CIRCULAR = [
  '// 循环队列：牺牲一个单元区分队空 / 队满，MaxSize = 6',
  '#define MaxSize 6',
  'typedef struct {',
  '    ElemType data[MaxSize];',
  '    int front, rear;                  // front 指队头，rear 指队尾的下一格',
  '} SqQueue;',
  '',
  'bool EnQueue(SqQueue* Q, ElemType x) {',
  '    if ((Q->rear + 1) % MaxSize == Q->front) return false;  // 队满',
  '    Q->data[Q->rear] = x;                                   // 写入 rear 所指单元',
  '    Q->rear = (Q->rear + 1) % MaxSize;                      // rear 取模后移',
  '    return true;',
  '}',
  '',
  'bool DeQueue(SqQueue* Q, ElemType* x) {',
  '    if (Q->front == Q->rear) return false;                  // 队空',
  '    *x = Q->data[Q->front];                                 // 取出队头元素',
  '    Q->front = (Q->front + 1) % MaxSize;                    // front 取模后移',
  '    return true;',
  '}',
];

const ang = (i) => (i / MAX) * TAU;
const slotPos = (i) => new THREE.Vector3(Math.sin(ang(i)) * R, Y, Math.cos(ang(i)) * R);

/* 每一步：front / rear 的绝对取值 + 需要写入/清空的下标 */
const STEPS = [
  { cap: '空队列：<b>front = rear = 0</b>。循环队列把数组「首尾相接」，用取模运算让下标在 0…MaxSize−1 之间循环。', front: 0, rear: 0, line: [1, 4] },
  { cap: '入队 <b>a</b>：先写入 <code>Q[rear]</code>，再 <code>rear = (rear+1) % 6 = 1</code>。<b>rear 不是队尾元素，而是队尾元素的下一格</b>。', front: 0, rear: 1, set: [['a', 0]], line: [9, 10] },
  { cap: '入队 <b>b</b>：写入 <code>Q[1]</code>，rear = 2。', front: 0, rear: 2, set: [['b', 1]], line: [9, 10] },
  { cap: '入队 <b>c</b>：写入 <code>Q[2]</code>，rear = 3。', front: 0, rear: 3, set: [['c', 2]], line: [9, 10] },
  { cap: '入队 <b>d</b>：写入 <code>Q[3]</code>，rear = 4。', front: 0, rear: 4, set: [['d', 3]], line: [9, 10] },
  { cap: '入队 <b>e</b>：写入 <code>Q[4]</code>，rear = 5。<b>Rear 已经顶到数组末端</b>。', front: 0, rear: 5, set: [['e', 4]], line: [8, 9, 10] },
  { cap: '<b>队满判定</b>：<code>(rear + 1) % 6 = 0 = front</code>（牺牲一个单元来区分空与满）。此时实际只存了 5 个元素，容量 = MaxSize − 1。', front: 0, rear: 5, full: true, line: 8 },
  { cap: '出队：<code>front = (front+1) % 6 = 1</code>，元素 <b>a</b> 离队，<b>Q[0] 立刻变回空闲</b>。', front: 1, rear: 5, clear: [0], line: [16, 17] },
  { cap: '再出队：front = 2，元素 <b>b</b> 离队，Q[1] 也空出来了。此时数组尾部还堵着，队头却已空出两格。', front: 2, rear: 5, clear: [1], line: [15, 16, 17] },
  { cap: '<b>关键一步</b>：入队 <b>f</b>，<code>rear = (5+1) % 6 = 0</code> —— rear 折回数组开头，写入 <code>Q[0]</code>！<b>普通顺序队列在这里会报「队满」，这就是假溢出</b>。', front: 2, rear: 1, set: [['f', 0]], wrap: true, line: [9, 10] },
  { cap: '小结：<b>队空 front == rear</b>；<b>队满 (rear+1)%MaxSize == front</b>；<b>队长 (rear − front + MaxSize) % MaxSize</b>。三个公式全用取模，队列就「转圈」永不溢出。', front: 2, rear: 1, final: true, line: [8, 10, 15, 17] },
];

export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0, 8.2, 8.6],
    target: [0, 1.0, 0],
    minDist: 7,
    maxDist: 26,
    maxPolarAngle: Math.PI * 0.46,
    label: 'CIRCULAR QUEUE · MODULO WRAP',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(20));

  /* ---------------- 圆环跑道 ---------------- */
  const track = ring(R - 0.62, R + 0.62, 0x9FB2C6, { opacity: 0.16, seg: 96 });
  track.rotation.x = -Math.PI / 2;
  track.position.set(0, 0.02, 0);
  host.scene.add(track);

  const disk = new THREE.Mesh(
    new THREE.CircleGeometry(R - 0.66, 72),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(p.surface), roughness: 0.9, metalness: 0 })
  );
  disk.rotation.x = -Math.PI / 2;
  disk.position.y = 0.01;
  host.scene.add(disk);

  /* ---------------- 6 个队列单元 ---------------- */
  const slots = [];
  for (let i = 0; i < MAX; i++) {
    const pos = slotPos(i);
    const cell = dataCell(String(i), EMPTY, { w: 0.86, h: 0.86, d: 0.5, textHeight: 0.44, nameHeight: 0.34 });
    cell.position.copy(pos);
    cell.rotation.y = ang(i);
    host.scene.add(cell);
    slots.push(cell);
  }

  const centerLabel = textSprite('MaxSize = 6  ·  牺牲 1 格 → 容量 5', { height: 0.52, color: p.text2 });
  centerLabel.position.set(0, 0.9, 0);
  host.scene.add(centerLabel);

  const calc = textSprite('front = 0    rear = 0', { height: 0.56, color: p.text1, bg: '#FFFFFF', border: '#C9D4E0' });
  calc.position.set(0, 3.5, 0);
  host.scene.add(calc);

  const warn = textSprite('⚠ 普通顺序队列：假溢出！', { height: 0.62, color: '#B3261E', bg: '#FDE7E6', border: '#E0575B' });
  warn.position.set(0, 4.35, 0);
  warn.visible = false;
  host.scene.add(warn);

  /* ---------------- front / rear 指针 ---------------- */
  function makePointer(idx, color, label) {
    const g = new THREE.Group();
    const a = ang(idx);
    const outer = new THREE.Vector3(Math.sin(a) * (R + 1.15), Y + 0.12, Math.cos(a) * (R + 1.15));
    const inner = new THREE.Vector3(Math.sin(a) * (R + 0.48), Y + 0.34, Math.cos(a) * (R + 0.48));
    g.add(arrow(outer, inner, color, { headLen: 0.26, headR: 0.1 }));
    const lb = textSprite(label, { height: 0.44, color: '#1F2933', weight: 700, bg: label === 'front' ? '#DFF3E6' : '#FCEADA' });
    lb.position.set(Math.sin(a) * (R + 1.62), Y + 0.1, Math.cos(a) * (R + 1.62));
    g.add(lb);
    host.scene.add(g);
    return g;
  }

  let frontMark = null;
  let rearMark = null;
  let curFront = -1;
  let curRear = -1;

  function setPointers(f, r) {
    if (f !== curFront) {
      if (frontMark) { host.scene.remove(frontMark); disposeGroup(frontMark); }
      frontMark = makePointer(f, FRONT_C, 'front');
      curFront = f;
    }
    if (r !== curRear) {
      if (rearMark) { host.scene.remove(rearMark); disposeGroup(rearMark); }
      rearMark = makePointer(r, REAR_C, 'rear');
      curRear = r;
    }
    calc.setText(`front = ${f}    rear = ${r}    队长 = (${r}−${f}+6)%6 = ${((r - f + MAX) % MAX)}`);
  }

  /* ---------------- 状态回放 ---------------- */
  let applied = -1;
  const filled = new Set();

  function resetAll() {
    filled.clear();
    for (let i = 0; i < MAX; i++) {
      slots[i].value.setText(String(i));
      slots[i].face.material.color.setHex(EMPTY);
      slots[i].face.material.emissiveIntensity = 0;
    }
    warn.visible = false;
    if (frontMark) { host.scene.remove(frontMark); disposeGroup(frontMark); frontMark = null; }
    if (rearMark) { host.scene.remove(rearMark); disposeGroup(rearMark); rearMark = null; }
    curFront = -1;
    curRear = -1;
  }

  function applyStep(s, animate) {
    if (s.set) {
      s.set.forEach(([ch, idx]) => {
        const c = slots[idx];
        filled.add(idx);
        c.value.setText(ch);
        c.face.material.color.setHex(TOKEN);
        glow(c.face, 0x5AA9E6, animate ? 0.5 : 0.18);
        if (animate) {
          c.scale.setScalar(1.22);
          tw.to(c.scale, { x: 1, y: 1, z: 1 }, 0.4);
        } else c.scale.setScalar(1);
      });
    }
    if (s.clear) {
      s.clear.forEach((idx) => {
        const c = slots[idx];
        filled.delete(idx);
        c.value.setText(String(idx));
        c.face.material.color.setHex(EMPTY);
        c.face.material.emissiveIntensity = 0;
      });
    }
    if (s.full) {
      slots.forEach((c) => { if (c.face.material.color.getHex() === TOKEN) glow(c.face, FULL_C, 0.42); });
      warn.setText('队满：(rear+1)%6 == front');
      warn.visible = true;
    }
    if (s.wrap) {
      warn.setText('⚠ 普通顺序队列：假溢出！');
      warn.visible = true;
      slots[0].scale.setScalar(1.28);
      tw.to(slots[0].scale, { x: 1, y: 1, z: 1 }, 0.5);
    }
    if (s.final) {
      warn.setText('✓ 取模折回，假溢出被消除');
      warn.visible = true;
    }
    setPointers(s.front, s.rear);
  }

  function setIndex(i) {
    if (i > applied) {
      for (let k = applied + 1; k <= i; k++) applyStep(STEPS[k], k === i);
    } else if (i < applied) {
      resetAll();
      for (let k = 0; k <= i; k++) applyStep(STEPS[k], false);
    }
    applied = i;
  }

  host.hint('拖动旋转俯视圆环<br>注意 <b>rear</b> 越过末端后如何折回 0');
  host.code(CODE_CIRCULAR, { title: '循环队列 · 入队 / 出队' });
  createPlayer(host, STEPS, { dwell: 1.45, onIndex: setIndex });
}
