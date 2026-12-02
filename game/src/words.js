// Riddle Rack — the word list: five rounds, three riddles a round.
// Every clue was written for this game; every answer is a plain everyday word.
// A round's rack is built from exactly these three answers plus two decoys,
// so no round can be solved by luck alone — the letters must be spent wisely.
export const ROUNDS = [
  {
    decoys: ['R', 'S'],
    words: [
      { answer: 'APPLE', clue: 'A red fruit — one a day keeps the doctor away.' },
      { answer: 'OCEAN', clue: 'Vast salty water covering most of the Earth.' },
      { answer: 'KITE', clue: 'It dances on a string on windy days.' },
    ],
  },
  {
    decoys: ['P', 'T'],
    words: [
      { answer: 'BREAD', clue: 'Baked from flour, sliced for sandwiches.' },
      { answer: 'CLOUD', clue: 'A white puff drifting across the sky.' },
      { answer: 'FLAME', clue: 'The flickering tongue of a candle.' },
    ],
  },
  {
    decoys: ['L', 'M'],
    words: [
      { answer: 'DANCE', clue: 'Move your feet to the music.' },
      { answer: 'GRAPE', clue: 'Small fruit growing in bunches on a vine.' },
      { answer: 'HOUSE', clue: 'The place where a family lives.' },
    ],
  },
  {
    decoys: ['A', 'R'],
    words: [
      { answer: 'LEMON', clue: 'Sour yellow fruit squeezed into lemonade.' },
      { answer: 'MOON', clue: "Earth's pale companion in the night sky." },
      { answer: 'NEST', clue: 'A bird builds this home from twigs.' },
    ],
  },
  {
    decoys: ['P', 'N'],
    words: [
      { answer: 'IVORY', clue: "Pale white stuff from an elephant's tusk." },
      { answer: 'JELLY', clue: 'Wobbly sweet spread for toast.' },
      { answer: 'EAGLE', clue: 'Sharp-eyed hunter bird of the skies.' },
    ],
  },
];

export const ROUND_COUNT = ROUNDS.length;
export const WORDS_PER_ROUND = 3;
export const SPARKS_PER_ROUND = 3;
export const POINTS_PER_LETTER = 10;
export const SPARK_BONUS = 25;

/** Total words in the whole game (5 rounds x 3 riddles). */
export function totalWords() {
  return ROUND_COUNT * WORDS_PER_ROUND;
}

/** Highest score a perfect game can reach: letters plus every spark bonus. */
export function maxScore() {
  let letters = 0;
  for (const round of ROUNDS) {
    for (const word of round.words) letters += word.answer.length;
  }
  return letters * POINTS_PER_LETTER + ROUND_COUNT * SPARKS_PER_ROUND * SPARK_BONUS;
}
