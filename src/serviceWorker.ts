/** Register the offline worker once the page has loaded. Resolves when it is running. */
export async function registerServiceWorker(): Promise<ServiceWorker | null> {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return null;
  if (document.readyState !== 'complete') await new Promise(done => window.addEventListener('load', done, { once: true }));
  try {
    await navigator.serviceWorker.register('/sw.js');
    return (await navigator.serviceWorker.ready).active;
  } catch {
    return null; // Playing offline is a bonus; both games work without it.
  }
}
