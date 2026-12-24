import { describe, expect, it } from 'vitest';
import handler from '../../../../api/b';
import { decodeDuel, type Duel, DUEL_PARAM, duelUrl } from '../game/duel';

const duel: Duel = {
  seed: 'k3x9a',
  sport: 'both',
  name: 'Yotam',
  wins: 0,
  losses: 0,
  answers: [
    { right: true, tenths: 8 },
    { right: false, tenths: 21 },
    { right: true, tenths: 13 },
  ],
};

function open(url: string) {
  const { host, pathname, search } = new URL(url);
  const headers: Record<string, string> = {};
  let body = '';
  handler({ url: pathname + search, headers: { host } }, { statusCode: 0, setHeader: (k, v) => void (headers[k] = v), end: b => void (body = b ?? '') });
  return { body, headers };
}

const tag = (html: string, property: string): string => new RegExp(`property="${property}" content="([^"]*)"`).exec(html)![1];
const target = (html: string): string => JSON.parse(/location\.replace\((".*?")\)/.exec(html)![1]);

describe('a challenge link', () => {
  it('previews who sent it and the score to beat', () => {
    const { body, headers } = open(duelUrl('https://faceless.test', duel));
    expect(tag(body, 'og:title')).toMatch(/^Yotam says you don’t know ball\. \d{3} to beat\.$/);
    expect(tag(body, 'og:image')).toBe('https://faceless.test/og-duel.png');
    expect(headers['Content-Type']).toContain('text/html');
  });

  it('hands the game exactly what was sent', () => {
    const { body } = open(duelUrl('https://faceless.test', duel));
    const code = new URL(target(body), 'https://faceless.test').searchParams.get(DUEL_PARAM)!;
    expect(decodeDuel(code)).toEqual(duel);
  });

  it('shows names in any script', () => {
    const { body } = open(duelUrl('https://faceless.test', { ...duel, name: 'יותם' }));
    expect(tag(body, 'og:title')).toContain('יותם');
  });

  it('tells a running series from the sender’s side', () => {
    const title = (wins: number, losses: number) => tag(open(duelUrl('https://faceless.test', { ...duel, wins, losses })).body, 'og:title');
    expect(title(2, 1)).toContain('Yotam leads 2–1');
    expect(title(1, 2)).toContain('Yotam wants it back');
    expect(title(1, 1)).toContain('settle it');
  });

  it('never writes markup from the link into the page', () => {
    const hostile = `~${Buffer.from('"><script>x()</script>').toString('base64url')}`;
    const { body } = open(`https://faceless.test/b?d=1.b.k3x9a.${hostile}.0-0.iA.00&s=99`);
    expect(body).not.toContain('<script>x()');
    expect(open('https://faceless.test/b?d=</script><script>x()</script>').body).not.toContain('x()');
    expect(open('https://faceless.test/b?d=1.b.a.Dan.0-0.iA.00&s=<b>').body).not.toContain('<b>');
  });

  it('opens the game when the link is broken', () => {
    const { body } = open('https://faceless.test/b');
    expect(target(body)).toBe('/');
    expect(tag(body, 'og:title')).toBe('You don’t know ball.');
  });
});
