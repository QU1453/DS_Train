/**
 * complexity-grow.js —— 1.2 算法和算法评价：时间复杂度增长曲线（二维演示）
 * 契约：<div class="anim2d" data-anim="complexity-grow"></div>
 * 五条曲线：O(1) / O(log n) / O(n) / O(n log n) / O(n²)，n 取 1..16
 */
import { Host2D, createPlayer2d, txt, svgEl } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: '算法 · 时间复杂度' });
  const p = host.p;
  const g = host.stage;

  host.hint('T(n) 只保留<b>最高阶项</b>、丢掉系数 —— 看的是 n 变大时的<b>增长量级</b>');

  host.code([
    '// ① 常数阶 O(1)',
    'int a = x + y;',
    '',
    '// ② 对数阶 O(log n)：i 每轮翻倍',
    'for (int i = 1; i < n; i *= 2)',
    '    ++cnt;',
    '',
    '// ③ 线性阶 O(n)：一层循环跑满 n 轮',
    'for (int i = 0; i < n; ++i)',
    '    ++cnt;',
    '',
    '// ④ 平方阶 O(n^2)：内层也跑满 n 轮',
    'for (int i = 0; i < n; ++i)',
    '    for (int j = 0; j < n; ++j)',
    '        ++cnt;',
  ], { title: '四类基本语句 · 四种量级' });

  /* ---------------- 坐标系 ---------------- */
  const NMAX = 16;
  const PX = 76;
  const PW = 430;
  const PY = 272;
  const PH = 200;
  const VMAX = 256;                       // 16²
  const X = (n) => PX + ((n - 1) / (NMAX - 1)) * PW;
  const Y = (v) => PY - (Math.min(v, VMAX) / VMAX) * PH;

  // 网格 + 纵轴刻度
  [0, 64, 128, 192, 256].forEach((v) => {
    const y = Y(v);
    if (v > 0) {
      svgEl('line', {
        x1: PX, y1: y, x2: PX + PW, y2: y,
        stroke: p.line, 'stroke-width': 1, 'stroke-dasharray': '4 5',
      }, g);
    }
    txt(g, String(v), { x: PX - 10, y, size: 10, fill: p.text3, anchor: 'end' });
  });

  // 轴
  svgEl('line', { x1: PX, y1: PY, x2: PX + PW + 10, y2: PY, stroke: p.line2, 'stroke-width': 1.6 }, g);
  svgEl('line', { x1: PX, y1: PY, x2: PX, y2: PY - PH - 14, stroke: p.line2, 'stroke-width': 1.6 }, g);
  txt(g, 'n', { x: PX + PW + 22, y: PY + 1, size: 12, fill: p.text3, weight: 700 });
  txt(g, 'T(n)', { x: PX - 8, y: PY - PH - 22, size: 12, fill: p.text3, anchor: 'end', weight: 700 });
  [1, 4, 8, 12, 16].forEach((n) => {
    svgEl('line', { x1: X(n), y1: PY, x2: X(n), y2: PY + 5, stroke: p.line2, 'stroke-width': 1.4 }, g);
    txt(g, String(n), { x: X(n), y: PY + 15, size: 10.5, fill: p.text3 });
  });

  /* ---------------- 五条曲线 ---------------- */
  const CURVES = [
    { key: 'one', label: 'O(1)', f: () => 1, color: p.text3 },
    { key: 'log', label: 'O(log n)', f: (n) => Math.log2(n), color: p.accent2 },
    { key: 'n', label: 'O(n)', f: (n) => n, color: p.def },
    { key: 'nlogn', label: 'O(n log n)', f: (n) => n * Math.log2(n), color: p.exam },
    { key: 'n2', label: 'O(n²)', f: (n) => n * n, color: p.err },
  ];

  const pts = (f, upto) => {
    const out = [];
    for (let n = 1; n <= upto + 1e-6; n += 0.2) {
      out.push(`${X(n).toFixed(1)},${Y(f(n)).toFixed(1)}`);
    }
    return out.join(' ');
  };

  // 图例
  CURVES.forEach((c, i) => {
    const lx = PX + i * 100;
    svgEl('line', {
      x1: lx, y1: 24, x2: lx + 18, y2: 24,
      stroke: c.color, 'stroke-width': 3, 'stroke-linecap': 'round',
    }, g);
    c.legend = txt(g, c.label, { x: lx + 24, y: 24, size: 11, fill: p.text2, anchor: 'start' });
    c.el = svgEl('polyline', {
      points: '', fill: 'none', stroke: c.color,
      'stroke-width': 2.3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      opacity: 0,
    }, g);
  });

  const cv = (key) => CURVES.find((c) => c.key === key);

  function reveal(key, dur = 0.6) {
    const c = cv(key);
    if (!c) return;
    c.el.setAttribute('points', pts(c.f, 1));
    c.el.setAttribute('opacity', 1);
    host.tween(0, NMAX, dur, (u) => {
      c.el.setAttribute('points', pts(c.f, Math.max(1, u)));
    });
  }

  function focus(key) {
    CURVES.forEach((c) => {
      const on = !key || c.key === key;
      c.el.setAttribute('opacity', !key || on ? 1 : 0.2);
      c.el.setAttribute('stroke-width', c.key === key ? 3.6 : 2.3);
      c.legend.setAttribute('fill', c.key === key ? c.color : p.text2);
      c.legend.setAttribute('font-weight', c.key === key ? 700 : 500);
      c.legend.setAttribute('opacity', !key || on ? 1 : 0.45);
    });
  }

  /* ---------------- 右侧拆解面板 ---------------- */
  svgEl('rect', {
    x: 552, y: 14, width: 392, height: 292, rx: 10,
    fill: p.surface2, stroke: p.line, 'stroke-width': 1.2,
  }, g);

  const tTitle = txt(g, 'T(n) 拆解', { x: 568, y: 38, size: 11, fill: p.text3, anchor: 'start', weight: 700, spacing: 1.2 });
  const tExpr = txt(g, '', { x: 568, y: 68, size: 14, fill: p.text1, anchor: 'start', weight: 700 });
  const tWhy = txt(g, '', { x: 568, y: 96, size: 11.5, fill: p.text2, anchor: 'start', mono: false });
  const tRes = txt(g, '', { x: 568, y: 126, size: 18, fill: p.accent, anchor: 'start', weight: 800 });

  svgEl('line', {
    x1: 568, y1: 148, x2: 928, y2: 148,
    stroke: p.line2, 'stroke-width': 1, 'stroke-dasharray': '4 5',
  }, g);

  txt(g, '数出来的账：n 翻倍，代价怎么涨', { x: 568, y: 170, size: 11, fill: p.text3, anchor: 'start', weight: 700 });

  const COLS = [8, 16, 32];
  const COLX = [746, 806, 878];
  txt(g, 'n =', { x: 568, y: 194, size: 11, fill: p.text3, anchor: 'start' });
  COLS.forEach((n, i) => {
    txt(g, String(n), { x: COLX[i], y: 194, size: 11.5, fill: p.text2, weight: 700 });
  });

  const ROWS = [
    { key: 'log', label: 'log₂n', vals: [3, 4, 5] },
    { key: 'n', label: 'n', vals: [8, 16, 32] },
    { key: 'nlogn', label: 'n log₂n', vals: [24, 64, 160] },
    { key: 'n2', label: 'n²', vals: [64, 256, 1024] },
  ];
  const rowEls = ROWS.map((r, i) => {
    const y = 216 + i * 24;
    const lab = txt(g, r.label, { x: 568, y, size: 11.5, fill: p.text2, anchor: 'start' });
    const cells = r.vals.map((v, k) =>
      txt(g, String(v), { x: COLX[k], y, size: 11.5, fill: p.text1 })
    );
    return { key: r.key, lab, cells };
  });

  function markRow(key) {
    rowEls.forEach((r) => {
      const on = r.key === key;
      const c = cv(r.key).color;
      r.lab.setAttribute('fill', on ? c : p.text2);
      r.lab.setAttribute('font-weight', on ? 700 : 500);
      r.cells.forEach((e) => {
        e.setAttribute('fill', on ? c : p.text1);
        e.setAttribute('font-weight', on ? 700 : 500);
      });
    });
  }

  const PANEL = {
    one: ['T(n) = 1', '一次加法+一次赋值，与 n 完全无关', 'O(1)'],
    log: ['T(n) = log₂ n', 'i 每轮翻倍，2^k ≥ n 即止 · 折半查找、二叉树高度', 'O(log n)'],
    n: ['T(n) = n', '一层循环跑满 n 轮 · 顺序扫描一遍', 'O(n)'],
    nlogn: ['T(n) = n · log₂ n', '外层 n 轮，内层每轮 log n 次 · 归并排序、快排平均', 'O(n log n)'],
    n2: ['T(n) = n²', '两层都跑满 n 轮 · 冒泡/选择/插入排序最坏情形', 'O(n²)'],
    half: ['T(n) = n(n+1)/2', '= n²/2 + n/2，只留最高阶、扔掉系数', 'O(n²)'],
    table: ['n 翻倍时', 'log₂n 只 +1，n 跟着 ×2，n² 直接 ×4', '差距越拉越大'],
    rules: ['加法取最大 / 乘法直接乘', 'O(n²)+O(n)=O(n²)　O(n)×O(n)=O(n²)', '空间复杂度同理'],
  };

  function panel(key) {
    const d = PANEL[key];
    if (!d) {
      tExpr.setText(''); tWhy.setText(''); tRes.setText('');
      markRow(null);
      return;
    }
    tExpr.setText(d[0]);
    tWhy.setText(d[1]);
    tRes.setText(d[2]);
    markRow(key === 'half' ? 'n2' : key === 'table' || key === 'rules' ? null : key);
  }

  /* ---------------- 分步 ---------------- */
  const STEPS = [
    {
      cap: '复杂度问的不是「这台机器跑几秒」，而是 <b>n 变大时，代价怎么涨</b>。横轴是规模 n，纵轴是基本语句执行次数 T(n)',
      line: [],
      enter() {
        host.clearTweens();
        CURVES.forEach((c) => { c.el.setAttribute('points', ''); c.el.setAttribute('opacity', 0); });
        focus(null);
        panel(null);
      },
    },
    {
      cap: '常数阶 <b>O(1)</b>：只做一次赋值，跟 n 毫无关系 —— 图画出来是一条贴在底部的水平线',
      line: [0, 1],
      enter() { reveal('one'); focus('one'); panel('one'); },
    },
    {
      cap: '对数阶 <b>O(log n)</b>：<code>i *= 2</code> 每轮翻倍，n = 16 只要 4 轮就冲出循环。<b>规模翻倍，代价只多 1 次</b>',
      line: [3, 4, 5],
      enter() { reveal('log'); focus('log'); panel('log'); },
    },
    {
      cap: '线性阶 <b>O(n)</b>：一层循环跑满 n 轮。规模翻多少倍，代价就翻多少倍 —— 一条正比斜线',
      line: [7, 8, 9],
      enter() { reveal('n'); focus('n'); panel('n'); },
    },
    {
      cap: '线性对数阶 <b>O(n log n)</b>：外面 n 轮、里面每轮只做 log n 次。归并排序与快排平均情况就是它，已经比 n² 温和得多',
      line: [7, 8, 9],
      enter() { reveal('nlogn'); focus('nlogn'); panel('nlogn'); },
    },
    {
      cap: '平方阶 <b>O(n²)</b>：两层都跑满。n = 16 就要 256 次，是 O(n) 的 16 倍 —— 曲线直接冲出画面顶部',
      line: [11, 12, 13, 14],
      enter() { reveal('n2'); focus('n2'); panel('n2'); },
    },
    {
      cap: '真实代数常是 <b>T(n) = n(n+1)/2 = n²/2 + n/2</b>。按规则<b>只留最高阶、扔掉系数</b>，写成 O(n²) 就够',
      line: [11, 12, 13, 14],
      enter() { focus('n2'); panel('half'); },
    },
    {
      cap: '看右边的数字：n 从 8 翻到 32，<b>n² 涨了 16 倍</b>，<b>log₂n 只多了 2</b>。低阶项被彻底压平，扔得理直气壮',
      line: [11, 12, 13, 14],
      enter() { focus(null); panel('table'); },
    },
    {
      cap: '两条规则收尾：<b>加法规则取最大</b>（O(n²) + O(n) = O(n²)）、<b>乘法规则直接乘</b>（O(n) × O(n) = O(n²)）。空间复杂度同套路',
      line: null,
      enter() { focus(null); panel('rules'); },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.4 });
}
