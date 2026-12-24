import { BLITZ } from './config';
import { createDeck, type Question, type SportFilter } from './questions';
import { type Answer, type ScoredAnswer, scoreAnswers, toTenths } from './scoring';

/**
 * One 60-second run as a small state machine:
 *
 *   ready → asking ⇄ showing → over
 *              ↕
 *            paused
 *
 * Time only enters through `now`, so the whole thing can be tested without a
 * clock. Screens read this state; they never keep their own flags.
 */
export type Phase = 'ready' | 'asking' | 'showing' | 'paused' | 'over';

export interface Played {
  question: Question;
  /** Index of the tapped choice, or -1 when the player left the page. */
  choice: number;
  result: ScoredAnswer;
}

export interface BlitzState {
  phase: Phase;
  seed: string;
  sport: SportFilter;
  deck: Question[];
  index: number;
  played: Played[];
  /** Clock at the moment the current question appeared. */
  clockMs: number;
  /** When the current question appeared. */
  askedAt: number;
}

export type BlitzAction =
  | { type: 'begin'; now: number }
  | { type: 'answer'; choice: number; now: number }
  | { type: 'next'; now: number }
  | { type: 'timeout' }
  | { type: 'pause'; now: number }
  | { type: 'quit' };

/** More questions than anyone can get through in a minute of play. */
const DECK_SIZE = 140;

export function createBlitz(seed: string, sport: SportFilter): BlitzState {
  const deal = createDeck(seed, sport);
  return {
    phase: 'ready',
    seed,
    sport,
    deck: Array.from({ length: DECK_SIZE }, deal),
    index: 0,
    played: [],
    clockMs: BLITZ.clockMs,
    askedAt: 0,
  };
}

const answersOf = (played: Played[]): Answer[] => played.map(p => ({ right: p.result.right, tenths: p.result.tenths }));

/** Record an answer. `choice` -1 is a miss. */
function record(state: BlitzState, choice: number, now: number, phase: Phase): BlitzState {
  const question = state.deck[state.index];
  const right = question.choices[choice]?.id === question.player.id;
  const answer = { right, tenths: toTenths(now - state.askedAt) };
  const result = scoreAnswers([...answersOf(state.played), answer]).pop()!;
  return {
    ...state,
    phase,
    played: [...state.played, { question, choice, result }],
    clockMs: Math.max(0, BLITZ.clockMs - result.elapsedMs),
  };
}

export function blitzReducer(state: BlitzState, action: BlitzAction): BlitzState {
  switch (action.type) {
    case 'begin':
      return state.phase === 'ready' ? { ...state, phase: 'asking', askedAt: action.now } : state;

    case 'answer':
      if (state.phase !== 'asking' || !state.deck[state.index].choices[action.choice]) return state;
      return record(state, action.choice, action.now, 'showing');

    case 'next': {
      if (state.phase !== 'showing' && state.phase !== 'paused') return state;
      const outOfTime = state.clockMs <= 0;
      const outOfQuestions = state.index + 1 >= state.deck.length;
      if (outOfTime || outOfQuestions) return { ...state, phase: 'over' };
      return { ...state, phase: 'asking', index: state.index + 1, askedAt: action.now };
    }

    case 'timeout':
      return state.phase === 'asking' ? { ...state, phase: 'over', clockMs: 0 } : state;

    // Leaving the page counts as a miss, so nobody can go and look it up.
    case 'pause':
      if (state.phase === 'asking') return record(state, -1, action.now, 'paused');
      return state.phase === 'showing' ? { ...state, phase: 'paused' } : state;

    case 'quit':
      return { ...state, phase: 'over' };
  }
}

export interface Summary {
  score: number;
  right: number;
  total: number;
  bestStreak: number;
  answers: Answer[];
}

export function summarize(played: Played[]): Summary {
  return {
    score: played.length ? played[played.length - 1].result.total : 0,
    right: played.filter(p => p.result.right).length,
    total: played.length,
    bestStreak: Math.max(0, ...played.map(p => p.result.streak)),
    answers: answersOf(played),
  };
}
