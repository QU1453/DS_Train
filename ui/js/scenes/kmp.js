/**
 * 3D 演示：朴素模式匹配（BF）与 KMP 的对照（第 4.2 / 4.3 节）
 *
 * 上排是主串 S，下排是模式 T。每次比较用光柱把两个字符连起来：
 *   BF  —— 失配后 i 回退到 i−j+1，模式整体右移 1 位，已匹配的前缀全部作废；
 *   KMP —— i 完全不回退，只把 j 改成 next[j]，模式一次可以右移好几位。
 * 下方按钮可随时切换两种算法，步数差异一目了然。
 */
import {
  THREE, SceneHost, grid, box, textSprite, dataCell,
  createPlayer, createTweener, glow, disposeGroup,
} from './_runtime.js';

// 与课件一致的主串 / 模式：S = "ababcabcacbab"，T = "abcac"
const S = 'ababcabcacbab';
const T = 'abcac';
// next 函数（0 基，next[0] = -1）：t[0..j-1] 的最长相同前后缀长度
const NEXT = [-1, 0, 0, 0, 1];

// 代码步进面板：两份实现，切换模式时整块替换（行号 0 起，供 step.line 引用）
const CODE_BF = [
  '// BF 朴素匹配：失配就回退 i',
  'int indexOf(char* S, char* T) {',
  '    int i = 0, j = 0;',
  '    int n = strlen(S), m = strlen(T);',
  '    while (i < n && j < m) {',
  '        if (S[i] == T[j]) {',
  '            ++i; ++j;         // 相等：都后移',
  '        } else {',
  '            i = i - j + 1;    // 失配：i 回退',
  '            j = 0;            //       j 归零',
  '        }',
  '    }',
  '    if (j >= m) return i - m;',
  '    return -1;',
  '}',
];

const CODE_KMP = [
  '// KMP：i 不回退，失配只改 j',
  'int indexOf(char* S, char* T, int* next) {',
  '    int i = 0, j = 0;',
  '    int n = strlen(S), m = strlen(T);',
  '    while (i < n && j < m) {',
  '        if (j < 0 || S[i] == T[j]) {',
  '            ++i; ++j;         // 相等：都后移',
  '        } else {',
  '            j = next[j];      // 失配：j 跳表',
  '        }',
  '    }',
  '    if (j >= m) return i - m;',
  '    return -1;',
  '}',
];

const SP = 0.88;
const SX0 = -5.28;
const SY = 2.82;
const TY = 1.42;
const CW = 0.8;

const C_BASE = 0xDCE6F1;
const C_DIM = 0xEDF1F6;
const C_OK = 0x9FE0B8;
const C_BAD = 0xF3B4B1;
const C_CUR = 0xFFC98A;

/* ---------------------------------------------------------- 步骤生成 */

