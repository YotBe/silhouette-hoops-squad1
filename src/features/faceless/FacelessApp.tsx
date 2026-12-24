import { useCallback, useEffect, useState } from 'react';
import { trackEvent } from '@/utils/analytics';
import { setSoundEnabled, sfx, unlockSound } from './audio/sound';
import type { Played } from './game/blitz';
import { DAILY } from './game/config';
import { advanceStreak, type DailyAnswer, dayKey, liveStreak } from './game/daily';
import { decodeDuel, type Duel, DUEL_PARAM } from './game/duel';
import { addToAlbum, withDaily, withSent } from './game/progress';
import { newSeed } from './game/rng';
import { finishRun, handOver, type Run, type RunSetup } from './game/run';
import { useBackButton } from './hooks/useBackButton';
import { useProgress } from './hooks/useProgress';
import './styles/base.css';
import './styles/play.css';
import './styles/home.css';
import './styles/result.css';
import './styles/album.css';
import { AlbumScreen } from './ui/AlbumScreen';
import { CardSheet } from './ui/CardSheet';
import { ChallengeSheet } from './ui/ChallengeSheet';
import { DailyScreen } from './ui/DailyScreen';
import { DuelIntro } from './ui/DuelIntro';
import { DuelResult } from './ui/DuelResult';
import { HomeScreen } from './ui/HomeScreen';
import { PlayScreen } from './ui/PlayScreen';
import { ResultScreen } from './ui/ResultScreen';
import { StickerView } from './ui/StickerView';

type Screen =
  | { name: 'home' }
  | { name: 'play'; setup: RunSetup }
  | { name: 'result'; run: Run }
  | { name: 'duel'; setup: RunSetup & { duel: Duel } }
  | { name: 'daily'; day: string }
  | { name: 'album' };

type Overlay = { name: 'sticker'; id: string } | { name: 'challenge'; run: Run } | { name: 'card'; run: Run } | null;

/** The duel in the address, if there is one. */
function linkedDuel(): Duel | null {
  const code = new URLSearchParams(window.location.search).get(DUEL_PARAM);
  return code ? decodeDuel(code) : null;
}

/** Leave any other query alone: it is not ours. */
function dropLink(): void {
  if (linkedDuel()) window.history.replaceState(null, '', window.location.pathname.replace(/\/b$/, '/'));
}

function firstScreen(): Screen {
  const duel = linkedDuel();
  if (!duel) return { name: 'home' };
  trackEvent('challenge_landed', { sport: duel.sport });
  return { name: 'duel', setup: { seed: duel.seed, sport: duel.sport, duel } };
}

