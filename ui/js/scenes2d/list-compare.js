/**
 * list-compare —— 顺序表 vs 链表（2.6 节）
 * 二维演示：物理布局、按位查找路径、插入代价三组对比。
 */
import { Host2D, createPlayer2d, cellRow, cell, txt, arrow } from './_runtime.js';

export function mount(node) {
  const host = new Host2D(node, { h: 320, label: 'SEQUENTIAL vs LINKED' });
  const p = host.p;
  const g = host.stage;

  /* 右侧代码面板：两种存储结构的定义与按位查找（与字幕逐步对应） */
  host.code([
    '// 顺序表：逻辑相邻 ⇒ 物理相邻，连续存放',
    'typedef struct { ElemType data[MaxSize]; int length; } SqList;',
    '',
    '// 单链表：结点散落，靠 next 指针串起来',
    'typedef struct LNode { ElemType data; struct LNode* next; } LNode, *LinkList;',
    '',
    '// 按位查找：顺序表 O(1)',
    'ElemType GetSeq(SqList L, int i) { return L.data[i - 1]; }',
    '',
    '// 按位查找：链表 O(n)，从头一步步走',
    'LNode* GetLink(LinkList L, int i) {',
    '    LNode* p = L->next;',
    '    while (p && --i) p = p->next;',
    '    return p;',
    '}',
    '',
    '// 插入删除：顺序表平均搬 n/2 个元素；链表只改 2 个指针',
    '// 空间：顺序表预先分配，链表按需申请（每结点多一个指针）',
  ], { title: '顺序表 vs 链表' });

  txt(g, '顺序表 · 逻辑相邻 = 物理相邻', { x: 232, y: 28, size: 12, fill: p.accent, weight: 700 });
  txt(g, '链表 · 逻辑相邻靠指针', { x: 716, y: 28, size: 12, fill: p.accent2, weight: 700 });

  /* ---------------- 左：顺序表 ---------------- */
  const seq = cellRow(g, {
    n: 6, w: 52, h: 46, gap: 6, x: 60, y: 74,
    text: (i) => `a${i + 1}`, fill: p.surface, stroke: p.line2,
  });
  const addr = seq.cells.map((c, i) =>
    txt(g, String(2000 + i * 4), { x: c.ox + 26, y: 136, size: 10, fill: p.text3 })
  );
  const seqNote = txt(g, 'loc(aᵢ) = base + (i − 1) × L', {
    x: 232, y: 166, size: 12, fill: p.text2,
  });
  const seqNote2 = txt(g, '随机存取 O(1)：一步算出地址', {
    x: 232, y: 190, size: 11.5, fill: p.text3,
  });

  /* ---------------- 右：链表 ---------------- */
  const nx = [520, 656, 792];
  const ny = [70, 100, 82];
  const nodes = nx.map((x, i) => {
    const c = cell(g, { x, y: ny[i], w: 62, h: 46, text: `a${i + 1}`, fill: p.surface, stroke: p.line2 });
    txt(g, [2000, 2036, 2084][i] + '', { x: x + 31, y: ny[i] + 62, size: 10, fill: p.text3 });
    return c;
  });
  const ptrs = [
    arrow(g, nx[0] + 62, ny[0] + 23, nx[1], ny[1] + 23, p.accent2, { width: 2.2 }),
    arrow(g, nx[1] + 62, ny[1] + 23, nx[2], ny[2] + 23, p.accent2, { width: 2.2 }),
    arrow(g, nx[2] + 62, ny[2] + 23, 872, ny[2] + 23, p.accent2, { width: 2.2 }),
  ];
  const nul = txt(g, 'NULL', { x: 906, y: ny[2] + 23, size: 10.5, fill: p.text3 });
  const linkNote = txt(g, '地址可以不连续，靠 next 指针串起来', {
    x: 716, y: 166, size: 11.5, fill: p.text3,
  });

  /* ---------------- 底部对比条 ---------------- */
  const barA = cell(g, {
    x: 60, y: 226, w: 396, h: 54, text: '', fill: p.surface2, stroke: p.line2, rx: 8,
  });
  const barB = cell(g, {
    x: 504, y: 226, w: 396, h: 54, text: '', fill: p.surface2, stroke: p.line2, rx: 8,
  });
  const barAt = txt(g, '插入 / 删除：平均移动 n/2 个元素', {
    x: 258, y: 253, size: 12, fill: p.text2, mono: false,
  });
  const barBt = txt(g, '插入 / 删除：找到位置后只改 2 个指针', {
    x: 702, y: 253, size: 12, fill: p.text2, mono: false,
  });

  const setDim = (on) => {
    barA.setOpacity(on ? 0.35 : 1);
    barB.setOpacity(on ? 0.35 : 1);
    barAt.setAttribute('opacity', on ? 0.35 : 1);
    barBt.setAttribute('opacity', on ? 0.35 : 1);
  };
  setDim(true);

  const clearHi = () => {
    seq.cells.forEach((c) => {
      c.setFill(p.surface);
      c.setStroke(p.line2);
      c.setColor(p.text1);
    });
    nodes.forEach((c) => {
      c.setFill(p.surface);
      c.setStroke(p.line2);
    });
    ptrs.forEach((a) => a.setAttribute('opacity', 1));
  };

  const STEPS = [
    {
      cap: '两种存储实现的是<b>同一个逻辑结构</b>：a₁→a₂→…→aₙ 的<b>一对一</b>关系完全相同',
      line: [0, 3],
      enter() {
        clearHi();
        seq.cells.forEach((c) => c.setStroke(p.accent));
        ptrs.forEach((a) => a.setAttribute('opacity', 1));
      },
    },
    {
      cap: '顺序表：<b>逻辑相邻 ⇒ 物理相邻</b>，元素连续摆放，每格占 L 字节',
      line: [1],
      enter() {
        clearHi();
        seq.cells.forEach((c) => { c.setFill(p.surface3); c.setStroke(p.accent); });
        addr.forEach((a) => a.setAttribute('opacity', 1));
      },
    },
    {
      cap: '按位查找：<i>loc = base + (i−1)×L</i> —— <b>O(1)</b>，这就是「随机存取」',
      line: [6, 7],
      enter() {
        seq.cells.forEach((c, i) => {
          const on = i === 4;
          c.setFill(on ? p.accent : p.surface3);
          c.setColor(on ? '#FFFFFF' : p.text1);
          c.setStroke(on ? p.accent : p.line2);
        });
        addr.forEach((a, i) => a.setAttribute('fill', i === 4 ? p.accent : p.text3));
        seqNote.setAttribute('fill', p.accent);
        seqNote2.setAttribute('fill', p.text2);
      },
    },
    {
      cap: '链表：结点<b>散落</b>在堆里，<i>next</i> 指针把逻辑关系接起来',
      line: [3, 4],
      enter() {
        clearHi();
        nodes.forEach((c) => { c.setFill(p.surface3); c.setStroke(p.accent2); });
        ptrs.forEach((a) => a.setAttribute('opacity', 1));
        linkNote.setAttribute('fill', p.accent2);
      },
    },
    {
      cap: '按位查找：链表只能<b>从头指针一步步走</b>，第 i 个结点要 i−1 步 —— <b>O(n)</b>',
      line: [9, 11, 12, 13],
      enter() {
        clearHi();
        ptrs.forEach((a) => a.setAttribute('opacity', 0.25));
        let k = 0;
        const walk = () => {
          nodes.forEach((c, i) => {
            c.setFill(i <= k ? p.accent2 : p.surface);
            c.setColor(i <= k ? '#FFFFFF' : p.text1);
          });
          if (k < 2) { k++; host.after(0.42, walk); }
        };
        walk();
      },
    },
    {
      cap: '插入删除：顺序表要<b>整体搬家</b>（平均 n/2 次），链表<b>只改指针</b>（O(1)）',
      line: [16],
      enter() {
        clearHi();
        seq.cells.forEach((c, i) => {
          if (i < 2) { c.setFill(p.surface3); return; }
          const x0 = seq.x(i);
          c.setFill(p.warn);
          c.setColor('#FFFFFF');
          host.tween(0, 1, 0.45, (v) => c.move(x0 + v * 14, c.oy), { delay: (i - 2) * 0.1 });
        });
        ptrs.forEach((a) => a.setAttribute('opacity', 1));
        nodes.forEach((c) => { c.setFill(p.memo); c.setColor('#FFFFFF'); });
        setDim(false);
      },
      leave() {
        seq.cells.forEach((c, i) => {
          c.move(seq.x(i), c.oy);
          c.setFill(p.surface);
          c.setColor(p.text1);
          c.setStroke(p.line2);
        });
        setDim(true);
      },
    },
    {
      cap: '空间：顺序表<b>预先分配</b>（可能溢出或浪费），链表<b>按需申请</b>但每结点多花指针空间',
      line: [17],
      enter() {
        clearHi();
        setDim(true);
        seq.cells.forEach((c, i) => {
          c.setFill(i === 5 ? '#FBE9E7' : p.surface3);
          c.setStroke(i === 5 ? p.warn : p.line2, 1.5);
        });
        nodes.forEach((c) => c.setStroke(p.accent2));
        linkNote.setAttribute('fill', p.text3);
        seqNote2.setAttribute('fill', p.text3);
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 2.6 });
}
