/**
 * bf-vs-kmp.js —— 4.3 第 8 节：BF 与 KMP 并排计分（二维演示）
 * 契约：<div class="anim2d" data-anim="bf-vs-kmp"></div>
 *
 * 数据与 4.2/4.3 的例题严格一致：S = "ababcabcacbab"、T = "abcac"
 *   BF  6 趟：3 + 1 + 5 + 1 + 1 + 5 = 16 次比较
 *   KMP 3 趟：3 + 5 + 4       = 12 次比较
 *
 * 设计意图：一格 = 一次字符比较。左边 BF 铺满 16 格，右边 KMP 只有 12 格，
 * 少掉的那 4 格、连同「起点 1 / 3 / 4 这三趟根本没出现」一眼就看得到。
 */
import { Host2D, createPlayer2d, txt, svgEl } from './_runtime.js';

/* ok = 连续对上的格数；bad = 末尾是否再崩一格 */
const BF = [
  { start: 0, ok: 2, bad: true },
  { start: 1, ok: 0, bad: true },
  { start: 2, ok: 4, bad: true },
  { start: 3, ok: 0, bad: true },
  { start: 4, ok: 0, bad: true },
  { start: 5, ok: 5, bad: false },
];

const KMP = [
  { start: 0, ok: 2, bad: true },
  { start: 2, ok: 4, bad: true },
  { start: 5, ok: 4, bad: false },
];

const LX_BF = 34;
const CX_BF = 118;
const LX_KM = 532;
const CX_KM = 618;
const Y0 = 58;
const PITCH = 35;
const SH = 26;
const SW = 36;
const SG = 10;

const C_OKF = '#EAF6F3';
const C_BADF = '#FCECEA';

