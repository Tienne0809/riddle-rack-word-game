// Riddle Rack — the game itself: state, rules, scoring, and the boot sequence.
// Every action below is the single path the mouse, the keyboard, the screenshot
// presets and the self-test all play through, so the game cannot be played one
// way on screen and another way in a test.
import { buildRound, isCorrect, isFull } from './rack.js';
import { mulberry32, seedFromUrl } from './random.js';
import { render, starsFor } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { runSelfTest } from './selftest.js';
import {
  POINTS_PER_LETTER,
  ROUNDS,
  ROUND_COUNT,
  SPARKS_PER_ROUND,
  SPARK_BONUS,
  WORDS_PER_ROUND,
  totalWords,
} from './words.js';

function freshState() {
  return {
    screen: 'start',
    seed: 7,
    rng: mulberry32(7),
    roundIndex: 0,
    score: 0,
    wordsSolved: 0,
    sparksBanked: 0,
    round: null,
    message: { kind: 'info', text: 'Pick a riddle, then spend your letters wisely.' },
    shakeWord: null,
    showHowTo: false,
    endStats: null,
  };
}

const state = freshState();

function startRound(index) {
  state.roundIndex = index;
  state.round = buildRound(ROUNDS[index], state.rng);
  state.shakeWord = null;
  state.showHowTo = false;
}

function startGame() {
  const seed = seedFromUrl();
  state.seed = seed;
  state.rng = mulberry32(seed);
  state.screen = 'play';
  state.score = 0;
  state.wordsSolved = 0;
  state.sparksBanked = 0;
  state.endStats = null;
  startRound(0);
  state.message = { kind: 'info', text: 'Round 1 — pick a riddle, then spend your letters wisely.' };
  render(state);
}

function finishGame() {
  state.screen = 'end';
  state.endStats = {
    score: state.score,
    stars: starsFor(state.score),
    wordsSolved: state.wordsSolved,
    wordsTotal: totalWords(),
    sparksLeft: state.sparksBanked,
  };
  render(state);
}

function nextUnsolvedIndex() {
  return state.round.words.findIndex((word) => !word.solved && !word.missed);
}

const actions = {
  startGame,
  restart() {
    startGame();
  },

  /** Screenshot preset helper: jump straight to round 2, unscored. */
  nextRoundForShot() {
    startRound(1);
    state.message = { kind: 'info', text: 'Round 2 — three fresh riddles, one fresh rack.' };
    render(state);
  },

  selectWord(index) {
    if (state.screen !== 'play' || !state.round) return;
    const word = state.round.words[index];
    if (!word || word.solved || word.missed) return;
    state.round.selected = index;
    render(state);
  },

  placeTile(tileId) {
    if (state.screen !== 'play' || !state.round) return false;
    const round = state.round;
    if (round.cleared || round.failed) return false;
    const tile = round.tiles[tileId];
    if (!tile || tile.used) return false;
    const word = round.words[round.selected];
    if (!word || word.solved || word.missed) return false;
    const slot = word.filled.indexOf(null);
    if (slot === -1) return false;
    word.filled[slot] = tileId;
    tile.used = true;
    render(state);
    return true;
  },

  typeLetter(letter) {
    if (state.screen !== 'play' || !state.round) return false;
    const tile = state.round.tiles.find((t) => !t.used && t.letter === letter);
    if (!tile) return false;
    return actions.placeTile(tile.id);
  },

  unplace(wordIndex, slotIndex) {
    if (state.screen !== 'play' || !state.round) return;
    const word = state.round.words[wordIndex];
    if (!word || word.solved || word.missed) return;
    const tileId = word.filled[slotIndex];
    if (tileId === null) return;
    word.filled[slotIndex] = null;
    state.round.tiles[tileId].used = false;
    render(state);
  },

  backspace() {
    if (state.screen !== 'play' || !state.round) return;
    const word = state.round.words[state.round.selected];
    if (!word || word.solved || word.missed) return;
    for (let i = word.filled.length - 1; i >= 0; i -= 1) {
      if (word.filled[i] !== null) {
        actions.unplace(state.round.selected, i);
        return;
      }
    }
  },

  clearWord() {
    if (state.screen !== 'play' || !state.round) return;
    const word = state.round.words[state.round.selected];
    if (!word || word.solved || word.missed) return;
    for (let i = 0; i < word.filled.length; i += 1) {
      const tileId = word.filled[i];
      if (tileId !== null) {
        word.filled[i] = null;
        state.round.tiles[tileId].used = false;
      }
    }
    render(state);
  },

  checkWord() {
    if (state.screen !== 'play' || !state.round) return;
    const round = state.round;
    if (round.cleared || round.failed) return;
    const word = round.words[round.selected];
    if (!word || word.solved || word.missed) return;
    if (!isFull(word)) {
      state.message = { kind: 'info', text: `Fill every box first — this riddle's word has ${word.answer.length} letters.` };
      render(state);
      return;
    }
    if (isCorrect(word, round.tiles)) {
      word.solved = true;
      const earned = POINTS_PER_LETTER * word.answer.length;
      state.score += earned;
      state.wordsSolved += 1;
      const left = nextUnsolvedIndex();
      if (left === -1) {
        round.cleared = true;
        const bonus = SPARK_BONUS * round.sparks;
        state.score += bonus;
        state.sparksBanked += round.sparks;
        state.message = {
          kind: 'good',
          text: `Round clear! All three riddles solved — ${bonus} point spark bonus banked (${round.sparks} sparks left).`,
        };
      } else {
        round.selected = left;
        state.message = { kind: 'good', text: `${word.answer} fits the clue! +${earned} points. ${WORDS_PER_ROUND - state.round.words.filter((w) => w.solved).length} to go this round.` };
      }
      render(state);
      return;
    }
    round.sparks -= 1;
    state.shakeWord = round.selected;
    if (round.sparks <= 0) {
      round.failed = true;
      for (const w of round.words) {
        if (!w.solved) w.missed = true;
      }
      state.sparksBanked += 0;
      state.message = { kind: 'bad', text: 'Out of sparks — the round ends here. The missed answers are revealed above.' };
    } else {
      state.message = {
        kind: 'bad',
        text: `Not quite — that is not the riddle's word. One spark lost, ${round.sparks} left. Take a letter back and try again.`,
      };
    }
    render(state);
    window.setTimeout(() => {
      state.shakeWord = null;
      render(state);
    }, 600);
  },

  nextRound() {
    if (state.screen !== 'play' || !state.round) return;
    if (!state.round.cleared && !state.round.failed) return;
    if (state.roundIndex + 1 >= ROUND_COUNT) {
      finishGame();
      return;
    }
    startRound(state.roundIndex + 1);
    state.message = { kind: 'info', text: `Round ${state.roundIndex + 1} — three fresh riddles, one fresh rack.` };
    render(state);
  },

  showHelp() {
    state.showHowTo = true;
    render(state);
  },

  hideHelp() {
    if (!state.showHowTo) return;
    state.showHowTo = false;
    render(state);
  },
};

function boot() {
  const params = new URLSearchParams(window.location.search);
  attachInput(actions);
  const shot = params.get('shot');
  if (params.get('selftest') === '1') {
    runSelfTest(state, actions);
    return;
  }
  if (shot) {
    const ok = applyShot(state, actions, shot);
    if (!ok) {
      state.screen = 'start';
      state.message = { kind: 'info', text: 'Pick a riddle, then spend your letters wisely.' };
    }
    render(state);
    return;
  }
  render(state);
}

boot();
