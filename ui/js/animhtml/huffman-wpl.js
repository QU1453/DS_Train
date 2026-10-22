/**
 * animhtml/huffman-wpl.js —— WPL 是一行一行加出来的
 * 对应 5.7 §2。每盖完一个字符的码，就把「权 × 码长」推进累加器，
 * 最后拿定长编码 36 与变长 35 正面比一次。
 */
import {
  HostAH, createPlayerAH, box_, chip, strip, counter, bar, el, at,
  appear, fillBar, pulse, stamp,
} from './_runtime.js';

const W = 960;
const H = 300;

const DATA = [
  { ch: 'a', w: 7, code: '0' },
  { ch: 'b', w: 5, code: '10' },
  { ch: 'c', w: 2, code: '110' },
  { ch: 'd', w: 4, code: '111' },
];
const COST = DATA.map((d) => d.w * d.code.length);           // 7 10 6 12
const CUM = COST.reduce((a, v, k) => (a.push((k ? a[k - 1] : 0) + v), a), []);  // 7 17 23 35
const WPL = CUM[CUM.length - 1];                              // 35
const TOTAL_W = DATA.reduce((a, d) => a + d.w, 0);            // 18
const FIXED = 2 * TOTAL_W;                                    // 36

const ROW_Y = (k) => 48 + k * 44;
const RH = 38;

/* 左：账本一列一列摊开；右：累加器 */
function draw(host, done, opts = {}) {
  const { prevWpl = 0, avg = false } = opts;
  host.reset();

  /* 表头 */
  ['字符', '权', '编码', '代价 = 权 × 码长'].forEach((t, k) => {
    const x = [58, 112, 186, 330][k];
    chip(host.stage, { x, y: 12, text: t, tone: 'ghost', mono: false, size: 10.5 });
  });

  DATA.forEach((d, k) => {
    const y = ROW_Y(k);
    const on = k < done;
    const cur = k === done - 1;

    const b = box_(host.stage, {
      x: 56, y, w: 42, h: RH, text: d.ch, size: 18, tone: on ? 'accent' : 'ghost',
    });
    chip(host.stage, {
      x: 112, y: y + 8, text: 'w=' + d.w, tone: on ? 'key' : 'ghost', size: 11.5,
    });

    /* 编码格：一位一格，码长一眼看得出 */
    for (let t = 0; t < d.code.length; t++) {
      box_(host.stage, {
        x: 186 + t * 34, y, w: 30, h: RH,
        text: on ? d.code[t] : '',
        tone: on ? 'memo' : 'ghost', size: 15,
      });
    }

    /* 代价：新盖的这一行才从左滑入 */
    if (on) {
      const lab = el('div', null, host.stage, `${d.w} × ${d.code.length} = ${COST[k]}`);
      at(lab, 330, y + 9);
      lab.style.fontFamily = 'var(--font-mono)';
      lab.style.fontSize = '13px';
      lab.style.letterSpacing = '0.02em';
      lab.style.color = 'var(--ok)';
      if (cur) appear(lab, { x: 12, y: 0, delay: 120 });
    }

    if (cur) pulse(b, { delay: 60 });
  });

  /* 右：累加器 */
  const c1 = counter(host.stage, { x: 566, y: 40, label: 'WPL 累加', value: '0', tone: 'accent', w: 170 });
  host.roll(c1.num, prevWpl, done ? CUM[done - 1] : 0, { dur: 0.7, delay: 0.1 });

  const b1 = bar(host.stage, { x: 566, y: 100, w: 364, h: 9, pct: 0, tone: 'accent' });
  fillBar(b1.len, done ? CUM[done - 1] / FIXED : 0, { dur: 700, delay: 100 });
  chip(host.stage, { x: 566, y: 116, text: '满刻度 36 = 定长编码', tone: 'ghost', mono: false, size: 10.5 });

  if (avg) {
    const c2 = counter(host.stage, { x: 566, y: 152, label: '平均码长 35/18', value: '0.00', tone: 'ok', w: 190 });
    host.roll(c2.num, 0, WPL / TOTAL_W, { dur: 0.9, fmt: (v) => v.toFixed(2) });

    const c3 = counter(host.stage, { x: 776, y: 152, label: '定长 2 位', value: '36', tone: 'warn', w: 154 });
    c3.num.textContent = String(FIXED);

    const t = chip(host.stage, { x: 776, y: 204, text: '35 < 36', tone: 'ok', size: 12 });
    stamp(t, { delay: 520 });
  }
}

export function mount(node) {
  const host = new HostAH(node, { w: W, h: H, label: '哈夫曼 · WPL' });

  const note = (text, tone) => {
    const s = strip(host.stage, { x: 30, y: 230, w: 900, h: 34, text, tone, size: 12.5 });
    appear(s, { y: 8, delay: 80 });
  };

  const steps = [
    {
      cap: '四个字符、四个权值。先只把账本摊开 —— 编码还没算出来。',
      enter() {
        draw(host, 0, { prevWpl: 0 });
        note('WPL = Σ(权 × 码长)。码越短，权越大的字符越占便宜。', 'def');
      },
    },
    {
      cap: 'a: 权 7，码长 1 ⇒ 代价 <b>7×1 = 7</b>，累加器到 7。',
      enter() {
        draw(host, 1, { prevWpl: 0 });
        note('a 的码只有 1 位，因为它的权最大 —— 这是哈夫曼的取舍原则。', 'accent');
      },
    },
    {
      cap: 'b: 权 5，码长 2 ⇒ 代价 <b>5×2 = 10</b>，累加到 <b>17</b>。',
      enter() {
        draw(host, 2, { prevWpl: CUM[0] });
        note('频次第二高的字符，码长第二短。', 'accent');
      },
    },
    {
      cap: 'c: 权 2，码长 3 ⇒ 代价 <b>2×3 = 6</b>，累加到 <b>23</b>。',
      enter() {
        draw(host, 3, { prevWpl: CUM[1] });
        note('权小，码长就给它长一点：省下的位在别处更值钱。', 'accent');
      },
    },
    {
      cap: 'd: 权 4，码长 3 ⇒ 代价 <b>4×3 = 12</b>，WPL 收在 <b>35</b>。',
      enter() {
        draw(host, 4, { prevWpl: CUM[2] });
        note('也可以按结点法算：内部结点权之和 6 + 11 + 18 = 35，两种算法必然相等。', 'ok');
      },
    },
    {
      cap: '对照：定长 2 位编码要 <b>2×18 = 36</b> 位；哈夫曼 35 位，平均 <b>1.94 位/字符</b>。',
      enter() {
        draw(host, 4, { prevWpl: 0, avg: true });
        note('变长编码省下的幅度取决于分布：越不均匀，哈夫曼赢得越多。', 'ok');
      },
    },
  ];

  createPlayerAH(host, steps, { dwell: 3.0 });
}
