/**
 * Every sound is synthesised, so there is nothing to download and the pitch of
 * a right answer can climb with the streak.
 */

let ctx: AudioContext | null = null;
let out: AudioNode | null = null;
let enabled = true;
let wokenAt = -Infinity;

export function setSoundEnabled(on: boolean): void {
  enabled = on;
}

/**
 * Browsers only allow sound after a tap, and iPhones go by the finger lifting,
 * not landing. Safe to call on every event of every tap.
 */
export function unlockSound(): void {
  if (!enabled) return;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      ctx = new Ctor();
      const limiter = ctx.createDynamicsCompressor();
      const master = ctx.createGain();
      master.gain.value = 0.55;
      master.connect(limiter).connect(ctx.destination);
      out = master;
    }
    if (ctx.state !== 'running') {
      wokenAt = performance.now();
      ctx.resume().catch(() => undefined);
    }
  } catch {
    ctx = null;
  }
}

interface Tone {
  freq: number;
  /** Glide to this pitch. */
  to?: number;
  at?: number;
  dur: number;
  type?: OscillatorType;
  gain?: number;
  lowpass?: number;
}

function tone({ freq, to, at = 0, dur, type = 'sine', gain = 0.3, lowpass }: Tone): void {
  if (!ctx || !out) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let node: AudioNode = osc;
  if (lowpass) {
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    node = osc.connect(filter);
  }
  node.connect(amp).connect(out);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

interface Noise {
  at?: number;
  attack?: number;
  dur: number;
  freq: number;
  q?: number;
  gain: number;
}

let hiss: AudioBuffer | null = null;

function noise({ at = 0, attack = 0.002, dur, freq, q = 1, gain }: Noise): void {
  if (!ctx || !out) return;
  if (!hiss) {
    hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  const t = ctx.currentTime + at;
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const amp = ctx.createGain();
  src.buffer = hiss;
  src.loop = true;
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + attack);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + attack + dur);
  src.connect(filter).connect(amp).connect(out);
  src.start(t, Math.random());
  src.stop(t + attack + dur + 0.02);
}

/** Major pentatonic from C5, so any streak sounds like a tune. */
const SCALE = [0, 2, 4, 7, 9];
const note = (step: number): number => 523.25 * 2 ** ((SCALE[step % 5] + 12 * Math.floor(step / 5)) / 12);
/** Climb two octaves, then keep circling the top one. */
const streakNote = (streak: number): number => note(streak <= 10 ? streak : 6 + ((streak - 6) % 5));

const slap = (): void => {
  noise({ dur: 0.05, freq: 1900, q: 0.8, gain: 0.5 });
  tone({ freq: 170, to: 62, dur: 0.1, gain: 0.55 });
};

const crowd = (): void => {
  noise({ attack: 0.22, dur: 0.95, freq: 620, q: 0.5, gain: 0.2 });
  noise({ attack: 0.3, dur: 0.8, freq: 1250, q: 0.7, gain: 0.1 });
};

/** Waking up takes a moment. A context that stays asleep would save up its sounds and play them all at once. */
const awake = (): boolean => ctx?.state === 'running' || performance.now() - wokenAt < 300;

const play = (sound: () => void) => (): void => {
  if (enabled && ctx && awake()) sound();
};

export const sfx = {
  tap: play(() => tone({ freq: 420, to: 260, dur: 0.05, type: 'triangle', gain: 0.18 })),
  slap: play(slap),
  /** `streak` counts this answer. */
  right: (streak: number): void =>
    play(() => {
      slap();
      const f = streakNote(streak - 1);
      tone({ freq: f, at: 0.03, dur: 0.22, type: 'triangle', gain: 0.32 });
      tone({ freq: f * 2, at: 0.03, dur: 0.16, gain: 0.12 });
      tone({ freq: f * 1.5, at: 0.09, dur: 0.2, type: 'triangle', gain: 0.16 });
    })(),
  wrong: play(() => {
    tone({ freq: 196, to: 180, dur: 0.14, type: 'sawtooth', gain: 0.22, lowpass: 900 });
    tone({ freq: 147, to: 110, at: 0.12, dur: 0.24, type: 'sawtooth', gain: 0.24, lowpass: 700 });
  }),
  heat: (level: number): void =>
    play(() => {
      [0, 1, 2, 3].forEach(i => tone({ freq: note(level + i), at: 0.12 + i * 0.055, dur: 0.16, type: 'square', gain: 0.07, lowpass: 3200 }));
      crowd();
    })(),
  tick: play(() => tone({ freq: 1150, dur: 0.035, type: 'square', gain: 0.07, lowpass: 2600 })),
  /** Referee's whistle: two close tones, chopped by the pea. */
  whistle: play(() => {
    for (let i = 0; i < 9; i++) {
      tone({ freq: 2150, at: i * 0.034, dur: 0.036, type: 'square', gain: 0.07, lowpass: 3600 });
      tone({ freq: 2310, at: i * 0.034, dur: 0.036, type: 'square', gain: 0.06, lowpass: 3600 });
    }
  }),
  buzzer: play(() => {
    tone({ freq: 118, dur: 0.75, type: 'sawtooth', gain: 0.26, lowpass: 1100 });
    tone({ freq: 149, dur: 0.75, type: 'square', gain: 0.12, lowpass: 900 });
  }),
  best: play(() => {
    [0, 2, 3, 5, 7].forEach((s, i) => tone({ freq: note(s), at: i * 0.085, dur: 0.3, type: 'triangle', gain: 0.24 }));
    crowd();
  }),
};
