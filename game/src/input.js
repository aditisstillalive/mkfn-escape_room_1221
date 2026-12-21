// Mouse and keyboard. The canvas is letterboxed to the window; pointer positions are turned back
// into the 1280x800 layout. A click goes to the interface first (slots, keys, buttons), then the room.
// Keys: digits type on a focused keypad (else pick inventory slots), Backspace clears a keypad or dial, Enter
// enters / sets / tries / pulls, arrows turn a dial, H asks for a hint, M mutes, Esc lets go, R restarts.

import { VIEW } from './config.js';
import { KIND_DIAL, KIND_KEYPAD, KIND_LEVER, KIND_WHEELS } from './locks.js';
import { hitAt } from './ui-hits.js';
import { startAudio, toggleMute } from './audio.js';

export function attachInput(canvas, getGame, view, onRestart) {
  const pointer = { x: 0, y: 0, inside: false };

  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left - view.offsetX) / view.scale,
      y: (event.clientY - rect.top - view.offsetY) / view.scale,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(event);
    pointer.x = p.x;
    pointer.y = p.y;
    pointer.inside = p.x >= 0 && p.y >= 0 && p.x <= VIEW.width && p.y <= VIEW.height;
    canvas.style.cursor = hitAt(p.x, p.y) || getGame().hitTest(p.x, p.y)?.object ? 'pointer' : 'default';
  });
  canvas.addEventListener('pointerleave', () => {
    pointer.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    startAudio();
    const p = toLogical(event);
    const game = getGame();
    if (event.button === 2) {
      game.state.selected = null;
      return;
    }
    const region = hitAt(p.x, p.y);
    if (region) region.action();
    else game.clickWorld(p.x, p.y);
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  window.addEventListener('keydown', (event) => {
    startAudio();
    const game = getGame();
    const key = event.key;
    const focused = game.focusedLock();
    const kind = focused && !focused.state.open ? focused.def.kind : null;
    if (/^[0-9]$/.test(key)) {
      if (kind === KIND_KEYPAD) game.keypadPress(key);
      else if (key !== '0') game.selectItem(Number(key) - 1);
    } else if (key === 'Backspace') {
      if (kind === KIND_KEYPAD) game.keypadClear();
      else if (kind === KIND_DIAL) game.dialClear();
    } else if (key === 'Enter') {
      if (kind === KIND_KEYPAD) game.keypadEnter();
      else if (kind === KIND_DIAL) game.dialSet();
      else if (kind === KIND_WHEELS) game.wheelTry();
      else if (kind === KIND_LEVER) game.leverPull();
    } else if (key === 'ArrowLeft' && kind === KIND_DIAL) game.dialTurn(-1);
    else if (key === 'ArrowRight' && kind === KIND_DIAL) game.dialTurn(1);
    else if (key === 'h' || key === 'H') game.requestHint();
    else if (key === 'm' || key === 'M') game.say(toggleMute() ? 'Sound off.' : 'Sound on.');
    else if (key === 'Escape') game.state.selected = null;
    else if ((key === 'r' || key === 'R') && game.state.phase === 'won') onRestart();
    else return;
    event.preventDefault();
  });

  return pointer;
}
