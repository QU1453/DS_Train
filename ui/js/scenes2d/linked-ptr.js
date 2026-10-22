/**
 * linked-ptr.js —— 2.4 单链表：插入 / 删除时的指针改向（二维演示）
 * 契约：<div class="anim2d" data-anim="linked-ptr"></div>
 */
import { Host2D, createPlayer2d, svgEl, txt, arrow } from './_runtime.js';

export async function mount(node) {
  const host = new Host2D(node, { label: 'SINGLY LINKED LIST · 指针改向' });
  const p = host.p;
  const g = host.stage;

  /* 右侧代码面板：单链表插入 / 删除的指针改向（与字幕逐步对应） */
  host.code([
    '// 单链表结点：data 存值，next 存后继地址',
    'typedef struct LNode { ElemType data; struct LNode* next; } LNode, *LinkList;',
    'int InsertAfter(LNode* p, ElemType x) {',
    '    LNode* s = (LNode*)malloc(sizeof(LNode));  // 申请结点',
    '    if (!s) return 0;',
    '    s->data = x;',
    '    s->next = p->next;      // 先接后：s 指向原后继',
    '    p->next = s;            // 再接前：p 指向 s',
    '    return 1;',
    '}',
    'int DeleteAfter(LNode* p) {          // 删除 p 的后继 q',
    '    LNode* q = p->next;              // 先记住 q',
    '    if (!q) return 0;',
    '    p->next = q->next;               // 再跨过 q',
    '    free(q);                         // 归还结点',
    '    return 1;',
    '}',
    '// 若先执行 p->next = s，37 的地址被覆盖，后半条链丢失',
  ], { title: '指针与链表结点' });

  const NW = 58;
  const NH = 44;
  const Y = 134;
  const DY = NH / 2;
  const X = [76, 260, 444, 620, 800];

  function mkNode(x, val) {
    const dat = svgEl(
      'rect',
      { x, y: Y, width: NW, height: NH, rx: 7, fill: p.surface, stroke: p.line2, 'stroke-width': 1.5 },
      g
    );
    const t = txt(g, String(val), { x: x + NW / 2, y: Y + DY, size: 16, weight: 700, fill: p.text1 });
    const dot = svgEl('circle', { cx: x + NW + 17, cy: Y + DY, r: 4.5, fill: p.accent2 }, g);
    const n = {
      x,
      els: [dat, t, dot],
      setOpacity(v) { this.els.forEach((e) => e.setAttribute('opacity', v)); },
      hot(on, c) {
        dat.setAttribute('stroke', on ? c || p.warn : p.line2);
        dat.setAttribute('stroke-width', on ? 2.4 : 1.5);
      },
      dim(on) { t.setAttribute('fill', on ? p.text3 : p.text1); },
    };
    return n;
  }

  const n1 = mkNode(X[0], 12);
  const n2 = mkNode(X[1], 25);
  const s = mkNode(X[2], 30);
  const n3 = mkNode(X[3], 37);
  const n4 = mkNode(X[4], 49);
  s.setOpacity(0);

  const phG = svgEl('g', {}, g);
  svgEl(
    'rect',
    { x: X[2], y: Y, width: NW, height: NH, rx: 7, fill: 'none', stroke: p.line2, 'stroke-width': 1.2, 'stroke-dasharray': '4 4' },
    phG
  );
  txt(phG, 's', { x: X[2] + NW / 2, y: Y + DY, size: 12, fill: p.text3 });

  function link(a, b, color) {
    const gr = svgEl('g', {}, g);
    arrow(gr, a.x + NW + 21, Y + DY, b.x - 5, Y + DY, color, { width: 2.2, head: 8 });
    return gr;
  }
  const l12 = link(n1, n2, p.accent2);
  const l23 = link(n2, n3, p.accent2);
  const l34 = link(n3, n4, p.accent2);
  const l2s = link(n2, s, p.warn);
  const ls3 = link(s, n3, p.warn);
  l2s.setAttribute('opacity', 0);
  ls3.setAttribute('opacity', 0);

  arrow(g, X[0] - 30, Y + DY, X[0] - 5, Y + DY, p.text3, { width: 1.6, head: 7 });
  txt(g, 'head', { x: X[0] - 34, y: Y - 14, size: 11, fill: p.text3, anchor: 'end' });
  const nul = txt(g, 'NULL', { x: X[4] + NW + 30, y: Y + DY, size: 12, fill: p.text3, anchor: 'start' });

  const pTag = txt(g, 'p', { x: X[1] + NW / 2, y: Y - 16, size: 12, fill: p.accent, weight: 700, opacity: 0 });
  const qTag = txt(g, 'q', { x: X[2] + NW / 2, y: Y - 16, size: 12, fill: p.warn, weight: 700, opacity: 0 });
  const lost = txt(g, '37、49 整条尾巴丢失', { x: X[3] + NW / 2, y: Y + NH + 30, size: 12, fill: p.err, opacity: 0 });

  txt(g, 'next 存的是下一个结点的地址，不是值', {
    x: 480, y: 246, size: 12, fill: p.text3, mono: false,
  });

  function fade(el, to, dur = 0.35) {
    const from = Number(el.getAttribute('opacity') || 0);
    if (from === to) { el.setAttribute('opacity', to); return; }
    host.tween(from, to, dur, (v) => el.setAttribute('opacity', v));
  }

  function reset() {
    [n1, n2, n3, n4].forEach((n) => { n.setOpacity(1); n.hot(false); n.dim(false); });
    s.setOpacity(0);
    s.hot(false);
    phG.setAttribute('opacity', 1);
    l12.setAttribute('opacity', 1);
    l23.setAttribute('opacity', 1);
    l34.setAttribute('opacity', 1);
    l2s.setAttribute('opacity', 0);
    ls3.setAttribute('opacity', 0);
    nul.setAttribute('opacity', 1);
    pTag.setAttribute('opacity', 0);
    qTag.setAttribute('opacity', 0);
    lost.setAttribute('opacity', 0);
  }

  const STEPS = [
    {
      cap: '单链表：结点 = <b>data</b> + <b>next</b>，next 里存后继的地址，靠它把结点串起来',
      line: [0, 1],
      enter() { reset(); [n1, n2, n3, n4].forEach((n) => n.hot(true, p.accent)); },
    },
    {
      cap: '要在 <b>p</b>（结点 25）之后插入 s（30）：先申请结点，<i>s->next</i> 暂为空',
      line: [2, 3, 4],
      enter() {
        reset();
        phG.setAttribute('opacity', 0);
        s.setOpacity(1);
        s.hot(true, p.warn);
        n2.hot(true, p.accent);
        pTag.setAttribute('opacity', 1);
      },
    },
    {
      cap: '第一步接后：<i>s->next = p->next</i>，让 s 先指向 37 —— 顺序不能反',
      line: [6],
      enter() {
        reset();
        phG.setAttribute('opacity', 0);
        s.setOpacity(1);
        s.hot(true, p.warn);
        n2.hot(true, p.accent);
        pTag.setAttribute('opacity', 1);
        fade(ls3, 1);
      },
    },
    {
      cap: '第二步接前：<i>p->next = s</i>，插入完成 —— 只改了 <b>2 个指针</b>，不用搬元素',
      line: [7],
      enter() {
        reset();
        phG.setAttribute('opacity', 0);
        s.setOpacity(1);
        s.hot(true, p.ok);
        n2.hot(true, p.accent);
        pTag.setAttribute('opacity', 1);
        ls3.setAttribute('opacity', 1);
        fade(l23, 0);
        fade(l2s, 1);
      },
    },
    {
      cap: '反例：若先做 <i>p->next = s</i>，37 的地址就被覆盖了，<b>后面整条链丢失</b>',
      line: [17],
      enter() {
        reset();
        phG.setAttribute('opacity', 0);
        s.setOpacity(1);
        s.hot(true, p.err);
        pTag.setAttribute('opacity', 1);
        n3.dim(true);
        n4.dim(true);
        n3.setOpacity(0.35);
        n4.setOpacity(0.35);
        fade(l23, 0);
        fade(l2s, 1);
        fade(l34, 0.15);
        fade(lost, 1);
      },
    },
    {
      cap: '删除结点 q：先 <i>q = p->next</i> 记住它，再 <i>p->next = q->next</i> 跨过去',
      line: [10, 11, 13],
      enter() {
        reset();
        phG.setAttribute('opacity', 0);
        s.setOpacity(1);
        s.hot(true, p.warn);
        qTag.setAttribute('opacity', 1);
        n2.hot(true, p.accent);
        pTag.setAttribute('opacity', 1);
        ls3.setAttribute('opacity', 1);
        fade(l2s, 0);
        fade(l23, 1);
      },
    },
    {
      cap: '<i>free(q)</i> 归还结点，链表依旧连通 —— 改指针 <b>O(1)</b>，但找第 i 个仍要 <b>O(n)</b>',
      line: [14, 15],
      enter() {
        reset();
        phG.setAttribute('opacity', 0);
        s.hot(true, p.err);
        qTag.setAttribute('opacity', 1);
        ls3.setAttribute('opacity', 0.3);
        fade(l2s, 0);
        fade(l23, 1);
        host.tween(1, 0.18, 0.6, (v) => s.setOpacity(v));
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 2.9 });
}
