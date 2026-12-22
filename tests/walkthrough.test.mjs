// Plays the whole game headless with node's test runner: every room escapes by its solution, the
// glass clues are all reachable, wrong codes crack the glass and lock out, and hints wait for a stall.
//   node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { EscapeGame } from '../game/src/game.js';
import { SOLUTION, playRoom, playStep, playToRoom } from '../game/src/walkthrough.js';
import { RULES } from '../game/src/config.js';
import { findRecipe } from '../game/src/items.js';
import { currentStamp, resetStamps, stampFor } from '../game/src/stamps.js';

test('the full solution escapes all three rooms', () => {
  const game = new EscapeGame();
  for (let room = 0; room < 3; room += 1) {
    assert.equal(game.state.roomIndex, room);
    playRoom(game);
    assert.equal(game.state.phase, 'escaping', `room ${game.room.id} did not open`);
    for (const def of game.room.locks) assert.ok(game.isOpen(def.id), `${def.id} still locked`);
    assert.equal(game.state.noted.length, game.glassClues().length, `${game.room.id}: not every glass clue noted`);
    game.update(RULES.escapeSeconds + 0.1);
  }
  assert.equal(game.state.phase, 'won');
  assert.equal(game.state.cracks, 0);
});

test('every room has three locks and at least five glass clues', () => {
  const game = new EscapeGame();
  for (const room of game.rooms) {
    assert.equal(room.locks.length, 3, room.id);
    assert.ok(room.objects.filter((o) => o.glass).length >= 5, room.id);
    assert.ok(room.locks.some((l) => l.final), room.id);
  }
});

test('reading the glass clock by where the hands point is wrong, and three wrongs lock out', () => {
  const game = new EscapeGame();
  playRoom(game, 6); // up to focusing the wardrobe keypad
  for (let i = 0; i < 3; i += 1) {
    for (const d of '0240') game.keypadPress(d);
    game.keypadEnter();
  }
  assert.equal(game.state.cracks, 3);
  assert.equal(game.state.penalty, 3 * RULES.wrongPenaltySeconds);
  for (const d of '1020') game.keypadPress(d);
  game.keypadEnter();
  assert.equal(game.isOpen('wardrobe'), false, 'lockout should refuse input');
  game.update(RULES.lockoutSeconds + 1);
  for (const d of '1020') game.keypadPress(d);
  game.keypadEnter();
  assert.equal(game.isOpen('wardrobe'), true);
});

test('reading the glass books left to right as the glass shows them is wrong', () => {
  const game = new EscapeGame();
  playToRoom(game, 1);
  playRoom(game, 11); // focused on the safe
  for (const d of '7468') game.keypadPress(d);
  game.keypadEnter();
  assert.equal(game.isOpen('safe'), false);
  assert.equal(game.state.cracks, 1);
});

test('the rug gives no key until the glass has been read', () => {
  const game = new EscapeGame();
  game.clickObject('rug', 'real');
  assert.equal(game.has('brass-key'), false);
  playStep(game, ['glass', 'rug']);
  game.clickObject('rug', 'real');
  assert.equal(game.has('brass-key'), true);
});

test('matching the globe as it looks (not as it is) leaves the lever jammed', () => {
  const game = new EscapeGame();
  playToRoom(game, 1);
  const steps = SOLUTION.study;
  steps.slice(0, 15).forEach((s) => playStep(game, s));
  playStep(game, ['turn-globe-to', 7]); // the mirror image of stop 1
  playStep(game, ['click', 'hourglass']);
  playStep(game, ['click', 'lever']);
  game.leverPull();
  assert.equal(game.isOpen('lever'), false);
});

test('hints are refused until the room stalls, then come nudge first', () => {
  const game = new EscapeGame();
  game.requestHint();
  assert.equal(game.state.hintsUsed, 0);
  game.update(RULES.stallSeconds + 1);
  game.requestHint();
  assert.equal(game.state.hintsUsed, 1);
  assert.equal(game.state.hint.tier, 0);
  game.update(RULES.stallSeconds + 1);
  game.requestHint();
  assert.equal(game.state.hint.tier, 1);
});

/** Room I played up to its door dial, knob fitted and focused, nothing set yet. */
function atDoorDial() {
  const game = new EscapeGame();
  playRoom(game, SOLUTION.vanity.length - 1);
  assert.equal(game.focusedLock().def.id, 'door');
  return game;
}

/** Turn the focused dial `dir` until it reads `n` (at least one click), then set it. */
function turnAndSet(game, n, dir) {
  do game.dialTurn(dir);
  while (game.focusedLock().state.position !== n);
  game.dialSet();
}

test('the dial wants left, right, left: the right numbers turned the wrong way crack the glass', () => {
  const game = atDoorDial();
  turnAndSet(game, 10, 1); // right, where the note says left
  turnAndSet(game, 5, 1);
  turnAndSet(game, 1, -1);
  assert.equal(game.isOpen('door'), false);
  assert.equal(game.state.cracks, 1);
  const st = game.state.locks.door;
  assert.deepEqual([st.picks, st.dirs, st.lastDir], [[], [], 0], 'a wrong try forgets picks and turns');
  turnAndSet(game, 10, -1);
  turnAndSet(game, 5, 1);
  turnAndSet(game, 1, -1);
  assert.equal(game.isOpen('door'), true);
});

