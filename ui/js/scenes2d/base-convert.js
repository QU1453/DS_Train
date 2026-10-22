/**
 * base-convert.js —— 3.2 栈的应用：数制转换（二维演示）
 * 契约：<div class="anim2d" data-anim="base-convert"></div>
 * 例题：十进制 1348 → 八进制，余数压栈、弹栈读出。
 */
import { Host2D, createPlayer2d, svgEl, txt, cell } from './_runtime.js';

/* 代码步进面板对应的算法：除基取余 + 顺序栈 */
const CODE_BASE = [
  '// 数制转换：十进制 N 转 R 进制（除基取余）',
  'void conversion(int N, int R) {',
  '    SqStack S;',
  '    InitStack(&S);              // 初始化空栈',
  '    while (N > 0) {',
  '        Push(&S, N % R);        // 余数入栈（低位先得）',
  '        N = N / R;              // 商继续除',
  '    }',
  '    while (!StackEmpty(S)) {',
  '        ElemType e;',
  '        Pop(&S, &e);            // 弹出栈顶（后进先出）',
  '        printf("%d", e);        // 高位到低位输出',
  '    }',
  '}',
];

export async function mount(node) {
  const host = new Host2D(node, { label: 'STACK · 数制转换' });
  const p = host.p;
  const g = host.stage;

  const DIV = [
    { n: 1348, q: 168, r: 4 },
    { n: 168, q: 21, r: 0 },
    { n: 21, q: 2, r: 5 },
    { n: 2, q: 0, r: 2 },
  ];

  host.hint('余数 <b>先得低位</b>，栈后进先出 → 弹出正好倒成高位在前');

  host.code(CODE_BASE, { title: '进制转换 · 除基取余' });

  /* ---------------- 左：除法过程 ---------------- */
  const ROW_Y = (i) => 62 + i * 46;              // 62 108 154 200
  const rows = DIV.map((d, i) => {
    const grp = svgEl('g', { opacity: 0 }, g);
    txt(grp, `${d.n} ÷ 8 = ${d.q}   余`, {
      x: 46, y: ROW_Y(i) + 16, size: 15, anchor: 'start', fill: p.text2,
    });
    const rc = cell(grp, {
      x: 250, y: ROW_Y(i), w: 44, h: 32, text: String(d.r),
      size: 17, weight: 700, fill: p.surface, stroke: p.accent2, sw: 1.8,
    });
    return { grp, rc };
  });

  txt(g, '除 8 取余', { x: 46, y: 36, size: 11, fill: p.text3, anchor: 'start', mono: false });

  /* ---------------- 中：栈 ---------------- */
  const SX = 470;
  const SW = 86;
  const SH = 34;
  const slotY = (i) => 198 - i * 42;              // 198 156 114 72

  txt(g, '栈（临时存余数）', { x: SX, y: 36, size: 11, fill: p.text3, anchor: 'start', mono: false });
  svgEl('line', { x1: SX, y1: 232, x2: SX, y2: 56, stroke: p.line2, 'stroke-width': 1.6 }, g);
  svgEl('line', { x1: SX + SW, y1: 232, x2: SX + SW, y2: 56, stroke: p.line2, 'stroke-width': 1.6 }, g);
  svgEl('line', { x1: SX, y1: 232, x2: SX + SW, y2: 232, stroke: p.line2, 'stroke-width': 1.6 }, g);
  txt(g, '栈顶 ↑', { x: SX + SW + 10, y: 62, size: 10, fill: p.text3, anchor: 'start', mono: false });

  const slots = [0, 1, 2, 3].map((i) =>
    cell(g, {
      x: SX, y: slotY(i), w: SW, h: SH, text: '',
      fill: p.surface2, stroke: p.line2, dash: '4 3', sw: 1.2, size: 16,
    })
  );

  /* ---------------- 右：读出结果 ---------------- */
  const RX = 646;
  const RW = 56;
  const RG = 12;
  const resX = (i) => RX + i * (RW + RG);

  txt(g, '弹栈读出', { x: RX + 2 * (RW + RG), y: 96, size: 11, fill: p.text3, mono: false });
  const resCells = [0, 1, 2, 3].map((i) =>
    cell(g, {
      x: resX(i), y: 118, w: RW, h: 46, text: '',
      fill: p.surface2, stroke: p.line2, dash: '4 3', sw: 1.2, size: 22,
    })
  );
  const resNote = txt(g, '验证：2×512 + 5×64 + 0×8 + 4 = 1348', {
    x: RX + 2 * (RW + RG), y: 200, size: 13, fill: p.ok, opacity: 0, mono: false,
  });

  /* ---------------- 渲染 ---------------- */
  function renderStack(arr) {
    slots.forEach((s, i) => {
      const v = arr[i];
      const on = v != null;
      s.setText(on ? String(v) : '');
      s.setFill(on ? p.surface : p.surface2);
      s.setStroke(on ? p.accent2 : p.line2, on ? 1.8 : 1.2);
    });
  }

  let seq = 0;
  function later(sec, fn) {
    const my = seq;
    host.after(sec, () => { if (my === seq) fn(); });
  }

  function flyDigit(d, ax, ay, bx, by, color) {
    const t = txt(g, String(d), { x: ax, y: ay, size: 19, weight: 700, fill: color });
    host.tween(0, 1, 0.4, (v) => {
      t.setAttribute('x', ax + (bx - ax) * v);
      t.setAttribute('y', ay + (by - ay) * v);
      t.setAttribute('opacity', 1 - Math.max(0, v - 0.8) / 0.2);
    }, { onDone: () => t.remove() });
  }

  /* 第 i 次除法：显示算式 + 余数压栈 */
  function pushStep(i) {
    seq += 1;
    rows[i].grp.setAttribute('opacity', 1);
    const ax = rows[i].rc.ox + 22;
    const ay = rows[i].rc.oy + 16;
    flyDigit(DIV[i].r, ax, ay, SX + SW / 2, slotY(i) + SH / 2, p.accent);
    later(0.42, () => renderStack(DIV.slice(0, i + 1).map((x) => x.r)));
  }

  function reset() {
    rows.forEach((r) => r.grp.setAttribute('opacity', 0));
    renderStack([]);
    resCells.forEach((c) => {
      c.setText('');
      c.setFill(p.surface2);
      c.setStroke(p.line2, 1.2);
    });
    resNote.setAttribute('opacity', 0);
  }

  const STACK4 = [4, 0, 5, 2];

  const STEPS = [
    {
      cap: '规则：N 不断除以基数取余数，余数<b>依次压栈</b>；除到商为 0 后逐个弹栈，弹出顺序就是高位到低位',
      line: [4, 5, 8, 10],
      enter() { seq += 1; reset(); },
    },
    {
      cap: '题目：十进制 <b>1348</b> 转八进制。第一次 <i>1348 ÷ 8 = 168 余 4</i>，余数 4 压栈',
      line: [5, 6],
      enter() { renderStack([]); resNote.setAttribute('opacity', 0); pushStep(0); },
    },
    {
      cap: '继续 <i>168 ÷ 8 = 21 余 0</i>，0 压栈 —— 注意余数是<b>低位先得出</b>的',
      line: [5, 6],
      enter() { renderStack([4]); pushStep(1); },
    },
    {
      cap: '<i>21 ÷ 8 = 2 余 5</i>，5 压栈',
      line: [5, 6],
      enter() { renderStack([4, 0]); pushStep(2); },
    },
    {
      cap: '<i>2 ÷ 8 = 0 余 2</i>，商为 0，转换结束。栈里从底到顶是 <b>4 0 5 2</b>',
      line: [5, 6],
      enter() { renderStack([4, 0, 5]); pushStep(3); },
    },
    {
      cap: '逐个弹栈：弹出顺序 <b>2 5 0 4</b> —— 这正是 1348 的八进制表示',
      line: [8, 10, 11],
      enter() {
        seq += 1;
        renderStack(STACK4);
        for (let k = 0; k < 4; k++) {
          later(0.14 + k * 0.5, () => {
            const depth = 3 - k;
            flyDigit(
              STACK4[depth],
              SX + SW / 2, slotY(depth) + SH / 2,
              resX(k) + RW / 2, 118 + 23,
              p.ok
            );
            renderStack(STACK4.slice(0, depth));
            later(0.32, () => {
              resCells[k].setText(String(STACK4[depth]));
              resCells[k].setFill(p.surface);
              resCells[k].setStroke(p.ok, 1.8);
            });
          });
        }
      },
    },
    {
      cap: '为什么用栈：余数个数不定、且输出顺序与产生顺序<b>相反</b> —— 栈的<i>后进先出</i>天然完成倒序',
      line: [5, 10, 11],
      enter() {
        seq += 1;
        renderStack([]);
        resCells.forEach((c, k) => {
          c.setText(String(STACK4[3 - k]));
          c.setFill(p.surface);
          c.setStroke(p.ok, 1.8);
        });
        host.tween(0, 1, 0.5, (v) => resNote.setAttribute('opacity', v));
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 2.8 });
}
