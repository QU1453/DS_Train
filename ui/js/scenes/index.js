/**
 * 3D 演示场景注册表
 * content.html 里的 <div class="scene" data-scene="名称"></div> 由 lesson.js 调用 mountScene 挂载。
 * 场景模块按需动态加载，避免首页一次性加载 three.js。
 */

const LOADERS = {
  // ch02 线性表
  'linear-list': () => import('./linear-list.js'),
  'seq-storage': () => import('./seq-storage.js'),
  'seq-list': () => import('./seq-list.js'),
  'linked-list': () => import('./linked-list.js'),
  'double-list': () => import('./double-list.js'),
  // ch03 栈、队列和数组
  'stack-queue': () => import('./stack-queue.js'),
  'stack-seq': () => import('./stack-seq.js'),
  'circular-queue': () => import('./circular-queue.js'),
  'expr-eval': () => import('./expr-eval.js'),
  'array-compress': () => import('./array-compress.js'),
  // ch04 串
  kmp: () => import('./kmp.js'),
  // ch05 树与二叉树
  'tree-terms': () => import('./tree-terms.js'),
  'bt-traverse': () => import('./bt-traverse.js'),
  // ch06 图
  'graph-terms': () => import('./graph-terms.js'),
};

const mounted = new WeakSet();

export async function mountScene(node, name) {
  if (!node || mounted.has(node)) return;
  mounted.add(node);

  const loader = LOADERS[name];
  if (!loader) {
    fallback(node, `未注册的 3D 演示：${name}`);
    return;
  }

  const { webglAvailable } = await import('./_runtime.js');
  if (!webglAvailable()) {
    fallback(node, '当前环境不支持 WebGL，无法显示 3D 演示（不影响阅读讲义与做题）。');
    return;
  }

  try {
    const mod = await loader();
    await mod.mount(node);
  } catch (err) {
    fallback(node, '3D 演示加载失败：' + ((err && err.message) || err));
  }
}

function fallback(node, msg) {
  const d = document.createElement('div');
  d.className = 'scene__fallback';
  d.textContent = msg;
  node.append(d);
}
