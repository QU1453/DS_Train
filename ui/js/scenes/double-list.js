/**
 * 3D 演示：双链表四步插入、两处删除、循环链表判空（第 2.5 节）
 * 每步按当前模型整体重建，前进后退状态天然一致。
 */
import {
  THREE, SceneHost, grid, arrow, line, tube, ring, textSprite, dataNode,
  createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

/* ---------------------------------- 布局常量 ---------------------------------- */
const SP = 3.2;
const BASE_Y = 1.35;
const R = 0.58;
const DOFF = 0.72;               // next / prior 箭头相对中心的高度偏移
const slotX = (k) => (k - 1.5) * SP;
const POS = { head: 0, a1: 1, s: 2, a3: 3 };

/* ---------------------------------- 配色 ---------------------------------- */
const C_HEAD = 0xA6E3BC;
const C_NODE = 0xA9C9F0;
const C_NEW = 0xFFD9A0;
const C_DEL = 0xE8A0A0;
const C_NEXT = '#4C86C8';
const C_PRIOR = '#B5763C';
const C_HOT = '#FFA53D';
const C_BAD = '#D54A4A';
const MONO = "'Consolas','Courier New',monospace";

// 代码步进面板：双链表的插入 / 删除 / 判空（行号 0 起，供 STEPS.line 引用）
const CODE_DLIST = [
  '// 双链表：多一个 prior 指针，可双向 O(1) 游走',
  'typedef struct DNode {',
  '    ElemType data;',
  '    struct DNode *prior, *next;   // 前驱 / 后继',
  '} DNode, *DLinkList;',
  '// 在 p 之后插入 s：四根线，顺序不能乱',
  'bool InsertNextDNode(DNode* p, DNode* s) {',
  '    s->next = p->next;            // ① 先接后',
  '    if (p->next != NULL)',
  '        p->next->prior = s;       // ② 后继回指 s',
  '    s->prior = p;                 // ③ 再接前',
  '    p->next = s;                  // ④ 最后让 p 认 s',
  '    return true;',
  '}',
  '// 删除 p 的后继 q：两处都要改',
  'bool DeleteNextDNode(DNode* p) {',
  '    DNode* q = p->next;',
  '    p->next = q->next;            // ① 越过 q',
  '    if (q->next != NULL)',
  '        q->next->prior = p;       // ② 后继前驱接回 p',
  '    free(q);',
  '    return true;',
  '}',
  '// 循环双链表：判空用 head->next == head',
  'bool Empty(DLinkList L) {',
  '    return L->next == L && L->prior == L;',
  '}',
];

/* ---------------------------------- 步骤脚本 ---------------------------------- */
// n: 存在的结点；nx: next 边 [from,to]（to=null 表示 NULL）；pr: prior 边
// 边第三项为 'bad' 时画红色虚线；hn/hp: 本步高亮的边；fl: 新结点悬空；dl: 待删结点
const SCRIPT = [
  {
    top: 'DNode = data + prior + next',
    n: ['head', 'a1'],
    nx: [['head', 'a1']],
    pr: [],
    cap: '双链表结点有<b>两个指针域</b>：<code>prior</code> 指向前驱、<code>next</code> 指向后继。单链表只有 next，想找前驱就得从头重走一遍，代价 <b>O(n)</b>。',
  },
  {
    top: 'O(1) 双向游走',
    n: ['head', 'a1'],
    nx: [['head', 'a1']],
    pr: [['a1', 'head']],
    hp: ['a1', 'head'],
    cap: '补上 prior 之后，后退也只要 <b>O(1)</b>。恒有 <code>p-&gt;next-&gt;prior == p</code> 与 <code>p-&gt;prior-&gt;next == p</code>，这个对称性就是双链表一切操作的依据。',
  },
  {
    top: 'L = ( head, a1, a3 )',
    n: ['head', 'a1', 'a3'],
    nx: [['head', 'a1'], ['a1', 'a3'], ['a3', null]],
    pr: [['a1', 'head'], ['a3', 'a1']],
    cap: '现在要在 <b>a1 之后</b>插入新结点。记 <code>pre = a1</code>，于是 <code>pre-&gt;next = a3</code>。一共要改<b>四处</b>指针，顺序不能乱。',
  },
  {
    top: '新结点 s 尚未接线',
    n: ['head', 'a1', 's', 'a3'],
    nx: [['head', 'a1'], ['a1', 'a3'], ['a3', null]],
    pr: [['a1', 'head'], ['a3', 'a1']],
    fl: true,
    cap: '新结点 <code>s</code> 用 <code>malloc</code> 申请出来了，两个指针域里还是<b>随机脏值</b> —— 一根线都没接，此时它还不属于这条链表。',
  },
  {
    top: '① s->next = pre->next',
    n: ['head', 'a1', 's', 'a3'],
    nx: [['head', 'a1'], ['a1', 'a3'], ['s', 'a3'], ['a3', null]],
    pr: [['a1', 'head'], ['a3', 'a1']],
    hn: ['s', 'a3'],
    cap: '<b>①</b> <code>s-&gt;next = pre-&gt;next</code>：先把新结点<b>往后</b>接好。注意此刻是<b>读</b> <code>pre-&gt;next</code>，它还是 a3，所以 s 正确指向 a3。',
  },
  {
    top: '② pre->next->prior = s',
    n: ['head', 'a1', 's', 'a3'],
    nx: [['head', 'a1'], ['a1', 'a3'], ['s', 'a3'], ['a3', null]],
    pr: [['a1', 'head'], ['a3', 's']],
    hp: ['a3', 's'],
    cap: '<b>②</b> <code>pre-&gt;next-&gt;prior = s</code>：让<b>原后继 a3 的前驱</b>改指 s。这一步要判 <code>pre-&gt;next != NULL</code> —— 若 pre 是表尾就没有后继，不能解引用空指针。',
  },
  {
    top: '③ s->prior = pre',
    n: ['head', 'a1', 's', 'a3'],
    nx: [['head', 'a1'], ['a1', 'a3'], ['s', 'a3'], ['a3', null]],
    pr: [['a1', 'head'], ['a3', 's'], ['s', 'a1']],
    hp: ['s', 'a1'],
    cap: '<b>③</b> <code>s-&gt;prior = pre</code>：新结点的<b>前驱</b>指向 a1。到这里 s 的两根线都接好了，但它还「挂在外面」，a1 并不认识它。',
  },
  {
    top: '④ pre->next = s  （四线齐全）',
    n: ['head', 'a1', 's', 'a3'],
    nx: [['head', 'a1'], ['a1', 's'], ['s', 'a3'], ['a3', null]],
    pr: [['a1', 'head'], ['a3', 's'], ['s', 'a1']],
    hn: ['a1', 's'],
    cap: '<b>④</b> <code>pre-&gt;next = s</code>：最后才让 <b>pre 认新结点</b>。四根线全部到位，s 正式成为链表中 a1 的后继。口诀：<b>先接好新结点的两根线，再让 pre 认新结点</b>。',
  },
  {
    top: '⚠ 若先做 ④：原始后继地址丢失',
    n: ['head', 'a1', 's', 'a3'],
    nx: [['head', 'a1'], ['a1', 's'], ['s', 'a3'], ['a3', null]],
    pr: [['a1', 'head'], ['a3', 'a1', 'bad']],
    bad: true,
    cap: '把 <b>④ 提前</b>会怎样？<code>pre-&gt;next</code> 一被改写成 s，<b>a3 的地址就没人记着了</b>；于是 ② 变成 <code>s-&gt;prior = s</code>（自指），而 a3 的 prior 仍停在 a1 —— <b>后半条链彻底断掉</b>。所以 ①② 必须在 ④ 之前。',
  },
  {
    top: '删除 q：要改两处',
    n: ['head', 'a1', 's', 'a3'],
    nx: [['head', 'a1'], ['a1', 's'], ['s', 'a3'], ['a3', null]],
    pr: [['a1', 'head'], ['a3', 's'], ['s', 'a1']],
    dl: 's',
    cap: '删除 <code>p</code> 的后继 <code>q</code>（这里 p = a1、q = s）：① <code>p-&gt;next = q-&gt;next</code> 越过 q；② <code>q-&gt;next-&gt;prior = p</code> 把后继的前驱接回 p。<b>两处都要改</b>，单链表只需改一处。',
  },
  {
    top: 'L = ( head, a1, a3 )',
    n: ['head', 'a1', 'a3'],
    nx: [['head', 'a1'], ['a1', 'a3'], ['a3', null]],
    pr: [['a1', 'head'], ['a3', 'a1']],
    hn: ['a1', 'a3'],
    hp: ['a3', 'a1'],
    cap: '删完：a1 <b>跨过</b> s 直接指向 a3，a3 的 prior 回指 a1，最后 <code>free(q)</code> 释放空间。双向带来 O(1) 前驱访问，代价就是删除时要多维护一处指针。',
  },
  {
    top: '循环单链表：表尾指回头结点',
    n: ['head', 'a1', 'a3'],
    nx: [['head', 'a1'], ['a1', 'a3']],
    pr: [['a1', 'head'], ['a3', 'a1']],
    circ: true,
    cap: '把表尾 a3 的 <code>next</code> 由 NULL 改成指向<b>头结点</b>，链表就变成一个<b>环</b>。好处是<b>从任意结点出发都能遍历全表</b>；若再设尾指针 r，则 <code>r-&gt;next</code> 就是头结点，头尾操作都能 O(1)。',
  },
  {
    top: '判空：head->next == head',
    n: ['head'],
    nx: [],
    pr: [],
    empty: true,
    cap: '循环链表里<b>没有 NULL</b>，所以判空不是 <code>head-&gt;next == NULL</code>，而是 <code>head-&gt;next == head</code>（循环双链表还要 <code>head-&gt;prior == head</code>）。因为没有空指针，插入删除时的 <code>if (p-&gt;next != NULL)</code> 反而可以省掉。',
  },
];
// 每步对应的代码行（与 CODE_DLIST 一致：结构定义 / ①②③④ / 删除 / 循环判空）
const LINES = [
  [1, 2, 3],            // 结点 = data + prior + next
  [3, 10],              // O(1) 双向游走
  [6, 7, 9, 10, 11],    // pre = a1，四处指针待改
  [2, 3],               // 新结点 s 未接线
  [7],                  // ① s->next = pre->next
  [8, 9],               // ② pre->next->prior = s
  [10],                 // ③ s->prior = pre
  [11, 12],             // ④ pre->next = s
  [11],                 // 反例：④ 提前会丢后继地址
  [16, 17, 18, 19],     // 删除 q
  [17, 19, 20],         // 删完 free(q)
  [23],                 // 循环单链表：表尾指回头结点
  [24, 25],             // 判空 head->next == head
];
const STEPS = SCRIPT.map((s, k) => ({ cap: s.cap, line: LINES[k] }));

/* ---------------------------------- 挂载 ---------------------------------- */
export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0.4, 4.6, 13.4],
    target: [0, 1.5, 0],
    minDist: 7,
    maxDist: 30,
    maxPolarAngle: Math.PI * 0.49,
    label: 'DOUBLY LINKED LIST · 双链表与循环链表',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(30));

  const summary = textSprite('L = ( head, a1, a3 )', { height: 0.56, color: p.text1, weight: 700 });
  summary.position.set(0, 4.1, 0.4);
  host.scene.add(summary);

  // 图例
  const lg1 = textSprite('→ next 后继', { height: 0.4, color: C_NEXT, fontFamily: MONO });
  lg1.position.set(-5.4, -1.55, 0.2);
  host.scene.add(lg1);
  const lg2 = textSprite('← prior 前驱', { height: 0.4, color: C_PRIOR, fontFamily: MONO });
  lg2.position.set(-5.4, -2.1, 0.2);
  host.scene.add(lg2);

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

  function nodeColor(key, s) {
    if (s.dl === key) return C_DEL;
    if (key === 's') return C_NEW;
    if (key === 'head') return C_HEAD;
    return C_NODE;
  }

  function drawNext(e, s) {
    const [a, b, flag] = e;
    const xa = slotX(POS[a]);
    if (b == null) {
      add(line([V(xa + R + 0.1, BASE_Y + DOFF), V(xa + 1.45, BASE_Y + DOFF)], p.text3, {
        opacity: 0.7, dash: 0.14, gap: 0.1,
      }));
      const t = add(textSprite('NULL', { height: 0.42, color: p.text3, fontFamily: MONO }));
      t.position.set(xa + 1.95, BASE_Y + DOFF, 0);
      return;
    }
    const xb = slotX(POS[b]);
    const hot = s.hn && s.hn[0] === a && s.hn[1] === b;
    if (flag === 'bad') {
      add(line([V(xa + R + 0.1, BASE_Y + DOFF), V(xb - R - 0.1, BASE_Y + DOFF)], C_BAD, {
        opacity: 0.9, dash: 0.16, gap: 0.12,
      }));
      return;
    }
    add(arrow(V(xa + R + 0.1, BASE_Y + DOFF), V(xb - R - 0.1, BASE_Y + DOFF), hot ? C_HOT : C_NEXT, {
      headLen: hot ? 0.34 : 0.28, headR: hot ? 0.14 : 0.11, opacity: hot ? 1 : 0.82,
    }));
  }

  function drawPrior(e, s) {
    const [a, b, flag] = e;
    const xa = slotX(POS[a]);
    const xb = slotX(POS[b]);
    const hot = s.hp && s.hp[0] === a && s.hp[1] === b;
    if (flag === 'bad') {
      add(line([V(xa - R - 0.1, BASE_Y - DOFF), V(xb + R + 0.1, BASE_Y - DOFF)], C_BAD, {
        opacity: 0.9, dash: 0.16, gap: 0.12,
      }));
      return;
    }
    add(arrow(V(xa - R - 0.1, BASE_Y - DOFF), V(xb + R + 0.1, BASE_Y - DOFF), hot ? C_HOT : C_PRIOR, {
      headLen: hot ? 0.34 : 0.28, headR: hot ? 0.14 : 0.11, opacity: hot ? 1 : 0.82,
    }));
  }

  function renderAt(i) {
    const s = SCRIPT[i];
    clearDyn();
    summary.setText(s.top);

    /* ---------- 结点 ---------- */
    const nodes = {};
    s.n.forEach((key) => {
      const isHead = key === 'head';
      const y = s.fl && key === 's' ? BASE_Y + 2.5 : BASE_Y;
      const g = dataNode(key, nodeColor(key, s), {
        r: R, flat: true, d: 0.34,
        pos: [slotX(POS[key]), y, 0],
        textHeight: isHead ? 0.32 : 0.44,
        valueColor: '#16202B',
      });
      add(g);
      nodes[key] = g;
      if (s.dl === key) glow(g.ball, C_BAD, 0.5);
      if (key === 's' && s.fl) glow(g.ball, C_HOT, 0.55);
    });

    // 悬空的新结点：保持在上方，表示还没接入链表

    // 结点名（在圆片下方）
    s.n.forEach((key) => {
      const t = add(textSprite(key === 'head' ? 'head 头结点' : key, {
        height: 0.34, color: p.text3, fontFamily: MONO,
      }));
      const y = s.fl && key === 's' ? BASE_Y + 2.5 - R - 0.45 : BASE_Y - R - 0.5;
      t.position.set(slotX(POS[key]), y, 0.1);
    });

    /* ---------- 指针 ---------- */
    s.pr.forEach((e) => drawPrior(e, s));
    s.nx.forEach((e) => drawNext(e, s));

    /* ---------- 特例：顺序陷阱 ---------- */
    if (s.bad) {
      const rg = add(ring(0.26, 0.4, C_BAD, { seg: 28, opacity: 0.85 }));
      rg.position.set(slotX(POS.s), BASE_Y + 1.5, 0.1);
      const t = add(textSprite('s->prior = s 自指', { height: 0.4, color: C_BAD, fontFamily: MONO }));
      t.position.set(slotX(POS.s), BASE_Y + 2.1, 0.1);
      const t2 = add(textSprite('原后继 a3 的地址已丢失 → 后半链断裂', { height: 0.42, color: C_BAD }));
      t2.position.set(slotX(POS.a3), BASE_Y - 1.9, 0.1);
    }

    /* ---------- 特例：循环 ---------- */
    if (s.circ) {
      const x3 = slotX(POS.a3);
      const xh = slotX(POS.head);
      const pts = [
        V(x3 + 0.1, BASE_Y + DOFF, 0),
        V(x3 + 0.95, BASE_Y + 1.75, 0),
        V(0, BASE_Y + 2.45, 0),
        V(xh - 0.95, BASE_Y + 1.75, 0),
        V(xh - 0.5, BASE_Y + 1.2, 0),
      ];
      add(tube(pts, C_NEXT, 0.05, { opacity: 0.95 }));
      add(arrow(V(xh - 0.5, BASE_Y + 1.2, 0), V(xh - 0.06, BASE_Y + 0.72, 0), C_NEXT, {
        headLen: 0.3, headR: 0.12, opacity: 0.95,
      }));
      const t = add(textSprite('r->next = head（表尾 next 指回头结点）', {
        height: 0.44, color: C_NEXT,
      }));
      t.position.set(0, BASE_Y + 2.85, 0.1);
      // 循环双链表：头结点的 prior 也指回表尾
      const pb = [
        V(xh - 0.05, BASE_Y - DOFF, 0),
        V(xh - 0.95, BASE_Y - 1.7, 0),
        V(0, BASE_Y - 2.35, 0),
        V(x3 + 0.95, BASE_Y - 1.7, 0),
        V(x3 + 0.5, BASE_Y - 1.15, 0),
      ];
      add(tube(pb, C_PRIOR, 0.045, { opacity: 0.9 }));
      add(arrow(V(x3 + 0.5, BASE_Y - 1.15, 0), V(x3 + 0.06, BASE_Y - 0.72, 0), C_PRIOR, {
        headLen: 0.28, headR: 0.11, opacity: 0.9,
      }));
      const t2 = add(textSprite('head->prior 指回表尾（循环双链表）', {
        height: 0.42, color: C_PRIOR,
      }));
      t2.position.set(0, BASE_Y - 2.8, 0.1);
    }

    /* ---------- 特例：判空自环 ---------- */
    if (s.empty) {
      const xh = slotX(POS.head);
      const pts = [];
      for (let k = 0; k <= 10; k++) {
        const a = -Math.PI / 2 + (k / 10) * Math.PI;
        pts.push(V(xh + 0.5 + Math.cos(a) * 0.5, BASE_Y + Math.sin(a) * 0.9, 0));
      }
      add(tube(pts, C_NEXT, 0.05, { opacity: 0.95 }));
      add(arrow(V(xh + 0.45, BASE_Y + 0.9, 0), V(xh + 0.06, BASE_Y + 0.72, 0), C_NEXT, {
        headLen: 0.28, headR: 0.11, opacity: 0.95,
      }));
      const t = add(textSprite('head->next == head', {
        height: 0.5, color: C_NEXT, fontFamily: MONO, weight: 700,
      }));
      t.position.set(xh + 1.5, BASE_Y + 1.7, 0.1);
      const t2 = add(textSprite('空表 · 不是 NULL', { height: 0.44, color: p.text2 }));
      t2.position.set(xh + 1.5, BASE_Y - 1.5, 0.1);
    }
  }

  host.hint('拖动旋转 · 滚轮缩放<br>插入四步：①② 接新结点的线，③ 接前驱，④ 最后让 pre 认新结点');
  host.code(CODE_DLIST, { title: '双链表 · 插入四步 / 删除两处' });
  createPlayer(host, STEPS, { dwell: 2.4, onIndex: renderAt });
}
