/**
 * editor.js —— 代码大题：CodeMirror 5 编辑器 + 参考答案页签 + 自动保存 + 一键判题。
 *
 * 题目结构（`lessons/<chapter>/<lesson>/quiz.json` → `code[]`）：
 *   {
 *     "id": "c1",
 *     "title": "单链表就地逆置",
 *     "prompt": "题干（可含 HTML）",
 *     "cpp_reference": "C++ 参考答案（只读展示，可直接运行）",
 *     "pseudo_reference": "思路伪代码（可选，只读展示）",
 *     "starter_cpp": "C++ 起始代码（作答起点）",
 *     "judge_problem_id": "list-reverse",   // 对应 app/judge/problems/<id>/spec.json
 *     "hints": ["提示 1", "提示 2"]
 *   }
 *
 * 作答语言一律为 **C++**：判题子进程用 g++ 编译学生代码，再把每个用例的
 * stdin 喂进去、比对 stdout。草稿按 `lessonId / problemId / 'cpp'` 存进
 * SQLite，停止输入 700ms 自动保存。
 */
import { el, toast, debounce } from './util.js';
import { createJudgeView } from './judge_panel.js';
import { mountExplainAnim } from './quiz.js';

const LANG_CPP = 'cpp';
const MODE_CPP = 'text/x-c++src';

const STARTER_CPP = [
  '#include <bits/stdc++.h>',
  'using namespace std;',
  '',
  'int main() {',
  '    // 在这里作答：从标准输入读入数据，把结果输出到标准输出',
  '    ',
  '    return 0;',
  '}',
  '',
].join('\n');

export async function renderCodeProblems(page, ctx, ls, items, prog) {
  const list = Array.isArray(items) ? items : [];
  if (!list.length) return;

  page.append(
    el('section', { class: 'section-head' }, [
      el('h2', { class: 'section-head__title', text: '代码大题' }),
      el('div', { class: 'section-head__line' }),
      el('span', { class: 'section-head__note', text: `${list.length} 题 · C++ 作答 · 自动保存` }),
    ])
  );

  const drafts = (prog && prog.drafts) || {};
  list.forEach((item, index) => {
    page.append(problemCard(ctx, ls, item, index, drafts));
  });
}

/* --------------------------------------------------------------- 单题卡片 */

