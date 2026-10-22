/**
 * bt-shapes.js —— 5.2 二叉树的概念与性质：五种形态 + 满 / 完全
 * 契约：<div class="anim2d" data-anim="bt-shapes"></div>
 * 核心：二叉树左右有序；满二叉树每层填满；完全二叉树最后一层从左到右连续，中间不许有洞
 */
import { Host2D, createPlayer2d, txt, svgEl, cell } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: 'BINARY TREE · SHAPES' });
  const p = host.p;
  const g = host.stage;

  host.hint('二叉树的左右孩子<b>不能交换</b>；完全二叉树只允许「最右边连续缺几个」');

  host.code([
    '// 二叉树：每个结点至多两棵子树，且左右子树不能颠倒',
    'typedef struct BiTNode {',
    '    ElemType data;',
    '    struct BiTNode *lchild, *rchild;   // 左、右孩子，次序固定',
    '} BiTNode, *BiTree;',
    '',
    '// 满二叉树：高度 h，每层都填满，结点数恰为 2^h - 1',
    '// 完全二叉树：前 h-1 层全满，第 h 层从左到右连续、中间不许有洞',
    '',
    'bool isComplete(BiTree T) {',
    '    Queue Q; InitQueue(Q); EnQueue(Q, T);',
    '    bool seenNull = false;',
    '    while (!QueueEmpty(Q)) {',
    '        BiTree p; DeQueue(Q, p);',
    '        if (!p) { seenNull = true; continue; }  // 记下第一个空孩子',
    '        if (seenNull) return false;            // 空孩子之后又冒出结点 → 有洞',
    '        EnQueue(Q, p->lchild); EnQueue(Q, p->rchild);',
    '    }',
    '    return true;',
    '}',
  ], { title: '二叉树的定义与「完全」的判定' });

  /* ---------------------------------------------------------- 绘图助手 */
  const R = 19;

  function mkNode(parent, x, y, text, o = {}) {
    const r = o.r ?? R;
    return cell(parent, {
      x: x - r, y: y - r, w: 2 * r, h: 2 * r, rx: r,
      text, size: o.size ?? 15,
      fill: o.fill ?? p.surface,
      stroke: o.stroke ?? p.line2,
      sw: o.sw ?? 1.8,
      dash: o.dash ?? null,
      opacity: o.opacity ?? 1,
      color: o.color ?? p.text1,
    });
  }

  function mkEdge(parent, a, b, o = {}) {
    return svgEl('line', {
      x1: a.x, y1: a.y + (o.ra ?? 0), x2: b.x, y2: b.y - (o.rb ?? 0),
      stroke: o.stroke ?? p.line2,
      'stroke-width': o.w ?? 1.7,
      'stroke-dasharray': o.dash ?? null,
      'stroke-linecap': 'round',
    }, parent);
  }

  /** 三结点小树：root(cx, cy) + 左右孩子 */
  function tiny(parent, cx, cy, o = {}) {
    const r = o.r ?? 16;
    const dx = o.dx ?? 46;
    const dy = o.dy ?? 66;
    const out = [];
    const bt = { x: cx, y: cy + r };
    const lt = { x: cx - dx, y: cy + dy - r };
    const rt = { x: cx + dx, y: cy + dy - r };
    if (o.left) out.push(mkEdge(parent, bt, lt, { ra: 0, rb: 0 }));
    if (o.right) out.push(mkEdge(parent, bt, rt, { ra: 0, rb: 0 }));
    out.push(mkNode(parent, cx, cy, o.rootText ?? 'A', { r }));
    if (o.left) out.push(mkNode(parent, cx - dx, cy + dy, 'B', { r }));
    else out.push(mkNode(parent, cx - dx, cy + dy, '', { r, dash: '4 4', opacity: 0.45, stroke: p.line2 }));
    if (o.right) out.push(mkNode(parent, cx + dx, cy + dy, 'C', { r }));
    else out.push(mkNode(parent, cx + dx, cy + dy, '', { r, dash: '4 4', opacity: 0.45, stroke: p.line2 }));
    return out;
  }

  /* ---------------------------------------------------------- 视图 1：定义 */
  const V_DEF = svgEl('g', {}, g);
  const defParts = [];
  {
    const c = { x: 250, y: 82 };
    const L = { x: 180, y: 172 };
    const Rt = { x: 320, y: 172 };
    defParts.push(mkEdge(V_DEF, { x: c.x, y: c.y + R }, { x: L.x, y: L.y - R }));
    defParts.push(mkEdge(V_DEF, { x: c.x, y: c.y + R }, { x: Rt.x, y: Rt.y - R }));
    defParts.push(mkNode(V_DEF, c.x, c.y, 'A', { stroke: p.accent }));
    defParts.push(mkNode(V_DEF, L.x, L.y, 'B', { stroke: p.def }));
    defParts.push(mkNode(V_DEF, Rt.x, Rt.y, 'C', { stroke: p.accent2 }));
    defParts.push(txt(V_DEF, '左孩子', { x: L.x, y: L.y + R + 16, size: 11.5, fill: p.def }));
    defParts.push(txt(V_DEF, '右孩子', { x: Rt.x, y: Rt.y + R + 16, size: 11.5, fill: p.accent2 }));
    defParts.push(txt(V_DEF, '每个结点最多两个孩子 —— 但 0 个、1 个也算二叉树', {
      x: 16, y: 276, size: 12, fill: p.text2, anchor: 'start', mono: false,
    }));
  }
  {
    const px = 470;
    const panel = [
      ['二叉树 ≠ 度为 2 的树', p.warn, 88],
      ['① 每个结点至多两棵子树', p.text1, 124],
      ['② 左、右子树次序固定，不能颠倒', p.text1, 148],
      ['A(B, C) 与 A(C, B) 是两棵不同的树', p.text3, 176],
      ['③ 二叉树可以是空树，也可以只有根', p.text1, 206],
      ['④ 度可以小于 2 —— 叶子也是二叉树', p.text1, 230],
    ];
    panel.forEach(([s, col, y]) => {
      defParts.push(txt(V_DEF, s, {
        x: px, y, size: s.startsWith('A(') ? 11 : 12.5, fill: col, anchor: 'start',
        mono: s.startsWith('A('), weight: s.includes('≠') ? 700 : 500,
      }));
    });
  }

  /* ---------------------------------------------------------- 视图 2：五种基本形态 */
  const V_SHAPE = svgEl('g', {}, g);
  const shapeParts = [];
  {
    const BW = 178;
    const BH = 212;
    const BY = 48;
    const TITLES = ['① 空二叉树', '② 只有根', '③ 只有左子树', '④ 只有右子树', '⑤ 左右都有'];
    const NOTES = ['n = 0，也是二叉树', 'n = 1，度为 0 的叶子', '缺右孩子：允许', '缺左孩子：允许', '最常见的形态'];
    TITLES.forEach((t, i) => {
      const bx = 12 + i * 186;
      const cx = bx + BW / 2;
      shapeParts.push(svgEl('rect', {
        x: bx, y: BY, width: BW, height: BH, rx: 10,
        fill: p.surface2, stroke: p.line, 'stroke-width': 1.2,
      }, V_SHAPE));
      shapeParts.push(txt(V_SHAPE, t, {
        x: cx, y: BY + 24, size: 12.5, fill: p.text1, weight: 700,
      }));
      if (i === 0) {
        shapeParts.push(txt(V_SHAPE, '∅', { x: cx, y: BY + 104, size: 40, fill: p.line2 }));
        shapeParts.push(txt(V_SHAPE, 'n = 0', { x: cx, y: BY + 148, size: 12, fill: p.text3 }));
      } else {
        const cy = i === 1 ? BY + 100 : BY + 86;
        shapeParts.push(...tiny(V_SHAPE, cx, cy, {
          left: i === 2 || i === 4,
          right: i === 3 || i === 4,
          r: 15, dx: 42, dy: 62,
        }));
      }
      shapeParts.push(txt(V_SHAPE, NOTES[i], {
        x: cx, y: BY + BH - 18, size: 10.5, fill: p.text2, mono: false,
      }));
    });
  }

  /* ---------------------------------------------------------- 视图 3/4/5：满、完全、反例 */
  const TREE = {
    n1: { x: 300, y: 58 },
    n2: [{ x: 215, y: 146 }, { x: 385, y: 146 }],
    n3: [{ x: 171, y: 234 }, { x: 257, y: 234 }, { x: 343, y: 234 }, { x: 429, y: 234 }],
  };
  const POS = [
    TREE.n1,
    TREE.n2[0], TREE.n2[1],
    TREE.n3[0], TREE.n3[1], TREE.n3[2], TREE.n3[3],
  ];
  const PARENT = [-1, 0, 0, 1, 1, 2, 2];

  function levelTree(parent, present, o = {}) {
    const parts = [];
    for (let i = 1; i < 7; i++) {
      if (present[i] && present[PARENT[i]]) {
        parts.push(mkEdge(parent, { x: POS[PARENT[i]].x, y: POS[PARENT[i]].y + R }, { x: POS[i].x, y: POS[i].y - R }, {
          stroke: o.edgeColor ?? p.line2,
        }));
      }
    }
    for (let i = 0; i < 7; i++) {
      if (present[i]) {
        parts.push(mkNode(parent, POS[i].x, POS[i].y, String(i + 1), {
          stroke: o.nodeColor ?? p.line2,
          fill: (o.hot || []).includes(i) ? o.hotFill ?? p.surface3 : p.surface,
          sw: (o.hot || []).includes(i) ? 2.4 : 1.8,
        }));
      } else {
        parts.push(mkNode(parent, POS[i].x, POS[i].y, String(i + 1), {
          dash: '4 4', opacity: 0.4, stroke: o.ghostColor ?? p.line2, color: p.text3,
        }));
      }
    }
    return parts;
  }

  function levelTags(parent) {
    const out = [];
    out.push(txt(parent, '第 1 层', { x: 118, y: 58, size: 11, fill: p.text3 }));
    out.push(txt(parent, '第 2 层', { x: 118, y: 146, size: 11, fill: p.text3 }));
    out.push(txt(parent, '第 3 层', { x: 118, y: 234, size: 11, fill: p.text3 }));
    out.push(txt(parent, '1 个', { x: 118, y: 76, size: 10.5, fill: p.accent }));
    out.push(txt(parent, '2 个', { x: 118, y: 164, size: 10.5, fill: p.accent }));
    out.push(txt(parent, '4 个', { x: 118, y: 252, size: 10.5, fill: p.accent }));
    return out;
  }

  const V_FULL = svgEl('g', {}, g);
  const fullParts = [
    ...levelTree(V_FULL, [1, 1, 1, 1, 1, 1, 1], { nodeColor: p.def, hot: [0, 1, 2, 3, 4, 5, 6], hotFill: p.surface2 }),
    ...levelTags(V_FULL),
  ];

  const V_COMP = svgEl('g', {}, g);
  const compParts = [
    ...levelTree(V_COMP, [1, 1, 1, 1, 1, 1, 0], { nodeColor: p.accent, hot: [5], hotFill: p.surface2 }),
  ];

  const V_BAD = svgEl('g', {}, g);
  const badParts = [
    ...levelTree(V_BAD, [1, 1, 1, 1, 0, 1, 0], { nodeColor: p.line2, ghostColor: p.warn, hot: [5], hotFill: '#FBEAE8' }),
  ];

  /* ---------------------------------------------------------- 视图 6：满 vs 完全 关系 */
  const V_REL = svgEl('g', {}, g);
  const relParts = [];
  {
    const mini = (cx, cy, present, col, hot) => {
      const P = [
        { x: cx, y: cy },
        { x: cx - 46, y: cy + 62 }, { x: cx + 46, y: cy + 62 },
        { x: cx - 69, y: cy + 124 }, { x: cx - 23, y: cy + 124 }, { x: cx + 23, y: cy + 124 }, { x: cx + 69, y: cy + 124 },
      ];
      const r = 14;
      const parts = [];
      for (let i = 1; i < 7; i++) {
        if (present[i] && present[PARENT[i]]) {
          parts.push(mkEdge(V_REL, { x: P[PARENT[i]].x, y: P[PARENT[i]].y + r }, { x: P[i].x, y: P[i].y - r }, { stroke: col, ra: 0, rb: 0 }));
        }
      }
      for (let i = 0; i < 7; i++) {
        parts.push(mkNode(V_REL, P[i].x, P[i].y, present[i] ? String(i + 1) : '', {
          r, size: 12, stroke: present[i] ? col : p.line2,
          dash: present[i] ? null : '3 3',
          opacity: present[i] ? 1 : 0.35,
          fill: (hot || []).includes(i) ? p.surface2 : p.surface,
        }));
      }
      return parts;
    };
    relParts.push(...mini(258, 66, [1, 1, 1, 1, 1, 1, 1], p.def, [0, 1, 2, 3, 4, 5, 6]));
    relParts.push(txt(V_REL, '满二叉树（h=3，n=7）', { x: 258, y: 236, size: 12, fill: p.def, weight: 700 }));
    relParts.push(...mini(700, 66, [1, 1, 1, 1, 1, 1, 0], p.accent, [5]));
    relParts.push(txt(V_REL, '完全二叉树（h=3，n=6）', { x: 700, y: 236, size: 12, fill: p.accent, weight: 700 }));
    relParts.push(txt(V_REL, '满 ⇒ 完全 ✓', { x: 258, y: 268, size: 12.5, fill: p.memo, weight: 700 }));
    relParts.push(txt(V_REL, '完全 ⇏ 满 ✗', { x: 700, y: 268, size: 12.5, fill: p.warn, weight: 700 }));
    relParts.push(txt(V_REL, 'n = 6 的完全二叉树不是满二叉树 —— 判「满」看结点数是否 2^h−1，判「完全」看洞的位置', {
      x: 480, y: 300, size: 11, fill: p.text2, mono: false,
    }));
    relParts.push(txt(V_REL, '⟵ h 相同、n 只差 1', { x: 480, y: 148, size: 11, fill: p.text3, mono: false }));
  }

  const VIEWS = [
    [V_DEF, defParts],
    [V_SHAPE, shapeParts],
    [V_FULL, fullParts],
    [V_COMP, compParts],
    [V_BAD, badParts],
    [V_REL, relParts],
  ];

  function fadeIn(parts, stagger = 0.028) {
    parts.forEach((e, i) => {
      e.setAttribute('opacity', 0);
      host.tween(0, 1, 0.34, (u) => e.setAttribute('opacity', u), { delay: Math.min(i * stagger, 0.55) });
    });
  }

  function showOnly(key, animate = true) {
    VIEWS.forEach(([vg, parts], i) => {
      const on = i === key;
      vg.setAttribute('opacity', on ? 1 : 0);
      if (on && animate) fadeIn(parts);
    });
  }

  /* ---------------------------------------------------------- 分步 */
  const STEPS = [
    {
      cap: '先看定义。二叉树不是「度为 2 的树」——它只要求每个结点<b>至多两棵子树</b>，0 棵、1 棵都行。真正特殊的是第二句：<b>左、右子树次序固定，不能交换</b>',
      line: [0],
      enter() { host.clearTweens(); showOnly(0); },
    },
    {
      cap: '左右互换就是另一棵树。A 的左孩子是 B、右孩子是 C，和 A 的左孩子是 C、右孩子是 B，在二叉树里是<b>两棵不同的树</b>——这一点是后面所有「遍历序列」题的地基',
      line: [3],
      enter() { host.clearTweens(); showOnly(0); },
    },
    {
      cap: '二叉树只有<b>五种基本形态</b>：空树、只有根、只有左子树、只有右子树、左右都有。注意中间两格的虚线圈 —— 缺一边完全合法，不是错误',
      line: [1],
      enter() { host.clearTweens(); showOnly(1); },
    },
    {
      cap: '<b>满二叉树</b>：高度 h，每一层都填满。三层就是 1 + 2 + 4 = 7 个结点，正好 2³ − 1。判断「满」不看形状，只看<b>结点数是否等于 2^h − 1</b>',
      line: [6],
      enter() { host.clearTweens(); showOnly(2); },
    },
    {
      cap: '<b>完全二叉树</b>：前 h−1 层全满，最后一层<b>从左到右连续排列</b>。这里 7 号位空着 —— 只允许「最右边连续缺几个」，这是合法的完全二叉树',
      line: [7],
      enter() { host.clearTweens(); showOnly(3); },
    },
    {
      cap: '现在是反例 —— 编号 <b>6 号有结点、5 号却空着</b>。中间出现「洞」，后面还有结点，这就<b>不是</b>完全二叉树了。判「完全」的唯一标准就是这个洞的位置',
      line: [7],
      enter() { host.clearTweens(); showOnly(4); },
    },
    {
      cap: '两棵并排看：满二叉树（7 个）一定是完全二叉树；完全二叉树（6 个）却不一定是满二叉树。<b>满 ⊂ 完全</b>，反过来不成立',
      line: [7],
      enter() { host.clearTweens(); showOnly(5); },
    },
    {
      cap: '判定算法就靠层序 + 一个开关 <code>seenNull</code>：把空孩子也入队，<b>一旦遇到过空孩子</b>就置位；之后再取出任何真实结点，立刻返回 false',
      line: [9, 10, 11],
      enter() { host.clearTweens(); showOnly(4); },
    },
    {
      cap: '所以完全二叉树可以用<b>一维数组从 1 开始编号</b>来存，且编号连续不断档 —— 这正是下一节「顺序存储」为什么只对完全二叉树好用的原因',
      line: [18, 19],
      enter() { host.clearTweens(); showOnly(3); },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.2 });
}
