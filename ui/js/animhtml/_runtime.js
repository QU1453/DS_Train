/**
 * ui/js/animhtml/_runtime.js
 * ---------------------------------------------------------------------------
 * HTML(DOM) 版二维动画运行时。
 *
 * 与 scenes2d/_runtime.js 的 Host2D 保持同构接口（label / hint / cap / code /
 * codeMark / toolbar / onTick / tween / after / dispose + createPlayer 分步播放），
 * 但舞台由 <svg> 换成 DOM：
 *
 *   ① 文字是真实文本 —— 任何缩放比率下都锐利，长句可自然换行，可选中；
 *   ② 动效走 Web Animations API —— 能表达「卡片依次推入、数字翻滚、布局流动、
 *      盖章、边框脉冲」这类 SVG 属性补间很难做好的动作，且 delay 天然支持 stagger；
 *   ③ 设计坐标系固定 960 × H，按舞台实际尺寸等比 scale —— 窄屏也不会糊成一团，
 *      内部一律用 px 绝对坐标，写动画时跟画 SVG 一样直观。
 *
 * 约定：动画模块每个 step 的 enter() 里先 host.reset() 再重建画面，
 *      这样「上一步」在任意跳转下都能正确还原。
 * ---------------------------------------------------------------------------
 */

const EASE = 'cubic-bezier(0.22, 0.61, 0.36, 1)';
const EASE_OUT = 'cubic-bezier(0.16, 0.84, 0.44, 1)';
const EASE_SNAP = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

export { EASE, EASE_OUT, EASE_SNAP };

/* --------------------------------------------------------------- 配色语义 */

export const TONE = {
  idle: { fg: 'var(--text-1)', bg: 'var(--surface)', bd: 'var(--line-2)' },
  ghost: { fg: 'var(--text-3)', bg: 'transparent', bd: 'var(--line)' },
  accent: { fg: 'var(--accent)', bg: 'var(--accent-dim)', bd: 'var(--accent)' },
  key: { fg: 'var(--sem-key)', bg: 'rgba(154,91,0,0.09)', bd: 'var(--sem-key)' },
  warn: { fg: 'var(--err)', bg: 'rgba(192,57,43,0.08)', bd: 'var(--err)' },
  ok: { fg: 'var(--ok)', bg: 'rgba(26,127,75,0.10)', bd: 'var(--ok)' },
  def: { fg: 'var(--sem-def)', bg: 'rgba(10,102,194,0.08)', bd: 'var(--sem-def)' },
  memo: { fg: 'var(--sem-memo)', bg: 'rgba(26,127,75,0.08)', bd: 'var(--sem-memo)' },
  exam: { fg: 'var(--sem-exam)', bg: 'rgba(155,31,168,0.08)', bd: 'var(--sem-exam)' },
};

export function paint(node, tone) {
  const t = TONE[tone] || TONE.idle;
  node.style.setProperty('--ah-fg', t.fg);
  node.style.setProperty('--ah-bg', t.bg);
  node.style.setProperty('--ah-bd', t.bd);
  node.style.color = t.fg;
  return node;
}

/* --------------------------------------------------------------- 基础工厂 */

export function el(tag, cls, parent, text) {
  const d = document.createElement(tag);
  if (cls) d.className = cls;
  if (text != null) d.textContent = text;
  if (parent) parent.append(d);
  return d;
}

export function markup(tag, cls, parent, html) {
  const d = el(tag, cls, parent);
  d.innerHTML = html;
  return d;
}

export function at(node, x, y) {
  node.style.left = `${x}px`;
  node.style.top = `${y}px`;
  return node;
}

export function box(node, w, h) {
  node.style.width = `${w}px`;
  node.style.height = `${h}px`;
  return node;
}

/**
 * 分组容器：自带坐标原点，用来整体平移（比如「模式串右移」「树整体挪位」）。
 * 子元素仍按分组内坐标绝对定位，平移只改 transform，不破坏 at() 的坐标。
 */
