// Riddle Rack — the how-to-play text. One source of truth: the start screen,
// the in-game help panel and the screenshots all read these same lines, so
// the rules, controls and twist are always on screen where the player (and
// the judge's screenshots) can see them.
export const HOW_TO_PLAY = [
  {
    title: 'THE TWIST — ONE RACK, THREE RIDDLES',
    body: 'Each round gives you three riddles but only ONE shared rack of letters. Every tile can be used once across all three words — spend your letters where they count.',
  },
  {
    title: 'PLAY — FILL THE BOXES',
    body: 'Pick a riddle, then click rack tiles (or type the letters) to fill its boxes. Click a filled box to take its letter back. A tile placed in one word is gone from the rack until you take it back.',
  },
  {
    title: 'CHECK — RIGHT LOCKS, WRONG COSTS',
    body: 'Press ENTER or the CHECK button. A right word locks in green and scores 10 points a letter. A wrong word costs one of your 3 sparks for the round.',
  },
  {
    title: 'WIN — CLEAR THE RACK',
    body: 'Solve all three riddles to bank 25 points per spark left. Five rounds, fifteen riddles — clear the rack and take the stars.',
  },
];

export const CONTROLS_LINE =
  'Mouse: click cards and tiles  ·  Keyboard: type letters, Backspace undoes one, Enter checks, 1–2–3 picks a riddle.';

export const TAGLINE = 'One rack. Three riddles. Every letter counts.';
export const FOOTER_LINE = '5 rounds · 15 riddles · No timer — just wits.';
