// Riddle Rack — every pixel the player sees. render(state) redraws the whole
// screen from state, so the picture on screen is always exactly the game state:
// the start screen with the rules, a round in progress with its feedback, or
// the end of the game with its stars. Clue text is set with textContent,
// never innerHTML, so a clue can never break the page.
import { CONTROLS_LINE, FOOTER_LINE, HOW_TO_PLAY, TAGLINE } from './howto.js';
import { ROUND_COUNT, SPARKS_PER_ROUND, WORDS_PER_ROUND, maxScore } from './words.js';
import { spelledWord } from './rack.js';

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function starsFor(score) {
  if (score >= 950) return 3;
  if (score >= 700) return 2;
  return 1;
}

function howToPanel() {
  const panel = el('section', 'howto');
  panel.appendChild(el('h2', 'howto-title', 'HOW TO PLAY'));
  for (const rule of HOW_TO_PLAY) {
    const item = el('div', 'rule');
    item.appendChild(el('h3', 'rule-title', rule.title));
    item.appendChild(el('p', 'rule-body', rule.body));
    panel.appendChild(item);
  }
  panel.appendChild(el('p', 'controls', CONTROLS_LINE));
  return panel;
}

function renderStart(app, state) {
  const screen = el('div', 'screen start-screen');
  screen.appendChild(el('p', 'kicker', 'A WORD GAME'));
  screen.appendChild(el('h1', 'title', 'RIDDLE RACK'));
  screen.appendChild(el('p', 'tagline', TAGLINE));
  screen.appendChild(howToPanel());
  const play = el('button', 'big-button', '▶  PLAY — ROUND 1');
  play.setAttribute('data-action', 'start');
  screen.appendChild(play);
  screen.appendChild(el('p', 'footer-line', FOOTER_LINE));
  app.appendChild(screen);
}

function renderHud(app, state) {
  const hud = el('header', 'hud');
  hud.appendChild(el('div', 'hud-item', `ROUND ${state.roundIndex + 1} / ${ROUND_COUNT}`));
  hud.appendChild(el('div', 'hud-item score', `SCORE ${state.score}`));
  const sparks = el('div', 'hud-item sparks');
  sparks.appendChild(el('span', 'sparks-label', 'SPARKS '));
  for (let i = 0; i < SPARKS_PER_ROUND; i += 1) {
    sparks.appendChild(el('span', i < state.round.sparks ? 'spark on' : 'spark off', '●'));
  }
  hud.appendChild(sparks);
  hud.appendChild(el('div', 'hud-item', `WORDS ${state.wordsSolved} / ${WORDS_PER_ROUND * ROUND_COUNT}`));
  const help = el('button', 'help-button', '? HOW TO PLAY');
  help.setAttribute('data-action', 'help');
  hud.appendChild(help);
  app.appendChild(hud);
}

function renderClues(app, state) {
  const list = el('div', 'clues');
  state.round.words.forEach((word, index) => {
    const card = el('div', 'clue-card' + (state.round.selected === index ? ' selected' : '') + (word.solved ? ' solved' : '') + (word.missed ? ' missed' : ''));
    card.setAttribute('data-action', 'select-word');
    card.setAttribute('data-index', String(index));
    const head = el('div', 'clue-head');
    head.appendChild(el('span', 'clue-num', `RIDDLE ${index + 1}`));
    head.appendChild(el('span', 'clue-state', word.solved ? '✓ SOLVED' : word.missed ? '✗ MISSED' : `${word.answer.length} LETTERS`));
    card.appendChild(head);
    card.appendChild(el('p', 'clue-text', word.clue));
    const slots = el('div', 'slots' + (state.shakeWord === index ? ' shake' : ''));
    word.filled.forEach((tileId, slotIndex) => {
      const slot = el('button', 'slot' + (tileId === null ? ' empty' : ' filled') + (word.solved ? ' locked' : ''));
      slot.setAttribute('data-action', 'unplace');
      slot.setAttribute('data-word', String(index));
      slot.setAttribute('data-slot', String(slotIndex));
      slot.textContent = tileId === null ? '' : state.round.tiles[tileId].letter;
      slot.disabled = word.solved || word.missed;
      slots.appendChild(slot);
    });
    card.appendChild(slots);
    if (word.missed) {
      card.appendChild(el('p', 'answer-reveal', `The answer was ${word.answer}.`));
    }
    list.appendChild(card);
  });
  app.appendChild(list);
}

