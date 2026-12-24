import { type CSSProperties, useEffect, useState } from 'react';
import { FIELDS } from '../art/field';
import { stickerUrl } from '../art/image';
import { fullName } from '../data';
import { DAILY } from '../game/config';
import { type DailyAnswer, dailyNumber, dailyShareText, dailyTotal, msToMidnight } from '../game/daily';
import { formatCountdown, formatScore } from '../game/format';
import type { Question, SportFilter } from '../game/questions';
import { useBox } from '../hooks/useBox';
import { shareText, siteOrigin } from '../share/links';
import { CountUp } from './CountUp';
import { Court } from './Court';
import { FitLine } from './FitText';

interface Props {
  day: string;
  sport: SportFilter;
  answers: DailyAnswer[];
  questions: Question[];
  streak: number;
  onPlay: () => void;
  onHome: () => void;
  onOpenSticker: (id: string) => void;
}

const LINES = ['Rough one.', 'One is better than none.', 'Two. We move.', 'Solid.', 'Four of five. So close.', 'Clean sheet.'];

function Countdown() {
  const [left, setLeft] = useState(() => msToMidnight(new Date()));
  useEffect(() => {
    const id = setInterval(() => setLeft(msToMidnight(new Date())), 1_000);
    return () => clearInterval(id);
  }, []);
  return <>{formatCountdown(left)}</>;
}

/** Today's score, and something to paste in the group chat. */
export function DailyResult({ day, sport, answers, questions, streak, onPlay, onHome, onOpenSticker }: Props) {
  const [ref, box] = useBox<HTMLDivElement>();
  const [copied, setCopied] = useState(false);
  const right = answers.filter(a => a.right).length;
  const total = dailyTotal(answers);

  const share = async () => {
    const text = dailyShareText({ key: day, sport, answers, streak, url: siteOrigin() });
    if ((await shareText(text, 'daily')) === 'copied') setCopied(true);
  };

  return (
    <main className="result" style={{ '--field': right >= 4 ? FIELDS.green : right >= 2 ? FIELDS.sky : FIELDS.tomato } as CSSProperties}>
      <section ref={ref} className="result-poster daily-result">
        <Court sport={sport === 'football' ? 'football' : 'nba'} />
        <p>
          Daily #{dailyNumber(day)}. {LINES[right]}
        </p>
        <h1 aria-label={`${formatScore(total)} points`}>
          <FitLine text={formatScore(total)} max={Math.min(190, box.h * 0.4)} />
        </h1>
        <ul className="daily-cast">
          {questions.map((q, i) => (
            <li key={q.player.id}>
              <button type="button" onClick={() => onOpenSticker(q.player.id)} aria-label={`${fullName(q.player)}, ${answers[i]?.right ? 'right' : 'missed'}`}>
                <img src={stickerUrl(q.player, 'color', q.shirt)} alt="" width="442" height="512" />
                <i data-grade={!answers[i]?.right ? 'miss' : answers[i].points >= DAILY.fastPoints ? 'fast' : 'slow'} />
              </button>
            </li>
          ))}
        </ul>
      </section>
      <dl className="result-stats">
        <div>
          <dt>Right</dt>
          <dd>{right}/5</dd>
        </div>
        <div>
          <dt>Day streak</dt>
          <dd>
            <CountUp value={streak} from={Math.max(0, streak - 1)} />
          </dd>
        </div>
        <div>
          <dt>Next in</dt>
          <dd className="small">
            <Countdown />
          </dd>
        </div>
      </dl>
      <footer className="result-actions">
        <button type="button" className="slab big" onClick={share} aria-label="Share result">
          <FitLine text={copied ? 'Copied' : 'Share it'} max={60} />
          <small>Squares and score only. No spoilers.</small>
        </button>
        <button type="button" className="slab cream" onClick={onPlay}>
          Play 60 seconds
        </button>
        <div className="result-links">
          <button type="button" onClick={onHome}>
            Home
          </button>
        </div>
      </footer>
    </main>
  );
}
