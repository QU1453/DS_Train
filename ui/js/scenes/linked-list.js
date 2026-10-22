/**
 * 3D 演示：单链表（第 2.3 节）
 * 覆盖四个操作：头插法建表 / 尾插法建表 / 按位序插入 / 按位序删除。
 * 结点用小球表示，next 指针用箭头表示，随步骤逐步高亮。
 * 每一步都按「当前模型」整体重建（头结点固定不动），保证前进/后退状态一致。
 */
import {
  THREE, SceneHost, grid, dataNode, arrow, textSprite, attachLabel,
  createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

/* ---------------------------------- 布局常量 ---------------------------------- */
const SP = 1.7;                 // 相邻数据结点水平间距
const HEAD_X = -5.2;            // 头结点 x（固定不动）
const BASE_Y = 0.9;             // 结点中心高度
const R = 0.55;                 // 结点小球半径
const nodeX = (k) => HEAD_X + (k + 1) * SP;                       // 第 k 个数据结点（0 起）的 x
const nullX = (n) => (n ? nodeX(n - 1) : HEAD_X) + R + 0.95;      // 尾结点之后 NULL 标记的 x

/* ---------------------------------- 配色（浅色语义色） ---------------------------------- */
const C_NODE = 0xA9C9F0;        // 普通结点（浅蓝）
const C_HEAD = 0xD5DEE8;        // 头结点（浅灰）
const C_NEW = 0xA6E3BC;         // 刚插入的新结点（浅绿）
const C_HL = 0xFFC061;          // 当前访问的结点（琥珀）
const C_DEL = 0xF3A79E;         // 待删除结点（浅红）

/* -------------------------------- 代码步进面板 -------------------------------- */
// 行号 0 起，供 step.line 引用
const CODE_LINK = [
  '// 单链表：带头结点，next 把结点串成一条链',
  'typedef struct LNode {',
  '    ElemType data;            // 数据域',
  '    struct LNode* next;       // 指针域',
  '} LNode, *LinkList;',
  '',
  'void HeadInsert(LinkList L, ElemType e) {     // 头插法：O(1)',
  '    LNode* s = (LNode*)malloc(sizeof(LNode));',
  '    s->data = e;',
  '    s->next = L->next;        // ① s 接住原第一个结点',
  '    L->next = s;              // ② 头结点改指 s',
  '}',
  'bool InsertNextNode(LNode* p, ElemType e) {   // 尾插 / 按位序插入',
  '    LNode* s = (LNode*)malloc(sizeof(LNode));',
  '    s->data = e;',
  '    s->next = p->next;        // ① s 接住 p 的后继',
  '    p->next = s;              // ② p 指向 s',
  '}',
  '// 删除：先找第 i-1 个结点 p，令 q = p->next;',
  '//   p->next = q->next; free(q);              // 绕过 q 后再释放',
];

/* ---------------------------------- 步骤脚本 ---------------------------------- */
// v：该步的链表元素；nw：新插入结点下标；hl：高亮结点；tg：待删除结点；phase：阶段名
const SCRIPT = [
  {
    phase: '空表', v: [], line: [1, 3],
    cap: '空链表：只有一个<b>头结点</b> head，head.next = NULL。头结点不存元素，只是统一的操作入口，让「第一个位置」和其它位置处理方式一致。',
  },
  {
    phase: '头插法建表', v: [10], nw: 0, line: [9, 10],
    cap: '头插法：新建结点 <b>10</b>，把它插到<b>头结点之后</b>（10.next = head.next；head.next = 10）。每次插入只用 O(1)。',
  },
  {
    phase: '头插法建表', v: [20, 10], nw: 0, line: [9, 10],
    cap: '头插法：再新建结点 <b>20</b>，同样插到头结点之后，原来的 <b>10</b> 自然被挤到后面。',
  },
  {
    phase: '头插法建表', v: [30, 20, 10], nw: 0, line: [9, 10],
    cap: '头插法：插入 <b>30</b>。可见头插法得到的顺序与插入顺序<b>正好相反</b>：插入 10、20、30，得到 30 → 20 → 10。',
  },
  {
    phase: '尾插法建表', v: [30, 20, 10, 40], nw: 3, line: [12, 15],
    cap: '尾插法：新建结点 <b>40</b>，接到<b>表尾之后</b>。需要从头遍历到尾结点 tail，再把 tail.next 指向新结点。',
  },
  {
    phase: '尾插法建表', v: [30, 20, 10, 40, 50], nw: 4, line: [12, 16],
    cap: '尾插法：再插入 <b>50</b>。尾插法保持插入顺序，但每次都要扫描到表尾，单个结点耗时 <b>O(n)</b>（用尾指针 tail 可优化到 O(1)）。',
  },
  {
    phase: '按位序插入 i=2', v: [30, 20, 10, 40, 50], hl: 0, line: [12, 15],
    cap: '按位序插入：在位序 <b>2</b> 处插入 <b>25</b>。先从头结点出发向后走，找到第 <b>i−1 = 1</b> 个结点 p（此处为 <b>30</b>）。',
  },
  {
    phase: '按位序插入 i=2', v: [30, 25, 20, 10, 40, 50], nw: 1, line: [15, 16],
    cap: '先让新结点 <b>25</b> 的 next 指向 p.next（即 <b>20</b>），再令 p.next 指向 25。两步顺序<i>不能颠倒</i>，否则后半段链会丢失。',
  },
  {
    phase: '按位序删除 i=3', v: [30, 25, 20, 10, 40, 50], hl: 1, tg: 2, line: 18,
    cap: '按位序删除：删除位序 <b>3</b> 的结点（元素 <b>20</b>）。先找第 <b>i−1 = 2</b> 个结点 p（元素 <b>25</b>），它的后继 q 就是要删的结点。',
  },
  {
    phase: '按位序删除 i=3', v: [30, 25, 10, 40, 50], hl: 1, line: 19,
    cap: '令 p.next = q.next 让链绕过 q，再释放 q。<b>20</b> 被删除，前驱 25 直接连到 10，链表重新接好。',
  },
];
const STEPS = SCRIPT.map((s) => ({ cap: s.cap, line: s.line }));

/* ---------------------------------- 挂载 ---------------------------------- */
export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0.6, 5.6, 12.2],
    target: [-0.2, 0.8, 0],
    minDist: 7,
    maxDist: 28,
    maxPolarAngle: Math.PI * 0.49,
    label: 'SINGLY LINKED LIST · 单链表',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(24));

  // 头结点：固定不动，数据域用「头」表示，不存实际元素
  const head = dataNode('头', C_HEAD, {
    r: R, pos: [HEAD_X, BASE_Y, 0], textHeight: 0.5, valueColor: '#16202B',
  });
  host.scene.add(head);
  attachLabel(head, '头指针 head', { height: 0.46, color: p.text2, offset: [0, R + 0.5, 0.1] });

  // 顶部阶段名 / 结点数，随步骤原地改字
  const phaseSprite = textSprite('阶段：空表', { height: 0.56, color: p.text1, weight: 700 });
  phaseSprite.position.set(-0.4, 2.95, 0.6);
  host.scene.add(phaseSprite);

  const countSprite = textSprite('结点数 n = 0', { height: 0.46, color: p.text2 });
  countSprite.position.set(4.9, 2.95, 0.6);
  host.scene.add(countSprite);

  const legendSprite = textSprite('next 箭头 = 后继指针，尾结点 next 指向 NULL', { height: 0.44, color: p.text3 });
  legendSprite.position.set(-0.4, 2.28, 0.6);
  host.scene.add(legendSprite);

  /* ------------------------- 动态对象（每次重建） ------------------------- */
  let listGroups = [];    // 数据结点
  let arrowGroups = [];   // next 箭头 + 文字标记
  let flyGroups = [];     // 删除时飞出的结点

  function clearDynamic() {
    const all = listGroups.concat(arrowGroups, flyGroups);
    all.forEach((g) => { host.scene.remove(g); disposeGroup(g); });
    listGroups = [];
    arrowGroups = [];
    flyGroups = [];
  }

  // 加一条箭头（外加可选的 "next" 小字），统一登记以便回收
  function addArrow(a, b, color, withLabel) {
    const g = arrow(a, b, color, { headLen: 0.34, headR: 0.13, opacity: 0.92 });
    host.scene.add(g);
    arrowGroups.push(g);
    if (withLabel) {
      const lb = textSprite('next', { height: 0.3, color: p.text3 });
      lb.position.set((a.x + b.x) / 2, BASE_Y + 0.44, 0);
      host.scene.add(lb);
      arrowGroups.push(lb);
    }
  }

  // 依据当前元素画全部 next 指针：head→第一个、相邻结点、尾结点→NULL
  function buildArrows(n) {
    const V = (x) => new THREE.Vector3(x, BASE_Y, 0);
    if (n === 0) {
      addArrow(V(HEAD_X + R), V(nullX(0) - 0.08), p.def, false);
    } else {
      addArrow(V(HEAD_X + R), V(nodeX(0) - R), p.def, true);
      for (let k = 0; k < n - 1; k++) {
        addArrow(V(nodeX(k) + R), V(nodeX(k + 1) - R), p.def, k === 0);
      }
      addArrow(V(nodeX(n - 1) + R), V(nullX(n) - 0.08), p.text3, false);
    }
    const nl = textSprite('NULL', { height: 0.42, color: p.text3, fontFamily: "'Consolas','Courier New',monospace" });
    nl.position.set(nullX(n) + 0.42, BASE_Y, 0);
    host.scene.add(nl);
    arrowGroups.push(nl);
  }

  // 按第 i 步的模型整体重建场景
  function renderAt(i) {
    const s = SCRIPT[i];
    clearDynamic();
    phaseSprite.setText('阶段：' + s.phase);
    countSprite.setText('结点数 n = ' + s.v.length);

    const drops = [];
    s.v.forEach((val, k) => {
      let color = C_NODE;
      if (s.nw === k) color = C_NEW;
      else if (s.hl === k) color = C_HL;
      else if (s.tg === k) color = C_DEL;

      const g = dataNode(String(val), color, {
        r: R, pos: [nodeX(k), BASE_Y, 0], textHeight: 0.52, valueColor: '#16202B',
      });
      g.userData.base = color;
      host.scene.add(g);
      listGroups.push(g);

      if (s.nw === k) {                 // 新结点：从高处落下 + 自发光
        g.position.y = BASE_Y + 2.9;
        drops.push(g);
        glow(g.ball, color, 0.35);
      } else if (s.hl === k || s.tg === k) {
        glow(g.ball, color, 0.5);       // 高亮结点：自发光强调
      }
    });

    drops.forEach((g) => tw.to(g.position, { y: BASE_Y }, 0.45, { delay: 0.04 }));
    buildArrows(s.v.length);
  }

  host.hint('拖动旋转 · 滚轮缩放<br>头插法 O(1)/个 · 尾插法 O(n)/个 · 按位序插入/删除 O(n)');
  host.code(CODE_LINK, { title: '单链表 · 头插 / 尾插 / 插入 / 删除' });
  createPlayer(host, STEPS, { dwell: 2.0, onIndex: renderAt });
}
