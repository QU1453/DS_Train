/**
 * ds-logic.js —— 1.1 数据结构的基本概念：四种逻辑结构（二维演示）
 * 契约：<div class="anim2d" data-anim="ds-logic"></div>
 * 集合 / 线性 / 树 / 图 —— 只看元素之间「有没有关系、是什么关系」
 */
import { Host2D, createPlayer2d, txt, svgEl, arrow, cell } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: '数据结构 · 四种逻辑结构' });
  const p = host.p;
  const g = host.stage;

  host.hint('逻辑结构只看<b>元素之间的关系</b>，与它们在内存里怎么放毫无关系');

  host.code([
    '// ① 集合：元素之间没有关系，只问「在不在」',
    'bool inSet(ElemType e);',
    '',
    '// ② 线性：至多一个直接前驱、一个直接后继',
    'typedef struct LNode { ElemType data; struct LNode *next; } LNode;',
    '',
    '// ③ 树：一个直接前驱、可以有多个直接后继',
    'typedef struct TNode { ElemType data; struct TNode *lchild, *rchild; } TNode;',
    '',
    '// ④ 图：前驱、后继的个数都不限',
    'typedef struct { int vexnum, arcnum; int adj[MAXV][MAXV]; } MGraph;',
    '',
    '// 数据结构 = 逻辑结构 + 存储结构 + 数据运算',
    '// 逻辑结构独立于存储结构：同一逻辑结构可有多种存储实现',
  ], { title: '四种逻辑结构在 C 里的样子' });

  /* ---------------- 四张卡片 ---------------- */
  const QW = 452;
  const QH = 146;
  const QS = [
    { key: 'set', x: 16, y: 16, title: '① 集合结构', rel: '无关系', note: ['只有 ∈ / ∉', '无先后、无层次'] },
    { key: 'lin', x: 492, y: 16, title: '② 线性结构', rel: '一对一', note: ['a₁→a₂→…→aₙ', '唯一首尾元素'] },
    { key: 'tree', x: 16, y: 166, title: '③ 树形结构', rel: '一对多', note: ['有根、无回路', '层次分明'] },
    { key: 'graph', x: 492, y: 166, title: '④ 网状结构', rel: '多对多', note: ['边可成环', '任意两点可通'] },
  ];

  const CARDS = QS.map((q) => {
    const root = svgEl('g', {}, g);
    svgEl('rect', {
      x: q.x, y: q.y, width: QW, height: QH, rx: 10,
      fill: p.surface2, stroke: p.line, 'stroke-width': 1.2,
    }, root);
    txt(root, q.title, { x: q.x + 16, y: q.y + 24, size: 13, fill: p.text1, anchor: 'start', weight: 700 });
    const parts = [];

    // 关系徽标（随图形一起淡入）
    parts.push(txt(root, q.rel, {
      x: q.x + QW - 16, y: q.y + 24, size: 11.5, fill: p.accent, anchor: 'end', weight: 700,
    }));
    // 右侧注解
    q.note.forEach((s, i) => {
      parts.push(txt(root, s, {
        x: q.x + 292, y: q.y + 68 + i * 22, size: 10.5, fill: p.text2, anchor: 'start', mono: false,
      }));
    });

    const body = { key: q.key, x: q.x, y: q.y, root, parts };
    return body;
  });

  const card = (k) => CARDS.find((c) => c.key === k);

  /* ---------- ① 集合 ---------- */
  {
    const c = card('set');
    const cx = c.x + 150;
    const cy = c.y + 88;
    c.parts.push(svgEl('ellipse', {
      cx, cy, rx: 112, ry: 40, fill: p.accent + '0D', stroke: p.accent2,
      'stroke-width': 1.4, 'stroke-dasharray': '5 5',
    }, c.root));
    const pts = [[-58, -18], [-6, -24], [52, -12], [-38, 16], [46, 20]];
    pts.forEach(([dx, dy], i) => {
      c.parts.push(cell(c.root, {
        x: cx + dx - 15, y: cy + dy - 15, w: 30, h: 30, rx: 15,
        text: ['a', 'b', 'c', 'd', 'e'][i], size: 13, fill: p.surface, stroke: p.line2,
      }));
    });
    c.parts.push(txt(c.root, 'S = { a, b, c, d, e }', {
      x: cx, y: c.y + QH - 12, size: 11, fill: p.text3, mono: true,
    }));
  }

  /* ---------- ② 线性 ---------- */
  {
    const c = card('lin');
    const y = c.y + 88;
    const xs = [c.x + 50, c.x + 120, c.x + 190, c.x + 258];
    xs.forEach((x, i) => {
      c.parts.push(cell(c.root, {
        x: x - 17, y: y - 17, w: 34, h: 34, rx: 8,
        text: 'a' + (i + 1), size: 12.5, fill: p.surface, stroke: p.def,
      }));
    });
    for (let i = 0; i < 3; i++) {
      const eg = svgEl('g', {}, c.root);
      arrow(eg, xs[i] + 20, y, xs[i + 1] - 20, y, p.def, { width: 1.8, head: 8 });
      c.parts.push(eg);
    }
    c.parts.push(txt(c.root, '每个元素：前驱 1 个、后继 1 个', {
      x: c.x + 292, y: y - 22, size: 10.5, fill: p.text3, anchor: 'start', mono: false,
    }));
  }

  /* ---------- ③ 树 ---------- */
  {
    const c = card('tree');
    const R = 16;
    const root = { x: c.x + 140, y: c.y + 52 };
    const kids = [{ x: c.x + 86, y: c.y + 94 }, { x: c.x + 194, y: c.y + 94 }];
    const leaves = [{ x: c.x + 56, y: c.y + 128 }, { x: c.x + 122, y: c.y + 128 }, { x: c.x + 226, y: c.y + 128 }];
    const put = (pt, label, r, col) => {
      c.parts.push(cell(c.root, {
        x: pt.x - r, y: pt.y - r, w: 2 * r, h: 2 * r, rx: 8,
        text: label, size: r > 13 ? 12.5 : 11, fill: p.surface, stroke: col,
      }));
    };
    const link = (a, b) => {
      const eg = svgEl('g', {}, c.root);
      arrow(eg, a.x, a.y + R, b.x, b.y - R - 1, p.accent, { width: 1.7, head: 8 });
      c.parts.push(eg);
    };
    link(root, kids[0]); link(root, kids[1]);
    link(kids[0], leaves[0]); link(kids[0], leaves[1]); link(kids[1], leaves[2]);
    put(root, 'A', R, p.accent);
    put(kids[0], 'B', R, p.accent); put(kids[1], 'C', R, p.accent);
    put(leaves[0], 'D', 12, p.line2); put(leaves[1], 'E', 12, p.line2); put(leaves[2], 'F', 12, p.line2);
    c.parts.push(txt(c.root, 'A 的后继有 B、C —— 超过一个', {
      x: c.x + 292, y: c.y + 116, size: 10.5, fill: p.text3, anchor: 'start', mono: false,
    }));
  }

  /* ---------- ④ 图 ---------- */
  {
    const c = card('graph');
    const R = 15;
    const V = [
      { x: c.x + 72, y: c.y + 58, t: 'A' },
      { x: c.x + 182, y: c.y + 46, t: 'B' },
      { x: c.x + 246, y: c.y + 108, t: 'C' },
      { x: c.x + 120, y: c.y + 122, t: 'D' },
    ];
    const E = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]];
    E.forEach(([i, j]) => {
      const eg = svgEl('g', {}, c.root);
      svgEl('line', {
        x1: V[i].x, y1: V[i].y, x2: V[j].x, y2: V[j].y,
        stroke: p.exam, 'stroke-width': 1.6,
      }, eg);
      c.parts.push(eg);
    });
    V.forEach((v) => {
      c.parts.push(cell(c.root, {
        x: v.x - R, y: v.y - R, w: 2 * R, h: 2 * R, rx: R,
        text: v.t, size: 12.5, fill: p.surface, stroke: p.exam,
      }));
    });
    c.parts.push(txt(c.root, 'A—B—C—D—A 成环，任意两点都可能相连', {
      x: c.x + 292, y: c.y + 70, size: 10.5, fill: p.text3, anchor: 'start', mono: false,
    }));
    c.parts.push(txt(c.root, '树是图的特例：无环且有根', {
      x: c.x + 292, y: c.y + 92, size: 10.5, fill: p.text3, anchor: 'start', mono: false,
    }));
  }

  /* ---------------- 显隐控制 ---------------- */
  const hideBody = (c) => c.parts.forEach((e) => e.setAttribute('opacity', 0));

  function showBody(c, animate) {
    if (!animate) {
      c.parts.forEach((e) => e.setAttribute('opacity', 1));
      return;
    }
    c.parts.forEach((e, i) => {
      e.setAttribute('opacity', 0);
      host.tween(0, 1, 0.4, (u) => e.setAttribute('opacity', u), { delay: i * 0.055 });
    });
  }

  function focusCard(key) {
    CARDS.forEach((c) => {
      const on = !key || c.key === key;
      c.root.setAttribute('opacity', on ? 1 : 0.22);
    });
  }

  function resetAll() {
    CARDS.forEach(hideBody);
  }

  /* ---------------- 分步 ---------------- */
  const STEPS = [
    {
      cap: '数据结构研究三件事：<b>逻辑结构</b>（元素之间什么关系）、<b>存储结构</b>（这些关系在内存里怎么放）、<b>数据运算</b>（能在它上面做什么）。先看第一件 —— 四种逻辑结构',
      line: [],
      enter() {
        host.clearTweens();
        resetAll();
        focusCard(null);
      },
    },
    {
      cap: '<b>集合结构</b>：元素之间除了「同属一个集合」之外，<b>没有任何关系</b>。所有元素平铺、无先后无层次，能问的只有「这个元素在不在集合里」',
      line: [0, 1],
      enter() { focusCard('set'); showBody(card('set'), true); },
    },
    {
      cap: '<b>线性结构</b>：元素之间是<b>一对一</b>的串行关系 —— 除了首尾，每个元素都有且只有一个直接前驱和一个直接后继。顺序表、链表、栈、队列、串都是它',
      line: [3, 4],
      enter() { focusCard('lin'); showBody(card('lin'), true); },
    },
    {
      cap: '<b>树形结构</b>：<b>一对多</b> —— 每个元素最多一个直接前驱（父节点），但可以有多个直接后继（孩子）。注意 A 指向 B、C 两个，这就是与线性结构的分水岭',
      line: [6, 7],
      enter() { focusCard('tree'); showBody(card('tree'), true); },
    },
    {
      cap: '<b>网状结构（图）</b>：<b>多对多</b> —— 每个元素的前驱、后继个数都不限，边可以成环。A—B—C—D—A 绕回来了，这在树里是绝对不允许的',
      line: [9, 10],
      enter() { focusCard('graph'); showBody(card('graph'), true); },
    },
    {
      cap: '四张并排看，区别只在「关系」两个字：<b>无关系 → 一对一 → 一对多 → 多对多</b>。考卷上问「属于哪种逻辑结构」，判断依据就这一条，不要去看它长什么样',
      line: [12],
      enter() {
        focusCard(null);
        CARDS.forEach((c) => showBody(c, false));
      },
    },
    {
      cap: '最后一句最容易被忽略：<b>逻辑结构独立于存储结构</b>。同一个线性结构，既可以用一整块连续空间顺序存，也可以用一堆散落的结点加指针链式存 —— 逻辑关系不变，物理位置全变。这正对应上一行的那句结论',
      line: [13],
      enter() {
        focusCard(null);
        CARDS.forEach((c) => showBody(c, false));
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.4 });
}
