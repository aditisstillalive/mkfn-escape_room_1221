// Plays the whole game headless with node's test runner: every room escapes by its solution, the
// glass clues are all reachable, wrong codes crack the glass and lock out, and hints wait for a stall.
//   node --test tests/
import test from 'node:test';
import assert from 'node:assert/strict';
import { EscapeGame } from '../game/src/game.js';
import { SOLUTION, playRoom, playStep, playToRoom } from '../game/src/walkthrough.js';
import { RULES } from '../game/src/config.js';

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
