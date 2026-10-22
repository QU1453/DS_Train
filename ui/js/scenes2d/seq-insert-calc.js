/**
 * seq-insert-calc —— 顺序表插入：逐步演示「从后往前搬」，并算出移动次数（2.3 节例题解答）
 */
import { Host2D, createPlayer2d, cell, txt, arrow } from './_runtime.js';

const W = 62;
const GAP = 6;
const N = 8;

export function mount(node) {
  const host = new Host2D(node, { h: 320, label: 'SEQ LIST · INSERT' });
  const p = host.p;
  const g = host.stage;

  /* 右侧代码面板：顺序表插入算法与移动次数（与字幕逐步对应） */
  host.code([
    '// 顺序表插入：在第 i 个位置（位序）插入 x',
    'int InsertList(SqList* L, int i, ElemType x) {',
    '    if (i < 1 || i > L->length + 1)',
    '        return 0;                     // 合法区间 1 ≤ i ≤ n+1',
    '    if (L->length >= MaxSize)',
    '        return 0;                     // 表满，不能再插',
    '    for (int j = L->length; j >= i; --j)',
    '        L->data[j] = L->data[j - 1];  // 从表尾往前搬 n-i+1 个',
    '    L->data[i - 1] = x;               // 下标 = 位序 - 1，直接写入',
    '    ++L->length;                      // 表长加 1',
    '    return 1;',
    '}',
    '// 移动次数 n-i+1：最好 1 次（表尾），最坏 n 次（表头）',
    '// 平均 n/2 次，时间 O(n)；比较与写入各 1 次',
  ], { title: '顺序表插入的移动次数' });

  const total = (N + 1) * W + N * GAP;
  const x0 = (960 - total) / 2;
  const X = (i) => x0 + i * (W + GAP);
  const Y = 108;

  /* 9 个槽位底板 */
  for (let i = 0; i <= N; i++) {
    cell(g, {
      x: X(i), y: Y, w: W, h: 46, text: '',
      fill: i === N ? '#FAFBFC' : p.surface2,
      stroke: p.line, dash: i === N ? '4 3' : null, rx: 7,
    });
    txt(g, String(i + 1), { x: X(i) + W / 2, y: Y - 14, size: 10, fill: p.text3 });
    txt(g, String(i), { x: X(i) + W / 2, y: Y + 60, size: 10, fill: p.text3, opacity: 0.75 });
  }
  txt(g, '位序', { x: x0 - 34, y: Y - 14, size: 10, fill: p.text3, mono: false });
  txt(g, '下标', { x: x0 - 34, y: Y + 60, size: 10, fill: p.text3, mono: false });

  /* 8 个元素 */
  const items = [];
  for (let i = 0; i < N; i++) {
    items.push(cell(g, { x: X(i), y: Y, w: W, h: 46, text: `a${i + 1}`, fill: p.surface3, stroke: p.line2 }));
  }

  /* 顶部信息 */
  const info = txt(g, 'n = 8', { x: 480, y: 42, size: 14, fill: p.text2, weight: 700 });
  const cnt = txt(g, '移动次数 0', { x: 620, y: 42, size: 12, fill: p.text3, mono: false });
  const formula = txt(g, '', { x: 480, y: 236, size: 13, fill: p.accent, weight: 700 });
  const formula2 = txt(g, '', { x: 480, y: 262, size: 12, fill: p.text3, mono: false });
  const formula3 = txt(g, '', { x: 480, y: 286, size: 12, fill: p.warn, mono: false });

  const ptr = arrow(g, X(2) + W / 2, 268, X(2) + W / 2, Y + 50, p.accent, { width: 2, head: 8 });
  ptr.setAttribute('opacity', 0);

  /* 待插入的 x（默认隐藏） */
  const xC = cell(g, { x: X(2), y: Y, w: W, h: 46, text: '9', fill: p.accent, stroke: p.accent, color: '#FFFFFF', weight: 700 });
  xC.setOpacity(0);

  const restore = () => {
    items.forEach((c, i) => {
      c.move(X(i), Y);
      c.setFill(p.surface3);
      c.setStroke(p.line2);
      c.setColor(p.text1);
      c.setOpacity(1);
    });
    info.textContent = 'n = 8';
    info.setAttribute('fill', p.text2);
    cnt.textContent = '移动次数 0';
    cnt.setAttribute('fill', p.text3);
    formula.textContent = '';
    formula2.textContent = '';
    formula3.textContent = '';
    ptr.setAttribute('opacity', 0);
    xC.setOpacity(0);
    xC.move(X(2), Y);
  };

  let moves = 0;
  const bump = (n) => {
    moves = n;
    cnt.textContent = `移动次数 ${n}`;
    cnt.setAttribute('fill', n ? p.warn : p.text3);
  };

  const STEPS = [
    {
      cap: '题目：顺序表 L 长 <b>n = 8</b>，要在<b>第 3 个位置</b>插入 x=9。先看下标与位序的关系',
      line: [0, 1],
      enter() {
        restore();
        info.textContent = 'n = 8，i = 3';
        items.forEach((c, i) => {
          const on = i === 2;
          if (on) { c.setFill(p.accent); c.setColor('#FFFFFF'); }
        });
        ptr.setAttribute('opacity', 1);
      },
    },
    {
      cap: '合法性：<b>1 ≤ i ≤ n+1</b>，即 1 ≤ 3 ≤ 9 —— 合法，可以插入',
      line: [2, 3],
      enter() {
        restore();
        info.textContent = '1 ≤ i ≤ 9  ✔';
        info.setAttribute('fill', p.memo);
        items.forEach((c, i) => {
          c.setFill(i === 7 ? p.surface3 : '#EEF2F6');
        });
      },
    },
    {
      cap: '从<b>表尾</b>开始：a₈ 后移到 9 号位，先腾出尾巴',
      line: [6, 7],
      enter() {
        restore();
        info.textContent = 'n = 8，i = 3';
        const last = items[N - 1];
        last.setFill(p.warn);
        last.setColor('#FFFFFF');
        host.tween(0, 1, 0.55, (v) => last.move(X(N - 1) + v * (W + GAP), Y));
        bump(1);
      },
    },
    {
      cap: '继续 a₇ a₆ a₅ a₄ a₃ 依次后移 —— 一共 <i>n − i + 1 = 6</i> 个元素搬家',
      line: [6, 7, 12],
      enter() {
        restore();
        host.after(0.02, () => {
          for (let k = N - 2; k >= 2; k--) {
            const c = items[k];
            c.setFill(p.warn);
            c.setColor('#FFFFFF');
            const from = X(k);
            host.tween(0, 1, 0.5, (v) => c.move(from + v * (W + GAP), Y), { delay: (N - 2 - k) * 0.12 });
          }
        });
        host.after(0.85, () => bump(6));
      },
    },
    {
      cap: '3 号位空出来了，把 x = 9 写进去 —— <b>这一步不搬家</b>',
      line: [8],
      enter() {
        info.textContent = '写入 x = 9';
        xC.move(X(2), Y - 26);
        xC.setOpacity(0);
        host.tween(0, 1, 0.5, (v) => {
          xC.setOpacity(v);
          xC.move(X(2), Y - 26 + v * 26);
        });
      },
    },
    {
      cap: '表长 <b>n 加 1</b>：8 → 9。插入的核心代价就是<b>移动元素</b>，比较与写入都只有 1 次',
      line: [9, 12, 13],
      enter() {
        info.textContent = 'n = 9';
        items.forEach((c, i) => { c.setFill(i === 2 ? p.accent : p.memo); c.setColor('#FFFFFF'); });
        xC.setOpacity(1);
        formula.textContent = '移动次数 = n − i + 1 = 8 − 3 + 1 = 6';
        formula2.textContent = '最好 O(1)（插在表尾）· 最坏 O(n)（插在表头）';
        formula3.textContent = '平均移动 n/2 次 —— 所以插入平均时间复杂度 O(n)';
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 2.8 });
}
