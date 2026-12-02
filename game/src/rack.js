// Riddle Rack — one round's shared letter rack.
// The rack is the multiset union of the round's three answers plus two decoy
// letters, shuffled. Each tile is a single-use object: once a tile is placed
// in a word it is gone from the rack until the player takes it back, so the
// three words genuinely compete for the same letters.
import { shuffle } from './random.js';

/**
 * Build a fresh round from its definition and a random generator.
 * Returns tiles (each {id, letter, used}) and words (each {answer, clue,
 * filled, solved, missed}) plus the round's spark count.
 */
export function buildRound(roundDef, rng) {
  const letters = [];
  for (const word of roundDef.words) {
    for (const ch of word.answer) letters.push(ch);
  }
  for (const decoy of roundDef.decoys) letters.push(decoy);
  const tiles = shuffle(letters, rng).map((letter, index) => ({
    id: index,
    letter,
    used: false,
  }));
  const words = roundDef.words.map((word) => ({
    answer: word.answer,
    clue: word.clue,
    filled: Array.from({ length: word.answer.length }, () => null),
    solved: false,
    missed: false,
  }));
  return { tiles, words, sparks: 3, selected: 0, failed: false, cleared: false };
}

/** The word as the player has spelled it so far, '' for empty slots. */
export function spelledWord(word, tilesById) {
  return word.filled
    .map((tileId) => (tileId === null ? '' : tilesById[tileId].letter))
    .join('');
}

/** True when every slot of the word holds a tile. */
export function isFull(word) {
  return word.filled.every((tileId) => tileId !== null);
}

/** True when the filled letters spell the answer exactly. */
export function isCorrect(word, tilesById) {
  return spelledWord(word, tilesById) === word.answer;
}