function problemCard(ctx, ls, item, index, drafts) {
  const problemId = item.judge_problem_id || item.id || `p${index + 1}`;
  const hasJudge = !!item.judge_problem_id;

  const savedDraft = pickDraft(drafts, problemId, LANG_CPP);
  const starter = str(item.starter_cpp) || STARTER_CPP;
  const initial = savedDraft !== null ? savedDraft : starter;

  const card = el('article', { class: 'codeproblem' });

  /* --- 头部 --- */
  const judgeBadge = el('span', {
    class: 'badge-judge' + (hasJudge ? '' : ' is-nolive'),
    text: hasJudge ? '可运行判题' : '仅参考答案',
  });
  card.append(
    el('div', { class: 'prob-head' }, [
      el('span', { class: 'prob-head__no', text: `代码题 ${index + 1}` }),
      el('h3', { class: 'prob-head__title', text: item.title || problemId }),
      judgeBadge,
    ])
  );

  if (item.prompt) {
    card.append(el('div', { class: 'prob-body', html: item.prompt }));
  }

  /* --- 解答动画（可选）：与参考答案同步步进 --- */
  if (item.anim) {
    const animBox = el('div', { class: 'explain__anim' });
    card.append(
      el('div', { class: 'prob-anim' }, [
        el('div', { class: 'explain__tag', text: '解答动画 · 每步对应一行代码' }),
        animBox,
      ])
    );
    mountExplainAnim(animBox, item.anim);
  }

  /* --- 页签 --- */
  const tabs = el('div', { class: 'tabs' });
  const panes = el('div', { class: 'editor-host' });
  const tabDefs = [];

  if (item.pseudo_reference) {
    tabDefs.push({
      key: 'pseudo',
      label: '思路伪代码',
      mode: MODE_CPP,
      value: str(item.pseudo_reference),
      readOnly: true,
    });
  }
  if (item.cpp_reference) {
    tabDefs.push({
      key: 'cppref',
      label: 'C++ 参考',
      mode: MODE_CPP,
      value: str(item.cpp_reference),
      readOnly: true,
    });
  }
  tabDefs.push({ key: 'cpp', label: 'C++ 作答', mode: MODE_CPP, value: initial, readOnly: false, primary: true });

  const editors = {};
  const tabNodes = {};
  let activeKey = 'cpp';

  tabDefs.forEach((def) => {
    const dot = el('span', { class: 'tab__dot' });
    const btn = el('button', { class: 'tab', type: 'button' }, [def.label, dot]);
    btn.addEventListener('click', () => activate(def.key));
    tabNodes[def.key] = { btn, dot };
    tabs.append(btn);

    const pane = el('div', { class: 'pane' });
    pane.dataset.key = def.key;
    editors[def.key] = makeEditor(pane, def);
    panes.append(pane);
  });

  function activate(key) {
    activeKey = editors[key] ? key : activeKey;
    Object.entries(tabNodes).forEach(([k, n]) => {
      n.btn.classList.toggle('is-active', k === activeKey);
    });
    [...panes.children].forEach((p) => {
      p.classList.toggle('is-active', p.dataset.key === activeKey);
    });
    const ed = editors[activeKey];
    if (ed && typeof ed.refresh === 'function') ed.refresh();
  }

  card.append(tabs, panes);

  /* --- 操作条 --- */
  const runBtn = el('button', { class: 'btn btn--run', type: 'button', text: '▶ 运行判题' });
  const stopBtn = el('button', { class: 'btn btn--stop', type: 'button', text: '■ 停止', hidden: true });
  const resetBtn = el('button', { class: 'btn btn--ghost', type: 'button', text: '重置为初始代码' });
  const saveState = el('span', { class: 'save-state', text: savedDraft !== null ? '已恢复草稿' : '尚未修改' });
  const spacer = el('div', { class: 'code-actions__spacer' });

  if (!hasJudge) {
    runBtn.disabled = true;
    runBtn.title = '本题暂无自动判题';
  }

  card.append(
    el('div', { class: 'code-actions' }, [runBtn, stopBtn, resetBtn, spacer, saveState])
  );

  /* --- 提示 --- */
  if (Array.isArray(item.hints) && item.hints.length) {
    card.append(hintsBlock(item.hints));
  }

  /* --- 判题面板 --- */
  /* 停止兜底计时器：后端信号若迟迟不到，本地也要恢复按钮态，绝不让界面卡住。 */
  let stopGuard = 0;
  const clearStopGuard = () => {
    if (stopGuard) {
      clearTimeout(stopGuard);
      stopGuard = 0;
    }
  };

  const judge = createJudgeView({
    onSettled: () => {
      clearStopGuard();
      runBtn.disabled = !hasJudge;
      stopBtn.hidden = true;
      stopBtn.disabled = false;
      stopBtn.textContent = '■ 停止';
      ctx.refreshProgress && ctx.refreshProgress();
    },
  });
  card.append(judge.node);

  const cppEditor = editors.cpp;

  /* ---------------------------------------------------------- 自动保存 */
  const persist = async (quiet) => {
    try {
      await ctx.api.saveDraft(ls.id, problemId, LANG_CPP, cppEditor.getValue());
      saveState.textContent = '已保存 ' + new Date().toLocaleTimeString();
    } catch (err) {
      saveState.textContent = '保存失败';
      if (!quiet) toast('草稿保存失败：' + (err.message || err), 'err');
    }
  };
  const autoSave = debounce(() => persist(true), 700);

  cppEditor.on('change', () => {
    saveState.textContent = '编辑中…';
    tabNodes.cpp.dot.classList.add('is-on');
    autoSave();
  });
  if (savedDraft !== null) tabNodes.cpp.dot.classList.add('is-on');

  /* ---------------------------------------------------------- 动作绑定 */
  resetBtn.addEventListener('click', () => {
    cppEditor.setValue(starter);
    persist(true);
    saveState.textContent = '已重置为初始代码';
    toast('已重置为初始代码', 'ok');
  });

  runBtn.addEventListener('click', async () => {
    const code = cppEditor.getValue();
    await persist(true);
    clearStopGuard();
    judge.begin();
    runBtn.disabled = true;
    stopBtn.hidden = false;
    stopBtn.disabled = false;
    stopBtn.textContent = '■ 停止';
    activate('cpp');
    try {
      const res = await ctx.api.judgeRun(ls.id, problemId, code);
      if (res && res.ok === false) throw new Error(res.error || '判题启动失败');
    } catch (err) {
      judge.fail((err && err.message) || String(err));
      runBtn.disabled = !hasJudge;
      stopBtn.hidden = true;
      toast('判题失败：' + ((err && err.message) || err), 'err');
    }
  });

  stopBtn.addEventListener('click', async () => {
    if (stopBtn.disabled) return;
    stopBtn.disabled = true;
    stopBtn.textContent = '■ 正在停止…';
    // 本地兜底：无论后端信号是否及时送达，0.9s 内必定收尾并恢复按钮。
    clearStopGuard();
    stopGuard = setTimeout(() => {
      stopGuard = 0;
      judge.stopped('已停止判题。');
    }, 900);
    try {
      await ctx.api.judgeCancel();
    } catch { /* 忽略：兜底计时器仍会收尾 */ }
  });

  activate('cpp');
  return card;
}