export function group(parent, x = 0, y = 0) {
  const g = el('div', 'ah-group', parent);
  g.style.left = `${x}px`;
  g.style.top = `${y}px`;
  return g;
}

/* --------------------------------------------------------------- 动效原语 */

/** 入场：淡入 + 轻微位移（默认自下而上）。delay 用来做 stagger。 */
export function appear(node, o = {}) {
  const { delay = 0, dur = 460, x = 0, y = 14, s = 1, ease = EASE, persist = false } = o;
  if (!node || !node.animate) {
    node.style.opacity = '1';
    return node;
  }
  node.animate(
    [
      { opacity: 0, transform: `translate(${x}px, ${y}px) scale(${s})` },
      { opacity: 1, transform: 'translate(0px, 0px) scale(1)' },
    ],
    // fill:'both' —— 关键帧在 delay 期间也要生效，否则 stagger 的元素会先全亮再闪一下
    { duration: dur, delay, easing: ease, fill: 'both' }
  );
  if (!persist) node.style.opacity = '1';
  return node;
}

/** 批量入场：按顺序错开 step 毫秒。 */
export function stagger(nodes, o = {}) {
  const { delay = 0, step = 70, ...rest } = o;
  nodes.forEach((n, i) => appear(n, { ...rest, delay: delay + i * step }));
  return nodes;
}

/** 淡出 / 淡入到指定不透明度。 */
export function fade(node, o = {}) {
  const { from = 0, to = 1, delay = 0, dur = 320, ease = EASE } = o;
  if (!node) return node;
  if (!node.animate) {
    node.style.opacity = String(to);
    return node;
  }
  node.animate([{ opacity: from }, { opacity: to }], {
    duration: dur, delay, easing: ease, fill: 'both',
  });
  return node;
}

/** 相对当前 transform 位移一段（不改变 left/top，可反复叠加）。 */
export function moveTo(node, o = {}) {
  const { dx = 0, dy = 0, dur = 560, delay = 0, ease = EASE } = o;
  if (!node) return node;
  if (!node.animate) {
    node.style.transform = `translate(${dx}px, ${dy}px)`;
    return node;
  }
  node.animate(
    [{ transform: 'translate(0px, 0px)' }, { transform: `translate(${dx}px, ${dy}px)` }],
    { duration: dur, delay, easing: ease, fill: 'forwards' }
  );
  return node;
}

/** 边框脉冲（用于「刚被改动的那个格子」）。 */
export function pulse(node, o = {}) {
  const { delay = 0, dur = 560 } = o;
  if (!node || !node.animate) return node;
  node.animate(
    [
      { boxShadow: '0 0 0 0 color-mix(in srgb, var(--accent) 0%, transparent)' },
      { boxShadow: '0 0 0 8px color-mix(in srgb, var(--accent) 26%, transparent)' },
      { boxShadow: '0 0 0 0 color-mix(in srgb, var(--accent) 0%, transparent)' },
    ],
    { duration: dur, delay, easing: 'ease-out' }
  );
  return node;
}

/** 失配抖动（横向三下衰减）。 */
export function shake(node, o = {}) {
  const { delay = 0, amp = 5, dur = 380 } = o;
  if (!node || !node.animate) return node;
  node.animate(
    [
      { transform: 'translateX(0)' },
      { transform: `translateX(${-amp}px)` },
      { transform: `translateX(${amp}px)` },
      { transform: `translateX(${-amp * 0.55}px)` },
      { transform: 'translateX(0)' },
    ],
    { duration: dur, delay, easing: 'ease-in-out' }
  );
  return node;
}

