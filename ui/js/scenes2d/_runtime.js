/**
 * _runtime2d.js —— 二维动画共享运行时（纯 SVG + CSS 过渡，不用 WebGL）
 *
 * 定位：给「简单的知识点 / 简单的题目解答」用的轻量动画。
 * 与三维的 _runtime.js 保持同一套语义：
 *   - 容器 <div class="anim2d" data-anim="名称"></div>
 *   - 左下角字幕 cap(html)、底部控制条 toolbar()、分步播放器 createPlayer2d()
 *   - 配色全部读 theme.css 的 CSS 变量，与正文语义色一致
 *
 * 与 3D 的差别：没有相机、没有补间矩阵，直接改 SVG 属性；
 * 提供的 tween(from,to,dur,fn) 让「数值 → 属性」的动画写起来最短。
 */

const NS = 'http://www.w3.org/2000/svg';

export const MONO = "'Consolas','Courier New',monospace";
export const SANS = "'Segoe UI','Microsoft YaHei',sans-serif";

/* ------------------------------------------------------------- 主题取色 */

export function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export function palette2d() {
  return {
    surface: cssVar('--surface', '#FFFFFF'),
    surface2: cssVar('--surface-2', '#F7F9FB'),
    surface3: cssVar('--surface-3', '#E1E7EE'),
    line: cssVar('--line', '#E2E8EF'),
    line2: cssVar('--line-2', '#C9D4E0'),
    text1: cssVar('--text-1', '#16202B'),
    text2: cssVar('--text-2', '#47576A'),
    text3: cssVar('--text-3', '#6B7C8F'),
    accent: cssVar('--accent', '#0B7D6F'),
    accent2: cssVar('--accent-2', '#B26A00'),
    def: cssVar('--sem-def', '#0A66C2'),
    key: cssVar('--sem-key', '#9A5B00'),
    warn: cssVar('--sem-warn', '#C0392B'),
    memo: cssVar('--sem-memo', '#1A7F4B'),
    exam: cssVar('--sem-exam', '#9B1FA8'),
    ok: cssVar('--ok', '#1A7F4B'),
    err: cssVar('--err', '#C0392B'),
  };
}

/* ------------------------------------------------------------- DOM 助手 */

export function svgEl(tag, attrs = {}, parent = null) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) {
    const v = attrs[k];
    if (v == null) continue;
    if (k === 'text') e.textContent = v;
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v);
  }
  if (parent) parent.append(e);
  return e;
}

export function txt(parent, str, attrs = {}) {
  const a = {
    'font-family': attrs.mono === false ? SANS : MONO,
    'font-size': attrs.size ?? 14,
    fill: attrs.fill ?? '#16202B',
    'font-weight': attrs.weight ?? 500,
    'text-anchor': attrs.anchor ?? 'middle',
    'dominant-baseline': attrs.baseline ?? 'central',
    'letter-spacing': attrs.spacing ?? null,
    opacity: attrs.opacity ?? null,
  };
  if (attrs.x != null) a.x = attrs.x;
  if (attrs.y != null) a.y = attrs.y;
  if (attrs.dx != null) a.dx = attrs.dx;
  if (attrs.dy != null) a.dy = attrs.dy;
  a.text = str;
  return svgEl('text', a, parent);
}

/** 带箭头的直线（手绘箭头，避免 SVG marker 在各内核下的兼容问题） */
export function arrow(parent, x1, y1, x2, y2, color, opts = {}) {
  const w = opts.width ?? 2;
  const head = opts.head ?? 9;
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const ex = x2 - Math.cos(ang) * head * 0.72;
  const ey = y2 - Math.sin(ang) * head * 0.72;
  svgEl('line', { x1, y1, x2: ex, y2: ey, stroke: color, 'stroke-width': w, 'stroke-linecap': 'round' }, parent);
  const p = (a) => `${x2 - Math.cos(ang + a) * head},${y2 - Math.sin(ang + a) * head}`;
  return svgEl('polygon', { points: `${x2},${y2} ${p(0.45)} ${p(-0.45)}`, fill: color }, parent);
}

/**
 * 单元格：圆角矩形 + 居中文字，移动/改色都只作用于整组。
 * 返回 group，带 .rect / .txt / .move(nx,ny)（绝对坐标）
 */