/* --------------------------------------------------------------- 组件件 */

/** 统一的编辑器接口（CodeMirror 或降级 textarea）。 */
function makeEditor(host, def) {
  if (typeof window.CodeMirror !== 'function') {
    const ta = el('textarea', { class: 'cm-fallback' });
    ta.value = def.value;
    ta.readOnly = !!def.readOnly;
    host.append(ta);
    return {
      getValue: () => ta.value,
      setValue: (v) => { ta.value = v; },
      refresh: () => {},
      focus: () => ta.focus(),
      on: (ev, fn) => ta.addEventListener(ev, fn),
    };
  }

  const cm = window.CodeMirror(host, {
    value: def.value,
    mode: def.mode,
    theme: 'osdark',
    lineNumbers: true,
    lineWrapping: false,
    readOnly: def.readOnly ? 'nocursor' : false,
    matchBrackets: true,
    autoCloseBrackets: !def.readOnly,
    styleActiveLine: !def.readOnly,
    indentUnit: 4,
    tabSize: 4,
    indentWithTabs: false,
    viewportMargin: Infinity,
  });

  return {
    getValue: () => cm.getValue(),
    setValue: (v) => cm.setValue(v),
    refresh: () => cm.refresh(),
    focus: () => cm.focus(),
    on: (ev, fn) => cm.on(ev, fn),
  };
}

function hintsBlock(hints) {
  const list = el('ul', { class: 'hints__list', hidden: true });
  hints.forEach((h) => list.append(el('li', { html: str(h) })));
  const toggle = el('button', { class: 'hints__toggle', type: 'button', text: '▸ 查看提示（' + hints.length + '）' });
  toggle.addEventListener('click', () => {
    const open = list.hidden;
    list.hidden = !open;
    toggle.textContent = (open ? '▾ 收起提示' : '▸ 查看提示') + '（' + hints.length + '）';
  });
  return el('div', { class: 'hints' }, [toggle, list]);
}

/* --------------------------------------------------------------- 小工具 */

function str(v) {
  return v === null || v === undefined ? '' : String(v);
}

function pickDraft(drafts, problemId, lang) {
  const entry = drafts && drafts[problemId];
  if (!entry) return null;
  if (typeof entry === 'string') return entry;
  if (typeof entry === 'object' && typeof entry[lang] === 'string') return entry[lang];
  return null;
}