/** 盖章：从大而斜砸下来，回弹一记。用于「结论」「判定」。 */
export function stamp(node, o = {}) {
  const { delay = 0, dur = 430, deg = -9 } = o;
  if (!node || !node.animate) return node;
  node.animate(
    [
      { opacity: 0, transform: `rotate(${deg - 8}deg) scale(1.8)` },
      { opacity: 1, transform: `rotate(${deg}deg) scale(0.93)`, offset: 0.74 },
      { opacity: 1, transform: `rotate(${deg}deg) scale(1)` },
    ],
    { duration: dur, delay, easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)', fill: 'both' }
  );
  return node;
}

/** 进度条填充到 pct%（0–1），带缓动。 */
export function fillBar(node, pct, o = {}) {
  const { delay = 0, dur = 620, ease = EASE_OUT } = o;
  if (!node) return node;
  if (!node.animate) {
    node.style.width = `${Math.max(0, Math.min(1, pct)) * 100}%`;
    return node;
  }
  node.animate(
    [{ width: '0%' }, { width: `${Math.max(0, Math.min(1, pct)) * 100}%` }],
    { duration: dur, delay, easing: ease, fill: 'forwards' }
  );
  return node;
}

/* --------------------------------------------------------------- 组件 */

/** 方格：一个字符 / 一个下标 / 一个权值。返回 div，可继续 paint() 换色。 */
export function box_(parent, o = {}) {
  const {
    x = 0, y = 0, w = 46, h = 46, text = '', sub = '',
    tone = 'idle', mono = true, size = 19, cls = '',
  } = o;
  const d = el('div', `ah-box ${cls}`.trim(), parent);
  at(d, x, y);
  box(d, w, h);
  d.style.fontFamily = mono ? 'var(--font-mono)' : 'var(--font-ui)';
  d.style.fontSize = `${size}px`;
  paint(d, tone);
  el('span', 'ah-box__t', d, text);
  if (sub) el('span', 'ah-box__s', d, sub);
  return d;
}

/** 小标签：i=2 / j=4 / 权 7 这种半透明胶囊。 */
export function chip(parent, o = {}) {
  const {
    x = 0, y = 0, text = '', tone = 'ghost', mono = true, size = 11.5, arrowTo = null,
  } = o;
  const d = el('div', `ah-chip${arrowTo ? ' is-point' : ''}`, parent, text);
  at(d, x, y);
  d.style.fontFamily = mono ? 'var(--font-mono)' : 'var(--font-ui)';
  d.style.fontSize = `${size}px`;
  paint(d, tone);
  return d;
}

/** 卡片：编号徽章 + 标题 + 若干行说明。课堂「分点」的主力。 */
export function card(parent, o = {}) {
  const {
    x = 0, y = 0, w = 260, h = 110, no = '', title = '', body = [],
    tone = 'idle', size = 13,
  } = o;
  const d = el('div', 'ah-card', parent);
  at(d, x, y);
  box(d, w, h);
  paint(d, tone);
  const head = el('div', 'ah-card__head', d);
  if (no) el('span', 'ah-card__no', head, no);
  if (title) el('span', 'ah-card__title', head, title);
  if (body.length) {
    const b = el('div', 'ah-card__body', d);
    b.style.fontSize = `${size}px`;
    body.forEach((t) => el('p', null, b, t));
  }
  return d;
}

/** 通栏结论条：一行字，左侧一条主色竖杠。 */
export function strip(parent, o = {}) {
  const {
    x = 0, y = 0, w = 900, h = 40, text = '', tone = 'accent', size = 13,
  } = o;
  const d = el('div', 'ah-strip', parent);
  at(d, x, y);
  box(d, w, h);
  paint(d, tone);
  d.style.fontSize = `${size}px`;
  markup('div', 'ah-strip__txt', d, text);
  return d;
}

