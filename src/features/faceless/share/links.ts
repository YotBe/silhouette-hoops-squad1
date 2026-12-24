import { trackEvent } from '@/utils/analytics';

/** Where shared links point. Set VITE_SITE_URL when the game is hosted elsewhere. */
export const siteOrigin = (): string => import.meta.env.VITE_SITE_URL || window.location.origin;

export const canShare = (): boolean => typeof navigator.share === 'function';

export function canShareFiles(): boolean {
  try {
    return !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });
  } catch {
    return false;
  }
}

export type ShareOutcome = 'shared' | 'copied' | 'cancelled' | 'failed';

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers and embedded views.
    const field = document.createElement('textarea');
    field.value = text;
    field.style.cssText = 'position:fixed;top:0;opacity:0';
    document.body.append(field);
    field.select();
    const ok = document.execCommand('copy');
    field.remove();
    return ok;
  }
}

/** The phone's own share sheet when there is one, the clipboard otherwise. */
export async function shareText(text: string, what: string): Promise<ShareOutcome> {
  trackEvent('share', { what });
  if (canShare()) {
    try {
      await navigator.share({ text });
      return 'shared';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
    }
  }
  return (await copyText(text)) ? 'copied' : 'failed';
}

/** Share a picture, or save it where files can't be shared. */
export async function shareImage(blob: Blob, text: string): Promise<ShareOutcome> {
  trackEvent('share', { what: 'card' });
  const file = new File([blob], 'faceless.png', { type: 'image/png' });
  if (canShareFiles()) {
    try {
      await navigator.share({ files: [file], text });
      return 'shared';
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return 'cancelled';
    }
  }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = file.name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
  return 'copied';
}

export const whatsappUrl = (text: string): string => `https://wa.me/?text=${encodeURIComponent(text)}`;