test('the dial judges directions only when the third number is set, and CLEAR starts over', () => {
  const game = atDoorDial();
  turnAndSet(game, 10, 1); // wrong way, but nothing is said yet
  assert.equal(game.state.cracks, 0);
  assert.equal(game.state.locks.door.picks.length, 1);
  game.dialClear();
  const st = game.state.locks.door;
  assert.deepEqual([st.picks, st.dirs, st.lastDir], [[], [], 0]);
  game.dialSet(); // set with no turn since the clear: no direction recorded
  turnAndSet(game, 5, 1);
  turnAndSet(game, 1, -1);
  assert.equal(game.isOpen('door'), false, 'a pick set without turning has no direction');
  assert.equal(game.state.cracks, 1);
});

test('a jammed lever never says how many parts agree', () => {
  const game = new EscapeGame();
  playToRoom(game, 1);
  SOLUTION.study.slice(0, 16).forEach((s) => playStep(game, s)); // globe at stop 1, hourglass not flipped
  playStep(game, ['click', 'lever']);
  game.leverPull();
  assert.equal(game.isOpen('lever'), false);
  const said = game.state.message.text;
  assert.match(said, /jams/);
  assert.doesNotMatch(said, /\d+ of \d+|agree/, `the jam leaks a count: "${said}"`);
});

test('a full tray sets an item down with a warning and hands it over once a slot is free', () => {
  const game = new EscapeGame();
  game.state.inventory = ['match', 'matchbox', 'study-letter', 'globe-key', 'agree-card', 'key-bow', 'key-stem', 'moon-crank'];
  game.give('brass-key');
  assert.ok(!game.has('brass-key'));
  assert.equal(game.state.message.tone, 'bad');
  assert.match(game.state.message.text, /hands are full/);
  game.take('match');
  assert.ok(game.has('brass-key'), 'the waiting item comes to hand');
});

test('Room I items stay in Room I: the mended note does not follow into the Study', () => {
  const game = new EscapeGame();
  playToRoom(game, 1);
  assert.deepEqual(game.state.inventory, []);
});

test('a hint keeps the lamp lit while it shows, and new progress puts it out', () => {
  const game = new EscapeGame();
  game.update(RULES.stallSeconds + 1);
  game.requestHint();
  assert.ok(game.state.hint, 'the hint is showing');
  playStep(game, ['glass', 'writing']);
  assert.equal(game.state.hint, null);
});

test('a combine takes its slot before a waiting item, which then flies in from where it was found', () => {
  const game = new EscapeGame();
  game.state.inventory = ['note-left', 'note-right', 'match', 'matchbox', 'study-letter', 'globe-key', 'agree-card', 'key-bow'];
  game.give('brass-key', 'rug');
  assert.ok(!game.has('brass-key'));
  game.drainEvents();
  game.update(5);
  game.selectItem(0);
  game.selectItem(1);
  const inv = game.state.inventory;
  assert.ok(game.has('whole-note') && game.has('brass-key'));
  assert.ok(inv.indexOf('whole-note') < inv.indexOf('brass-key'), 'the made item is placed first');
  const pickup = game.drainEvents().find((e) => e.type === 'pickup' && e.item === 'brass-key');
  assert.deepEqual([pickup.x, pickup.y], [game.objectCenter('rug', 'real').x, game.objectCenter('rug', 'real').y]);
  assert.equal(game.state.lastProgress, game.state.clock, 'its landing counts as progress');
});

test('the door dial will not turn until the torn note is mended', () => {
  const game = new EscapeGame();
  const steps = SOLUTION.vanity.filter((s) => s[0] !== 'combine' && s[0] !== 'dial');
  steps.forEach((s) => playStep(game, s));
  assert.ok(game.flag('knobFitted'));
  game.focusLock('door');
  game.dialTurn(-1);
  assert.equal(game.state.locks.door.position, 12, 'the dial refuses without the mended note');
  assert.match(game.state.message.text, /torn in two/);
  playStep(game, ['combine', 'note-left', 'note-right']);
  game.focusLock('door');
  game.dialTurn(-1);
  assert.equal(game.state.locks.door.position, 11);
});

test('the pickup line from a freed slot is added to the recipe text, not written over it', () => {
  const game = new EscapeGame();
  game.state.inventory = ['note-left', 'note-right', 'match', 'matchbox', 'study-letter', 'globe-key', 'agree-card', 'key-bow'];
  game.give('brass-key', 'rug');
  game.update(1);
  game.selectItem(0);
  game.selectItem(1);
  const text = game.state.message.text;
  assert.ok(text.startsWith(findRecipe('note-left', 'note-right').text), text);
  assert.match(text, /With a hand free, you pick up the brass key\.$/);
  game.update(1);
  game.say('Something else.');
  assert.equal(game.state.message.text, 'Something else.', 'the line does not ride along with a later action');
});

test('a new room clears the last room\'s stamp', () => {
  const game = new EscapeGame();
  resetStamps();
  stampFor(game, { type: 'unlock', final: false }, 0);
  assert.ok(currentStamp());
  stampFor(game, { type: 'room', index: 1 }, 1);
  assert.equal(currentStamp(), null);
});