function simulate(mode) {
  const kmp = mode === 'kmp';
  const out = [];
  let shift = 0;
  let j = 0;
  let pass = 1;
  out.push({
    cap: kmp
      ? 'KMP 只有一条铁律：<b>主串指针 i 永不回退</b>。失配时 i 纹丝不动，只把 j 换成 next[j] —— 模式一次能右移好几格。先看下方那排 next 数组，它就是"能滑多远"的答案本。'
      : 'BF（朴素匹配）的规矩很笨但很直白：双指针 i、j 一路比，一旦失配就把 <b>i 拽回 i−j+1</b>、j 归 0，从下一个起点<b>重头再认一遍</b>。',
    shift: 0, j: -1, mark: 'init', line: [2, 3],
  });
  let guard = 0;
  while (shift + j < S.length && guard++ < 200) {
    const si = shift + j;
    if (S[si] === T[j]) {
      out.push({
        cap: `第 ${pass} 趟 · S[${si}] 与 T[${j}] 都是 '${S[si]}'。这一格从"待验证"变成"已确知"——<b>确认前缀从 ${j} 个字符长到 ${j + 1} 个</b>。后面失配时能复用的，全靠现在攒下的这一段。`,
        shift, j, mark: 'ok', line: [5, 6],
      });
      j++;
      if (j === T.length) {
        out.push({
          cap: `第 ${pass} 趟 · <b>命中</b>！模式在 S[${shift}..${shift + T.length - 1}] 上一字不差，返回起点 <b>${shift}</b>。`
            + (kmp
              ? `整段 i 从 0 走到 ${shift + T.length}，<b>一次都没回头</b>。<br>当前走的是 KMP 分支，按 ◀ 切回 BF 看看它多绕多少路。`
              : `BF 一路换了 <b>${pass}</b> 趟才走到这里 —— 前面每一趟都把已对上的字符全扔了。`),
          shift, j: T.length - 1, mark: 'done', line: kmp ? 11 : 12,
        });
        break;
      }
    } else if (kmp) {
      const nj = NEXT[j];
      if (nj < 0) {
        out.push({
          cap: `第 ${pass} 趟 · 连第一格都崩：S[${si}] = '${S[si]}'，T[0] 要的却是 '${T[0]}'。<code>next[0] = −1</code> 不是"滑 0 格"而是<b>哨兵</b>：这一位彻底放弃，模式和 j 一起归零，从 S[${si + 1}] 重新起头。`,
          shift, j, mark: 'fail', line: [5, 8],
        });
        shift += 1; j = 0; pass++;
      } else {
        out.push({
          cap: `第 ${pass} 趟 · 撞在 j = ${j}：S[${si}] = '${S[si]}'，T[${j}] 却要 '${T[j]}'。翻表 <code>next[${j}] = ${nj}</code> —— 开头 "${T.slice(0, nj)}" 与结尾 "${T.slice(j - nj, j)}" 长得一模一样，于是把这两段<b>原地对调</b>：模式整排右移 <b>${j - nj}</b> 位，起点 ${shift} → ${shift + j - nj}，而 i 稳稳停在 ${si} 动都没动。`,
          shift, j, mark: 'fail', line: [7, 8],
        });
        shift += j - nj; j = nj; pass++;
      }
    } else {
      out.push({
        cap: j > 0
          ? `第 ${pass} 趟 · 撞在 j = ${j}：S[${si}] = '${S[si]}' ≠ T[${j}] = '${T[j]}'。刚刚辛苦对上的 ${j} 个字符<b>全部作废</b> —— i 从 ${si} 被拽回 ${shift + 1}，j 归 0，同一段主串要从头再认一遍。`
          : `第 ${pass} 趟 · 首字符就崩：S[${si}] = '${S[si]}' ≠ T[0] = '${T[0]}'。退无可退，只能整体右移一位，从 ${shift + 1} 号位重新开局。`,
        shift, j, mark: 'fail', line: [7, 8, 9],
      });
      shift += 1; j = 0; pass++;
    }
  }
  return out;
}

/* ---------------------------------------------------------- 场景挂载 */

