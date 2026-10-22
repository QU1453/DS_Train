/**
 * lesson.js —— 单节课页面：讲义正文 + 3D 演示 + 选择题 + 代码大题 + 笔记。
 *
 * 数据来源：
 *   bridge.lesson(chapter, lessonId) → { meta, content(HTML 字符串), quiz:{choice,code} }
 *   bridge.lessonState(lessonId)     → { choices, drafts, note }
 *
 * 讲义 content.html 支持以下语义块（配合 theme.css）：
 *   <div class="blk def|key|warn|memo|exam|quote"><div class="blk__label">…</div>…</div>
 *   <table class="tbl">…</table>  <pre class="formula">…</pre>
 *   <div class="scene" data-scene="scene-name"></div>
 */
import { el, toast, debounce } from './util.js';
import { renderChoices } from './quiz.js';

export async function renderLesson(page, ctx, ls) {
  page.innerHTML = '';
  ctx.setCrumb(ls.chapter.toUpperCase(), `${ls.id}  ${ls.title}`, false);

  if (!ls.hasContent) {
    page.append(pendingLesson(ls, ctx));
    return;
  }

  let data;
  try {
    data = await ctx.api.lesson(ls.chapter, ls.id);
  } catch (err) {
    page.append(errorLesson(ls, err));
    return;
  }

  let prog = { choices: {}, drafts: {}, note: '' };
  try {
    const res = await ctx.api.lessonState(ls.id);
    prog = res.state || prog;
  } catch { /* 首次进入无记录，属正常 */ }

  const meta = data.meta || {};
  const quiz = data.quiz || { choice: [], code: [] };

  page.append(lessonHead(ls, meta));

  const contentWrap = el('div', { class: 'content', html: data.content || '' });
  page.append(contentWrap);
  mountScenes(contentWrap);
  mountAnims2D(contentWrap);
  mountAnimsAH(contentWrap);

  renderChoices(page, ctx, ls, quiz.choice, prog);
  await renderCode(page, ctx, ls, quiz.code, prog);

  page.append(noteBlock(ctx, ls, prog.note));
  page.append(lessonActions(ctx, ls));
}

/* ------------------------------------------------------------------ 头部 */

function lessonHead(ls, meta) {
  const bits = [];
  if (meta.difficulty) bits.push(['难度', meta.difficulty]);
  if (meta.minutes) bits.push(['建议时长', `${meta.minutes} 分钟`]);
  if (meta.exam) bits.push(['考点', meta.exam]);
  return el('header', { class: 'lesson-head' }, [
    el('div', { class: 'lesson-head__no', text: `第 ${ls.order} 节 · ${ls.id}` }),
    el('h1', { class: 'lesson-head__title', text: ls.title }),
    el(
      'div',
      { class: 'lesson-head__meta' },
      [
        el('span', { text: ls.chapterTitle || ls.chapter }),
        ...(ls.tags || []).map((t) => el('span', { class: 'tag', text: t })),
        ...bits.map(([k, v]) => el('span', { text: `${k}：${v}` })),
      ]
    ),
  ]);
}

/* ------------------------------------------------------------ 3D 场景挂载 */

async function mountScenes(root) {
  const nodes = [...root.querySelectorAll('.scene[data-scene]')];
  if (!nodes.length) return;

  let mod = null;
  try {
    mod = await import('./scenes/index.js');
  } catch { /* 场景模块尚未接入 */ }

  nodes.forEach((node) => {
    if (mod && typeof mod.mountScene === 'function') {
      Promise.resolve(mod.mountScene(node, node.dataset.scene)).catch(() => sceneFallback(node));
    } else {
      sceneFallback(node);
    }
  });
}

function sceneFallback(node) {
  if (node.querySelector('.scene__fallback')) return;
  node.append(
    el('div', {
      class: 'scene__fallback',
      text: '3D 演示尚未接入（或当前环境不支持 WebGL）。',
    })
  );
}

/* ---------------------------------------------------------- 2D 动画挂载 */

async function mountAnims2D(root) {
  const nodes = [...root.querySelectorAll('.anim2d[data-anim]')];
  if (!nodes.length) return;

  let mod = null;
  try {
    mod = await import('./scenes2d/index.js');
  } catch { /* 2D 模块尚未接入 */ }

  nodes.forEach((node) => {
    if (mod && typeof mod.mountAnim2D === 'function') {
      Promise.resolve(mod.mountAnim2D(node, node.dataset.anim)).catch(() => anim2dFallback(node));
    } else {
      anim2dFallback(node);
    }
  });
}

function anim2dFallback(node) {
  if (node.querySelector('.scene__fallback')) return;
  node.append(el('div', { class: 'scene__fallback', text: '二维动画尚未接入。' }));
}

/* -------------------------------------------------------- HTML 动画挂载 */