/** Which screen is showing, and what passes between them. */
export default function FacelessApp() {
  const [progress, update] = useProgress();
  const [screen, setScreen] = useState(firstScreen);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const { sport, sound, album, name } = progress;

  useEffect(() => setSoundEnabled(sound), [sound]);

  const goHome = useCallback(() => {
    setOverlay(null);
    setScreen({ name: 'home' });
  }, []);
  const atHome = screen.name === 'home';
  useBackButton(!atHome, () => {
    if (!overlay) goHome();
    setOverlay(null);
    return !!overlay;
  });

  // Once home, the address no longer needs the duel. Going home can also step back to the page the link opened.
  useEffect(() => {
    if (!atHome) return;
    dropLink();
    window.addEventListener('popstate', dropLink);
    return () => window.removeEventListener('popstate', dropLink);
  }, [atHome]);

  const openSticker = useCallback((id: string) => setOverlay({ name: 'sticker', id }), []);
  const close = useCallback(() => setOverlay(null), []);

  const play = (setup: Partial<RunSetup> = {}) => {
    trackEvent('game_start', { mode: setup.duel ? 'duel' : 'blitz', sport: setup.sport ?? sport });
    setScreen({ name: 'play', setup: { seed: newSeed(), sport, ...setup } });
  };

  const finish = (setup: RunSetup, played: Played[]) => {
    const { run, progress: next } = finishRun(setup, played, progress);
    update(() => next);
    trackEvent('game_over', { mode: setup.duel ? 'duel' : 'blitz', score: run.summary.score, right: run.summary.right });
    setScreen({ name: 'result', run });
  };

  /** A fresh run by the same person, in the same series. */
  const playOn = ({ sport: s, series, guest, local }: Run) => play({ sport: s, series, guest, local });

  const passPhone = (run: Run, owner: string) => {
    setOverlay(null);
    setScreen({ name: 'duel', setup: handOver(run, owner) });
  };

  const answerDaily = (day: string, all: DailyAnswer[], named: string | null) =>
    update(p => {
      const done = all.length === DAILY.order.length;
      if (done) trackEvent('daily_complete', { right: all.filter(a => a.right).length });
      return {
        ...p,
        album: named ? addToAlbum(p.album, [named]).album : p.album,
        dailies: withDaily(p.dailies, `${day}:${p.sport}`, all),
        streak: done ? advanceStreak(p.streak, day) : p.streak,
      };
    });

  return (
    <div className="faceless" onPointerDownCapture={unlockSound} onTouchEndCapture={unlockSound} onClickCapture={unlockSound} onKeyDownCapture={unlockSound}>
      {screen.name === 'home' && (
        <HomeScreen
          progress={progress}
          onPlay={() => play()}
          onDaily={() => setScreen({ name: 'daily', day: dayKey(new Date()) })}
          onAlbum={() => setScreen({ name: 'album' })}
          onSport={s => {
            sfx.tap();
            update(p => ({ ...p, sport: s }));
          }}
          onSound={on => update(p => ({ ...p, sound: on }))}
        />
      )}

      {screen.name === 'play' && (
        <PlayScreen key={screen.setup.seed} {...screen.setup} album={album} onOver={played => finish(screen.setup, played)} onQuit={goHome} />
      )}

      {screen.name === 'result' && screen.run.duel && (
        <DuelResult
          run={screen.run}
          duel={screen.run.duel}
          onNextGame={() => playOn(screen.run)}
          onShareCard={() => setOverlay({ name: 'card', run: screen.run })}
          onHome={goHome}
          onOpenSticker={openSticker}
        />
      )}

      {screen.name === 'result' && !screen.run.duel && (
        <ResultScreen
          run={screen.run}
          onAgain={() => playOn(screen.run)}
          onChallenge={() => (screen.run.local ? passPhone(screen.run, name) : setOverlay({ name: 'challenge', run: screen.run }))}
          onShareCard={() => setOverlay({ name: 'card', run: screen.run })}
          onHome={goHome}
          onOpenSticker={openSticker}
        />
      )}

      {screen.name === 'duel' && (
        <DuelIntro
          duel={screen.setup.duel}
          state={
            screen.setup.local ? 'handover' : progress.duels[screen.setup.seed] ? 'played' : progress.sent.includes(screen.setup.seed) ? 'own' : 'open'
          }
          result={progress.duels[screen.setup.seed]}
          onAccept={() => play(screen.setup)}
          onNewRun={() => play()}
          onHome={goHome}
        />
      )}

      {screen.name === 'daily' && (
        <DailyScreen
          key={`${screen.day}:${sport}`}
          day={screen.day}
          sport={sport}
          answers={progress.dailies[`${screen.day}:${sport}`] ?? []}
          streak={liveStreak(progress.streak, screen.day)}
          onAnswer={(all, named) => answerDaily(screen.day, all, named)}
          onPlay={() => play()}
          onHome={goHome}
          onOpenSticker={openSticker}
        />
      )}

      {screen.name === 'album' && <AlbumScreen album={album} first={sport === 'nba' ? 'nba' : 'football'} onOpen={openSticker} onHome={goHome} />}

      {overlay?.name === 'sticker' && <StickerView id={overlay.id} count={album[overlay.id] ?? 0} onClose={close} />}
      {overlay?.name === 'card' && <CardSheet run={overlay.run} onClose={close} />}
      {overlay?.name === 'challenge' && (
        <ChallengeSheet
          run={overlay.run}
          name={name}
          onSent={n => update(p => ({ ...p, name: n, sent: withSent(p.sent, overlay.run.seed) }))}
          onPassPhone={n => {
            if (n) update(p => ({ ...p, name: n }));
            passPhone(overlay.run, n);
          }}
          onClose={close}
        />
      )}
    </div>
  );
}
