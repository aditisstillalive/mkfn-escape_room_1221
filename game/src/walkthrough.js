// The solution, written as the clicks a player makes: the node test plays it to prove every room can
// be escaped, and the screenshot scenes play part of it so each shot is a real moment of play.

import { KIND_DIAL, KIND_WHEELS } from './locks.js';
import { RULES } from './config.js';

/** Seconds of play each step takes: short enough that a final lock's escape is still showing after it. */
export const STEP_SECONDS = 1.5;

export const SOLUTION = {
  vanity: [
    ['glass', 'writing'],
    ['glass', 'rug'],
    ['click', 'rug'],
    ['use', 'brass-key', 'drawer'],
    ['glass', 'clock'],
    ['click', 'wardrobe'],
    ['keypad', '1020'],
    ['combine', 'note-left', 'note-right'],
    ['glass', 'door'],
    ['glass', 'door-dial'],
    ['use', 'dial-knob', 'door'],
    ['dial', [10, 5, 1]],
  ],
  study: [
    ['glass', 'candle'],
    ['click', 'ashtray'],
    ['glass', 'blotter'],
    ['click', 'desk-drawer'],
    ['wheels', 'MOTH'],
    ['combine', 'match', 'matchbox'],
    ['use', 'lit-match', 'candle'],
    ['glass', 'painting'],
    ['click', 'painting'],
    ['glass', 'books'],
    ['click', 'safe'],
    ['keypad', '8647'],
    ['glass', 'globe'],
    ['glass', 'hourglass'],
    ['use', 'globe-key', 'globe'],
    ['turn-globe-to', 1],
    ['click', 'hourglass'],
    ['click', 'lever'],
    ['lever'],
  ],
  nursery: [
    ['glass', 'tally'],
    ['glass', 'mobile'],
    ['glass', 'dolls'],
    ['glass', 'window'],
    ['glass', 'blocks'],
    ['click', 'chest'],
    ['wheels', '3124'],
    ['glass', 'horse'],
    ['click', 'horse'],
    ['combine', 'key-bow', 'key-stem'],
    ['use', 'winding-key', 'music-box'],
    ['glass', 'moon-dial'],
    ['use', 'moon-crank', 'moon-dial'],
    ['dial', [4, 11, 7]],
  ],
};

/** Select an inventory item by id, as a click on its slot. */
function selectById(game, item) {
  const index = game.state.inventory.indexOf(item);
  if (index === -1) throw new Error(`walkthrough: ${item} is not held in ${game.room.id}`);
  game.selectItem(index);
}

/** Enter a code on the focused wheels: spin each wheel the shorter way to its symbol, then try. */
function setWheels(game, code) {
  const f = game.focusedLock();
  if (!f || f.def.kind !== KIND_WHEELS) throw new Error('walkthrough: no wheels focused');
  code.split('').forEach((symbol, i) => {
    const target = f.def.alphabet.indexOf(symbol);
    while (f.state.wheels[i] !== target) game.wheelSpin(i, 1);
  });
  game.wheelTry();
}

/** Turn the focused dial to each number, left, right, left, and set it. A number the dial already
 *  points at still gets its turn: a full revolution, so the dial knows which way it went. */
function setDial(game, numbers) {
  const f = game.focusedLock();
  if (!f || f.def.kind !== KIND_DIAL) throw new Error('walkthrough: no dial focused');
  numbers.forEach((n, i) => {
    const dir = i % 2 === 0 ? -1 : 1;
    do game.dialTurn(dir);
    while (f.state.position !== n);
    game.dialSet();
  });
}

/** Play one step of the solution, then let `seconds` of play pass. */
export function playStep(game, step, seconds = STEP_SECONDS) {
  const [kind, a, b] = step;
  if (kind === 'glass') game.clickObject(a, 'glass');
  else if (kind === 'click') game.clickObject(a, 'real');
  else if (kind === 'use') {
    selectById(game, a);
    game.clickObject(b, 'real');
  } else if (kind === 'combine') {
    selectById(game, a);
    selectById(game, b);
  } else if (kind === 'keypad') {
    for (const d of a) game.keypadPress(d);
    game.keypadEnter();
  } else if (kind === 'wheels') setWheels(game, a);
  else if (kind === 'dial') setDial(game, a);
  else if (kind === 'lever') game.leverPull();
  else if (kind === 'turn-globe-to') {
    let guard = 0;
    while (Number(game.state.flags.globe) !== a && guard++ < 8) game.clickObject('globe', 'real');
  } else throw new Error(`walkthrough: unknown step ${kind}`);
  game.update(seconds);
}

/** Play a room's solution from its start, the first `count` steps (all by default). */
export function playRoom(game, count = Infinity, seconds = STEP_SECONDS) {
  const steps = SOLUTION[game.room.id];
  steps.slice(0, count).forEach((step) => playStep(game, step, seconds));
}

/** Play rooms until `roomIndex` is the current room, letting each escape finish. */
export function playToRoom(game, roomIndex, seconds = STEP_SECONDS) {
  while (game.state.roomIndex < roomIndex) {
    playRoom(game, Infinity, Math.min(seconds, STEP_SECONDS));
    game.update(seconds);
    game.update(RULES.escapeSeconds + 0.1);
  }
}
