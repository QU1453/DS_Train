/**
 * 3D 演示：对称矩阵的压缩存储与下标映射（第 3.4 节）
 *
 * 地面上是一张 4×4 对称矩阵，前排是长度为 n(n+1)/2 = 10 的一维数组。
 * 逐个把下三角元素「飞」进一维数组，直观展示 k = i(i+1)/2 + j 的由来；
 * 上三角元素则交换行、列下标后复用同一个存储单元。
 */
import {
  THREE, SceneHost, grid, textSprite, dataCell, createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

const N = 4;
const CELL = 0.84;
const SP = 0.98;
const MX0 = -3.55;
const MZ0 = -2.55;
const AX0 = -4.35;
const AZ = 3.15;

const LOW = 0xC6D9F5;
const HIGH = 0xE6EBF2;
const SLOT_EMPTY = 0xEDF1F6;
const FILL = 0x9FE0B8;
const HL = 0xFFB454;

/* -------------------------------- 代码步进面板 -------------------------------- */
// 行号 0 起，供 step.line 引用
const CODE_COMPRESS = [
  '// 对称矩阵压缩：只存下三角，行优先',
  '#define N 4',
  'int sa[N * (N + 1) / 2];       // 一维数组，长度 n(n+1)/2',
  '',
  'void compress(int a[N][N], int* sa) {',
  '    int k = 0;                 // sa 的写入位置',
  '    for (int i = 0; i < N; ++i) {',
  '        for (int j = 0; j <= i; ++j) {  // 只取 i >= j',
  '            sa[k++] = a[i][j]; // k = i(i+1)/2 + j',
  '        }',
  '    }',
  '}',
  '',
  'int index(int i, int j) {      // a[i][j] 的存储下标',
  '    if (i < j) {               // 上三角：交换 i、j',
  '        int t = i; i = j; j = t;',
  '    }',
  '    return i * (i + 1) / 2 + j;',
  '}',
];

/* a[i][j] = a[j][i] */
const M = [
  [1, 2, 3, 4],
  [2, 5, 6, 7],
  [3, 6, 8, 9],
  [4, 7, 9, 10],
];

const STEPS = [
  { cap: `对称矩阵满足 <b>a[i][j] = a[j][i]</b>，<b>${N}×${N}</b> 一共 ${N * N} 个元素，但上三角和下三角<b>完全重复</b>，只需存一半。`, k: null, line: [0, 2] },
  { cap: `只存<b>下三角</b>（含主对角线）：元素个数 = <b>n(n+1)/2 = ${N}×${N + 1}/2 = ${N * (N + 1) / 2}</b>，比 ${N * N} 个节省 ${N * N - N * (N + 1) / 2} 个单元。<b>按行优先</b>依次压入一维数组。`, k: null, line: [2, 6, 7] },
  { cap: '<b>a[0][0] = 1</b>：第 0 行它前面没有元素，<code>k = 0×1/2 + 0 = 0</code>。', cell: [0, 0], k: 0, line: [5, 6, 7, 8] },
  { cap: '<b>a[1][0] = 2</b>：第 1 行前面有 1 个元素（第 0 行），<code>k = 1×2/2 + 0 = 1</code>。', cell: [1, 0], k: 1, line: [7, 8] },
  { cap: '<b>a[1][1] = 5</b>：本行第 1 个，<code>k = 1 + 1 = 2</code>。', cell: [1, 1], k: 2, line: [7, 8] },
  { cap: '<b>a[2][0] = 3</b>：第 2 行前面有 2 个元素，<code>k = 2×3/2 + 0 = 3</code>。', cell: [2, 0], k: 3, line: [7, 8] },
  { cap: '<b>a[2][2] = 8</b>：<code>k = 3 + 2 = 5</code>。注意 <b>k 在数组里不连续，但按行优先是连续的</b>。', cell: [2, 2], k: 5, line: [7, 8] },
  { cap: '<b>a[3][0] = 4</b>：第 3 行前面有 3 个元素，<code>k = 3×4/2 + 0 = 6</code>。', cell: [3, 0], k: 6, line: [7, 8] },
  { cap: '<b>a[3][3] = 10</b>：最后一个元素，<code>k = 6 + 3 = 9</code>，正好是数组末位。', cell: [3, 3], k: 9, line: [7, 8, 10] },
  { cap: '<b>上三角怎么办？</b>取 <b>a[0][3] = 4</b>：先<b>交换 i、j</b> 变成 a[3][0]，<code>k = 3×4/2 + 0 = 6</code> —— <b>与下三角的 a[3][0] 共用同一个单元</b>，这正是「压缩」的本质。', cell: [0, 3], k: 6, swap: [3, 0], line: [13, 14, 15, 17] },
  { cap: `<b>通式</b>：i ≥ j 时 <code>k = i(i+1)/2 + j</code>；i &lt; j 时先交换 i、j 再代入。数组长度 <b>n(n+1)/2</b>，随机访问仍是 <b>O(1)</b> —— 这就是压缩存储的价值。`, k: null, formula: true, line: [17] },
];

export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0.4, 10.4, 8.6],
    target: [0, 0, 0.5],
    minDist: 9,
    maxDist: 26,
    maxPolarAngle: Math.PI * 0.46,
    label: 'SYMMETRIC MATRIX · COMPRESSED STORAGE',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(24));

  /* ---------------- 矩阵 4×4 ---------------- */
  const cells = [];
  for (let i = 0; i < N; i++) {
    const row = [];
    for (let j = 0; j < N; j++) {
      const c = dataCell(String(M[i][j]), i >= j ? LOW : HIGH, {
        w: CELL, h: CELL, d: 0.3, textHeight: 0.5,
        pos: [MX0 + j * SP, 0.16, MZ0 + i * SP],
      });
      c.rotation.x = -Math.PI / 2;
      host.scene.add(c);
      row.push(c);
    }
    cells.push(row);
  }

  // 行／列下标
  for (let j = 0; j < N; j++) {
    const t = textSprite('j=' + j, { height: 0.4, color: p.text3 });
    t.position.set(MX0 + j * SP, 0.1, MZ0 - 0.85);
    host.scene.add(t);
  }
  for (let i = 0; i < N; i++) {
    const t = textSprite('i=' + i, { height: 0.4, color: p.text3 });
    t.position.set(MX0 - 0.85, 0.1, MZ0 + i * SP);
    host.scene.add(t);
  }
  const lowTag = textSprite('下三角：逐一存入 →', { height: 0.44, color: '#1A7F4B' });
  lowTag.position.set(MX0 + 1.4, 0.1, MZ0 + N * SP + 0.2);
  host.scene.add(lowTag);
  const highTag = textSprite('上三角：a[i][j] = a[j][i]，不重复存', { height: 0.44, color: p.text3 });
  highTag.position.set(MX0 + 1.4, 0.1, MZ0 - 1.45);
  host.scene.add(highTag);

  /* ---------------- 一维数组 sa[10] ---------------- */
  const LEN = N * (N + 1) / 2;
  const slots = [];
  for (let k = 0; k < LEN; k++) {
    const c = dataCell('—', SLOT_EMPTY, {
      w: CELL, h: CELL, d: 0.3, textHeight: 0.48,
      name: String(k), nameHeight: 0.4, nameColor: '#5A6577',
      pos: [AX0 + k * SP, 0.16, AZ],
    });
    c.rotation.x = -Math.PI / 2;
    host.scene.add(c);
    slots.push(c);
  }
  const arrTag = textSprite(`sa[${LEN}]  ·  行优先存储下三角`, { height: 0.48, color: p.text2 });
  arrTag.position.set(0, 0.1, AZ + 1.15);
  host.scene.add(arrTag);

  const formula = textSprite('k = i(i+1)/2 + j   (i ≥ j)', { height: 0.62, color: '#16202B', bg: '#FFFFFF', border: '#C9D4E0' });
  formula.position.set(0, 3.2, 0.6);
  host.scene.add(formula);

  const flyer = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 18, 18),
    new THREE.MeshStandardMaterial({ color: new THREE.Color(FILL), emissive: new THREE.Color(FILL), emissiveIntensity: 0.5, roughness: 0.4 })
  );
  flyer.visible = false;
  host.scene.add(flyer);

  /* ---------------- 回放 ---------------- */
  let applied = -1;
  let curCell = null;

  function paintBase() {
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const c = cells[i][j];
        c.face.material.color.setHex(i >= j ? LOW : HIGH);
        c.face.material.emissiveIntensity = 0;
        c.position.y = 0.16;
      }
    }
    slots.forEach((s) => {
      s.value.setText('—');
      s.face.material.color.setHex(SLOT_EMPTY);
      s.face.material.emissiveIntensity = 0;
    });
    curCell = null;
    flyer.visible = false;
  }

  function fillSlot(k, val) {
    const s = slots[k];
    s.value.setText(String(val));
    s.face.material.color.setHex(FILL);
    glow(s.face, 0x2E9E6B, 0.35);
  }

  function applyStep(step, animate) {
    // 先把上一格恢复
    if (curCell) {
      curCell.face.material.color.setHex(curCell.userData._low ? LOW : HIGH);
      curCell.face.material.emissiveIntensity = 0;
      curCell.position.y = 0.16;
      curCell = null;
    }
    if (step.cell) {
      const [i, j] = step.cell;
      const c = cells[i][j];
      c.userData._low = i >= j;
      c.face.material.color.setHex(HL);
      glow(c.face, HL, 0.6);
      if (animate) {
        c.position.y = 0.42;
        tw.to(c.position, { y: 0.16 }, 0.45);
      }
      curCell = c;

      if (step.swap && animate) {
        const [si, sj] = step.swap;
        const s = cells[si][sj];
        s.face.material.color.setHex(HL);
        glow(s.face, HL, 0.5);
        const back = () => { s.face.material.color.setHex(LOW); s.face.material.emissiveIntensity = 0; };
        tw.to({ v: 0 }, { v: 1 }, 1.15, { onDone: back });
      }
      if (step.swap && !animate) {
        // 静态重放时不闪
      }
    }
    if (step.k != null) {
      const [i, j] = step.swap || step.cell;
      const val = M[i][j];
      if (animate) {
        const from = step.cell
          ? new THREE.Vector3(MX0 + step.cell[1] * SP, 0.7, MZ0 + step.cell[0] * SP)
          : new THREE.Vector3(0, 0.7, 0);
        flyer.position.copy(from);
        flyer.visible = true;
        tw.to(flyer.position, { x: AX0 + step.k * SP, y: 0.5, z: AZ }, 0.62, {
          onDone: () => { fillSlot(step.k, val); flyer.visible = false; },
        });
      } else {
        fillSlot(step.k, val);
      }
    }
  }

  function setIndex(i) {
    if (i > applied) {
      for (let k = applied + 1; k <= i; k++) applyStep(STEPS[k], k === i);
    } else if (i < applied) {
      tw.clear();
      paintBase();
      for (let k = 0; k <= i; k++) applyStep(STEPS[k], false);
    }
    applied = i;
  }

  host.hint('拖动旋转俯视矩阵与数组<br>看每个元素<b>落到哪一格</b>');
  host.code(CODE_COMPRESS, { title: '对称矩阵压缩存储（下标映射）' });
  createPlayer(host, STEPS, { dwell: 1.6, onIndex: setIndex });
}