/** 大计数器：数字 + 说明。返回 { node, num }，num 用 host.roll() 翻滚。 */
export function counter(parent, o = {}) {
  const { x = 0, y = 0, label = '', value = '0', tone = 'accent', w = 130 } = o;
  const d = el('div', 'ah-count', parent);
  at(d, x, y);
  d.style.width = `${w}px`;
  paint(d, tone);
  const num = el('div', 'ah-count__num', d, value);
  const lb = el('div', 'ah-count__lb', d, label);
  return { node: d, num, label: lb };
}

/** 横条（进度/权重/代价），返回内层可直接 fillBar()。 */
export function bar(parent, o = {}) {
  const { x = 0, y = 0, w = 200, h = 10, pct = 1, tone = 'accent' } = o;
  const track = el('div', 'ah-bar', parent);
  at(track, x, y);
  box(track, w, h);
  const len = el('div', 'ah-bar__len', track);
  paint(len, tone);
  len.style.width = `${Math.max(0, Math.min(1, pct)) * 100}%`;
  return { track, len };
}

/** 直线连接（树边 / 箭头）。从 (x1,y1) 指到 (x2,y2)。 */
export function conn(parent, o = {}) {
  const {
    x1 = 0, y1 = 0, x2 = 0, y2 = 0, w = 1.5, tone = 'ghost', arrow = false, dash = false,
  } = o;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  const d = el('div', `ah-conn${arrow ? ' is-arrow' : ''}${dash ? ' is-dash' : ''}`, parent);
  at(d, x1, y1);
  box(d, len, w);
  d.style.transform = `rotate(${deg}deg)`;
  d.style.background = (TONE[tone] || TONE.ghost).bd;
  d.style.color = (TONE[tone] || TONE.ghost).bd;
  return d;
}

/** 斜置色带（背景装饰：一条极淡的斜线，用来给画面定方向）。 */
export function ribbon(parent, o = {}) {
  const { x = 0, y = 0, w = 900, deg = -6, tone = 'accent', opacity = 0.06 } = o;
  const d = el('div', 'ah-ribbon', parent);
  at(d, x, y);
  box(d, w, 60);
  d.style.transform = `rotate(${deg}deg)`;
  d.style.background = (TONE[tone] || TONE.accent).bd;
  d.style.opacity = String(opacity);
  return d;
}

/* --------------------------------------------------------------- 宿主 */

let rafId = 0;
const hosts = new Set();

function tickAll(now) {
  rafId = 0;
  for (const h of [...hosts]) {
    if (!h.node.isConnected) {
      h.dispose();
      continue;
    }
    h._frame(now);
  }
  if (hosts.size) rafId = requestAnimationFrame(tickAll);
}

const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
export const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

export class HostAH {
  constructor(node, opts = {}) {
    this.node = node;
    this.opts = opts;
    this.W = opts.w ?? 960;
    this.H = opts.h ?? 300;
    this._ticks = [];
    this._tw = [];
    this._visible = true;
    this._last = 0;
    this.k = 1;

    this.stageEl = el('div', 'ah-stage', node);
    this.canvas = el('div', 'ah-canvas', this.stageEl);
    box(this.canvas, this.W, this.H);
    /** 约定：所有图形都 append 到 host.stage（= 设计坐标系画布） */
    this.stage = this.canvas;

    this._io = new IntersectionObserver(
      (es) => { this._visible = es[0].isIntersecting; },
      { threshold: 0.01 }
    );
    this._io.observe(node);

    this._ro = new ResizeObserver(() => this.fit());
    this._ro.observe(this.stageEl);
    this.fit();

    if (opts.label) this.label(opts.label);
    hosts.add(this);
    if (!rafId) rafId = requestAnimationFrame(tickAll);
  }

  /** 等比缩放：设计坐标系居中装进舞台，窄屏不溢出、宽屏不留白边。 */
  fit() {
    const w = this.stageEl.clientWidth;
    const h = this.stageEl.clientHeight;
    if (!w || !h) return;
    const k = Math.min(w / this.W, h / this.H);
    this.k = k;
    const dx = (w - this.W * k) / 2;
    const dy = (h - this.H * k) / 2;
    this.canvas.style.transform = `translate(${dx}px, ${dy}px) scale(${k})`;
  }