export function mount(node) {
  const host = new SceneHost(node, {
    camPos: [0, 6.4, 12.4],
    target: [0, 2.0, 0],
    minDist: 9,
    maxDist: 30,
    label: 'PATTERN MATCHING · BF vs KMP',
  });
  const p = host.p;
  const tw = createTweener(host);
  host.scene.add(grid(22));

  /* ---------------- 主串 S ---------------- */
  const sCells = [...S].map((ch, i) => {
    const c = dataCell(ch, C_BASE, {
      w: CW, h: CW, d: 0.44, textHeight: 0.5,
      name: String(i), nameHeight: 0.4, nameColor: '#5A6577',
      pos: [SX0 + i * SP, SY, 0],
    });
    host.scene.add(c);
    return c;
  });
  const sTag = textSprite('主串 S', { height: 0.5, color: p.text2, weight: 700 });
  sTag.position.set(SX0 - 1.5, SY, 0);
  host.scene.add(sTag);
  const sLen = textSprite(`n = ${S.length}`, { height: 0.4, color: p.text3 });
  sLen.position.set(SX0 + S.length * SP + 0.1, SY, 0);
  host.scene.add(sLen);

  /* ---------------- 模式 T（整组平移） ---------------- */
  const tGroup = new THREE.Group();
  tGroup.position.set(SX0, TY, 0);
  host.scene.add(tGroup);
  const tCells = [...T].map((ch, j) => {
    const c = dataCell(ch, C_BASE, {
      w: CW, h: CW, d: 0.44, textHeight: 0.5,
      name: String(j), nameHeight: 0.4, nameColor: '#5A6577',
      pos: [j * SP, 0, 0],
    });
    tGroup.add(c);
    return c;
  });
  const tTag = textSprite('模式 T', { height: 0.5, color: p.text2, weight: 700 });
  tTag.position.set(SX0 - 1.5, TY, 0);
  host.scene.add(tTag);
  const tLen = textSprite(`m = ${T.length}`, { height: 0.4, color: p.text3 });
  tLen.position.set(SX0 + T.length * SP + 0.1, TY, 0);
  host.scene.add(tLen);

  /* ---------------- 比较光柱 ---------------- */
  const beam = box(0.07, SY - TY - CW, 0.07, 0xE4703F, { roughness: 0.4, emissive: 0xE4703F, emissiveIntensity: 0.5 });
  beam.visible = false;
  host.scene.add(beam);

  const verdict = textSprite('待比较', { height: 0.52, color: p.text2 });
  verdict.position.set(0, 4.35, 0);
  host.scene.add(verdict);

  const shiftTag = textSprite('偏移 = 0', { height: 0.46, color: p.text3 });
  shiftTag.position.set(0, 0.62, 0);
  host.scene.add(shiftTag);

  /* ---------------- next 数组行（仅 KMP 显示） ---------------- */
  const nextGroup = new THREE.Group();
  nextGroup.position.set(SX0, 0.0, 0);
  host.scene.add(nextGroup);
  const nCells = NEXT.map((v, j) => {
    const c = dataCell(String(v), 0xE3E9F2, {
      w: 0.72, h: 0.62, d: 0.34, textHeight: 0.4,
      name: 'j=' + j, nameHeight: 0.32, nameColor: '#5A6577',
      pos: [j * SP, 1.02, 0],
    });
    nextGroup.add(c);
    return c;
  });
  const nTag = textSprite('next[]', { height: 0.42, color: p.text3 });
  nTag.position.set(SX0 - 1.5, 1.02, 0);
  host.scene.add(nTag);

  /* ---------------- 渲染状态 ---------------- */
  let stepList = [];
  let player = null;
  let mode = 'bf';
  let applied = -1;

  function paint(step, animate) {
    sCells.forEach((c, i) => {
      c.face.material.color.setHex(C_BASE);
      c.face.material.emissiveIntensity = 0;
    });
    tCells.forEach((c) => {
      c.face.material.color.setHex(C_BASE);
      c.face.material.emissiveIntensity = 0;
    });
    nCells.forEach((c) => {
      c.face.material.color.setHex(0xE3E9F2);
      c.face.material.emissiveIntensity = 0;
    });
    beam.visible = false;

    const { shift, j, mark } = step;
    const tx = SX0 + shift * SP;
    if (animate) tw.to(tGroup.position, { x: tx }, 0.45);
    else tGroup.position.x = tx;
    shiftTag.setText(`模式起始下标 = ${shift}`);

    // 已匹配的前缀
    if (j > 0) {
      for (let k = 0; k < j; k++) {
        if (sCells[shift + k]) sCells[shift + k].face.material.color.setHex(C_OK);
        if (tCells[k]) tCells[k].face.material.color.setHex(C_OK);
      }
    }

    if (mark === 'ok') {
      if (sCells[shift + j]) sCells[shift + j].face.material.color.setHex(C_CUR);
      if (tCells[j]) tCells[j].face.material.color.setHex(C_CUR);
      verdict.setText(`S[${shift + j}] = T[${j}]  ✓ 相等`);
    } else if (mark === 'fail') {
      if (sCells[shift + j]) sCells[shift + j].face.material.color.setHex(C_BAD);
      if (tCells[j]) tCells[j].face.material.color.setHex(C_BAD);
      if (sCells[shift + j]) glow(sCells[shift + j].face, 0xE0575B, 0.55);
      if (tCells[j]) glow(tCells[j].face, 0xE0575B, 0.55);
      verdict.setText(`S[${shift + j}] ≠ T[${j}]  ✗ 失配`);
      if (mode === 'kmp' && j >= 0) {
        nCells.forEach((c, k) => {
          if (k === j) { c.face.material.color.setHex(C_CUR); glow(c.face, 0xFFB454, 0.55); }
        });
      }
      // 光柱指向失配位置
      beam.position.set(tx + j * SP, (SY + TY) / 2, 0);
      beam.visible = true;
      beam.material.color.setHex(0xE0575B);
    } else if (mark === 'done') {
      for (let k = 0; k < T.length; k++) {
        if (sCells[shift + k]) {
          sCells[shift + k].face.material.color.setHex(C_OK);
          glow(sCells[shift + k].face, 0x2E9E6B, 0.4);
        }
        if (tCells[k]) { tCells[k].face.material.color.setHex(C_OK); glow(tCells[k].face, 0x2E9E6B, 0.4); }
      }
      verdict.setText(`✓ 匹配成功，起始下标 = ${shift}`);
    } else {
      verdict.setText(mode === 'kmp' ? 'KMP：i 不回退，只改 j' : 'BF：失配即回退 i');
    }
    if (animate && mark === 'ok') {
      tw.to({ v: 0 }, { v: 1 }, 0.4);
    }
  }

  function setIndex(i) {
    if (i > applied) {
      for (let k = applied + 1; k <= i; k++) paint(stepList[k], k === i);
    } else if (i < applied) {
      tw.clear();
      for (let k = 0; k <= i; k++) paint(stepList[k], false);
    }
    applied = i;
  }

  /* ---------------- 模式切换 ---------------- */
  let modeBtns = [];
  function syncModeBtns() {
    modeBtns.forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle('is-active', on);
    });
  }

  function start(m) {
    mode = m;
    if (player) player.pause();
    stepList = simulate(m);
    applied = -1;
    tw.clear();
    nextGroup.visible = m === 'kmp';
    nTag.visible = m === 'kmp';
    // 切模式即换一份代码面板，行号与 simulate() 里的 step.line 一一对应
    host.code(m === 'kmp' ? CODE_KMP : CODE_BF, {
      title: m === 'kmp' ? 'KMP 匹配（i 不回退）' : 'BF 朴素匹配（i 回退）',
    });
    paint(stepList[0], false);
    player = createPlayer(host, stepList, { dwell: 2.2, onIndex: setIndex });
    attachModeBtns();
    syncModeBtns();
  }

  function attachModeBtns() {
    const bar = node.querySelector('.scene__bar');
    if (!bar) return;
    if (modeBtns.length) {
      modeBtns.forEach((b) => bar.prepend(b));
      return;
    }
    [['bf', 'BF 朴素'], ['kmp', 'KMP']].forEach(([m, label]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'scene__btn';
      b.textContent = label;
      b.dataset.mode = m;
      b.addEventListener('click', () => start(m));
      modeBtns.push(b);
    });
    modeBtns.slice().reverse().forEach((b) => bar.prepend(b));
  }

  host.hint('切到 <b>KMP</b> 看看少走几趟<br>光柱 = 当前比较的一对字符');
  // 默认模式：4.2 讲 BF、4.3 讲 KMP，由正文挂载点上的 data-mode 指定
  start(node.dataset.mode === 'kmp' ? 'kmp' : 'bf');
}
