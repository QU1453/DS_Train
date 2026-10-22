/**
 * 2D 动画注册表
 * content.html 里的 <div class="anim2d" data-anim="名称"></div> 由 lesson.js 调用 mountAnim2D 挂载。
 * 只用 SVG，不依赖 three.js，加载成本几乎为零。
 */

const ANIMS = {
  // ch01 绪论
  'ds-logic': () => import('./ds-logic.js'),
  'complexity-grow': () => import('./complexity-grow.js'),
  // ch02 线性表
  'list-compare': () => import('./list-compare.js'),
  'seq-insert-calc': () => import('./seq-insert-calc.js'),
  'linked-ptr': () => import('./linked-ptr.js'),
  // ch03 栈、队列和数组
  'pop-seq': () => import('./pop-seq.js'),
  'paren-match': () => import('./paren-match.js'),
  'base-convert': () => import('./base-convert.js'),
  'sym-matrix': () => import('./sym-matrix.js'),
  // ch04 串
  'string-basic': () => import('./string-basic.js'),
  'next-array': () => import('./next-array.js'),
  'kmp-slide': () => import('./kmp-slide.js'),
  'bf-vs-kmp': () => import('./bf-vs-kmp.js'),
  'getnext-trace': () => import('./getnext-trace.js'),
  // ch05 树与二叉树
  'bt-shapes': () => import('./bt-shapes.js'),
  'bt-prop': () => import('./bt-prop.js'),
  'bt-storage': () => import('./bt-storage.js'),
  'thread-tree': () => import('./thread-tree.js'),
  'tree-forest': () => import('./tree-forest.js'),
  'bst-ops': () => import('./bst-ops.js'),
  'avl-rotate': () => import('./avl-rotate.js'),
  'huffman-build': () => import('./huffman-build.js'),
  'huffman-code': () => import('./huffman-code.js'),
};

const mounted = new WeakSet();

export async function mountAnim2D(node, name) {
  if (!node || mounted.has(node)) return;
  mounted.add(node);

  const loader = ANIMS[name];
  if (!loader) {
    fallback(node, `未注册的 2D 演示：${name}`);
    return;
  }
  try {
    const mod = await loader();
    await mod.mount(node);
  } catch (err) {
    fallback(node, '2D 演示加载失败：' + ((err && err.message) || err));
  }
}

function fallback(node, msg) {
  const d = document.createElement('div');
  d.className = 'scene__fallback';
  d.textContent = msg;
  node.append(d);
}
