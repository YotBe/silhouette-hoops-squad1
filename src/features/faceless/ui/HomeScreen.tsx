import { PLAYERS } from '../data';
import { DAILY } from '../game/config';
import { dailyNumber, dailyTotal, dayKey, liveStreak } from '../game/daily';
import { formatScore } from '../game/format';
import { collected, type Progress } from '../game/progress';
import type { SportFilter } from '../game/questions';
import { rating } from '../game/scoring';
import { FitLine } from './FitText';
import { SoundOffIcon, SoundOnIcon } from './Icons';
import { Squares } from './Squares';
import { Wall } from './Wall';

interface Props {
  progress: Progress;
  onPlay: () => void;
  onDaily: () => void;
  onAlbum: () => void;
  onSport: (sport: SportFilter) => void;
  onSound: (on: boolean) => void;
}

const SPORTS: Array<[SportFilter, string]> = [
  ['both', 'Both'],
  ['nba', 'NBA'],
  ['football', 'Football'],
];

export function HomeScreen({ progress, onPlay, onDaily, onAlbum, onSport, onSound }: Props) {
  const { sport, best, album, dailies, streak, sound, runs } = progress;
  const today = dayKey(new Date());
  const daily = dailies[`${today}:${sport}`] ?? [];
  const dailyDone = daily.length === DAILY.order.length;
  const days = liveStreak(streak, today);
  const owned = collected(album);
  const top = best[sport];

  return (
    <main className="home">
      <Wall sport={sport} />
      <header className="home-head">
        <h1 aria-label="Faceless">
          <FitLine text="Faceless" max={104} />
        </h1>
        <p>{top ? `Your best: ${formatScore(top)}. Rated ${rating(top)}.` : 'You don’t know ball.'}</p>
      </header>
      <button type="button" className="home-sound" onClick={() => onSound(!sound)} aria-label="Sound" aria-pressed={sound}>
        {sound ? <SoundOnIcon /> : <SoundOffIcon />}
      </button>
      <div className="home-panel">
        <div className="toggle" role="radiogroup" aria-label="Sport">
          {SPORTS.map(([id, label]) => (
            <button key={id} type="button" role="radio" aria-checked={sport === id} onClick={() => onSport(id)}>
              {label}
            </button>
          ))}
        </div>
        <button type="button" className="big-play" onClick={onPlay} aria-label="Play a 60 second run">
          <FitLine text={runs ? 'Play' : 'Prove it'} max={82} />
        </button>
        <div className="home-cards">
          <button type="button" className="home-card" onClick={onDaily}>
            <b>Daily #{dailyNumber(today)}</b>
            <Squares answers={daily} />
            <span>
              {dailyDone ? `${formatScore(dailyTotal(daily))} points` : daily.length ? 'Finish it' : days ? `Streak: ${days} ${days > 1 ? 'days' : 'day'}` : 'Five faces, one shot'}
              {dailyDone && days > 1 && `, ${days} days`}
            </span>
          </button>
          <button type="button" className="home-card" onClick={onAlbum}>
            <b>Album</b>
            <i className="home-meter">
              <i style={{ width: `${(owned / PLAYERS.length) * 100}%` }} />
            </i>
            <span>
              {owned} of {PLAYERS.length} stickers
            </span>
          </button>
        </div>
      </div>
    </main>
  );
}
