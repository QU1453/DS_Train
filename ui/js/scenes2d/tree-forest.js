// 5.5 树、森林与二叉树的转换 —— 孩子兄弟表示法（左孩子右兄弟）
// 12 步；左侧一般树、右侧转换后的二叉树，逐步画出映射关系
import { Host2D, createPlayer2d, txt, svgEl } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: '树、森林与二叉树的转换' });
  const p = host.p;
  const g = host.stage;

  host.hint(
    '口诀只有一句：<b>左指针指第一个孩子，右指针指下一个兄弟</b>。蓝线 = 左孩子，橙线 = 右孩子'
  );

  host.code(
    [
      '// 孩子兄弟表示法（左孩子右兄弟）—— 一般树和森林都靠它转成二叉树',
      'typedef struct CSNode {',
      '    ElemType data;',
      '    struct CSNode *firstchild, *nextsibling;',
      '} CSNode, *CSTree;',
      '',
      '// 转换口诀：firstchild → 左孩子，nextsibling → 右孩子',
      '// 所以「一棵树」转出来根没有右孩子；「森林」的根有右孩子',
      '',
      '// 遍历对应（必背）',
      '//   树的先根遍历   == 二叉树的先序遍历',
      '//   树的后根遍历   == 二叉树的中序遍历   ← 不是后序遍历！',
      '//   森林的先序遍历 == 二叉树的先序遍历',
      '//   森林的后序遍历 == 二叉树的中序遍历',
      '',
      '// 反向还原：看二叉树根结点',
      '//   根有右孩子 → 森林（右链上每个结点是一棵树的根）',
      '//   根无右孩子 → 树',
    ],
    { title: '孩子兄弟表示法（C++）' }
  );

  /* ---------------- 常量 ---------------- */
  const R = 16;
  const GT_FILL = '#EDF3FA';
  const GT_STROKE = '#8FA8C4';
  const BT_FILL = '#DCE9FA';
  const BT_STROKE = '#0A66C2';
  const HL_FILL = '#FFE7C2';
  const HL_STROKE = '#B26A00';
  const EDGE_GRAY = '#9AA9B8';

  /* ---------------- 两棵树的坐标 ---------------- */
  // 一般树：A 有 B、C、D 三个孩子；B 有 E、F 两个孩子
  const GX = {
    A: [228, 62],
    B: [118, 140], C: [228, 140], D: [338, 140],
    E: [56, 218], F: [182, 218],
  };
  // 转换后的二叉树（左孩子右兄弟）：A 无右孩子
  const BX = {
    A: [810, 50],
    B: [624, 106],
    E: [500, 162], C: [686, 162],
    F: [562, 218], D: [748, 218],
  };

  /* ---------------- 绘图助手 ---------------- */
  function mkNode(parent, x, y, text, fill, stroke) {
    const gg = svgEl('g', {}, parent);
    const c = svgEl(
      'circle',
      { cx: x, cy: y, r: R, fill: fill, stroke: stroke, 'stroke-width': 1.8 },
      gg
    );
    const t = txt(gg, text, { x: x, y: y + 1, size: 15, fill: p.text1, weight: 700 });
    return {
      g: gg, c: c, t: t, x: x, y: y, r: R,
      paint(nf, ns) {
        c.setAttribute('fill', nf);
        c.setAttribute('stroke', ns);
        t.setAttribute('fill', nf === HL_FILL ? HL_STROKE : p.text1);
      },
      reset() {
        c.setAttribute('fill', fill);
        c.setAttribute('stroke', stroke);
        t.setAttribute('fill', p.text1);
      },
      setOpacity(o) { gg.setAttribute('opacity', o); },
    };
  }

  function mkEdge(parent, a, b, color) {
    const gg = svgEl('g', {}, parent);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d = Math.hypot(dx, dy) || 1;
    const ux = dx / d;
    const uy = dy / d;
    const x1 = a.x + ux * R;
    const y1 = a.y + uy * R;
    const x2 = b.x - ux * (R + 4);
    const y2 = b.y - uy * (R + 4);
    const ln = svgEl(
      'line',
      { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color, 'stroke-width': 1.8, 'stroke-linecap': 'round' },
      gg
    );
    const hl = 9;
    const hw = 4.4;
    const bx = x2 - ux * hl;
    const by = y2 - uy * hl;
    const hd = svgEl(
      'polygon',
      {
        points: `${x2},${y2} ${bx - uy * hw},${by + ux * hw} ${bx + uy * hw},${by - ux * hw}`,
        fill: color,
      },
      gg
    );
    return {
      g: gg,
      set(on) { gg.setAttribute('opacity', on ? 1 : 0); },
      color(c) {
        ln.setAttribute('stroke', c);
        hd.setAttribute('fill', c);
      },
      width(w) { ln.setAttribute('stroke-width', w); },
    };
  }

  /* ---------------- 左侧：一般树 ---------------- */
  const gtG = svgEl('g', {}, g);
  txt(gtG, '一般树（度不定）', { x: 197, y: 22, size: 13, fill: p.text3, weight: 600 });

  const GT = {};
  Object.keys(GX).forEach((k) => {
    GT[k] = mkNode(gtG, GX[k][0], GX[k][1], k, GT_FILL, GT_STROKE);
  });
  const gE = {
    AB: mkEdge(gtG, GT.A, GT.B, EDGE_GRAY),
    AC: mkEdge(gtG, GT.A, GT.C, EDGE_GRAY),
    AD: mkEdge(gtG, GT.A, GT.D, EDGE_GRAY),
    BE: mkEdge(gtG, GT.B, GT.E, EDGE_GRAY),
    BF: mkEdge(gtG, GT.B, GT.F, EDGE_GRAY),
  };
  Object.values(gE).forEach((e) => e.set(true));

  // 「A 有 3 个孩子」的括注
  const gtNote = svgEl('g', {}, gtG);
  txt(gtNote, '3 个孩子', { x: 228, y: 178, size: 12, fill: p.accent2, weight: 700, opacity: 0 });
  gtNote.setAttribute('opacity', 0);

  /* ---------------- 右侧：转换后的二叉树 ---------------- */
  const btG = svgEl('g', {}, g);
  txt(btG, '转换后的二叉树（左孩子右兄弟）', { x: 655, y: 22, size: 13, fill: p.text3, weight: 600 });

  const BT = {};
  Object.keys(BX).forEach((k) => {
    BT[k] = mkNode(btG, BX[k][0], BX[k][1], k, BT_FILL, BT_STROKE);
  });
  const bE = {
    AB: mkEdge(btG, BT.A, BT.B, p.def),   // 左孩子
    BE: mkEdge(btG, BT.B, BT.E, p.def),   // 左孩子
    BC: mkEdge(btG, BT.B, BT.C, p.accent2), // 右孩子（兄弟）
    EF: mkEdge(btG, BT.E, BT.F, p.accent2), // 右孩子（兄弟）
    CD: mkEdge(btG, BT.C, BT.D, p.accent2), // 右孩子（兄弟）
  };
  Object.values(bE).forEach((e) => e.set(false));

  // 第 2 棵树的「根」插槽（森林演示用）
  const slotG = svgEl('g', {}, btG);
  const slotC = svgEl(
    'circle',
    { cx: 884, cy: 50, r: R, fill: '#FFFFFF', stroke: p.warn, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' },
    slotG
  );
  txt(slotG, 'T2', { x: 884, y: 51, size: 12, fill: p.warn, weight: 700 });
  const slotE = mkEdge(btG, BT.A, { x: 884, y: 50, r: R }, p.warn);
  slotE.set(false);
  slotG.setAttribute('opacity', 0);

  /* ---------------- 底部图例与字幕 ---------------- */
  const legG = svgEl('g', {}, g);
  svgEl('line', { x1: 40, y1: 302, x2: 78, y2: 302, stroke: p.def, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, legG);
  txt(legG, '左孩子 = firstchild（第一个孩子）', { x: 86, y: 306, size: 12, fill: p.text2, anchor: 'start' });
  svgEl('line', { x1: 278, y1: 302, x2: 316, y2: 302, stroke: p.accent2, 'stroke-width': 2.4, 'stroke-linecap': 'round' }, legG);
  txt(legG, '右孩子 = nextsibling（下一个兄弟）', { x: 324, y: 306, size: 12, fill: p.text2, anchor: 'start' });

  const footG = svgEl('g', {}, g);
  function setFoot(s, color) {
    footG.textContent = '';
    if (!s) return;
    txt(footG, s, { x: 480, y: 274, size: 14, fill: color || p.text1, weight: 600 });
  }

  /* ---------------- 状态复位 ---------------- */
  function resetAll() {
    Object.keys(GT).forEach((k) => GT[k].reset());
    Object.keys(BT).forEach((k) => BT[k].reset());
    Object.keys(gE).forEach((k) => {
      gE[k].set(true);
      gE[k].color(EDGE_GRAY);
      gE[k].width(1.8);
    });
    Object.keys(bE).forEach((k) => bE[k].set(false));
    bE.AB.color(p.def);
    bE.BE.color(p.def);
    bE.BC.color(p.accent2);
    bE.EF.color(p.accent2);
    bE.CD.color(p.accent2);
    gtNote.setAttribute('opacity', 0);
    slotG.setAttribute('opacity', 0);
    slotE.set(false);
    setFoot('');
  }

  function hl(name, side) {
    const set = side === 'gt' ? GT : BT;
    if (set[name]) set[name].paint(HL_FILL, HL_STROKE);
  }

  /* ---------------- 分步 ---------------- */
  const STEPS = [
    {
      cap: '一般树每个结点的<b>孩子数不定</b>：A 有 3 个孩子，而二叉链表的 left、right 两个指针根本装不下',
      line: [0],
      enter() {
        resetAll();
        ['B', 'C', 'D'].forEach((k) => hl(k, 'gt'));
        hl('A', 'gt');
        gtNote.setAttribute('opacity', 1);
        setFoot('A 的孩子：B、C、D　（3 个，超过 2 个指针）', p.accent2);
      },
    },
    {
      cap: '孩子兄弟表示法：<b>左指针指第一个孩子</b>（firstchild），<b>右指针指下一个兄弟</b>（nextsibling）—— 两个指针就够',
      line: [0, 3],
      enter() {
        resetAll();
        hl('A', 'gt');
        hl('A', 'bt');
        setFoot('每个结点固定两个指针：firstchild + nextsibling', p.def);
      },
    },
    {
      cap: '第一刀：把 firstchild 画成二叉树的<b>左孩子</b>，于是 A 的左孩子就是 B（蓝线）',
      line: [6],
      enter() {
        resetAll();
        gE.AB.color(p.def);
        gE.AB.width(2.6);
        hl('B', 'gt');
        bE.AB.set(true);
        hl('B', 'bt');
        setFoot('A 的第一个孩子是 B　→　B 成为 A 的左孩子', p.def);
      },
    },
    {
      cap: '第二刀：把 nextsibling 画成<b>右孩子</b>，于是三兄弟 B、C、D 在二叉树里排成 B → C → D 的右链（橙线）',
      line: [6, 7],
      enter() {
        resetAll();
        gE.AB.color(p.def);
        gE.AC.color(p.accent2);
        gE.AD.color(p.accent2);
        ['B', 'C', 'D'].forEach((k) => hl(k, 'gt'));
        bE.AB.set(true);
        bE.BC.set(true);
        bE.CD.set(true);
        ['B', 'C', 'D'].forEach((k) => hl(k, 'bt'));
        setFoot('兄弟 B、C、D　→　B 的右孩子 C，C 的右孩子 D', p.accent2);
      },
    },
    {
      cap: 'B 的孩子 E、F：E 是 B 的<b>左孩子</b>；F 排在 E 后面，所以是 <b>E 的右孩子</b> —— 不是 B 的右孩子，这是最常错的一步',
      line: [6, 7],
      enter() {
        resetAll();
        gE.AB.color(p.def);
        gE.AC.color(p.accent2);
        gE.AD.color(p.accent2);
        gE.BE.color(p.def);
        gE.BF.color(p.accent2);
        bE.AB.set(true);
        bE.BC.set(true);
        bE.CD.set(true);
        bE.BE.set(true);
        bE.EF.set(true);
        hl('E', 'gt');
        hl('F', 'gt');
        hl('E', 'bt');
        hl('F', 'bt');
        setFoot('E = B 的左孩子　F = E 的右孩子（F 是 E 的弟弟）', p.accent2);
      },
    },
    {
      cap: '整棵二叉树成形：根 A <b>没有右孩子</b>，因为 A 没有兄弟 —— 这正是「一棵树」转出来的标志',
      line: [7],
      enter() {
        resetAll();
        Object.keys(bE).forEach((k) => bE[k].set(true));
        hl('A', 'bt');
        setFoot('根 A 无右孩子　⇒　来自「一棵树」', p.accent);
      },
    },
    {
      cap: '顺序对上了：树的<b>先根遍历</b>是 A B E F C D，与二叉树的<b>先序遍历</b>完全一致',
      line: [10],
      enter() {
        resetAll();
        Object.keys(bE).forEach((k) => bE[k].set(true));
        setFoot('树的先根 = 二叉树先序：A B E F C D', p.memo);
      },
    },
    {
      cap: '树的<b>后根遍历</b>是 E F B C D A，对应二叉树的<b>中序</b> —— 是<b>中序</b>，不是后序！这是本节最容易记错的一条',
      line: [11],
      enter() {
        resetAll();
        Object.keys(bE).forEach((k) => bE[k].set(true));
        setFoot('树的后根 = 二叉树中序：E F B C D A', p.warn);
      },
    },
    {
      cap: '森林转二叉树：第二棵树的根接到第一棵树根的<b>右孩子</b>上，第三棵再接第二棵的右孩子 —— 右链有多长，森林就有几棵树',
      line: [12, 13],
      enter() {
        resetAll();
        Object.keys(bE).forEach((k) => bE[k].set(true));
        slotG.setAttribute('opacity', 1);
        slotE.set(true);
        hl('A', 'bt');
        setFoot('森林 = 各棵树的根串在根的右链上（T2、T3…）', p.warn);
      },
    },
    {
      cap: '反过来：二叉树根<b>有右孩子</b>就沿右链拆开，右链上每个结点各是一棵树的根，拆完正好是森林',
      line: [16, 17],
      enter() {
        resetAll();
        Object.keys(bE).forEach((k) => bE[k].set(true));
        slotG.setAttribute('opacity', 1);
        slotE.set(true);
        hl('A', 'bt');
        setFoot('沿根的右链切开　⇒　每一段是一棵树', p.def);
      },
    },
    {
      cap: '判据一句话：<b>根无右孩子 ⇒ 树</b>，<b>根有右孩子 ⇒ 森林</b>。结点总数不变，只是「兄弟」被解释成了「右孩子」',
      line: [7, 16, 17],
      enter() {
        resetAll();
        Object.keys(bE).forEach((k) => bE[k].set(true));
        hl('A', 'bt');
        setFoot('根无右 ⇒ 树　　根有右 ⇒ 森林', p.accent);
      },
    },
    {
      cap: '收尾：树的先根 / 森林的先序 = 二叉树<b>先序</b>；树的后根 / 森林的后序 = 二叉树<b>中序</b>；二叉树的后序在这张对应表里<b>没有</b>一般树的对应物',
      line: [9, 10, 11, 12, 13],
      enter() {
        resetAll();
        Object.keys(bE).forEach((k) => bE[k].set(true));
        setFoot('先根↔先序　　后根↔中序　　（后序无对应）', p.exam);
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.2 });
}
