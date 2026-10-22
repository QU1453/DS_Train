/**
 * kmp-slide.js —— 4.3 KMP：一次失配，模式串滑到哪一格（二维演示）
 * 契约：<div class="anim2d" data-anim="kmp-slide"></div>
 * 数据与 4.2/4.3 的 3D 场景一致：S = "ababcabcacbab"、T = "abcac"、next = -1 0 0 0 1
 *
 * 设计意图：把「i 不动、只把 T 平移」这件事画成两条硬约束——
 *   上面那根 i 光条**从头到尾停在同一个位置**，下面那排 T 一格一格往右挪。
 * 右侧「失配处理台」逐步写出 j → next[j] → 右移格数，让每次滑移都有出处。
 */
import { Host2D, createPlayer2d, txt, cell, svgEl, arrow } from './_runtime.js';

const S = 'ababcabcacbab';
const T = 'abcac';
const NEXT = [-1, 0, 0, 0, 1];

const W = 42;
const GAP = 4;
const ST = W + GAP;
const H = 38;
const X0 = 36;

const YS = 68;    // S 行
const YT = 168;   // T 行
const YN = 244;   // next 小格

/* 语义色（与 next-array.js 保持同一套视觉语言） */
const C_OKF = '#EAF6F3';   // 已确认相等
const C_BADF = '#FCECEA';  // 失配
const C_CURF = '#FFF6E0';  // 正在比较
const C_HITF = '#E4F5EA';  // 命中区间

