// 5.4 线索二叉树 —— 把 n+1 个空指针域改成前驱 / 后继线索（中序线索化）
// 11 步；主线：为什么要线索化 → 逐条填线索 → 找前驱 / 后继的两条规则
import { Host2D, createPlayer2d, txt, svgEl, arrow } from './_runtime.js';

export async function mount(node) {
const host = new Host2D(node, { label: '中序线索二叉树' });
const p = host.p;
const g = host.stage;

host.hint('实线 = <b>孩子</b>（tag = 0），虚线 = <b>线索</b>（tag = 1）；中序线索化后不用栈就能遍历');

host.code(
  [
    '// 中序线索化：把空的 lchild / rchild 改成前驱 / 后继',
    'typedef struct ThreadNode {',
    '    ElemType data;',
    '    struct ThreadNode *lchild, *rchild;',
    '    int ltag, rtag;              // 1 = 线索，0 = 孩子',
    '} ThreadNode, *ThreadTree;',
    '',
    'void InThread(ThreadTree p, ThreadTree &pre) {',
    '    if (!p) return;',
    '    InThread(p->lchild, pre);',
    '    if (!p->lchild) { p->lchild = pre; p->ltag = 1; }',
    '    if (pre && !pre->rchild) { pre->rchild = p; pre->rtag = 1; }',
    '    pre = p;',
    '    InThread(p->rchild, pre);',
    '}',
    '',
    '// 找后继：rtag == 1 直接取 rchild，否则取右子树最左下的结点',
    '// 找前驱：ltag == 1 直接取 lchild，否则取左子树最右下的结点',
  ],
  { title: '中序线索二叉树（C++）' }
);

/* ---------------- 结点与边 ---------------- */
const R = 19;
const NAME = ['A', 'B', 'C', 'D', 'E', 'F'];
const POS = [
  [310, 52],
  [180, 134],
  [440, 134],
  [120, 216],
  [240, 216],
  [380, 216],
];
const PARENT = [-1, 0, 0, 1, 1, 2];
// 中序序列（下标）
const INORD = [3, 1, 4, 0, 5, 2];

const NODES = POS.map(([x, y], i) => {
  const gg = svgEl('g', {}, g);
  const c = svgEl('circle', { cx: x, cy: y, r: R, fill: '#DCE9FA', stroke: '#0A66C2', 'stroke-width': 1.8 }, gg);
  const t = txt(gg, NAME[i], { x, y: y + 1, size: 15, fill: p.text1, weight: 700 });
  const badge = txt(gg, String(INORD.indexOf(i) + 1), {
    x: x + 15,
    y: y - 15,
    size: 10,
    fill: p.accent2,
    weight: 700,
  });
  return { g: gg, c, t, badge, x, y, r: R };
});

function edge(parent, a, b, opts = {}) {
  const o = Object.assign({ ra: a.r || 0, rb: b.r || 0, stroke: '#9AA9B8', w: 1.7, dash: null, head: 8 }, opts);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  const ux = dx / d;
  const uy = dy / d;
  return arrow(parent, a.x + ux * o.ra, a.y + uy * o.ra, b.x - ux * o.rb, b.y - uy * o.rb, o.stroke, {
    width: o.w,
    head: o.head,
  });
}

// 孩子边（tag = 0，实线）
PARENT.forEach((par, i) => {
  if (par < 0) return;
  edge(g, NODES[par], NODES[i], { stroke: p.line2 });
});

// 线索层：每条线索一个小组，便于逐条显示
const TH = {};
const thG = svgEl('g', {}, g);
function mkThread(key, a, b, opts = {}) {
  const gg = svgEl('g', {}, thG);
  gg.setAttribute('opacity', '0');
  edge(gg, a, b, Object.assign({ stroke: p.key, w: 1.8, dash: '5 4', head: 9 }, opts));
  TH[key] = gg;
  return gg;
}

mkThread('dB', NODES[3], NODES[1]);
mkThread('eB', NODES[4], NODES[1]);
mkThread('eA', NODES[4], NODES[0]);
mkThread('fA', NODES[5], NODES[0]);
mkThread('fC', NODES[5], NODES[2]);

// 仍为空的两处：D 的左、C 的右 → 指向头结点（这里画成 ∧）
const NULLMARKS = [];
[
  [3, -1],
  [2, 1],
].forEach(([ni, dir]) => {
  const nd = NODES[ni];
  const gg = svgEl('g', {}, thG);
  gg.setAttribute('opacity', '0');
  const x1 = nd.x + dir * (R + 4);
  const x2 = nd.x + dir * (R + 34);
  svgEl('line', { x1, y1: nd.y, x2, y2: nd.y, stroke: p.warn, 'stroke-width': 1.6, 'stroke-dasharray': '4 4' }, gg);
  txt(gg, '∧', { x: x2 + dir * 8, y: nd.y + 1, size: 13, fill: p.warn, weight: 700 });
  NULLMARKS.push(gg);
});

// 图例
(() => {
  const lg = svgEl('g', {}, g);
  svgEl('line', { x1: 40, y1: 292, x2: 76, y2: 292, stroke: p.line2, 'stroke-width': 2 }, lg);
  txt(lg, '孩子（tag = 0）', { x: 84, y: 296, size: 11, fill: p.text3, anchor: 'start', mono: false });
  svgEl(
    'line',
    { x1: 210, y1: 292, x2: 246, y2: 292, stroke: p.key, 'stroke-width': 2, 'stroke-dasharray': '5 4' },
    lg
  );
  txt(lg, '线索（tag = 1）', { x: 254, y: 296, size: 11, fill: p.key, anchor: 'start', mono: false });
  txt(lg, '结点右上角橙色数字 = 中序序号', {
    x: 380,
    y: 296,
    size: 11,
    fill: p.text3,
    anchor: 'start',
    mono: false,
  });
})();

/* ---------------- 右侧面板 ---------------- */
const PANEL = svgEl('g', {}, g);
PANEL.setAttribute('transform', 'translate(548,0)');

function setPanel(rows) {
  PANEL.textContent = '';
  rows.forEach(([y, s, col, size, weight]) => {
    txt(PANEL, s, {
      x: 0,
      y,
      size: size || 12,
      fill: col || p.text2,
      anchor: 'start',
      mono: false,
      weight: weight || 400,
    });
  });
}

/* ---------------- 状态复位 ---------------- */
function resetAll() {
  Object.keys(TH).forEach(k => TH[k].setAttribute('opacity', '0'));
  NULLMARKS.forEach(el => el.setAttribute('opacity', '0'));
  NODES.forEach(nd => {
    nd.c.setAttribute('stroke', '#0A66C2');
    nd.c.setAttribute('stroke-width', '1.8');
    nd.c.setAttribute('fill', '#DCE9FA');
    nd.t.setAttribute('fill', p.text1);
  });
  PANEL.textContent = '';
}

function show(list) {
  list.forEach(k => {
    if (k === 'nulls') NULLMARKS.forEach(el => el.setAttribute('opacity', '1'));
    else if (TH[k]) TH[k].setAttribute('opacity', '1');
  });
}

function focusNode(i, fill, stroke) {
  const nd = NODES[i];
  nd.c.setAttribute('fill', fill);
  nd.c.setAttribute('stroke', stroke);
  nd.c.setAttribute('stroke-width', '2.6');
}

/* ---------------- 分步 ---------------- */
const STEPS = [
  {
    cap: '二叉链表有 <b>n + 1</b> 个空指针域白放着；而中序遍历又要靠栈或递归才能走完 —— 线索二叉树就是把这笔「废料」用起来',
    line: [0, 4],
    enter() {
      setPanel([
        [44, '这棵树有 6 个结点', p.text1, 12.5, 700],
        [68, '空指针域 = n + 1 = 7 个', p.text3],
        [104, '中序序列', p.text3, 11.5],
        [128, 'D → B → E → A → F → C', p.text1, 13, 700],
        [170, '线索化的思路：', p.text3],
        [194, '左孩子空 → 指向「前驱」', p.key],
        [218, '右孩子空 → 指向「后继」', p.key],
        [260, '前驱 / 后继 = 中序序列里的', p.text2],
        [282, '前后邻居，不是树的上下级', p.text3, 11.5],
      ]);
    },
  },
  {
    cap: '线索化靠两个标志位：<b>ltag = 1</b> 表示 lchild 指前驱，<b>rtag = 1</b> 表示 rchild 指后继；为 0 时还是普通孩子指针',
    line: [1, 4, 5],
    enter() {
      setPanel([
        [50, 'ltag = 1 → lchild 是前驱', p.key, 12.5, 700],
        [76, 'rtag = 1 → rchild 是后继', p.key, 12.5, 700],
        [112, 'tag = 0 时两个指针仍是', p.text2],
        [134, '普通的孩子指针', p.text2],
        [176, '所以线索二叉树并没有', p.text3],
        [198, '多花空间：把空域原地', p.text3],
        [220, '改成线索而已', p.text3],
        [262, '线索用虚线与橙色区分', p.text3, 11.5],
      ]);
    },
  },
  {
    cap: '中序序列是 <b>D → B → E → A → F → C</b>（结点右上角是它的中序序号）—— 线索指的就是这些「前后邻居」',
    line: [7, 8, 9],
    enter() {
      INORD.forEach((ni, k) => {
        focusNode(ni, '#D2EEE9', p.accent);
      });
      setPanel([
        [44, '中序序号的来历', p.text3, 11.5],
        [70, '1 D　左子树最左下', p.text1],
        [94, '2 B', p.text1],
        [118, '3 E', p.text1],
        [142, '4 A　根', p.text1],
        [166, '5 F', p.text1],
        [190, '6 C　右子树', p.text1],
        [236, '相邻两行就是「前驱 → 后继」', p.key, 11.5],
      ]);
    },
  },
  {
    cap: 'D 的右孩子为空 → 右线索指向中序后继 <b>B</b>',
    line: [11],
    enter() {
      show(['dB']);
      focusNode(3, '#FCEFD9', p.key);
      focusNode(1, '#FCEFD9', p.key);
      setPanel([
        [60, 'D.rtag = 1', p.key, 12.5, 700],
        [86, 'D.rchild → B', p.text1, 12.5, 700],
        [126, 'B 恰好是 D 的中序后继', p.text2],
        [168, '原本这里是空域，现在', p.text3],
        [190, '存了「下一步去哪」', p.text3],
      ]);
    },
  },
  {
    cap: 'E 的两个孩子都空 → 左线索指前驱 <b>B</b>、右线索指后继 <b>A</b>，一个结点同时挂上两头',
    line: [10, 11],
    enter() {
      show(['dB', 'eB', 'eA']);
      focusNode(4, '#FCEFD9', p.key);
      focusNode(1, '#DCE9FA', '#0A66C2');
      focusNode(0, '#FCEFD9', p.key);
      setPanel([
        [56, 'E.ltag = 1 → lchild = B', p.key, 12.5, 700],
        [82, 'E.rtag = 1 → rchild = A', p.key, 12.5, 700],
        [126, 'B 是 E 的前驱', p.text2],
        [150, 'A 是 E 的后继', p.text2],
        [196, '这一步最能说明「前驱 / 后继', p.text3, 11.5],
        [218, '是由中序决定的」', p.text3, 11.5],
      ]);
    },
  },
  {
    cap: 'F 同理：左线索指前驱 <b>A</b>、右线索指后继 <b>C</b>',
    line: [10, 11],
    enter() {
      show(['dB', 'eB', 'eA', 'fA', 'fC']);
      focusNode(5, '#FCEFD9', p.key);
      focusNode(0, '#DCE9FA', '#0A66C2');
      focusNode(2, '#FCEFD9', p.key);
      setPanel([
        [56, 'F.ltag = 1 → lchild = A', p.key, 12.5, 700],
        [82, 'F.rtag = 1 → rchild = C', p.key, 12.5, 700],
        [128, '6 个结点一共 7 个空域', p.text2],
        [152, '其中 5 个变成了线索', p.text1, 12.5, 700],
        [196, '剩下 D 的左、C 的右', p.text3],
      ]);
    },
  },
  {
    cap: '剩下 D 的左、C 的右无处可指 → 统一指向<b>头结点</b>（图中 ∧），这样首尾也能闭合，遍历不用判空',
    line: [11, 12],
    enter() {
      show(['dB', 'eB', 'eA', 'fA', 'fC', 'nulls']);
      focusNode(3, '#DCE9FA', '#0A66C2');
      focusNode(2, '#DCE9FA', '#0A66C2');
      setPanel([
        [52, '剩下两个空域 → 头结点', p.warn, 12.5, 700],
        [78, 'D.lchild → head', p.text1],
        [102, 'C.rchild → head', p.text1],
        [146, '头结点的 lchild 指向根 A', p.text2],
        [170, 'rchild 指向中序最后一个 C', p.text2],
        [216, '遍历结束条件：p 又回到 head', p.text3, 11.5],
      ]);
    },
  },
  {
    cap: '线索建好后，中序遍历变成「顺着 rchild 一路走」：<b>从头结点出发，反复取后继</b>，不需要栈、不需要递归',
    line: [16, 17],
    enter() {
      show(['dB', 'eB', 'eA', 'fA', 'fC', 'nulls']);
      INORD.forEach((ni, k) => {
        const nd = NODES[ni];
        host.tween(0, 1, 0.25, v => nd.c.setAttribute('fill', v > 0.5 ? '#D2EEE9' : '#DCE9FA'), {
          delay: k * 0.28,
        });
      });
      setPanel([
        [44, '顺着线索走一遍', p.text3, 11.5],
        [72, 'D → B → E → A → F → C', p.accent, 13, 700],
        [112, '每一步都是 O(1)', p.text1],
        [136, '整趟遍历 O(n)', p.text1],
        [176, '额外空间 O(1)', p.memo, 12.5, 700],
        [204, '（递归遍历隐含栈空间 O(h)）', p.text3, 11.5],
      ]);
    },
  },
  {
    cap: '找后继规则：<b>rtag = 1</b> 直接取 rchild；<b>rtag = 0</b> 说明有右子树，后继是「右子树中最左下的结点」',
    line: [16],
    enter() {
      show(['dB', 'eB', 'eA', 'fA', 'fC', 'nulls']);
      focusNode(0, '#DCE9FA', '#0A66C2');
      focusNode(2, '#FCEFD9', p.key);
      focusNode(5, '#D2EEE9', p.accent);
      setPanel([
        [44, '求 A 的后继', p.text3, 11.5],
        [70, 'A.rtag = 0 → 有右子树', p.text1, 12.5, 700],
        [96, '→ 右子树最左下 = F', p.accent, 12.5, 700],
        [140, '对照序列：A 后面正是 F', p.text2],
        [186, '若 rtag = 1（如 E）', p.text3],
        [210, '直接 rchild 就是 A', p.text3],
      ]);
    },
  },
  {
    cap: '找前驱是对称的：<b>ltag = 1</b> 取 lchild；<b>ltag = 0</b> 取「左子树中最右下的结点」',
    line: [17],
    enter() {
      show(['dB', 'eB', 'eA', 'fA', 'fC', 'nulls']);
      focusNode(0, '#DCE9FA', '#0A66C2');
      focusNode(1, '#FCEFD9', p.key);
      focusNode(4, '#D2EEE9', p.accent);
      setPanel([
        [44, '求 A 的前驱', p.text3, 11.5],
        [70, 'A.ltag = 0 → 有左子树', p.text1, 12.5, 700],
        [96, '→ 左子树最右下 = E', p.accent, 12.5, 700],
        [140, '对照序列：A 前面正是 E', p.text2],
        [186, '中序线索树里，「前驱」比', p.text3, 11.5],
        [208, '「后继」更麻烦一点', p.text3, 11.5],
      ]);
    },
  },
  {
    cap: '一句话收尾：线索二叉树 = 二叉链表 + tag 位，用已有的空域换来 O(1) 找前驱后继；代价是插入删除时线索要同步维护',
    line: [14, 16],
    enter() {
      show(['dB', 'eB', 'eA', 'fA', 'fC', 'nulls']);
      setPanel([
        [48, '线索二叉树复习要点', p.text1, 13, 700],
        [84, '① n + 1 个空域 → 线索', p.text2],
        [108, '② tag = 1 才是线索', p.text2],
        [132, '③ 中序线索最常考', p.text2],
        [156, '④ 后继：右子树最左下', p.text2],
        [180, '⑤ 前驱：左子树最右下', p.text2],
        [216, '前序线索不支持找前驱', p.warn, 11.5],
        [238, '后序线索不支持找后继', p.warn, 11.5],
      ]);
    },
  },
];

createPlayer2d(host, STEPS, { dwell: 3.4 });
}