  /* --- 覆盖层：复用 3D/2D 既有样式类，视觉与其它场景一致 --- */

  label(text) {
    if (this._labelEl) this._labelEl.remove();
    const d = el('div', 'scene__label', this.node, text);
    this._labelEl = d;
    return d;
  }

  hint(html) {
    if (this._hintEl) this._hintEl.remove();
    const d = markup('div', 'scene__hint', this.node, html);
    this._hintEl = d;
    return d;
  }

  cap(html) {
    if (this._capEl) this._capEl.remove();
    const d = markup('div', 'scene__cap', this.node, html);
    d.title = d.textContent || '';
    this._capEl = d;
    return d;
  }

  /** 底部代码面板（与 Host2D 同一套类名，样式自动继承）。 */
  code(lines, opts = {}) {
    if (this._codeEl) this._codeEl.remove();
    this._codeLines = null;
    if (!lines || !lines.length) {
      this.node.classList.remove('has-code');
      this.fit();
      return null;
    }
    const wrap = el('div', 'scene__code', this.node);
    if (opts.title) el('div', 'scene__code-title', wrap, opts.title);
    const body = el('div', 'scene__code-body', wrap);
    this._codeLines = lines.map((t, k) => {
      const ln = el('div', 'scene__code-line', body);
      el('span', 'scene__code-no', ln, String(k + 1));
      el('span', 'scene__code-txt', ln, t === '' ? ' ' : t);
      return ln;
    });
    this._codeEl = wrap;
    this._codeBody = body;
    this.node.classList.add('has-code');
    this.fit();
    return wrap;
  }

  codeMark(n) {
    if (!this._codeLines) return;
    const set = n == null ? [] : Array.isArray(n) ? n : [n];
    this._codeLines.forEach((node, k) => node.classList.toggle('is-on', set.indexOf(k) >= 0));
    const on = this._codeLines[set[0]];
    const body = this._codeBody;
    if (on && body) {
      const top = on.offsetTop - body.offsetTop;
      const bot = top + on.offsetHeight;
      if (top < body.scrollTop) body.scrollTop = top - 6;
      else if (bot > body.scrollTop + body.clientHeight) {
        body.scrollTop = bot - body.clientHeight + 6;
      }
    }
  }

  toolbar(items) {
    const old = this.node.querySelector('.scene__bar');
    if (old) old.remove();
    const barEl = el('div', 'scene__bar', this.node);
    const btns = items.map((it) => {
      const b = el('button', 'scene__btn', barEl, it.label);
      b.type = 'button';
      b.addEventListener('click', () => it.onClick && it.onClick(b));
      return b;
    });
    return btns;
  }

  /* --- 驱动 --- */

  onTick(fn) {
    this._ticks.push(fn);
    return () => {
      const k = this._ticks.indexOf(fn);
      if (k >= 0) this._ticks.splice(k, 1);
    };
  }

  tween(from, to, dur, fn, opts = {}) {
    const rec = {
      from,
      to,
      t: 0,
      dur: Math.max(0.001, dur),
      delay: Math.max(0, opts.delay || 0),
      ease: opts.ease || easeInOut,
      fn,
      onDone: opts.onDone,
    };
    this._tw.push(rec);
    return rec;
  }

  /** 数字翻滚：把 el 的文本从 from 滚到 to。 */
  roll(node, from, to, opts = {}) {
    const { dur = 0.8, delay = 0, fmt = (v) => String(Math.round(v)) } = opts;
    node.textContent = fmt(from);
    return this.tween(from, to, dur, (v) => { node.textContent = fmt(v); }, {
      delay, ease: easeOutCubic,
    });
  }

  after(sec, fn) {
    return this.tween(0, 0, 0.001, () => {}, { delay: sec, onDone: fn });
  }