export function cell(parent, opts = {}) {
  const x = opts.x ?? 0;
  const y = opts.y ?? 0;
  const w = opts.w ?? 62;
  const h = opts.h ?? 44;
  const g = svgEl('g', {}, parent);
  const r = svgEl(
    'rect',
    {
      x, y, width: w, height: h, rx: opts.rx ?? 7,
      fill: opts.fill ?? '#FFFFFF',
      stroke: opts.stroke ?? '#C9D4E0',
      'stroke-width': opts.sw ?? 1.5,
      'stroke-dasharray': opts.dash ?? null,
      opacity: opts.opacity ?? 1,
    },
    g
  );
  const t = txt(g, opts.text == null ? '' : String(opts.text), {
    x: x + w / 2, y: y + h / 2,
    size: opts.size ?? 15,
    fill: opts.color ?? '#16202B',
    weight: opts.weight ?? 600,
    mono: opts.mono,
  });
  g.rect = r;
  g.txt = t;
  g.w = w;
  g.h = h;
  g.ox = x;
  g.oy = y;
  g.move = (nx, ny) => {
    r.setAttribute('x', nx);
    r.setAttribute('y', ny);
    t.setAttribute('x', nx + w / 2);
    t.setAttribute('y', ny + h / 2);
    g.ox = nx;
    g.oy = ny;
  };
  g.setFill = (c) => r.setAttribute('fill', c);
  g.setStroke = (c, w2) => { r.setAttribute('stroke', c); if (w2) r.setAttribute('stroke-width', w2); };
  g.setText = (s) => { t.textContent = s; };
  g.setColor = (c) => t.setAttribute('fill', c);
  g.setOpacity = (v) => { g.setAttribute('opacity', v); };
  return g;
}

/** 一排等宽单元格，返回 { cells, x(i), y, w, h, gap } */
export function cellRow(parent, opts = {}) {
  const n = opts.n ?? 8;
  const w = opts.w ?? 62;
  const h = opts.h ?? 44;
  const gap = opts.gap ?? 8;
  const x0 = opts.x ?? (960 - (n * w + (n - 1) * gap)) / 2;
  const y = opts.y ?? 120;
  const cells = [];
  for (let i = 0; i < n; i++) {
    const x = x0 + i * (w + gap);
    const c = cell(parent, {
      x, y, w, h,
      text: opts.text ? opts.text(i) : i,
      fill: opts.fill,
      stroke: opts.stroke,
      color: opts.color,
      size: opts.size,
    });
    cells.push(c);
  }
  return { cells, x: (i) => x0 + i * (w + gap), y, w, h, gap, x0 };
}

/* ------------------------------------------------------------- 缓动 */

export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const easeInOut = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
export const lerp = (a, b, t) => a + (b - a) * t;

/* ------------------------------------------------------------- 宿主 */

const hosts = new Set();
let rafId = 0;

function tickAll(now) {
  rafId = 0;
  for (const h of [...hosts]) {
    if (!h.node.isConnected) { h.dispose(); continue; }
    h._frame(now);
  }
  if (hosts.size) rafId = requestAnimationFrame(tickAll);
}

export class Host2D {
  constructor(node, opts = {}) {
    this.node = node;
    this.opts = opts;
    this.p = palette2d();
    this.W = opts.w ?? 960;
    this.H = opts.h ?? 320;
    this._ticks = [];
    this._tw = [];
    this._visible = true;
    this._last = 0;

    const s = svgEl('svg', {
      class: 'anim2d__svg',
      viewBox: `0 0 ${this.W} ${this.H}`,
      preserveAspectRatio: 'xMidYMid meet',
    });
    node.append(s);
    this.svg = s;

    // 幕布：所有元素画在 g.stage 里，便于整体淡入
    this.stage = svgEl('g', {}, s);
    this.bg = svgEl('rect', {
      x: 0, y: 0, width: this.W, height: this.H, fill: 'transparent',
    }, this.stage);

    this._io = new IntersectionObserver(
      (es) => { this._visible = es[0].isIntersecting; },
      { threshold: 0.01 }
    );
    this._io.observe(node);

    if (opts.label) this.label(opts.label);
    this.resize();
    hosts.add(this);
    if (!rafId) rafId = requestAnimationFrame(tickAll);
  }

  /* --- 覆盖层（与 3D 场景共用一套样式类，视觉一致） --- */

  label(text) {
    if (this._labelEl) this._labelEl.remove();
    const d = document.createElement('div');
    d.className = 'scene__label';
    d.textContent = text;
    this.node.append(d);
    this._labelEl = d;
    return d;
  }

  hint(html) {
    if (this._hintEl) this._hintEl.remove();
    const d = document.createElement('div');
    d.className = 'scene__hint';
    d.innerHTML = html;
    this.node.append(d);
    this._hintEl = d;
    return d;
  }

  cap(html) {
    if (this._capEl) this._capEl.remove();
    const d = document.createElement('div');
    d.className = 'scene__cap';
    d.innerHTML = html;
    d.title = d.textContent || ''; // 截断时悬停可看全文
    this.node.append(d);
    this._capEl = d;
    return d;
  }

