/**
 * 3D 演示：线性表的逻辑结构（第 2.1 节）
 * 覆盖：空表 / 逐个放入元素 / 表头无前驱 / 表尾无后继 / 位序从 1 开始 / 位序与数组下标差 1。
 * 每一维都按「当前模型」整体重建，保证前进、后退状态一致。
 */
import {
  THREE, SceneHost, grid, arrow, textSprite, dataNode,
  createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

/* ---------------------------------- 布局常量 ---------------------------------- */
const SP = 2.15;                 // 相邻元素间距
const BASE_Y = 1.2;              // 元素中心高度
const R = 0.56;                  // 元素圆片半径
const N = 5;                     // 最多放 5 个
const slotX = (k) => (k - (N - 1) / 2) * SP;

/* ---------------------------------- 配色 ---------------------------------- */
const C_NODE = 0xA9C9F0;         // 普通元素（浅蓝）
const C_HEAD = 0xA6E3BC;         // 表头元素（浅绿）
const C_TAIL = 0xFBD08A;         // 表尾元素（浅橙）
const C_HL = 0xFFC061;           // 当前讨论的元素（琥珀）
const C_EDGE = '#9FB0C4';        // 关系线
const C_HOT = '#FFA53D';         // 强调关系线
const MONO = "'Consolas','Courier New',monospace";
const NAMES = ['a1', 'a2', 'a3', 'a4', 'a5'];

/* -------------------------------- 代码步进面板 -------------------------------- */
// 行号 0 起，供 step.line 引用
const CODE_LINEAR = [
  '// 线性表：n 个元素排成一条一对一的线',
  'typedef struct {',
  '    ElemType data[MaxSize];   // 顺序存储：逻辑相邻 = 物理相邻',
  '    int length;               // 表长 n',
  '} SeqList;',
  '',
  'void InitList(SeqList* L) {',
  '    L->length = 0;            // 空表：n = 0，仍是合法线性表',
  '}',
  '',
  'bool ListInsert(SeqList* L, int i, ElemType e) {',
  '    if (i < 1 || i > L->length + 1) return false;  // 位序从 1 开始',
  '    for (int k = L->length; k >= i; --k)',
  '        L->data[k] = L->data[k - 1];               // 后继让位，前驱只此一个',
  '    L->data[i - 1] = e;       // 第 i 个元素 = data[i-1]',
  '    ++L->length;              // 表头无前驱、表尾无后继，其余各一前一后',
  '    return true;',
  '}',
];

/* ---------------------------------- 步骤脚本 ---------------------------------- */
// n：该步元素个数；fresh：刚落下的元素；head/tail：标注表头/表尾；
// link：强调哪一对相邻关系；ord：显示位序；idx：显示数组下标；all：收尾总览
const SCRIPT = [
  {
    n: 0, line: 7,
    cap: '空表 <b>L = ( )</b>：一个元素也没有（n = 0），但它仍是一个<b>合法的线性表</b>，只是表头、表尾元素都不存在。',
  },
  {
    n: 1, fresh: 0, head: true, line: [11, 14],
    cap: '放入 <b>a1</b>：它是<b>表头元素</b>，前面没有元素 → <b>无直接前驱</b>；它的后继只能是 a2。',
  },
  {
    n: 2, fresh: 1, link: 0, line: [13, 14],
    cap: '放入 <b>a2</b>：<b>a1 是 a2 的直接前驱</b>，<b>a2 是 a1 的直接后继</b>。一对相邻元素之间只有这一个关系。',
  },
  {
    n: 3, fresh: 2, link: 1, line: [12, 13, 14],
    cap: '放入 <b>a3</b>：中间元素两头都连着 —— 前驱只有 a2、后继只有 a4，<b>各一个，不多不少</b>。这就是「一对一」。',
  },
  {
    n: 5, fresh: 3, link: 3, line: [12, 14, 15],
    cap: '再放入 <b>a4、a5</b>。所有元素连成<b>一条线</b>：不分叉、不成环、没有旁支 —— 这是线性表与树、图的本质差别。',
  },
  {
    n: 5, tail: true, head: true, line: 15,
    cap: '<b>a5</b> 是<b>表尾元素</b>：后面没有元素 → <b>无直接后继</b>。所以 n 个元素中，只有表头少一个前驱、表尾少一个后继。',
  },
  {
    n: 5, ord: true, line: 11,
    cap: '<b>位序从 1 开始</b>：a1 是第 1 个元素，ai 就是第 i 个元素。合法范围是 <b>1 ≤ i ≤ n</b>，不存在「第 0 个元素」。',
  },
  {
    n: 5, ord: true, idx: true, line: 14,
    cap: '位序与 C 数组下标<b>差 1</b>：第 i 个元素存在 <b>data[i-1]</b>。图中位序 3 的元素正是 <b>data[2]</b> —— 命题最爱的换算陷阱。',
  },
  {
    n: 5, ord: true, idx: true, all: true, line: [0, 2],
    cap: '小结：线性表是<b>逻辑结构</b>（只管一对一关系），顺序表与链表才是<b>存储结构</b>。因此「链表不是线性表」的说法是<b>错误</b>的。',
  },
];
const STEPS = SCRIPT.map((s) => ({ cap: s.cap, line: s.line }));

/* ---------------------------------- 挂载 ---------------------------------- */
export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0.6, 5.2, 12.8],
    target: [0, 1.2, 0],
    minDist: 7,
    maxDist: 28,
    maxPolarAngle: Math.PI * 0.49,
    label: 'LINEAR LIST · 一对一线性结构',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(26));

  // 顶部固定摘要：表内容 + 表长
  const summary = textSprite('L = ( )    空表    n = 0', { height: 0.6, color: p.text1, weight: 700 });
  summary.position.set(0, 3.75, 0.5);
  host.scene.add(summary);

  /* ------------------------- 动态对象（每次重建） ------------------------- */
  const dyn = new THREE.Group();
  host.scene.add(dyn);
  let parts = [];

  function add(o) { dyn.add(o); parts.push(o); return o; }
  function clearDyn() {
    tw.clear();
    parts.forEach((o) => { dyn.remove(o); disposeGroup(o); });
    parts = [];
  }
  const V = (x, y) => new THREE.Vector3(x, y, 0);

  function renderAt(i) {
    const s = SCRIPT[i];
    clearDyn();
    const n = s.n;

    summary.setText(
      n === 0
        ? 'L = ( )    空表    n = 0'
        : 'L = ( ' + NAMES.slice(0, n).join(', ') + (n < N ? ', …' : '') + ' )    n = ' + n
    );

    if (n === 0) {
      const t = add(textSprite('空表', {
        height: 0.62, color: p.text3, bg: '#FFFFFF', border: p.line2, padX: 26, padY: 16,
      }));
      t.position.set(0, BASE_Y + 0.15, 0);
      const t2 = add(textSprite('n = 0 时表头、表尾元素都不存在', { height: 0.44, color: p.text3 }));
      t2.position.set(0, BASE_Y - 0.85, 0);
      return;
    }

    // 表名指针 L
    const L = add(textSprite('L', { height: 0.62, color: p.def, fontFamily: MONO, weight: 700 }));
    L.position.set(slotX(0) - 1.62, BASE_Y, 0);
    add(arrow(V(slotX(0) - 1.25, BASE_Y), V(slotX(0) - R - 0.08, BASE_Y), p.def, {
      headLen: 0.26, headR: 0.1, opacity: 0.9,
    }));

    // 元素圆片
    const nodes = [];
    for (let k = 0; k < n; k++) {
      let color = C_NODE;
      if (s.head && k === 0) color = C_HEAD;
      if (s.tail && k === n - 1) color = C_TAIL;
      if (s.head && s.tail && k === 0) color = C_HEAD;
      if (s.idx && k === 2) color = C_HL;

      const g = dataNode(NAMES[k], color, {
        r: R, flat: true, d: 0.32, pos: [slotX(k), BASE_Y, 0], textHeight: 0.52, valueColor: '#16202B',
      });
      add(g);
      nodes.push(g);

      if (s.head && k === 0) glow(g.ball, C_HEAD, 0.45);
      if (s.tail && k === n - 1) glow(g.ball, C_TAIL, 0.45);
      if (s.idx && k === 2) glow(g.ball, C_HL, 0.6);
      if (s.all && k !== 2) glow(g.ball, p.accent, 0.16);
    }

    // 新元素落下
    if (s.fresh != null && nodes[s.fresh]) {
      nodes[s.fresh].position.y = BASE_Y + 2.2;
      tw.to(nodes[s.fresh].position, { y: BASE_Y }, 0.42);
    }

    // 相邻关系（一对一）
    for (let k = 0; k + 1 < n; k++) {
      const hot = s.link === k;
      add(arrow(V(slotX(k) + R + 0.1, BASE_Y), V(slotX(k + 1) - R - 0.1, BASE_Y), hot ? C_HOT : C_EDGE, {
        headLen: 0.3, headR: 0.12, opacity: hot ? 1 : 0.72,
      }));
    }

    // 表头 / 表尾 标注
    if (s.head) {
      const t = add(textSprite('表头：无前驱', { height: 0.46, color: '#1A7F4B' }));
      t.position.set(slotX(0), BASE_Y + R + 1.15, 0.1);
    }
    if (s.tail) {
      const t = add(textSprite('表尾：无后继', { height: 0.46, color: '#8A5A00' }));
      t.position.set(slotX(n - 1), BASE_Y + R + 1.15, 0.1);
      const nl = add(textSprite('NULL', { height: 0.44, color: p.text3, fontFamily: MONO }));
      nl.position.set(slotX(n - 1) + R + 1.02, BASE_Y, 0);
      add(arrow(V(slotX(n - 1) + R + 0.08, BASE_Y), V(slotX(n - 1) + R + 0.66, BASE_Y), p.text3, {
        headLen: 0.24, headR: 0.1, opacity: 0.55,
      }));
    }

    // 位序（从 1 开始）
    if (s.ord) {
      const hd = add(textSprite('位序', { height: 0.44, color: p.text3 }));
      hd.position.set(slotX(0) - 1.62, BASE_Y + R + 0.62, 0.1);
      for (let k = 0; k < n; k++) {
        const hit = s.idx && k === 2;
        const t = add(textSprite(String(k + 1), {
          height: 0.5, color: hit ? C_HOT : p.accent, fontFamily: MONO, weight: 700,
        }));
        t.position.set(slotX(k), BASE_Y + R + 0.62, 0.1);
      }
    }

    // 数组下标（从 0 开始）
    if (s.idx) {
      const hd = add(textSprite('数组下标', { height: 0.44, color: p.text3 }));
      hd.position.set(slotX(0) - 2.05, BASE_Y - R - 0.62, 0.1);
      for (let k = 0; k < n; k++) {
        const hit = k === 2;
        const t = add(textSprite('data[' + k + ']', {
          height: 0.4, color: hit ? C_HOT : p.text3, fontFamily: MONO,
        }));
        t.position.set(slotX(k), BASE_Y - R - 0.62, 0.1);
      }
      const note = add(textSprite('第 i 个元素 → data[i-1]', { height: 0.44, color: C_HOT }));
      note.position.set(0, BASE_Y - R - 1.55, 0.1);
    }
  }

  host.hint('拖动旋转 · 滚轮缩放<br>线性表是逻辑结构；顺序表 / 链表才是存储结构');
  host.code(CODE_LINEAR, { title: '线性表的插入（位序 i 与 data[i-1]）' });
  createPlayer(host, STEPS, { dwell: 2.6, onIndex: renderAt });
}