  kill(rec) {
    const k = this._tw.indexOf(rec);
    if (k >= 0) this._tw.splice(k, 1);
  }

  clearTweens() { this._tw.length = 0; }

  /** 清空画布（不删覆盖层/控制条），并停掉所有数值补间。 */
  reset() {
    this.canvas.innerHTML = '';
    this.clearTweens();
    return this;
  }

  _frame(now) {
    const dt = this._last ? Math.min((now - this._last) / 1000, 0.06) : 0;
    this._last = now;
    if (!this._visible) return;
    this._ticks.forEach((f) => { try { f(now / 1000, dt); } catch { /* noop */ } });
    for (let k = this._tw.length - 1; k >= 0; k--) {
      const a = this._tw[k];
      if (a.delay > 0) {
        a.delay -= dt;
        continue;
      }
      a.t += dt;
      const u = clamp01(a.t / a.dur);
      try { a.fn(lerp(a.from, a.to, a.ease(u))); } catch { /* noop */ }
      if (u >= 1) {
        this._tw.splice(k, 1);
        if (a.onDone) try { a.onDone(); } catch { /* noop */ }
      }
    }
  }

  dispose() {
    if (this._io) this._io.disconnect();
    if (this._ro) this._ro.disconnect();
    hosts.delete(this);
  }
}

/* --------------------------------------------------------------- 分步播放器 */

/**
 * 与 scenes2d 的 createPlayer2d 完全同构：steps 每项 { cap, enter(prev), leave() }。
 * opts: dwell 秒/步（HTML 动画信息量大，默认 2.8）；onIndex(i)
 */
export function createPlayerAH(host, steps, opts = {}) {
  const dwell = opts.dwell ?? 2.8;
  const api = {
    i: -1,
    playing: false,
    _acc: 0,
    get count() { return steps.length; },
    go(i, silent) {
      if (i < 0 || i >= steps.length) return;
      const prev = api.i;
      const p = steps[prev];
      if (p && p.leave) try { p.leave(); } catch { /* noop */ }
      api.i = i;
      const s = steps[i];
      if (!silent && s.cap != null) host.cap(s.cap);
      if (s.enter) try { s.enter(prev); } catch { /* noop */ }
      if (host._codeLines) host.codeMark(s.line != null ? s.line : null);
      api._acc = 0;
      if (opts.onIndex) opts.onIndex(i);
      sync();
    },
    next() { if (api.i < steps.length - 1) api.go(api.i + 1); else api.pause(); },
    prev() { if (api.i > 0) api.go(api.i - 1); },
    play() {
      api.playing = true;
      if (api.i >= steps.length - 1) api.go(0);
      api._acc = 0;
      sync();
    },
    pause() { api.playing = false; sync(); },
    toggle() { if (api.playing) api.pause(); else api.play(); },
    reset() {
      api.pause();
      if (api.i >= 0) {
        const p = steps[api.i];
        if (p && p.leave) p.leave();
      }
      api.i = -1;
      api.go(0);
    },
  };

  const btns = host.toolbar([
    { label: '◀ 上一步', onClick: () => { api.pause(); api.prev(); } },
    { label: '▶ 播放', onClick: () => api.toggle() },
    { label: '下一步 ▶', onClick: () => { api.pause(); api.next(); } },
    { label: '↺ 重播', onClick: () => api.reset() },
  ]);

  function sync() {
    btns[1].textContent = api.playing ? '❚❚ 暂停' : '▶ 播放';
    btns[1].classList.toggle('is-active', api.playing);
    btns[0].disabled = api.i <= 0;
    btns[2].disabled = api.i >= steps.length - 1;
  }

  host.onTick((t, dt) => {
    if (!api.playing) return;
    api._acc += dt;
    if (api._acc >= dwell) api.next();
  });

  sync();
  api.go(0);
  return api;
}