export async function mount(node) {
  const host = new Host2D(node, { label: 'KMP · 失配即滑移' });
  const p = host.p;
  const g = host.stage;

  host.hint('上面那根 <b>i</b> 光条全程不动<br>下面一整排 T 向右挪');

  host.code([
    'int KMPIndex(char s[], char t[], int next[]) {',
    '    int i = 0, j = 0;',
    '    int n = strlen(s), m = strlen(t);',
    '    while (i < n && j < m) {',
    '        if (j == -1 || s[i] == t[j]) { ++i; ++j; }   // ① 对上，双双前进',
    '        else j = next[j];                            // ② 失配，i 原地不动',
    '    }',
    '    return (j >= m) ? (i - j) : -1;                   // ③ 命中，返回起点',
    '}',
  ], { title: 'KMP 匹配主体' });

  /* ---------------- 主串 S ---------------- */
  txt(g, 'S', { x: X0 - 14, y: YS + H / 2, size: 16, fill: p.text2, anchor: 'end', weight: 700 });
  [...S].forEach((_, i) => {
    txt(g, String(i), { x: X0 + i * ST + W / 2, y: 50, size: 10, fill: p.text3 });
  });
  const sCells = [...S].map((ch, i) =>
    cell(g, {
      x: X0 + i * ST, y: YS, w: W, h: H, text: ch,
      fill: p.surface, stroke: p.line2, sw: 1.3, size: 17, rx: 6,
    })
  );

  /* i 光条 + 标签（始终留在 S 行下方，从不左右跳回） */
  const barI = svgEl('rect', {
    x: X0, y: YS + H + 6, width: W, height: 4, rx: 2,
    fill: p.accent, opacity: 0,
  }, g);
  const labI = txt(g, '', { x: X0, y: YS + H + 22, size: 10.5, fill: p.accent, weight: 700, opacity: 0 });

  /* ---------------- 模式 T（整组平移） ---------------- */
  const tWrap = svgEl('g', {}, g);
  txt(tWrap, 'T', { x: X0 - 14, y: YT + H / 2, size: 16, fill: p.text2, anchor: 'end', weight: 700 });
  [...T].forEach((_, j) => {
    txt(tWrap, String(j), { x: X0 + j * ST + W / 2, y: YT - 14, size: 10, fill: p.text3 });
  });
  const tCells = [...T].map((ch, j) =>
    cell(tWrap, {
      x: X0 + j * ST, y: YT, w: W, h: H, text: ch,
      fill: p.surface, stroke: p.line2, sw: 1.3, size: 17, rx: 6,
    })
  );
  const barJ = svgEl('rect', {
    x: X0, y: YT + H + 6, width: W, height: 4, rx: 2,
    fill: p.accent2, opacity: 0,
  }, tWrap);
  const labJ = txt(tWrap, '', { x: X0, y: YT + H + 22, size: 10.5, fill: p.accent2, weight: 700, opacity: 0 });

  /* next 小格：跟 T 一起滑，表示「这张表本来就长在模式串身上」 */
  txt(tWrap, 'next', { x: X0 - 14, y: YN + 11, size: 10.5, fill: p.text3, anchor: 'end' });
  const nChips = NEXT.map((v, k) =>
    cell(tWrap, {
      x: X0 + k * ST, y: YN, w: W, h: 22, text: String(v),
      fill: p.surface2, stroke: p.line2, sw: 1.1, size: 12.5, rx: 5,
    })
  );

  /* 滑移标注层 */
  const slideLayer = svgEl('g', {}, g);

  /* ---------------- 右侧失配处理台 ---------------- */
  svgEl('rect', {
    x: 646, y: 30, width: 296, height: 258, rx: 12,
    fill: p.surface2, stroke: p.line2, 'stroke-width': 1,
  }, g);
  txt(g, 'MISMATCH HANDLER', { x: 668, y: 52, size: 10, fill: p.text3, anchor: 'start', spacing: '0.16em' });
  const pPass = txt(g, '', { x: 668, y: 84, size: 12.5, fill: p.text2, anchor: 'start', weight: 600 });
  const pJ = txt(g, '', { x: 668, y: 116, size: 17, fill: p.text1, anchor: 'start', weight: 700 });
  const pNext = txt(g, '', { x: 668, y: 146, size: 14.5, fill: p.key, anchor: 'start', weight: 700 });
  const pMove = txt(g, '', { x: 668, y: 186, size: 22, fill: p.accent, anchor: 'start', weight: 800 });
  const pI = txt(g, '', { x: 668, y: 222, size: 12.5, fill: p.text2, anchor: 'start' });
  const pFoot = txt(g, '', { x: 668, y: 256, size: 11, fill: p.text3, anchor: 'start', mono: false });

  /* ---------------- 渲染 ---------------- */

  let shownV = 0; // tWrap 当前实际平移的像素
  function setDx(v) {
    shownV = v;
    tWrap.setAttribute('transform', `translate(${v},0)`);
  }

  function slideTo(shift, dur) {
    host.clearTweens();
    const from = shownV;
    const to = shift * ST;
    if (!dur || Math.abs(to - from) < 0.5) { setDx(to); return; }
    host.tween(0, 1, dur, (u) => setDx(from + (to - from) * u));
  }

  function drawSlide(fromShift, toShift) {
    while (slideLayer.firstChild) slideLayer.firstChild.remove();
    if (fromShift === toShift) return;
    const x1 = X0 + fromShift * ST + W / 2;
    const x2 = X0 + toShift * ST + W / 2;
    const y = 292;
    arrow(slideLayer, x1, y, x2, y, p.accent2, { width: 2.2, head: 11 });
    txt(slideLayer, `跳过 ${toShift - fromShift} 格`, {
      x: (x1 + x2) / 2, y: y + 15, size: 11.5, fill: p.accent2, weight: 700, mono: false,
    });
  }

  function paint(o) {
    const shift = o.shift ?? 0;
    const ok = o.ok ?? 0;
    const i = o.i ?? null;
    const j = o.j ?? null;

    /* S 行 */
    sCells.forEach((c, k) => {
      if (o.hit && k >= shift && k < shift + T.length) {
        c.setFill(C_HITF); c.setStroke(p.ok, 2.4); c.setColor(p.text1);
      } else if (ok > 0 && k >= shift && k < shift + ok) {
        c.setFill(C_OKF); c.setStroke(p.accent, 2); c.setColor(p.text1);
      } else if (i === k && !o.hit) {
        if (o.bad) { c.setFill(C_BADF); c.setStroke(p.err, 2.6); c.setColor(p.text1); }
        else { c.setFill(C_CURF); c.setStroke(p.warn, 2.6); c.setColor(p.text1); }
      } else {
        c.setFill(p.surface); c.setStroke(p.line2, 1.3); c.setColor(p.text2);
      }
    });

    /* T 行 */
    tCells.forEach((c, k) => {
      if (o.hit) { c.setFill(C_HITF); c.setStroke(p.ok, 2.4); c.setColor(p.text1); }
      else if (j === k) {
        if (o.bad) { c.setFill(C_BADF); c.setStroke(p.err, 2.6); c.setColor(p.text1); }
        else { c.setFill(C_CURF); c.setStroke(p.warn, 2.6); c.setColor(p.text1); }
      } else if (ok > 0 && k < ok) {
        c.setFill(C_OKF); c.setStroke(p.accent, 2); c.setColor(p.text1);
      } else {
        c.setFill(p.surface); c.setStroke(p.line2, 1.3); c.setColor(p.text2);
      }
    });

    /* next 小格 */
    nChips.forEach((c, k) => {
      const on = o.hiNext === k;
      c.setFill(on ? C_CURF : p.surface2);
      c.setStroke(on ? p.warn : p.line2, on ? 2.4 : 1.1);
      c.setColor(on ? p.key : p.text3);
    });

    /* 光条 */
    if (i == null) {
      barI.setAttribute('opacity', 0); labI.setAttribute('opacity', 0);
    } else {
      barI.setAttribute('opacity', 1);
      barI.setAttribute('x', X0 + i * ST);
      labI.setAttribute('opacity', 1);
      labI.setAttribute('x', X0 + i * ST + W / 2);
      labI.textContent = `i = ${i}`;
    }
    if (j == null) {
      barJ.setAttribute('opacity', 0); labJ.setAttribute('opacity', 0);
    } else {
      barJ.setAttribute('opacity', 1);
      barJ.setAttribute('x', X0 + j * ST);
      labJ.setAttribute('opacity', 1);
      labJ.setAttribute('x', X0 + j * ST + W / 2);
      labJ.textContent = `j = ${j}`;
    }

    pPass.textContent = o.pass || '';
    pJ.textContent = j == null ? '' : `j = ${j}`;
    pNext.textContent = o.next || '';
    pMove.textContent = o.move || '';
    pI.textContent = i == null ? '' : `i 停在 ${i}，一格没退`;
    pFoot.textContent = o.foot || '';
  }

  /* ---------------- 分步脚本 ---------------- */
  const STEPS = [
    {
      cap: '主串 S 有 13 个字，模式 T 只有 5 个，先把 T 贴在 S 下面、让 <code>t[0]</code> 对准 <code>s[0]</code>。这一贴就叫「第 1 趟」。',
      line: 3,
      enter() {
        slideTo(0, 0); drawSlide(0, 0);
        paint({ shift: 0, pass: '第 1 趟 · 起点 0', foot: '先把模式串摆到起点' });
      },
    },
    {
      cap: '<code>s[0]=a</code> 对上 <code>t[0]=a</code>。两根指针一起往右挪一格——注意 i 光条是<b>整根往右平移</b>，它只会前进。',
      line: 4,
      enter() {
        drawSlide(0, 0);
        paint({ shift: 0, i: 0, j: 0, pass: '第 1 趟 · 起点 0', move: '✓ 相等', foot: 'i、j 同时 +1' });
      },
    },
    {
      cap: '<code>s[1]=b</code> 又对上 <code>t[1]=b</code>。此刻我们已经"确知"一件事：<strong>主串从下标 0 开始的 "ab" 就是模式串的前两个字符</strong>。这条信息马上要变现。',
      line: 4,
      enter() {
        drawSlide(0, 0);
        paint({ shift: 0, i: 1, j: 1, ok: 1, pass: '第 1 趟 · 起点 0', move: '✓ 相等', foot: '已确认 S[0..1] = "ab"' });
      },
    },
    {
      cap: '第三格撞墙：<code>s[2]=a</code>，可 <code>t[2]</code> 要的是 <code>c</code>。<strong>已经白比了 2 个字符</strong>——BF 会把 i 拽回 1 号位重新对齐。',
      line: [4, 5],
      enter() {
        drawSlide(0, 0);
        paint({ shift: 0, i: 2, j: 2, ok: 2, bad: true, pass: '第 1 趟 · 起点 0', move: '✗ 失配', foot: 'BF 在这里会回退 i' });
      },
    },
    {
      cap: 'KMP 说：别回头。翻表 <code>next[2] = 0</code>，意思是「<code>t[0]</code> 前面压根没有可复用的前缀」，所以 j 直接归 0。',
      line: 5,
      enter() {
        drawSlide(0, 0);
        paint({
          shift: 0, i: 2, j: 2, ok: 2, bad: true, hiNext: 2,
          pass: '第 1 趟 · 起点 0', next: 'next[2] = 0', move: 'j → 0',
          foot: '查表：这一步只改 j',
        });
      },
    },
    {
      cap: '于是模式整排右移 <code>j − next[j] = 2 − 0 = 2</code> 格。盯着上面那根 <code>i = 2</code> 的光条——<strong>它动都没动</strong>。',
      line: 5,
      enter() {
        slideTo(2, 0.7); drawSlide(0, 2);
        paint({ shift: 2, i: 2, j: 0, pass: '第 2 趟 · 起点 2', next: 'next[2] = 0', move: '右移 2 格', foot: '起点 0 → 2' });
      },
    },
    {
      cap: '新一轮从 <code>t[0]</code> 开始比 <code>s[2]</code>——这一格上一趟就比过了，它必然相等，等于<strong>白赚一次比较</strong>。',
      line: 4,
      enter() {
        drawSlide(2, 2);
        paint({ shift: 2, i: 2, j: 0, pass: '第 2 趟 · 起点 2', move: '✓ 相等', foot: '这一格刚刚才比过' });
      },
    },
    {
      cap: '"abca" 四连中：<code>s[2..5]</code> 一路对上 <code>t[0..3]</code>，i 走到 6、j 走到 4。绿色那一串就是<strong>手里已经攥着的牌</strong>。',
      line: 4,
      enter() {
        drawSlide(2, 2);
        paint({ shift: 2, i: 6, j: 4, ok: 4, pass: '第 2 趟 · 起点 2', move: '✓ 4 连中', foot: '已确认 S[2..5] = "abca"' });
      },
    },
    {
      cap: '又撞了：<code>s[6]=b</code> 对 <code>t[4]=c</code>。这次手里的牌不一样了——我们<strong>确知</strong> <code>S[2..5] = "abca"</code>，起点 3、4 根本不用试。',
      line: [4, 5],
      enter() {
        drawSlide(2, 2);
        paint({ shift: 2, i: 6, j: 4, ok: 4, bad: true, pass: '第 2 趟 · 起点 2', move: '✗ 失配', foot: '起点 3、4 注定失败' });
      },
    },
    {
      cap: '"abca" 的<strong>开头 a 等于结尾 a</strong>，把开头顶到结尾的位置就行。翻表 <code>next[4] = 1</code>——那个 1 就是「能复用的最长前缀长度」。',
      line: 5,
      enter() {
        drawSlide(2, 2);
        paint({
          shift: 2, i: 6, j: 4, ok: 4, bad: true, hiNext: 4,
          pass: '第 2 趟 · 起点 2', next: 'next[4] = 1', move: 'j → 1',
          foot: '"a" 可以复用，长度 1',
        });
      },
    },
    {
      cap: '右移 <code>4 − 1 = 3</code> 格，起点从 2 跳到 5。j 退回 1，不是 0——<strong>因为 t[0] 已经默认对上了</strong>，新一轮直接从 <code>t[1]</code> 开比，又白赚一次。',
      line: 5,
      enter() {
        slideTo(5, 0.8); drawSlide(2, 5);
        paint({ shift: 5, i: 6, j: 1, ok: 1, pass: '第 3 趟 · 起点 5', next: 'next[4] = 1', move: '右移 3 格', foot: '起点 2 → 5' });
      },
    },
    {
      cap: '最后一段：<code>s[6]=b</code> 对 <code>t[1]=b</code> 起头，<code>"cac"</code> 顺着接下去，绿条一路长到 5 格——只剩 <code>s[9]='c'</code> 与 <code>t[4]='c'</code> 这最后一下。',
      line: 4,
      enter() {
        drawSlide(5, 5);
        paint({ shift: 5, i: 9, j: 4, ok: 4, pass: '第 3 趟 · 起点 5', move: '✓ 四连中', foot: '已确认 S[5..8] = "abca"' });
      },
    },
    {
      cap: '命中！<code>s[9]='c'</code> 也对上，j 冲到 5 = m 溢出，循环退出。起点 = <code>i − j = 10 − 5 = 5</code>。整段 i 从 0 走到 10，<strong>一次都没有回头</strong>。',
      line: 7,
      enter() {
        drawSlide(5, 5);
        paint({ shift: 5, i: 10, j: 5, ok: 5, hit: true, pass: '命中 · 起点 5', move: '✓ 找到', foot: 'S[5..9] = "abcac"' });
      },
    },
    {
      cap: '对比一下：BF 要试 <strong>6 趟、16 次比较</strong>；KMP 只走 <strong>3 趟、12 次</strong>。串越长、重复前缀越多，这个差距越大。',
      line: null,
      enter() {
        drawSlide(5, 5);
        paint({ shift: 5, i: 10, j: 5, ok: 5, hit: true, pass: 'BF 16 次  ·  KMP 12 次', move: '少走 3 趟', foot: '省下的全是注定失败的尝试' });
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.4 });
}
