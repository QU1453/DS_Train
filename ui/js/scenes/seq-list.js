/**
 * 3D 演示：顺序表的插入与删除（第 2.3 节）
 * 8 个槽位（下标 0..7），初始元素 [21, 18, 33, 7, 56, 42]。
 * 插入 a[2] ← 25：从最后一位开始依次后移；
 * 删除 a[2]：从前往后依次前移。
 * 回退时按步骤整体重放，保证任意时刻状态一致。
 */
import {
  THREE, SceneHost, grid, box, textSprite, dataCell,
  createPlayer, createTweener, attachLabel, glow, disposeGroup,
} from './_runtime.js';

const CAP = 8;
const SP = 1.0;
const CELL_W = 0.9;
const FRAME_H = 0.86;
const TOKEN_W = 0.7;
const BASE_Y = 0.95;
const SLOT_Z = 0.44;

const TOKEN = 0xC6D9F5;
const HL = 0xFFB454;
const NEW = 0x9FE0B8;

const ORIGINAL = [21, 18, 33, 7, 56, 42];
const INS_POS = 2;
const INS_VAL = 25;

/* -------------------------------- 代码步进面板 -------------------------------- */
// 行号 0 起，供 step.line 引用
const CODE_SEQ = [
  '// 顺序表的插入与删除：插入从表尾后移，删除从前往前移',
  'bool ListInsert(SqList* L, int i, ElemType e) {',
  '    if (i < 1 || i > L->length + 1) return false;   // 位序 i 从 1 开始',
  '    if (L->length >= MaxSize) return false;         // 表满，不能再插',
  '    for (int k = L->length; k >= i; --k)',
  '        L->data[k] = L->data[k - 1];                // 从最后一个元素开始后移',
  '    L->data[i - 1] = e;                             // 空出的位置写入 e',
  '    ++L->length;',
  '    return true;',
  '}',
  '',
  '// 删除：先取出被删元素，再把后面的元素依次前移',
  'bool ListDelete(SqList* L, int i, ElemType* e) {',
  '    if (i < 1 || i > L->length) return false;',
  '    *e = L->data[i - 1];                            // 取出 a[i]',
  '    for (int k = i; k < L->length; ++k)',
  '        L->data[k - 1] = L->data[k];                // 后面的元素逐个前来填补',
  '    --L->length;',
  '    return true;',
  '}',
];

const STEPS = [
  { cap: '初始顺序表：<b>length = 6</b>，元素占下标 0..5，还空着 2 个槽位。', line: [2, 3] },
  { cap: '要插入 <b>25</b> 到下标 <b>i = 2</b>。搬移必须<i>从最后一个元素开始</i>，否则会覆盖还没搬走的数据。', line: [4, 5] },
  { cap: '把 a[5] = 42 后移到 a[6]。', line: [4, 5] },
  { cap: '把 a[4] = 56 后移到 a[5]。', line: 5 },
  { cap: '把 a[3] = 7 后移到 a[4]。', line: 5 },
  { cap: '把 a[2] = 33 后移到 a[3]。', line: 5 },
  { cap: '下标 2 已空出，写入新元素 <b>25</b>，<b>length = 7</b>。', line: [6, 7] },
  { cap: '插入完成：平均移动 n/2 个元素，时间复杂度 <b>O(n)</b>。', line: [4, 5, 9] },
  { cap: '接着看删除：删除 <b>a[2]</b>，先取出元素 <b>25</b>。搬移<i>从前往后</i>逐个前移一位。', line: [14, 15] },
  { cap: '把 a[3] = 33 前移到 a[2]。', line: [15, 16] },
  { cap: '把 a[4] = 7 前移到 a[3]。', line: 16 },
  { cap: '把 a[5] = 56 前移到 a[4]。', line: 16 },
  { cap: '把 a[6] = 42 前移到 a[5]。', line: [16, 17] },
  { cap: '删除完成，<b>length = 6</b>。删除同样平均移动 n/2 个元素，时间复杂度 <b>O(n)</b>。', line: [15, 16, 17] },
];