export async function mount(node) {
  const host = new Host2D(node, { label: 'BF vs KMP · 一次比较一格' });
  const p = host.p;
  const g = host.stage;

  host.hint('一格 = 一次字符比较<br>绿 = 对上，红 = 崩掉');

  host.code([
    'while (i < n && j < m) {',
    '    if (S[i] == T[j]) { ++i; ++j; }   // 相同：两个指针都前进',
    '    else {',
    '        // BF：i 回退，已匹配的全部作废',
    '        i = i - j + 1;   j = 0;',
    '        // KMP：i 钉死不动，只查表让 j 后退',
    '        j = next[j];',
    '    }',
    '}',
  ], { title: '同一个 while，两条 else 分支' });

  /* ---------------- 两侧表头 ---------------- */
  txt(g, 'BF 朴素匹配', { x: LX_BF, y: 34, size: 13, fill: p.text1, anchor: 'start', weight: 700 });
  const hb = txt(g, '已比 0 次', { x: LX_BF + 104, y: 34, size: 11, fill: p.text3, anchor: 'start' });
  txt(g, '6 趟', { x: LX_BF + 196, y: 34, size: 11, fill: p.text3, anchor: 'start' });

  txt(g, 'KMP', { x: LX_KM, y: 34, size: 13, fill: p.accent, anchor: 'start', weight: 700 });
  const hk = txt(g, '已比 0 次', { x: LX_KM + 44, y: 34, size: 11, fill: p.text3, anchor: 'start' });
  txt(g, '3 趟', { x: LX_KM + 136, y: 34, size: 11, fill: p.text3, anchor: 'start' });

  /* 中缝 */
  svgEl('line', {
    x1: 512, y1: 22, x2: 512, y2: 262,
    stroke: p.line2, 'stroke-width': 1, 'stroke-dasharray': '4 5',
  }, g);

  /* 两个可重绘的层 */
  const bfLayer = svgEl('g', {}, g);
  const kmLayer = svgEl('g', {}, g);

  /* 底部一句话结论 */
  const pEnd = txt(g, '', { x: 480, y: 300, size: 12.5, fill: p.text2, mono: false });

  /* ---------------- 渲染 ---------------- */

  function drawRows(layer, list, lx, cx, upto, animIdx) {
    while (layer.firstChild) layer.firstChild.remove();
    let total = 0;
    for (let k = 0; k <= upto; k++) {
      const ps = list[k];
      const y = Y0 + k * PITCH;
      const n = ps.ok + (ps.bad ? 1 : 0);
      total += n;

      txt(layer, `第${k + 1}趟 起点${ps.start}`, {
        x: lx, y: y + SH / 2, size: 10.5, fill: p.text2, anchor: 'start',
      });

      for (let q = 0; q < n; q++) {
        const isBad = ps.bad && q === n - 1;
        const sq = svgEl('rect', {
          x: cx + q * (SW + SG), y, width: SW, height: SH, rx: 4,
          fill: isBad ? C_BADF : C_OKF,
          stroke: isBad ? p.err : p.ok,
          'stroke-width': 1.4,
          opacity: 0,
        }, layer);
        if (animIdx === k) {
          // 逐格 staggered 亮起：让"比较次数"这件事被一格格数出来
          host.tween(0, 1, 0.2, (u) => sq.setAttribute('opacity', u), {
            delay: 0.1 + q * 0.085,
          });
        } else {
          sq.setAttribute('opacity', 1);
        }
      }

      txt(layer, `${n} 次`, {
        x: cx + n * (SW + SG) + 5, y: y + SH / 2, size: 10, fill: p.text3, anchor: 'start',
      });
    }
    return total;
  }

  function show(bfUpto, kmUpto) {
    host.clearTweens();
    const bt = drawRows(bfLayer, BF, LX_BF, CX_BF, bfUpto, bfUpto);
    const kt = drawRows(kmLayer, KMP, LX_KM, CX_KM, kmUpto, kmUpto);
    hb.textContent = `已比 ${bt} 次`;
    hk.textContent = `已比 ${kt} 次`;
  }

  /* ---------------- 分步脚本 ---------------- */
  const L_BF = [0, 1, 4];
  const L_KM = [0, 1, 6];

  const STEPS = [
    {
      cap: '两条赛道，同一组数据。左边 BF 一路试到第 6 趟，右边 KMP 只走 3 趟。<strong>每一小格就是一次字符比较</strong>：绿的是对上、红的是崩掉，红的后面那一趟就白费了。',
      line: [0],
      enter() {
        show(-1, -1);
        pEnd.textContent = '';
      },
    },
    {
      cap: 'BF 第 1 趟：起点 0 连中 <code>"ab"</code> 两格，第 3 格 <code>s[2]='a'</code> 撞上 <code>t[2]='c'</code>。3 次比较换来 2 个确认字符 —— 而它一失配就把这 2 个扔了。',
      line: L_BF,
      enter() {
        show(0, -1);
        pEnd.textContent = 'BF 的毛病：拿到手的确认字符，失配就清零';
      },
    },
    {
      cap: 'BF 第 2 趟：起点 1 的第一格就崩，<strong>整整一趟只用了 1 次比较</strong>。它一开始就知道 <code>s[1]='b' ≠ 'a'</code>，可它还是去试了。',
      line: L_BF,
      enter() {
        show(1, -1);
        pEnd.textContent = '起点 1 这趟，信息量本来就是 0';
      },
    },
    {
      cap: 'BF 第 3 趟：起点 2 一口气连中 <code>"abca"</code> 四格，第 5 格崩。5 次比较、4 个确认字符 —— <strong>比第 1 趟手里的牌多得多，可它照样全扔</strong>。',
      line: L_BF,
      enter() {
        show(2, -1);
        pEnd.textContent = '确认了 4 个字符，然后丢掉 —— 这就是 BF 的病根';
      },
    },
    {
      cap: 'BF 第 4 趟：起点 3，<code>s[3]=\'b\'</code> 对 <code>\'a\'</code>，1 次。这一趟的信息，上一趟早就白送过它了。',
      line: L_BF,
      enter() {
        show(3, -1);
        pEnd.textContent = '起点 3、4 这两趟，KMP 里压根不存在';
      },
    },
    {
      cap: 'BF 第 5 趟：起点 4，<code>s[4]=\'c\'</code> 对 <code>\'a\'</code>，1 次。左边已经堆了 11 格，右边还空着 —— 而它们本可以用同样 5 格走完。',
      line: L_BF,
      enter() {
        show(4, -1);
        pEnd.textContent = 'BF 已经花了 11 次，KMP 一次还没开始';
      },
    },
    {
      cap: 'BF 第 6 趟：起点 5，5 格全绿，命中。<strong>6 趟、16 次比较</strong>收工。数一数那些红格，有 3 趟完全是空跑。',
      line: L_BF,
      enter() {
        show(5, -1);
        pEnd.textContent = 'BF 交卷：6 趟 · 16 次比较';
      },
    },
    {
      cap: '换成 KMP，还是从起点 0 起步：同样 3 次后失配。区别在这一步 —— <code>next[2] = 0</code> 让它<strong>直接滑到起点 2</strong>，起点 1 那一趟被整趟跳过。',
      line: L_KM,
      enter() {
        show(5, 0);
        pEnd.textContent = 'KMP 第 1 趟省下的，正是 BF 第 2 趟那 1 格';
      },
    },
    {
      cap: 'KMP 第 2 趟：起点 2，5 格连中 <code>"abca"</code> 后崩在 <code>s[6]</code>。<code>next[4] = 1</code> —— 开头那个 <code>a</code> 能复用，于是<strong>起点 3、4 一起被跳过</strong>。',
      line: L_KM,
      enter() {
        show(5, 1);
        pEnd.textContent = 'KMP 第 2 趟，一口气跳过两个起点';
      },
    },
    {
      cap: 'KMP 第 3 趟：起点 5，因为 <code>j</code> 从 1 起步（<code>t[0]</code> 已默认对上），只要 <strong>4 格</strong>就命中。3 趟、12 次收工。',
      line: L_KM,
      enter() {
        show(5, 2);
        pEnd.textContent = 'KMP 交卷：3 趟 · 12 次比较';
      },
    },
    {
      cap: '<strong>16 比 12</strong>：少 4 次比较、少 3 趟整排重摆。这还只是 13 个字符的玩具串 —— 串越长、重复前缀越多，右边那条会短得越明显。',
      line: [0, 1],
      enter() {
        show(5, 2);
        pEnd.textContent = '省下的 4 格，全是「注定失败」的尝试';
      },
    },
  ];

  createPlayer2d(host, STEPS, { dwell: 3.2 });
}