  /**
   * 底部代码面板：一次性写入整段代码，之后用 codeMark(n) 逐步高亮。
   * lines: string[]（第 n 行对应 codeMark(n)，0 起）；opts.title 面板小标题
   */
  code(lines, opts = {}) {
    if (this._codeEl) this._codeEl.remove();
    this._codeLines = null;
    if (!lines || !lines.length) {
      this.node.classList.remove('has-code');
      this.resize();
      return null;
    }
    const box = document.createElement('div');
    box.className = 'scene__code';
    if (opts.title) {
      const h = document.createElement('div');
      h.className = 'scene__code-title';
      h.textContent = opts.title;
      box.append(h);
    }
    const body = document.createElement('div');
    body.className = 'scene__code-body';
    this._codeLines = lines.map((t, k) => {
      const ln = document.createElement('div');
      ln.className = 'scene__code-line';
      const no = document.createElement('span');
      no.className = 'scene__code-no';
      no.textContent = String(k + 1);
      const cd = document.createElement('span');
      cd.className = 'scene__code-txt';
      cd.textContent = t === '' ? ' ' : t;
      ln.append(no, cd);
      body.append(ln);
      return ln;
    });
    box.append(body);
    this.node.append(box);
    this._codeEl = box;
    this._codeBody = body;
    this.node.classList.add('has-code');
    this.resize();
    return box;
  }

  /** 高亮第 n 行（可传数组高亮多行；传 null 取消全部高亮） */
  codeMark(n) {
    if (!this._codeLines) return;
    const set = n == null ? [] : Array.isArray(n) ? n : [n];
    this._codeLines.forEach((el, k) => el.classList.toggle('is-on', set.indexOf(k) >= 0));
    const on = this._codeLines[set[0]];
    const box = this._codeBody;
    if (on && box) {
      const top = on.offsetTop - box.offsetTop;
      const bot = top + on.offsetHeight;
      if (top < box.scrollTop) box.scrollTop = top - 6;
      else if (bot > box.scrollTop + box.clientHeight) box.scrollTop = bot - box.clientHeight + 6;
    }
  }

  toolbar(items) {
    const old = this.node.querySelector('.scene__bar');
    if (old) old.remove();
    const bar = document.createElement('div');
    bar.className = 'scene__bar';
    const btns = [];
    items.forEach((it) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scene__btn';
      b.textContent = it.label;
      b.addEventListener('click', () => it.onClick && it.onClick(b));
      bar.append(b);
      btns.push(b);
    });
    this.node.append(bar);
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

  /** 数值补间：tween(0,1,0.6,(v)=>{...}) */
  tween(from, to, dur, fn, opts = {}) {
    const rec = {
      from, to, t: 0,
      dur: Math.max(0.001, dur),
      delay: Math.max(0, opts.delay || 0),
      ease: opts.ease || easeInOut,
      fn,
      onDone: opts.onDone,
    };
    this._tw.push(rec);
    return rec;
  }

  /** 延时执行（受节点存活保护） */
  after(sec, fn) {
    return this.tween(0, 0, 0.001, () => {}, { delay: sec, onDone: fn });
  }

  kill(rec) {
    const k = this._tw.indexOf(rec);
    if (k >= 0) this._tw.splice(k, 1);
  }

  clearTweens() { this._tw.length = 0; }

  _frame(now) {
    const dt = this._last ? Math.min((now - this._last) / 1000, 0.06) : 0;
    this._last = now;
    if (!this._visible) return;
    this._ticks.forEach((f) => { try { f(now / 1000, dt); } catch { /* noop */ } });
    for (let k = this._tw.length - 1; k >= 0; k--) {
      const a = this._tw[k];
      if (a.delay > 0) { a.delay -= dt; continue; }
      a.t += dt;
      const u = clamp01(a.t / a.dur);
      try { a.fn(lerp(a.from, a.to, a.ease(u))); } catch { /* noop */ }
      if (u >= 1) {
        this._tw.splice(k, 1);
        if (a.onDone) try { a.onDone(); } catch { /* noop */ }
      }
    }
  }

  resize() { /* SVG 随 CSS 自适应，无需处理 */ }

  dispose() {
    if (this._io) this._io.disconnect();
    hosts.delete(this);
  }
}

/* ------------------------------------------------------------- 分步播放器 */

/**
 * 与 3D 版 createPlayer 完全同构：steps 每项 { cap, enter(prev), leave() }
 * opts: dwell 秒/步（默认 2.2，2D 读得久一点）；onIndex(i)
 */
export function createPlayer2d(host, steps, opts = {}) {
  const dwell = opts.dwell ?? 2.2;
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
      host.codeMark(s.line != null ? s.line : null);
      api._acc = 0;
      opts.onIndex && opts.onIndex(i);
      sync();
    },
    next() { if (api.i < steps.length - 1) api.go(api.i + 1); else api.pause(); },
    prev() { if (api.i > 0) api.go(api.i - 1); },
    play() { api.playing = true; if (api.i >= steps.length - 1) api.go(0); api._acc = 0; sync(); },
    pause() { api.playing = false; sync(); },
    toggle() { api.playing ? api.pause() : api.play(); },
    reset() {
      api.pause();
      if (api.i >= 0) { const p = steps[api.i]; p && p.leave && p.leave(); }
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
    btns[1].textContent = api.playing ? '⏸ 暂停' : '▶ 播放';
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
