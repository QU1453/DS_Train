/**
 * bt-prop.js —— 5.2 二叉树的性质：层上限 / 高度 / n0 = n2 + 1 / 完全二叉树编号
 * 契约：<div class="anim2d" data-anim="bt-prop"></div>
 */
import { Host2D, createPlayer2d, txt, svgEl, cell } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: 'BINARY TREE · 5 PROPERTIES' });
  const p = host.p;
  const g = host.stage;

  host.hint('性质 3（n0 = n2 + 1）是选择题常客，务必会<b>按度分类</b>推一遍');

  host.code([
    '// 性质1：二叉树第 i 层至多有 2^(i-1) 个结点（根是第 1 层）',
    '// 性质2：高度为 h 的二叉树至多有 2^h - 1 个结点',
    '//        反过来：n 个结点的二叉树，高度 h >= ⌈log2(n+1)⌉',
    '',
    '// 性质3：n0 = n2 + 1（叶子数 = 度为 2 的结点数 + 1）',
    '// 推导：n = n0 + n1 + n2            （按度分类数结点）',
    '//       边数 = n - 1                （树有 n-1 条边）',
    '//       边数 = 0*n0 + 1*n1 + 2*n2   （每个度的结点贡献条数）',
    '//       => n0 + n1 + n2 - 1 = n1 + 2*n2  =>  n0 = n2 + 1',
    '',
    '// 完全二叉树：n 为偶数时 n1 = 1；n 为奇数时 n1 = 0',
    '//             叶结点 n0 = ⌈n/2⌉；高度 h = ⌊log2 n⌋ + 1',
    '',
    '// 性质5（完全二叉树按层序从 1 编号）：',
    '//   i = 1 是根；i > 1 的双亲是 ⌊i/2⌋',
    '//   若 2i <= n，则 i 的左孩子是 2i；若 2i+1 <= n，右孩子是 2i+1',
    '//   结点 i 所在层次 = ⌊log2 i⌋ + 1',
  ], { title: '二叉树五条性质（catalog 里的「计算」全在这）' });

  /* ---------------------------------------------------------- 助手 */
  const R = 17;

  function mkNode(parent, x, y, text, o = {}) {
    const r = o.r ?? R;
    return cell(parent, {
      x: x - r, y: y - r, w: 2 * r, h: 2 * r, rx: r,
      text, size: o.size ?? 14,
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
      x1: a.x, y1: a.y + (o.ra ?? R), x2: b.x, y2: b.y - (o.rb ?? R),
      stroke: o.stroke ?? p.line2, 'stroke-width': o.w ?? 1.7, 'stroke-linecap': 'round',
    }, parent);
  }

  function tree(parent, P, PAR, present, o = {}) {
    const parts = [];
    const r = o.r ?? R;
    for (let i = 1; i < P.length; i++) {
      if (present[i] && present[PAR[i]]) {
        parts.push(mkEdge(parent, P[PAR[i]], P[i], { ra: r, rb: r, stroke: o.edge ?? p.line2 }));
      }
    }
    for (let i = 0; i < P.length; i++) {
      if (present[i]) parts.push(mkNode(parent, P[i].x, P[i].y, o.label ? o.label[i] : '', {
        r, stroke: o.stroke ? o.stroke[i] : p.line2,
        fill: o.fill ? o.fill[i] : p.surface,
        sw: o.sw ?? 1.8,
        size: o.size ?? 14,
      }));
    }
    return parts;
  }

  /* ---------------------------------------------------------- 视图 1：三层满 + 第四层虚位 */
  const POS_LV = [
    { x: 270, y: 52 },
    { x: 210, y: 124 }, { x: 330, y: 124 },
    { x: 180, y: 196 }, { x: 240, y: 196 }, { x: 300, y: 196 }, { x: 360, y: 196 },
  ];
  const PAR_LV = [-1, 0, 0, 1, 1, 2, 2];
  const V_LV = svgEl('g', {}, g);
  const lvParts = [
    ...tree(V_LV, POS_LV, PAR_LV, [1, 1, 1, 1, 1, 1, 1], { stroke: p.def, label: ['1', '2', '3', '4', '5', '6', '7'] }),
  ];
  {
    const ghosts = [];
    for (let i = 0; i < 8; i++) {
      ghosts.push(mkNode(V_LV, 270 + (i - 3.5) * 36, 268, '', {
        r: 11, dash: '3 3', opacity: 0.5, stroke: p.accent, fill: p.surface2,
      }));
    }
    lvParts.push(...ghosts);
    lvParts.push(txt(V_LV, '2⁰ = 1', { x: 20, y: 52, size: 11, fill: p.text2, anchor: 'start' }));
    lvParts.push(txt(V_LV, '2¹ = 2', { x: 20, y: 124, size: 11, fill: p.text2, anchor: 'start' }));
    lvParts.push(txt(V_LV, '2² = 4', { x: 20, y: 196, size: 11, fill: p.text2, anchor: 'start' }));
    lvParts.push(txt(V_LV, '2³ = 8', { x: 20, y: 268, size: 11, fill: p.accent, anchor: 'start' }));
    lvParts.push(txt(V_LV, '每往下一层，最多结点数就翻一倍 —— 这就是 2^(i−1) 的来历', {
      x: 270, y: 302, size: 11, fill: p.text3, mono: false,
    }));
  }

  /* ---------------------------------------------------------- 视图 2：按度分类（n0=4, n1=1, n2=3） */
  const POS_DG = [
    { x: 240, y: 48 },
    { x: 150, y: 118 }, { x: 330, y: 118 },
    { x: 92, y: 188 }, { x: 208, y: 188 }, { x: 285, y: 188 }, { x: 378, y: 188 },
    { x: 62, y: 256 },
  ];
  const PAR_DG = [-1, 0, 0, 1, 1, 2, 2, 3];
  const V_DG = svgEl('g', {}, g);
  const dgParts = [];
  {
    const COL2 = '#DCE9FA';
    const COL1 = '#FCEFD9';
    const COL0 = '#DEF3E6';
    const stroke = [p.def, p.def, p.def, p.def, p.memo, p.memo, p.memo, p.memo];
    const fill = [COL2, COL2, COL2, COL1, COL0, COL0, COL0, COL0];
    dgParts.push(...tree(V_DG, POS_DG, PAR_DG, [1, 1, 1, 1, 1, 1, 1, 1], {
      r: 16, stroke, fill, label: ['1', '2', '3', '4', '5', '6', '7', '8'],
    }));
    dgParts.push(txt(V_DG, '度 2 × 3：1、2、3', { x: 18, y: 294, size: 11, fill: p.def, anchor: 'start', mono: false }));
    dgParts.push(txt(V_DG, '度 1 × 1：4', { x: 178, y: 294, size: 11, fill: p.accent2, anchor: 'start', mono: false }));
    dgParts.push(txt(V_DG, '度 0（叶）× 4：5、6、7、8', { x: 288, y: 294, size: 11, fill: p.memo, anchor: 'start', mono: false }));
  }

  /* ---------------------------------------------------------- 视图 3：完全二叉树编号 */
  const POS_IX = [
    { x: 240, y: 52 },
    { x: 175, y: 126 }, { x: 305, y: 126 },
    { x: 142, y: 200 }, { x: 208, y: 200 }, { x: 272, y: 200 },
  ];
  const PAR_IX = [-1, 0, 0, 1, 1, 2];
  const V_IX = svgEl('g', {}, g);
  const ixParts = [];
  {
    ixParts.push(...tree(V_IX, POS_IX, PAR_IX, [1, 1, 1, 1, 1, 1], {
      stroke: p.accent, label: ['1', '2', '3', '4', '5', '6'],
    }));
    ixParts.push(mkNode(V_IX, 338, 200, '7', {
      dash: '3 3', opacity: 0.45, stroke: p.line2, color: p.text3,
    }));
    ixParts.push(txt(V_IX, 'n = 6：7 号位空缺，但 1~6 连续 —— 合法的完全二叉树', {
      x: 240, y: 270, size: 11, fill: p.text2, mono: false,
    }));
    ixParts.push(txt(V_IX, '数组下标直接当编号用，不用存指针', {
      x: 240, y: 296, size: 11, fill: p.text3, mono: false,
    }));
  }

  const VIEWS = [
    [V_LV, lvParts],
    [V_DG, dgParts],
    [V_IX, ixParts],
  ];

  function fadeIn(parts) {
    parts.forEach((e, i) => {
      e.setAttribute('opacity', 0);
      host.tween(0, 1, 0.3, (u) => e.setAttribute('opacity', u), { delay: Math.min(i * 0.03, 0.5) });
    });
  }

  function showOnly(k, animate = true) {
    VIEWS.forEach(([vg, parts], i) => {
      const on = i === k;
      vg.setAttribute('opacity', on ? 1 : 0);
      if (on && animate) fadeIn(parts);
    });
  }

  /* ---------------------------------------------------------- 右侧面板 */
  const PANEL = svgEl('g', {}, g);
  const PX = 476;

  function setPanel(rows) {
    PANEL.textContent = '';
    rows.forEach((r) => {
      txt(PANEL, r.t, {
        x: r.x ?? PX, y: r.y, size: r.size ?? 12.5,
        fill: r.col ?? p.text1, anchor: r.anchor ?? 'start',
        mono: r.mono ?? false, weight: r.weight ?? 500,
      });
    });
  }

  /* ---------------------------------------------------------- 分步 */
  const STEPS = [
    {
      cap: '<b>性质 1</b>：第 i 层最多 2^(i−1) 个结点。看左边 —— 每往下走一层，结点数上限就翻一倍：1、2、4、8（第四层的虚线位就是「上限」，空的也算位置）',
      line: [0],
      enter() {
        host.clearTweens(); showOnly(0);
        setPanel([
          { t: '性质 1：第 i 层最多 2^(i−1) 个', col: p.def, weight: 700, y: 84, size: 13 },
          { t: 'i = 1 （根）　　2⁰ = 1', y: 118, mono: true },
          { t: 'i = 2 　　　　 2¹ = 2', y: 144, mono: true },
          { t: 'i = 3 　　　　 2² = 4', y: 170, mono: true },
          { t: 'i = 4 　　　　 2³ = 8', y: 196, mono: true },
          { t: '考法：问「第 5 层最多几个」→ 2⁴ = 16', col: p.key, y: 240, size: 11.5 },
        ]);
      },
    },
    {
      cap: '注意「最多」两个字：只有<b>满二叉树</b>才取到等号。左边这棵是满的，所以第 3 层正好 4 个；随便一棵二叉树，第 3 层可能只有 1 个',
      line: [0],
      enter() {
        host.clearTweens(); showOnly(0, false);
        setPanel([
          { t: '「最多」= 上限，不是必然', col: p.warn, weight: 700, y: 84, size: 13 },
          { t: '满二叉树：每层都取到上限', y: 120 },
          { t: '一般二叉树：可以远少于上限', y: 146 },
          { t: '（左图第 3 层 4 个 = 满）', col: p.text3, y: 172, size: 11.5 },
          { t: '第 5 层最多 2⁴ = 16 个', col: p.key, y: 214, mono: true },
          { t: '别把上限当成实际个数', col: p.text3, y: 246, size: 11.5 },
        ]);
      },
    },
    {
      cap: '<b>性质 2</b>：把各层上限加起来 —— 1 + 2 + 4 + … + 2^(h−1) = <b>2^h − 1</b>。这是高度 h 的二叉树能装下的最大结点数，也就是「满二叉树」的结点数',
      line: [1],
      enter() {
        host.clearTweens(); showOnly(0, false);
        setPanel([
          { t: '性质 2：高度 h 最多 2^h − 1 个', col: p.def, weight: 700, y: 84, size: 13 },
          { t: 'h = 3  →  1+2+4 = 7 = 2³−1', y: 120, mono: true, col: p.key },
          { t: 'h = 4  →  1+2+4+8 = 15', y: 146, mono: true },
          { t: 'h = 5  →  31', y: 172, mono: true },
          { t: '等比数列求和：', col: p.text3, y: 210, size: 11.5 },
          { t: '1+2+…+2^(h−1) = 2^h − 1', y: 234, mono: true, col: p.accent },
        ]);
      },
    },
    {
      cap: '反过来问：<b>n 个结点的二叉树，高度最少是多少？</b>每层尽量塞满，所以 h ≥ ⌈log₂(n+1)⌉。n = 7 时 h 最小就是 3，n = 8 就必须长到 4 层',
      line: [2],
      enter() {
        host.clearTweens(); showOnly(0, false);
        setPanel([
          { t: '反过来：n 个结点，h 最小 = ?', col: p.def, weight: 700, y: 84, size: 13 },
          { t: 'n = 7  →  h = ⌈log₂8⌉ = 3', y: 120, mono: true },
          { t: 'n = 8  →  h = ⌈log₂9⌉ = 4', y: 146, mono: true, col: p.key },
          { t: 'n = 15 →  h = 4', y: 172, mono: true },
          { t: 'n = 16 →  h = 5', y: 198, mono: true },
          { t: '含义：h 与 log n 同阶', y: 238, size: 11.5 },
          { t: '→ 树高控制住，操作才是 O(log n)', y: 262, size: 11.5, col: p.memo },
        ]);
      },
    },
    {
      cap: '现在换一棵树，<b>按「度」给结点分类</b>。度 2 的有 3 个（1、2、3），度 1 的有 1 个（4），度 0 的叶子有 4 个（5、6、7、8）。性质 3 要证的正是 4 = 3 + 1',
      line: [4, 5],
      enter() {
        host.clearTweens(); showOnly(1);
        setPanel([
          { t: '性质 3：n0 = n2 + 1', col: p.def, weight: 700, y: 84, size: 13 },
          { t: '按度分类，只有三类：', y: 118 },
          { t: 'n0 = 4 （叶，绿）', y: 144, mono: true, col: p.memo },
          { t: 'n1 = 1 （只有一边，橙）', y: 170, mono: true, col: p.accent2 },
          { t: 'n2 = 3 （两个孩子，蓝）', y: 196, mono: true, col: p.def },
          { t: 'n = 4 + 1 + 3 = 8', y: 228, mono: true, weight: 700 },
          { t: '验证：4 = 3 + 1 ✓', y: 256, col: p.memo, weight: 700 },
        ]);
      },
    },
    {
      cap: '证明用<b>两条路数边数</b>。第一条：n 个结点的树一定有 <b>n − 1</b> 条边（除根之外每个结点正好一条入边）。这棵树 8 个结点 → 7 条边',
      line: [6],
      enter() {
        host.clearTweens(); showOnly(1, false);
        setPanel([
          { t: '第一条路：按「树」数边', col: p.def, weight: 700, y: 84, size: 13 },
          { t: '边数 = n − 1', y: 120, mono: true, weight: 700 },
          { t: '每个非根结点恰好一条入边', y: 148, size: 11.5 },
          { t: 'n = 8  →  边数 = 7', y: 178, mono: true, col: p.key },
          { t: '这是所有树的通用事实', y: 214, size: 11.5, col: p.text3 },
        ]);
      },
    },
    {
      cap: '第二条路：<b>按结点的度</b>数边 —— 每个度 2 的结点往下伸 2 条，度 1 伸 1 条，叶子 0 条。所以边数 = 0·n0 + 1·n1 + 2·n2',
      line: [7],
      enter() {
        host.clearTweens(); showOnly(1, false);
        setPanel([
          { t: '第二条路：按「度」数边', col: p.def, weight: 700, y: 84, size: 13 },
          { t: '边数 = 0·n0 + 1·n1 + 2·n2', y: 120, mono: true, weight: 700 },
          { t: '= 0×4 + 1×1 + 2×3', y: 148, mono: true, col: p.key },
          { t: '= 7', y: 174, mono: true, col: p.key },
          { t: '叶子不往下伸，所以对它没有贡献', y: 212, size: 11.5, col: p.text3 },
        ]);
      },
    },
    {
      cap: '两条路的边数相等，消掉 n1 和常数，只剩 <b>n0 = n2 + 1</b>。这个式子对<b>任何二叉树</b>成立，n1 是多少都不影响 —— 所以题目只要给 n2，叶结点数立刻就有',
      line: [8],
      enter() {
        host.clearTweens(); showOnly(1, false);
        setPanel([
          { t: 'n0 + n1 + n2 − 1 = n1 + 2·n2', y: 100, mono: true, size: 12 },
          { t: '两边减去 n1，再移项：', y: 132, size: 11.5, col: p.text3 },
          { t: 'n0 = n2 + 1', y: 166, mono: true, size: 16, col: p.def, weight: 700 },
          { t: '对任意二叉树都成立', y: 204, col: p.memo },
          { t: '与 n1 无关 —— 增删单分支结点不改叶子数', y: 232, size: 11.5, col: p.text2 },
        ]);
      },
    },
    {
      cap: '完全二叉树还能再收紧：度 1 的结点<b>最多 1 个</b>（n 偶数时恰好 1 个，n 奇数时 0 个）。于是 n0 = ⌈n/2⌉，高度 h = ⌊log₂n⌋ + 1。左图 n = 6 → n0 = 3、h = 3',
      line: [10, 11],
      enter() {
        host.clearTweens(); showOnly(2);
        setPanel([
          { t: '完全二叉树的三个速算', col: p.def, weight: 700, y: 84, size: 13 },
          { t: 'n1 = n 偶 ? 1 : 0', y: 118, mono: true },
          { t: 'n0 = ⌈n/2⌉', y: 144, mono: true, col: p.key },
          { t: 'h  = ⌊log₂n⌋ + 1', y: 170, mono: true, col: p.key },
          { t: 'n = 6 ：n1=1, n0=3, h=3', y: 208, mono: true, col: p.memo },
          { t: 'n = 7 ：n1=0, n0=4, h=3', y: 234, mono: true },
          { t: 'n = 8 ：n1=1, n0=4, h=4', y: 260, mono: true },
        ]);
      },
    },
    {
      cap: '最后是编号关系：编号 1 是根；<b>i 的双亲是 ⌊i/2⌋</b>；若 2i ≤ n 则左孩子是 2i，若 2i+1 ≤ n 则右孩子是 2i+1。全部是整数除法，不用存指针，也不用遍历',
      line: [13, 14, 15],
      enter() {
        host.clearTweens(); showOnly(2, false);
        setPanel([
          { t: '完全二叉树编号（从 1 起）', col: p.def, weight: 700, y: 84, size: 13 },
          { t: 'i = 1  →  根', y: 118, mono: true },
          { t: 'i > 1  →  双亲 ⌊i/2⌋', y: 144, mono: true, col: p.key },
          { t: '2i ≤ n →  左孩子 2i', y: 170, mono: true, col: p.key },
          { t: '2i+1 ≤ n → 右孩子 2i+1', y: 196, mono: true, col: p.key },
          { t: '层次 = ⌊log₂i⌋ + 1', y: 228, mono: true, col: p.accent },
          { t: 'i = 6 → 双亲 3，无孩子；层次 3', y: 262, mono: true, size: 11.5, col: p.text2 },
        ]);
      },
    },
    {
      cap: '五条性质汇总成一句：<b>层数管上限、高度看 log、叶子比度 2 多一个、完全树一切靠编号</b>。考场上先判断是「一般二叉树」还是「完全/满二叉树」，能用的公式完全不同',
      line: [16],
      enter() {
        host.clearTweens(); showOnly(0, false);
        setPanel([
          { t: '收尾速查', col: p.def, weight: 700, y: 84, size: 13 },
          { t: '① 第 i 层 ≤ 2^(i−1)', y: 118, mono: true },
          { t: '② h 层 ≤ 2^h − 1', y: 142, mono: true },
          { t: '③ n0 = n2 + 1（任意二叉树）', y: 166, mono: true, col: p.memo },
          { t: '④ 完全树：n0=⌈n/2⌉, h=⌊log₂n⌋+1', y: 190, mono: true, col: p.accent },
          { t: '⑤ 完全树编号：⌊i/2⌋、2i、2i+1', y: 214, mono: true, col: p.accent },
          { t: '先判「是完全二叉树吗」，再用 ④⑤', y: 252, size: 11.5, col: p.warn },
        ]);
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.3 });
}
