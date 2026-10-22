/**
 * HTML 版二维动画注册表（DOM + Web Animations API）
 * content.html 里的 <div class="anim2d" data-anim-html="名称"></div>
 * 由 lesson.js 调用 mountAnimAH 挂载。
 *
 * 与 scenes2d/index.js 并存：那个是 SVG 版（data-anim），这个是 DOM 版（data-anim-html），
 * 用不同属性分流，互不干扰，回滚只需改回 data-anim。
 */

const ANIMS = {
  // ch04 串 · KMP
  'kmp-questions': () => import('./kmp-questions.js'),
  'kmp-slide': () => import('./kmp-slide.js'),
  'kmp-next': () => import('./kmp-next.js'),
  'kmp-cost': () => import('./kmp-cost.js'),
  // ch05 树与二叉树 · 哈夫曼
  'huffman-wpl': () => import('./huffman-wpl.js'),
  'huffman-prop': () => import('./huffman-prop.js'),
  'huffman-kary': () => import('./huffman-kary.js'),
};

const mounted = new WeakSet();

export async function mountAnimAH(node, name) {
  if (!node || mounted.has(node)) return;
  mounted.add(node);

  const loader = ANIMS[name];
  if (!loader) {
    fallback(node, `未注册的 HTML 动画：${name}`);
    return;
  }
  try {
    const mod = await loader();
    await mod.mount(node);
  } catch (err) {
    fallback(node, 'HTML 动画加载失败：' + ((err && err.message) || err));
  }
}

function fallback(node, msg) {
  const d = document.createElement('div');
  d.className = 'scene__fallback';
  d.textContent = msg;
  node.append(d);
}
