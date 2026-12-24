import { CREAM, FIELDS, INK } from '../art/field';
import { STICKER_RATIO, stickerUrl } from '../art/image';
import type { Player } from '../data/types';
import { duelScore } from '../game/duel';
import { formatScore } from '../game/format';
import { outcomeOf, type Run } from '../game/run';
import { rating, verdict } from '../game/scoring';
import { advance, fitText } from '../ui/fit';
import { fieldForRating, starOf } from '../ui/resultParts';

const W = 1080;
const H = 1350;
const EDGE = 56;
const FONT = 'Anybody';

/** Canvas only takes the named widths, so pick the nearest and scale the rest of the way. */
const WIDTHS: Array<[number, string]> = [
  [50, 'ultra-condensed'],
  [62.5, 'extra-condensed'],
  [75, 'condensed'],
  [87.5, 'semi-condensed'],
  [100, 'normal'],
  [112.5, 'semi-expanded'],
  [125, 'expanded'],
  [150, 'extra-expanded'],
];

const widthName = (wdth: number): string => WIDTHS.reduce((a, b) => (Math.abs(b[0] - wdth) < Math.abs(a[0] - wdth) ? b : a))[1];

type Ctx = CanvasRenderingContext2D;

/** One line of capitals filling `width`, sitting on `baseline`. */
function headline(ctx: Ctx, text: string, x: number, baseline: number, width: number, maxSize: number): void {
  const caps = text.toLocaleUpperCase('en');
  const { size, wdth } = fitText(caps, width, maxSize);
  ctx.font = `900 ${widthName(wdth)} ${size}px ${FONT}`;
  ctx.save();
  ctx.translate(x, baseline);
  ctx.scale((advance(caps, wdth) * size) / ctx.measureText(caps).width, 1);
  ctx.fillText(caps, 0, 0);
  ctx.restore();
}

function label(ctx: Ctx, text: string, x: number, baseline: number, size: number, weight = 700, width = 'normal'): void {
  ctx.font = `${weight} ${width} ${size}px ${FONT}`;
  ctx.fillText(text, x, baseline);
}

async function loadSticker(player: Player, shirt?: number): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = stickerUrl(player, 'color', shirt);
  await img.decode();
  return img;
}

/** One line on how it went, for the strip at the bottom. */
function footline(run: Run): string {
  if (run.duel) {
    const theirs = duelScore(run.duel);
    const outcome = outcomeOf(run.summary.score, theirs);
    if (outcome === 'draw') return `Level with ${run.duel.name}`;
    return `${outcome === 'win' ? 'Beat' : 'Lost to'} ${run.duel.name} by ${formatScore(Math.abs(run.summary.score - theirs))}`;
  }
  const missed = run.played.filter(p => !p.result.right && p.choice >= 0).pop();
  return missed ? `Didn’t know ${missed.question.player.last}` : 'Didn’t miss one';
}

const STRIP = 948;
const MAX_ROW = 7;

/** Rating, the best player they named, and what to call them. */
function drawPoster(ctx: Ctx, run: Run, hero: HTMLImageElement | null): void {
  const r = rating(run.summary.score);
  ctx.fillStyle = fieldForRating(r);
  ctx.fillRect(0, 0, W, STRIP);

  // Halfway line and centre circle, tone on tone.
  ctx.strokeStyle = 'rgb(23 18 15 / 0.13)';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(0, 440);
  ctx.lineTo(W, 440);
  ctx.moveTo(810, 440);
  ctx.arc(540, 440, 270, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = INK;
  headline(ctx, 'Faceless', EDGE, 120, 400, 88);
  headline(ctx, String(r), EDGE - 10, 610, r > 9 ? 570 : 300, 600);
  if (hero) {
    const h = 760;
    ctx.save();
    ctx.translate(W - 290, 450);
    ctx.rotate(0.05);
    ctx.drawImage(hero, (-h * STICKER_RATIO) / 2, -h / 2, h * STICKER_RATIO, h);
    ctx.restore();
  }
  headline(ctx, verdict(run.summary.score), EDGE, STRIP - 50, W - EDGE * 2, 250);
}

/** Numbers, the other stickers, and where to play. */
function drawStrip(ctx: Ctx, run: Run, stickers: HTMLImageElement[], site: string): void {
  const { score, right, total, bestStreak } = run.summary;
  ctx.fillStyle = INK;
  ctx.fillRect(0, STRIP, W, H - STRIP);

  const stats: Array<[string, string, number]> = [
    ['Score', formatScore(score), EDGE],
    ['Right', `${right}/${total}`, 470],
    ['Best streak', String(bestStreak), 770],
  ];
  stats.forEach(([name, value, x]) => {
    ctx.fillStyle = 'rgb(246 240 227 / 0.7)';
    label(ctx, name, x, STRIP + 58, 29);
    ctx.fillStyle = CREAM;
    label(ctx, value, x, STRIP + 128, 80, 900, 'condensed');
  });

  const h = 160;
  stickers.forEach((img, i) => ctx.drawImage(img, EDGE - 12 + i * 140, STRIP + 150, h * STICKER_RATIO, h));

  ctx.fillStyle = FIELDS.sun;
  label(ctx, footline(run), EDGE, H - 38, 34, 900);
  ctx.fillStyle = CREAM;
  ctx.textAlign = 'right';
  label(ctx, site, W - EDGE, H - 38, 28);
  ctx.textAlign = 'left';
}

/** The run as a 1080 × 1350 picture, drawn on this device. */
export async function drawCard(run: Run, site: string): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('No canvas');

  const star = starOf(run);
  const named = new Map(run.played.filter(p => p.result.right).map(p => [p.question.player.id, p.question]));
  if (star) named.delete(star.player.id);
  const [hero, stickers] = await Promise.all([
    star ? loadSticker(star.player, star.shirt) : null,
    Promise.all([...named.values()].slice(-MAX_ROW).map(q => loadSticker(q.player, q.shirt))),
    document.fonts.load(`900 100px ${FONT}`),
  ]);

  drawPoster(ctx, run, hero);
  drawStrip(ctx, run, stickers, site);
  return new Promise((resolve, reject) => canvas.toBlob(b => (b ? resolve(b) : reject(new Error('No image'))), 'image/png'));
}
