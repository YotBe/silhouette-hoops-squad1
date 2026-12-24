export const formatScore = (n: number): string => Math.round(n).toLocaleString('en-US');

/** "3h 12m", or "12m 05s" in the last hour. */
export function formatCountdown(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const two = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}h ${two(m)}m` : `${two(m)}m ${two(s % 60)}s`;
}

const EMOJI =
  /\p{RI}\p{RI}|\p{Emoji}(?:\p{EMod}|\u{FE0F}\u{20E3}?|[\u{E0020}-\u{E007E}]+\u{E007F})?(?:\u{200D}\p{Emoji}(?:\p{EMod}|\u{FE0F})?)*/gu;

/** Split a run of emoji, keeping flags and joined emoji in one piece. */
export const splitEmoji = (text: string): string[] => text.match(EMOJI) ?? [];
