# FACELESS

You don't know ball. Prove it: 236 NBA and football players, no faces, 60 seconds.

**Play:** https://silhouette-hoops-squad1.vercel.app

## The game

- **Blitz.** 60 seconds, four names, one player. A right answer is worth 200 points and drops to 100 as the player is revealed. Every five in a row adds to the multiplier, up to x5. A miss costs three seconds and the streak. The score becomes a rating out of 99.
- **Five kinds of question.** The silhouette, the back of the shirt, the clubs they played for, three emoji, one famous number.
- **Daily.** Five rounds, one of each kind, one shot. The same for everyone, with a streak and a result to paste in the group chat.
- **Duels.** Send your run as a link. Your friend gets the same players and races your score live, then sends the next game back. No server and no account: the whole run fits in the link. Or pass the phone.
- **Album.** Name a player to get their sticker, three times for foil, ten for gold.

Every player is drawn in code, without a face, a crest or a sponsor. There are no photos to license or load, and the whole game works offline after the first visit.

## Run it

```bash
npm install
npm run dev     # http://localhost:8080
npm test
npm run build
```

Vercel deploys every branch as a preview and `main` as production. No environment variables are needed. `VITE_SITE_URL` sets the address shared links point to, if it should differ from the one the game is opened on.

## Where things are

| Path | What is in it |
| --- | --- |
| `src/features/faceless/game` | The rules, as pure functions. Every number that shapes the feel is in `config.ts` |
| `src/features/faceless/data` | Players, clubs and kits |
| `src/features/faceless/art` | The drawing code: hair, beards, kits, numbers |
| `src/features/faceless/ui`, `hooks`, `styles` | Screens, timing and motion |
| `src/features/faceless/share` | Links and the picture card |
| `api/b.ts` | Writes the preview a chat app shows for a duel link |
| `classic.html`, `src/App.tsx` and the rest of `src` | The first game |

### Add a player

Add a row to `data/nba.ts` or `data/football.ts`:

```ts
// id, first, last, tier (1 = everyone knows them), era, position, flag, look, shirts, extra
['yao', '', 'Yao Ming', 1, 2000, 'C', '🇨🇳',
  { skin: 's2', hair: 'short', face: 'long', build: 'big' },
  'rockets:11',
  { emoji: '🗼🇨🇳🚀', stat: ['7\'6"', 'the tallest All-Star ever.'], fact: "Blocked Shaq's first shots the night they met." }],
```

`npm test` then checks that the clubs exist, that nobody else fits the same clue and that the name fits its button. Check the facts yourself.

## The first game

WHO IS IT?, the original video and silhouette game, lives on at [`/classic`](https://silhouette-hoops-squad1.vercel.app/classic). Links it handed out still open it. It uses Tailwind, and Supabase for the leaderboard, live duels and parties: copy `.env.example` to `.env` to turn those on. See `VIDEO_PIPELINE.md` for its clips and `VIRALITY.md` for its sharing loop.
