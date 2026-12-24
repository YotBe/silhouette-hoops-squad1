import type { Question, QuestionType } from '../game/questions';

/** What the big line at the bottom of the stage asks. */
export const PROMPT: Record<QuestionType, string> = {
  face: "Who's this?",
  shirt: 'Whose shirt?',
  path: 'Whose career?',
  emoji: "Who's this?",
  number: 'Who did it?',
};

/** The clue in words, for screen readers. Never gives the answer away. */
export function describeClue({ type, player }: Question): string {
  switch (type) {
    case 'number':
      return `${player.stat?.value} ${player.stat?.caption}`;
    case 'emoji':
      return `Emoji clue: ${player.emoji}`;
    case 'path':
      return 'A career, club by club';
    case 'shirt':
      return 'The back of a shirt with the name blacked out';
    default:
      return 'A faceless player';
  }
}