function renderRack(app, state) {
  const wrap = el('div', 'rack-wrap');
  wrap.appendChild(el('p', 'rack-label', 'THE SHARED RACK — each tile can be used once'));
  const rack = el('div', 'rack');
  for (const tile of state.round.tiles) {
    const button = el('button', 'tile' + (tile.used ? ' used' : ''));
    button.setAttribute('data-action', 'place');
    button.setAttribute('data-tile', String(tile.id));
    button.textContent = tile.letter;
    button.disabled = tile.used || state.round.cleared || state.round.failed;
    rack.appendChild(button);
  }
  wrap.appendChild(rack);
  const controls = el('div', 'round-controls');
  const check = el('button', 'action-button check', '✓  CHECK  (Enter)');
  check.setAttribute('data-action', 'check');
  check.disabled = state.round.cleared || state.round.failed;
  const clear = el('button', 'action-button', 'CLEAR WORD');
  clear.setAttribute('data-action', 'clear');
  clear.disabled = state.round.cleared || state.round.failed;
  controls.appendChild(check);
  controls.appendChild(clear);
  if (state.round.cleared || state.round.failed) {
    const next = el('button', 'action-button next', state.roundIndex + 1 >= ROUND_COUNT ? 'SEE RESULTS  →' : 'NEXT ROUND  →');
    next.setAttribute('data-action', 'next-round');
    controls.appendChild(next);
  }
  wrap.appendChild(controls);
  app.appendChild(wrap);
}

function renderMessage(app, state) {
  const banner = el('div', `message ${state.message.kind}`, state.message.text);
  app.appendChild(banner);
}

function renderPlay(app, state) {
  const screen = el('div', 'screen play-screen');
  app.appendChild(screen);
  renderHud(screen, state);
  renderMessage(screen, state);
  renderClues(screen, state);
  renderRack(screen, state);
  if (state.showHowTo) {
    const overlay = el('div', 'overlay');
    const box = el('div', 'overlay-box');
    box.appendChild(howToPanel());
    const close = el('button', 'big-button', 'BACK TO THE RACK');
    close.setAttribute('data-action', 'close-help');
    box.appendChild(close);
    overlay.appendChild(box);
    screen.appendChild(overlay);
  }
}

function renderEnd(app, state) {
  const stats = state.endStats;
  const screen = el('div', 'screen end-screen');
  screen.appendChild(el('p', 'kicker', 'RACK CLEARED!'));
  screen.appendChild(el('h1', 'title', 'GAME OVER'));
  const stars = el('div', 'stars', '★'.repeat(stats.stars) + '☆'.repeat(3 - stats.stars));
  screen.appendChild(stars);
  const table = el('div', 'results');
  const rows = [
    ['FINAL SCORE', String(stats.score)],
    ['BEST POSSIBLE', String(maxScore())],
    ['RIDDLES SOLVED', `${stats.wordsSolved} / ${stats.wordsTotal}`],
    ['SPARKS LEFT', String(stats.sparksLeft)],
    ['ROUNDS PLAYED', String(ROUND_COUNT)],
  ];
  for (const [label, value] of rows) {
    const row = el('div', 'result-row');
    row.appendChild(el('span', 'result-label', label));
    row.appendChild(el('span', 'result-value', value));
    table.appendChild(row);
  }
  screen.appendChild(table);
  screen.appendChild(el('p', 'end-note', stats.wordsSolved === stats.wordsTotal
    ? 'Every riddle solved — a perfect rack. The letters bow to you.'
    : 'Some riddles slipped away — the rack is waiting for a rematch.'));
  const again = el('button', 'big-button', '↻  PLAY AGAIN');
  again.setAttribute('data-action', 'restart');
  screen.appendChild(again);
  screen.appendChild(el('p', 'footer-line', FOOTER_LINE));
  app.appendChild(screen);
}

/** Redraw the whole screen from state. */
export function render(state) {
  const app = document.getElementById('app');
  app.replaceChildren();
  if (state.screen === 'start') renderStart(app, state);
  else if (state.screen === 'play') renderPlay(app, state);
  else renderEnd(app, state);
}

export { starsFor, spelledWord };
