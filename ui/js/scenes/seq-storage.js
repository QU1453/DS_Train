/**
 * 3D 演示：顺序表的静态分配与动态分配（第 2.2 节）
 * 覆盖：定长数组 / 空间浪费 / 上溢不可就地扩容 / malloc 申请新块 / 逐个搬迁 / free 旧块 / 地址改变。
 * 每步按当前模型整体重建，前进后退状态天然一致。
 */
import {
  THREE, SceneHost, grid, arrow, textSprite, dataCell, box,
  createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

/* ---------------------------------- 布局常量 ---------------------------------- */
const CW = 0.9;                  // 单元宽
const CH = 0.96;                 // 单元高
const CD = 0.4;                  // 单元厚
const STEP = 0.96;               // 相邻单元中心距（紧挨着，体现物理相邻）
const Y_MAIN = 1.55;             // 主块中心高度
const Y_NEW = -1.75;             // 扩容新块中心高度
const rowX = (k, total) => (k - (total - 1) / 2) * STEP;

/* ---------------------------------- 配色 ---------------------------------- */
const C_USED = 0xA9C9F0;         // 已占用单元
const C_EMPTY = 0xE4EBF4;        // 空闲单元
const C_WASTE = 0xFBE3C4;        // 浪费掉的单元
const C_NEW = 0xB8E6C8;          // 新申请的单元
const C_OVER = 0xF3A7A7;         // 上溢
const C_DEAD = 0xB6BFC9;         // 已释放的旧空间
const MONO = "'Consolas','Courier New',monospace";
const NAMES = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9'];

/* -------------------------------- 代码步进面板 -------------------------------- */
// 行号 0 起，供 step.line 引用
const CODE_STORAGE = [
  '// 顺序表的两种分配：静态定长 / 动态扩容',
  'typedef struct {',
  '    ElemType data[MaxSize];   // 静态：长度编译期定死',
  '    int length;',
  '} SqList;',
  '',
  'typedef struct {',
  '    ElemType* data;           // 动态：指向 malloc 的连续块',
  '    int MaxSize, length;',
  '} SeqList;',
  '',
  'void IncreaseSize(SeqList* L, int len) {',
  '    ElemType* p = L->data;          // 第 1 步：记住旧地址',
  '    L->data = (ElemType*)malloc((L->MaxSize + len) * sizeof(ElemType));',
  '    for (int i = 0; i < L->length; ++i)',
  '        L->data[i] = p[i];          // 第 2 步：逐个搬迁，O(n)',
  '    L->MaxSize += len;              // 第 3 步：更新容量',
  '    free(p);                        // 第 3 步：释放旧块，数据地址已变',
  '}                                   // 地址变了 → 形参必须用引用 &L',
];

/* ---------------------------------- 步骤脚本 ---------------------------------- */
// st: 静态/动态；max: 容量；len: 表长；fresh: 新落入的元素下标
// grow: 出现新块；newmax/newaddr: 新块容量与地址；moved: 已搬入新块的元素数；freed: 旧块已释放
// over: 上溢；waste: 标出空占的单元
const SCRIPT = [
  {
    st: 'static', max: 8, len: 0, addr: '0x1000', line: [1, 2],
    cap: '<b>静态分配</b>：<code>ElemType data[MaxSize]</code> 的长度在<b>编译时</b>就定死。MaxSize = 8，画面上这 8 个单元<b>紧挨在一起、地址连续</b>，就是数组的全部家当。',
  },
  {
    st: 'static', max: 8, len: 3, fresh: 2, waste: true, addr: '0x1000', line: [2, 3],
    cap: '放入 a1、a2、a3：逻辑上相邻的元素，<b>物理位置也相邻</b> —— 这就是顺序存储。剩下 5 格空着，这些空间<b>既不能用也别处用</b>，就是浪费。',
  },
  {
    st: 'static', max: 8, len: 8, fresh: 7, addr: '0x1000', line: [2, 3],
    cap: '填满 8 格：<code>length == MaxSize</code>，表已满。每一格都被占用，<b>没有任何余量</b>；此时再插元素必然失败。',
  },
  {
    st: 'static', max: 8, len: 8, over: true, addr: '0x1000', line: 2,
    cap: '再插入 a9 → <b>上溢（overflow）</b>。数组地址不可变，紧邻的 0x1008 之后未必空闲，所以<b>不能就地扩容</b>，这一格是根本挤不进去的。',
  },
  {
    st: 'dynamic', max: 4, len: 0, addr: '0x1000', line: [6, 7],
    cap: '改成<b>动态分配</b>：不预设数组长度，运行时用 <code>malloc</code> 申请一块连续空间，用指针 <code>L.data</code> 指向它。初始 InitSize = 4。',
  },
  {
    st: 'dynamic', max: 4, len: 4, fresh: 3, addr: '0x1000', line: [7, 8],
    cap: '放入 a1–a4，四格占满，<code>length == MaxSize == 4</code>。想再插入就必须<b>扩容</b>，下面看 <code>IncreaseSize</code> 到底做了什么。',
  },
  {
    st: 'dynamic', max: 4, len: 4, addr: '0x1000', grow: true, newmax: 8, newaddr: '0x2000', line: [12, 13],
    cap: '<b>第 1 步</b>：<code>p = L.data</code> 先记住旧地址，再 <code>malloc(8)</code> 申请一块更大的新空间（0x2000）。此刻<b>旧数组一个字节都没动</b>，两份数据同时存在。',
  },
  {
    st: 'dynamic', max: 4, len: 4, addr: '0x1000', grow: true, newmax: 8, newaddr: '0x2000', moved: 4, line: [14, 15],
    cap: '<b>第 2 步</b>：循环 <code>L.data[i] = p[i]</code>，把已有元素<b>逐个搬到新空间</b>，共 n 次赋值即 <b>O(n)</b>。注意 a1–a4 的<b>存放地址全都变了</b>。',
  },
  {
    st: 'dynamic', max: 4, len: 4, addr: '0x1000', grow: true, newmax: 8, newaddr: '0x2000', moved: 4, freed: true, line: [16, 17, 18],
    cap: '<b>第 3 步</b>：<code>free(p)</code> 释放旧空间，<code>L.data</code> 改指 0x2000，<code>MaxSize = 8</code>。数据地址既已改变，函数就必须用<b>引用参数 <code>&amp;L</code></b>，否则新的 data 带不回去。',
  },
  {
    st: 'dynamic', max: 8, len: 5, fresh: 4, addr: '0x2000', line: [12, 13, 15, 17],
    cap: '扩容完成后插入 a5 成功。记住：扩容 <b>≠</b> 就地扩大，而是「<b>申请新空间 + 搬迁全部数据 + 释放旧空间</b>」三步；但它<b>仍属于顺序存储</b>，逻辑相邻＝物理相邻、随机访问 O(1) 全都不变。',
  },
];
const STEPS = SCRIPT.map((s) => ({ cap: s.cap, line: s.line }));

/* ---------------------------------- 挂载 ---------------------------------- */
export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [1.4, 5.6, 14.6],
    target: [0, 0.5, 0],
    minDist: 8,
    maxDist: 34,
    maxPolarAngle: Math.PI * 0.49,
    label: 'SEQUENTIAL STORAGE · 静态与动态分配',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(30));

  const summary = textSprite('SeqList    MaxSize = 8    length = 0', {
    height: 0.58, color: p.text1, weight: 700,
  });
  summary.position.set(0, 4.05, 0.4);
  host.scene.add(summary);

  /* ------------------------- 动态对象（每次重建） ------------------------- */
  const dyn = new THREE.Group();
  host.scene.add(dyn);
  let parts = [];
  function add(o) { dyn.add(o); parts.push(o); return o; }
  function clearDyn() {
    tw.clear();
    parts.forEach((o) => { dyn.remove(o); disposeGroup(o); });
    parts = [];
  }
  const V = (x, y) => new THREE.Vector3(x, y, 0);

  /** 一个存储单元：有值用 dataCell，空单元用半透明方块 */
  function makeCell(x, y, text, color, opt = {}) {
    if (text) {
      const g = dataCell(text, color, {
        w: CW, h: CH, d: CD, pos: [x, y, 0],
        textHeight: 0.5, valueColor: '#16202B', roughness: 0.45,
      });
      if (opt.opacity != null) {
        g.face.material.opacity = opt.opacity;
        g.face.material.transparent = true;
      }
      return g;
    }
    return box(CW, CH, CD, color, {
      pos: [x, y, 0], roughness: 0.62,
      edgeColor: '#8FA3B8', edgeOpacity: 0.16,
      opacity: opt.opacity != null ? opt.opacity : null,
    });
  }

  function renderAt(i) {
    const s = SCRIPT[i];
    clearDyn();

    summary.setText(
      'SeqList    MaxSize = ' + s.max + '    length = ' + s.len
      + '    L.data → ' + s.addr
    );

    const total = s.max;
    const leftLabel = s.st === 'dynamic' ? 'L.data' : 'data';

    /* ---------- 主块 ---------- */
    const mainCells = [];
    for (let k = 0; k < total; k++) {
      const x = rowX(k, total);
      const dead = !!s.freed;
      let color;
      if (dead) color = C_DEAD;
      else if (k < s.len) color = C_USED;
      else if (s.waste) color = C_WASTE;
      else color = C_EMPTY;
      const g = add(makeCell(x, Y_MAIN, k < s.len ? NAMES[k] : '', color, {
        opacity: dead ? 0.42 : null,
      }));
      if (s.waste && k >= s.len && !dead) glow(g, C_WASTE, 0.22);
      if (s.fresh === k) glow(g, 0xFFC061, 0.6);
      mainCells.push(g);
    }

    // 指针与地址
    const px = rowX(0, total) - 1.55;
    const ptr = add(textSprite(leftLabel, {
      height: 0.5, color: p.def, fontFamily: MONO, weight: 700,
    }));
    ptr.position.set(px, Y_MAIN, 0.1);
    add(arrow(V(px + 0.26, Y_MAIN), V(rowX(0, total) - CW / 2 - 0.1, Y_MAIN), p.def, {
      headLen: 0.26, headR: 0.1, opacity: 0.85,
    }));
    const addr = add(textSprite(s.addr, {
      height: 0.42, color: p.text2, fontFamily: MONO,
    }));
    addr.position.set(0, Y_MAIN - CH / 2 - 0.42, 0.1);

    // 下标
    for (let k = 0; k < total; k++) {
      const t = add(textSprite(String(k), {
        height: 0.32, color: p.text3, fontFamily: MONO,
      }));
      t.position.set(rowX(k, total), Y_MAIN - CH / 2 - 0.86, 0.1);
    }

    // 新元素落下
    if (s.fresh != null && mainCells[s.fresh]) {
      mainCells[s.fresh].position.y = Y_MAIN + 2.3;
      tw.to(mainCells[s.fresh].position, { y: Y_MAIN }, 0.42);
    }

    // 静态：浪费标注
    if (s.waste) {
      const t = add(textSprite('空着也不能给别人用 → 浪费', { height: 0.42, color: '#8A5A00' }));
      t.position.set(rowX(total - 1, total) - 0.4, Y_MAIN + CH / 2 + 0.55, 0.1);
    }

    // 静态：上溢
    if (s.over) {
      const x = rowX(total - 1, total) + STEP;
      const g = add(makeCell(x, Y_MAIN, 'a9', C_OVER, {}));
      glow(g.face, 0xE06060, 0.55);
      const t = add(textSprite('上溢 · 插不进去', { height: 0.46, color: '#B33A3A', weight: 700 }));
      t.position.set(x, Y_MAIN + CH / 2 + 0.62, 0.1);
      const t2 = add(textSprite('相邻空间未必空闲，静态数组不能就地扩容', { height: 0.38, color: p.text3 }));
      t2.position.set(x - 0.6, Y_MAIN - CH / 2 - 0.86, 0.1);
    }

    /* ---------- 扩容新块 ---------- */
    if (s.grow) {
      const nt = s.newmax;
      const moved = s.moved || 0;
      const newCells = [];
      for (let k = 0; k < nt; k++) {
        const x = rowX(k, nt);
        const used = k < moved;
        const g = add(makeCell(x, Y_NEW, used ? NAMES[k] : '', used ? C_NEW : C_EMPTY, {}));
        if (used && !s.freed) glow(g.face, 0x6BC48C, 0.3);
        newCells.push(g);
      }
      const naddr = add(textSprite(s.newaddr + '（新）', {
        height: 0.44, color: '#1A7F4B', fontFamily: MONO, weight: 700,
      }));
      naddr.position.set(0, Y_NEW - CH / 2 - 0.46, 0.1);
      const hint = add(textSprite(
        s.freed ? 'free(p)  旧块已释放' : 'malloc((MaxSize + len) * sizeof(ElemType))',
        { height: 0.4, color: s.freed ? '#8A5A00' : '#1A7F4B', fontFamily: MONO }
      ));
      hint.position.set(0, Y_NEW + CH / 2 + 0.6, 0.1);

      // 搬迁动画：从旧块位置落到新块
      if (moved > 0 && !s.freed) {
        newCells.forEach((g, idx) => {
          if (idx >= moved) return;
          g.position.y = Y_MAIN;
          tw.to(g.position, { y: Y_NEW }, 0.4, { delay: 0.06 * idx });
        });
      }

      // 新指针：L.data 改指新块
      if (s.freed) {
        const p2 = add(textSprite('L.data', {
          height: 0.5, color: '#1A7F4B', fontFamily: MONO, weight: 700,
        }));
        const nx = rowX(0, nt) - 1.55;
        p2.position.set(nx, Y_NEW, 0.1);
        add(arrow(V(nx + 0.3, Y_NEW), V(rowX(0, nt) - CW / 2 - 0.1, Y_NEW), '#1A7F4B', {
          headLen: 0.26, headR: 0.1, opacity: 0.95,
        }));
      }
    }

    // 地址变了 → 所以要 &L
    if (s.freed) {
      const t = add(textSprite('数据块地址由 0x1000 → 0x2000：所以要传引用 &L', {
        height: 0.46, color: '#8A5A00', weight: 700,
      }));
      t.position.set(0, Y_MAIN - CH / 2 - 1.45, 0.1);
    }
  }

  host.hint('拖动旋转 · 滚轮缩放<br>扩容三步：申请新空间 → 搬迁全部数据 O(n) → 释放旧空间');
  host.code(CODE_STORAGE, { title: '顺序表存储 · 静态分配与动态扩容' });
  createPlayer(host, STEPS, { dwell: 2.6, onIndex: renderAt });
}
