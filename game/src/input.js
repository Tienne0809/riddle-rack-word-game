// Riddle Rack — mouse and keyboard input. Every click and keypress funnels
// into the same small action functions main.js owns, so a tile click, a typed
// letter and the self-test all play by exactly the same rules.
import { WORDS_PER_ROUND } from './words.js';

/** Wire one delegated click handler and one key handler onto the page. */
export function attachInput(actions) {
  document.getElementById('app').addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.getAttribute('data-action');
    if (action === 'start') actions.startGame();
    else if (action === 'restart') actions.restart();
    else if (action === 'help') actions.showHelp();
    else if (action === 'close-help') actions.hideHelp();
    else if (action === 'select-word') actions.selectWord(Number(target.getAttribute('data-index')));
    else if (action === 'place') actions.placeTile(Number(target.getAttribute('data-tile')));
    else if (action === 'unplace') actions.unplace(Number(target.getAttribute('data-word')), Number(target.getAttribute('data-slot')));
    else if (action === 'check') actions.checkWord();
    else if (action === 'clear') actions.clearWord();
    else if (action === 'next-round') actions.nextRound();
  });

  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      actions.typeLetter(key.toUpperCase());
      event.preventDefault();
    } else if (key === 'Backspace') {
      actions.backspace();
      event.preventDefault();
    } else if (key === 'Enter') {
      actions.checkWord();
      event.preventDefault();
    } else if (key === 'Escape') {
      actions.hideHelp();
    } else if (key === '1' || key === '2' || key === '3') {
      const index = Number(key) - 1;
      if (index < WORDS_PER_ROUND) actions.selectWord(index);
    }
  });
}