export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0.8, 5.4, 11.8],
    target: [0, 0.8, 0],
    minDist: 7,
    maxDist: 26,
    maxPolarAngle: Math.PI * 0.49,
    label: 'SEQUENTIAL LIST · INSERT / DELETE',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(22));

  const slotX = (i) => (i - (CAP - 1) / 2) * SP;

  // 固定槽位：浅色框 + 下标
  for (let i = 0; i < CAP; i++) {
    const f = box(CELL_W, FRAME_H, 0.34, p.surface3, { roughness: 0.62, edgeOpacity: 0.15 });
    f.position.set(slotX(i), BASE_Y, 0);
    host.scene.add(f);
    attachLabel(f, String(i), {
      height: 0.44, color: p.text3,
      fontFamily: "'Consolas','Courier New',monospace",
      offset: [0, -0.82, 0.3],
    });
  }

  const lenSprite = textSprite('length = 6    capacity = 8', { height: 0.5, color: p.text2 });
  lenSprite.position.set(-3.7, 2.45, 0.7);
  host.scene.add(lenSprite);

  const idxSprite = textSprite('下标 i →', { height: 0.44, color: p.text3 });
  idxSprite.position.set(-4.5, 0.2, 0.7);
  host.scene.add(idxSprite);

  let tokens = new Array(CAP).fill(null);
  let flying = [];

  function makeToken(value, slot, color = TOKEN) {
    const t = dataCell(String(value), color, {
      w: TOKEN_W, h: TOKEN_W, d: 0.44, textHeight: 0.5, roughness: 0.42,
    });
    t.position.set(slotX(slot), BASE_Y, SLOT_Z);
    t.userData.base = color;
    return t;
  }

  function clearTokens() {
    tokens.forEach((t) => { if (t) { host.scene.remove(t); disposeGroup(t); } });
    flying.forEach((t) => { host.scene.remove(t); disposeGroup(t); });
    flying = [];
    tokens = new Array(CAP).fill(null);
  }

  function build() {
    clearTokens();
    ORIGINAL.forEach((v, i) => {
      const t = makeToken(v, i);
      tokens[i] = t;
      host.scene.add(t);
    });
    lenSprite.setText('length = 6    capacity = 8');
  }

  function mark(t, color) {
    if (!t) return;
    if (color == null) {
      t.face.material.color.setHex(t.userData.base);
      t.face.material.emissiveIntensity = 0;
      return;
    }
    t.face.material.color.setHex(color);
    glow(t.face, color, 0.45);
  }
  const clearMarks = () => tokens.forEach((t) => mark(t, null));

  function moveUp(j, animate) {
    const t = tokens[j];
    if (!t || tokens[j + 1]) return;
    tokens[j + 1] = t; tokens[j] = null;
    if (animate) tw.to(t.position, { x: slotX(j + 1) }, 0.42);
    else t.position.x = slotX(j + 1);
  }
  function moveDown(j, animate) {
    const t = tokens[j];
    if (!t || tokens[j - 1]) return;
    tokens[j - 1] = t; tokens[j] = null;
    if (animate) tw.to(t.position, { x: slotX(j - 1) }, 0.42);
    else t.position.x = slotX(j - 1);
  }

  const OPS = [
    () => { build(); },                                   // 0
    () => { clearMarks(); },                              // 1
    (a) => { moveUp(5, a); },                             // 2
    (a) => { moveUp(4, a); },                             // 3
    (a) => { moveUp(3, a); },                             // 4
    (a) => { moveUp(2, a); },                             // 5
    (a) => {                                              // 6 写入新元素
      const t = makeToken(INS_VAL, INS_POS, NEW);
      t.position.y = BASE_Y + 2.6;
      tokens[INS_POS] = t;
      host.scene.add(t);
      if (a) tw.to(t.position, { y: BASE_Y }, 0.45);
      else t.position.y = BASE_Y;
      lenSprite.setText('length = 7    capacity = 8');
      mark(t, NEW);
    },
    () => { clearMarks(); },                              // 7
    (a) => {                                              // 8 取出待删元素
      clearMarks();
      const t = tokens[INS_POS];
      tokens[INS_POS] = null;
      if (t) {
        mark(t, HL);
        flying.push(t);
        const drop = () => {
          host.scene.remove(t);
          disposeGroup(t);
          flying = flying.filter((x) => x !== t);
        };
        if (a) tw.to(t.position, { y: BASE_Y + 2.4 }, 0.45, { onDone: drop });
        else drop();
      }
    },
    (a) => { moveDown(3, a); },                           // 9
    (a) => { moveDown(4, a); },                           // 10
    (a) => { moveDown(5, a); },                           // 11
    (a) => {                                              // 12
      moveDown(6, a);
      lenSprite.setText('length = 6    capacity = 8');
    },
    () => { clearMarks(); },                              // 13
  ];

  let applied = -1;
  function setIndex(i) {
    if (i > applied) {
      for (let k = applied + 1; k <= i; k++) OPS[k](k === i);
    } else if (i < applied) {
      build();
      for (let k = 1; k <= i; k++) OPS[k](false);
    }
    applied = i;
  }

  host.hint('拖动旋转 · 滚轮缩放<br>◀ 回退时自动重放，状态保持一致');
  host.code(CODE_SEQ, { title: '顺序表插入 / 删除' });
  createPlayer(host, STEPS, { dwell: 1.25, onIndex: setIndex });
}
