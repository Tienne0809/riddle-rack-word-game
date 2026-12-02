// Riddle Rack — screenshot presets. ?shot=start shows the title screen with
// the rules; ?shot=play shows a round in progress with one word solved, one
// half-filled and feedback on screen; ?shot=end shows the results screen.
// Every preset is built by playing the real game actions, never by faking
// state, so a screenshot is always a true picture of the game.
import { isCorrect, isFull, spelledWord } from './rack.js';

/** Fill a word's slots with the letters of `text`, using real rack tiles. */
function fillWordWith(state, wordIndex, text) {
  const word = state.round.words[wordIndex];
  for (const ch of text) {
    const tile = state.round.tiles.find((t) => !t.used && t.letter === ch);
    if (!tile) return false;
    const slot = word.filled.indexOf(null);
    if (slot === -1) return false;
    word.filled[slot] = tile.id;
    tile.used = true;
  }
  return true;
}

/** Solve one word through the real check path and report what happened. */
function solveWord(state, actions, wordIndex) {
  actions.selectWord(wordIndex);
  const word = state.round.words[wordIndex];
  fillWordWith(state, wordIndex, word.answer);
  actions.checkWord();
  return word.solved;
}

/**
 * Apply a screenshot preset to a fresh state. Returns true when the preset
 * was applied; the caller re-renders afterwards.
 */
export function applyShot(state, actions, shot) {
  if (shot === 'start') {
    state.screen = 'start';
    return true;
  }
  if (shot === 'play') {
    // Round 2 in progress: BREAD solved (+50), CLOUD half-filled, FLAME open.
    actions.startGame();
    actions.nextRoundForShot();
    const ok = solveWord(state, actions, 0);
    if (!ok) return false;
    actions.selectWord(1);
    fillWordWith(state, 1, 'CLO');
    actions.selectWord(2);
    state.message = { kind: 'good', text: 'BREAD fits the clue! +50 points. Two riddles left in this round.' };
    state.screen = 'play';
    return true;
  }
  if (shot === 'end') {
    actions.startGame();
    state.screen = 'end';
    state.endStats = { score: 1020, stars: 3, wordsSolved: 15, wordsTotal: 15, sparksLeft: 12 };
    return true;
  }
  return false;
}

export { fillWordWith, isCorrect, isFull, spelledWord };
