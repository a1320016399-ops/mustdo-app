/**
 * 注册 Service Worker，让应用在断网时也能打开。
 * 仅在正式构建中注册，避免开发时的热更新被缓存干扰。
 */
export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((error: unknown) => {
      // 注册失败不影响在线使用。
      console.warn('Service Worker 注册失败', error);
    });
  });
}
