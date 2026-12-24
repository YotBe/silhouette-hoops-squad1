/**
 * `/b` — where a FACELESS challenge link lands.
 *
 * Chat apps read the Open Graph tags from here, so the preview names the sender
 * and the score to beat. People are sent straight on to the game.
 *
 * Self-contained on purpose, like `s.ts`: it only needs the name and the series
 * out of the link (see `src/features/faceless/game/duel.ts` for the format).
 * The score comes along as `s`, for this preview only; the game works it out
 * from the answers.
 */

interface LinkRequest {
  url?: string;
  headers: Record<string, string | string[] | undefined>;
}

interface LinkResponse {
  statusCode: number;
  setHeader(name: string, value: string): void;
  end(body?: string): void;
}

interface Sender {
  name: string;
  wins: number;
  losses: number;
}

const MAX_NAME = 14;

/** Sender and series from a link, or null if it is not one of ours. */
export function readSender(code: string): Sender | null {
  const parts = code.split('.');
  if (parts.length !== 7) return null;
  const raw = parts[3].startsWith('~') ? Buffer.from(parts[3].slice(1), 'base64url').toString('utf8') : parts[3];
  const name = Array.from(raw)
    .filter(c => c >= ' ' && !'<>"&'.includes(c))
    .slice(0, MAX_NAME)
    .join('')
    .trim();
  const series = /^(\d{1,2})-(\d{1,2})$/.exec(parts[4]);
  if (!name || !series) return null;
  return { name, wins: Number(series[1]), losses: Number(series[2]) };
}

export function buildPreview(sender: Sender | null, score: number): { title: string; description: string } {
  if (!sender) {
    return { title: 'You don’t know ball.', description: '236 NBA and football players, no faces. 60 seconds. Prove it.' };
  }
  const { name, wins, losses } = sender;
  const target = score ? `${score.toLocaleString('en-US')} to beat.` : 'Your turn.';
  const title =
    wins + losses === 0
      ? `${name} says you don’t know ball. ${target}`
      : wins > losses
        ? `${name} leads ${wins}–${losses}. ${target}`
        : wins < losses
          ? `${name} wants it back. ${target}`
          : `${name}: ${wins}–${losses}, let’s settle it. ${target}`;
  return { title, description: 'Same players, same 60 seconds. No faces.' };
}

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function renderPage(preview: { title: string; description: string }, target: string, origin: string): string {
  const title = escapeHtml(preview.title);
  const description = escapeHtml(preview.description);
  const image = escapeHtml(`${origin}/og-duel.png`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${title}</title>
<meta name="description" content="${description}" />
<meta name="robots" content="noindex" />
<meta name="theme-color" content="#2446d8" />
<meta property="og:type" content="website" />
<meta property="og:site_name" content="FACELESS" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
<meta property="og:image" content="${image}" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta name="twitter:card" content="summary_large_image" />
<meta http-equiv="refresh" content="0; url=${escapeHtml(target)}" />
<style>body{margin:0;min-height:100vh;background:#2446d8}a{position:absolute;inset:0;display:grid;place-items:center;color:#f6f0e3;font:700 20px system-ui,sans-serif}</style>
</head>
<body>
<a href="${escapeHtml(target)}">Open the game</a>
<script>location.replace(${JSON.stringify(target)});</script>
</body>
</html>`;
}

export default function handler(req: LinkRequest, res: LinkResponse): void {
  const host = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? 'localhost');
  const origin = `${String(req.headers['x-forwarded-proto'] ?? 'https').split(',')[0]}://${host}`;
  const query = new URL(req.url ?? '/b', origin).searchParams;

  // Only values in the shape we hand out are ever written back.
  const rawCode = query.get('d') ?? '';
  const code = /^[A-Za-z0-9._~-]{1,600}$/.test(rawCode) ? rawCode : '';
  const rawScore = query.get('s') ?? '';
  const score = /^\d{1,6}$/.test(rawScore) ? Number(rawScore) : 0;

  const sender = code ? readSender(code) : null;
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400');
  res.end(renderPage(buildPreview(sender, score), code ? `/?d=${code}` : '/', origin));
}