async function mountAnimsAH(root) {
  const nodes = [...root.querySelectorAll('.anim2d[data-anim-html]')];
  if (!nodes.length) return;

  let mod = null;
  try {
    mod = await import('./animhtml/index.js');
  } catch { /* HTML 动画模块尚未接入 */ }

  nodes.forEach((node) => {
    if (mod && typeof mod.mountAnimAH === 'function') {
      Promise.resolve(mod.mountAnimAH(node, node.dataset.animHtml)).catch(() => anim2dFallback(node));
    } else {
      anim2dFallback(node);
    }
  });
}

/* ------------------------------------------------------------ 代码大题区 */

async function renderCode(page, ctx, ls, codeItems, prog) {
  const items = Array.isArray(codeItems) ? codeItems : [];
  if (!items.length) return;

  let mod = null;
  try {
    mod = await import('./editor.js');
  } catch { /* 编辑器模块尚未接入 */ }

  if (mod && typeof mod.renderCodeProblems === 'function') {
    await mod.renderCodeProblems(page, ctx, ls, items, prog);
    return;
  }

  page.append(
    el('section', { class: 'section-head' }, [
      el('h2', { class: 'section-head__title', text: '代码大题' }),
      el('div', { class: 'section-head__line' }),
      el('span', { class: 'section-head__note', text: `${items.length} 题` }),
    ])
  );
  page.append(
    el('div', { class: 'q' }, [
      el('div', { class: 'hint', text: '代码编辑器与沙箱判题模块尚未接入，下一阶段完成。' }),
    ])
  );
}

/* ------------------------------------------------------------------ 笔记 */

function noteBlock(ctx, ls, initial) {
  const area = el('textarea', {
    class: 'note-area',
    placeholder: '写点笔记：易错点、自己的总结、口诀……（停止输入后自动保存）',
  });
  area.value = initial || '';

  const status = el('span', { class: 'hint', text: '未修改' });
  const save = debounce(async () => {
    try {
      await ctx.api.saveNote(ls.id, area.value);
      status.textContent = '已保存 ' + new Date().toLocaleTimeString();
    } catch (err) {
      status.textContent = '保存失败';
      toast('笔记保存失败：' + err.message, 'err');
    }
  }, 700);

  area.addEventListener('input', () => {
    status.textContent = '编辑中…';
    save();
  });

  return el('section', {}, [
    el('div', { class: 'section-head' }, [
      el('h2', { class: 'section-head__title', text: '我的笔记' }),
      el('div', { class: 'section-head__line' }),
      status,
    ]),
    area,
  ]);
}

/* ------------------------------------------------------------ 课节操作行 */

function lessonActions(ctx, ls) {
  const doneBtn = el('button', { class: 'btn btn--primary', text: '标记本节完成' });
  doneBtn.addEventListener('click', async () => {
    try {
      await ctx.api.markDone(ls.id);
      await ctx.refreshProgress();
      toast('已标记完成：' + ls.id, 'ok');
    } catch (err) {
      toast('操作失败：' + err.message, 'err');
    }
  });

  const resetBtn = el('button', { class: 'btn btn--ghost', text: '重置本节记录' });
  resetBtn.addEventListener('click', async () => {
    try {
      await ctx.api.resetLesson(ls.id);
      await ctx.refreshProgress();
      toast('已重置：' + ls.id, 'ok');
      await ctx.rerender();
    } catch (err) {
      toast('重置失败：' + err.message, 'err');
    }
  });

  return el('section', { style: 'margin-top:40px' }, [
    el('div', { class: 'section-head' }, [
      el('h2', { class: 'section-head__title', text: '收尾' }),
      el('div', { class: 'section-head__line' }),
    ]),
    el('div', { class: 'row' }, [doneBtn, resetBtn]),
  ]);
}

/* ------------------------------------------------------------ 占位 / 错误 */

function pendingLesson(ls, ctx) {
  return el('div', {}, [
    lessonHead(ls, {}),
    el('div', { class: 'empty-state' }, [
      el('div', { class: 'empty-state__glyph', text: '[ // ]' }),
      el('div', { class: 'empty-state__title', text: '本节讲义与练习尚未编写' }),
      el('div', {
        class: 'empty-state__text',
        text:
          '目录中已列出该课次，内容将按章节顺序逐节补齐。' +
          '补齐后本节会自动出现讲义、选择题与代码大题。',
      }),
      el('div', { class: 'row', style: 'justify-content:center;margin-top:20px' }, [
        el('button', {
          class: 'btn',
          text: '← 返回课程总目录',
          onclick: () => ctx.navigate('#/'),
        }),
      ]),
    ]),
  ]);
}

function errorLesson(ls, err) {
  return el('div', {}, [
    lessonHead(ls, {}),
    el('div', { class: 'empty-state' }, [
      el('div', { class: 'empty-state__glyph', text: '[ ! ]' }),
      el('div', { class: 'empty-state__title', text: '读取课节失败' }),
      el('div', { class: 'empty-state__text', text: String((err && err.message) || err) }),
    ]),
  ]);
}
