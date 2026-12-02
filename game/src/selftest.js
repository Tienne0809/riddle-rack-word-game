// Riddle Rack — an in-page self-test, run only with ?selftest=1. It plays
// the whole game through the real action functions (no shortcuts): a perfect
// game, then a wrong guess on a fresh game, and reports PASS or FAIL into
// #selftest and the document title, where a headless browser can read it.
import { ROUND_COUNT, WORDS_PER_ROUND, maxScore } from './words.js';

function fail(box, reason) {
  box.textContent = `SELFTEST FAIL: ${reason}`;
  box.hidden = false;
  document.title = `SELFTEST FAIL: ${reason}`;
  return false;
}

/** Solve every word of the current round with the real actions. */
function solveRound(state, actions) {
  for (let w = 0; w < WORDS_PER_ROUND; w += 1) {
    actions.selectWord(w);
    const word = state.round.words[w];
    for (const ch of word.answer) {
      const placed = actions.typeLetter(ch);
      if (!placed) return `could not place ${ch} in ${word.answer} (round ${state.roundIndex + 1})`;
    }
    actions.checkWord();
    if (!word.solved) return `word ${word.answer} did not solve (round ${state.roundIndex + 1})`;
  }
  if (!state.round.cleared) return `round ${state.roundIndex + 1} did not clear`;
  return null;
}

export function runSelfTest(state, actions) {
  const box = document.getElementById('selftest');
  try {
    // 1. A perfect game: every round solved, every spark kept.
    actions.startGame();
    for (let r = 0; r < ROUND_COUNT; r += 1) {
      const problem = solveRound(state, actions);
      if (problem) return fail(box, problem);
      actions.nextRound(); // after round 5 this opens the results screen
    }
    if (state.screen !== 'end') return fail(box, `screen is ${state.screen}, expected end`);
    if (state.score !== maxScore()) return fail(box, `perfect score ${state.score}, expected ${maxScore()}`);
    if (state.wordsSolved !== 15) return fail(box, `words solved ${state.wordsSolved}, expected 15`);
    if (state.endStats.stars !== 3) return fail(box, `stars ${state.endStats.stars}, expected 3`);

    // 2. A wrong guess costs exactly one spark and nothing else.
    actions.startGame();
    actions.selectWord(0);
    const wrong = 'ZZZZZ'.slice(0, state.round.words[0].answer.length);
    for (const ch of wrong) actions.typeLetter(ch);
    // Z is not on any rack, so force a wrong-but-possible guess instead:
    actions.clearWord();
    const word = state.round.words[0];
    const wrongGuess = word.answer.slice(0, -1) + (word.answer.endsWith('E') ? 'A' : 'E');
    for (const ch of wrongGuess) actions.typeLetter(ch);
    const sparksBefore = state.round.sparks;
    actions.checkWord();
    if (state.round.sparks !== sparksBefore - 1) return fail(box, `wrong guess left ${state.round.sparks} sparks, expected ${sparksBefore - 1}`);
    if (word.solved) return fail(box, 'wrong guess was marked solved');

    // 3. Restart returns to a clean round 1.
    actions.restart();
    if (state.score !== 0 || state.roundIndex !== 0 || state.wordsSolved !== 0) {
      return fail(box, 'restart did not reset score/round/words');
    }

    box.textContent = `SELFTEST PASS: perfect score ${maxScore()}, 15/15 words, 3 stars; wrong guess costs 1 spark; restart resets`;
    box.hidden = false;
    document.title = 'SELFTEST PASS';
    return true;
  } catch (err) {
    return fail(box, `exception: ${err.message}`);
  }
}
