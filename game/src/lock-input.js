// Input on the code locks, no drawing: keypad keys, dial turns and sets, wheel spins, the lever, and
// what a wrong answer costs. Mixed into EscapeGame, so input, shots and tests call game.dialTurn(...).

import { RULES } from './config.js';
import { KIND_DIAL, KIND_KEYPAD, KIND_LEVER, KIND_WHEELS, answerIsRight, dialStep, notReadyText, resetDial } from './locks.js';

export const lockInput = {
  /** Whether the focused device is ready for input; says why not when it is not. */
  deviceReady() {
    const f = this.focusedLock();
    if (!f || this.state.phase !== 'play') return null;
    if (f.state.open) return null;
    if (f.state.lockoutUntil > this.state.clock) {
      this.emit('deny');
      this.say(`The mechanism is seized. ${Math.ceil(f.state.lockoutUntil - this.state.clock)} s.`, 'bad');
      return null;
    }
    if (f.def.requires && !f.def.requires(this)) {
      this.emit('deny');
      this.say(notReadyText(f.def, this), 'bad');
      return null;
    }
    return f;
  },

  keypadPress(digit) {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_KEYPAD) return;
    if (f.state.entry.length >= f.def.code.length) return;
    f.state.entry += String(digit);
    this.emit('key', { digit });
  },

  keypadClear() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_KEYPAD) return;
    f.state.entry = '';
    this.emit('clear');
  },

  keypadEnter() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_KEYPAD) return;
    if (f.state.entry.length < f.def.code.length) {
      this.emit('deny');
      this.say(`It wants ${f.def.code.length} digits.`);
      return;
    }
    this.submit(f);
  },

  /** One click of the dial: -1 turns left (anticlockwise), +1 right. The last way turned is remembered. */
  dialTurn(dir) {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_DIAL) return;
    f.state.position = dialStep(f.state.position, dir, f.def.size);
    f.state.lastDir = dir;
    this.emit('tick', { dir });
  },

  /** Set the number under the pointer, with the way it was turned to; the third set is judged. */
  dialSet() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_DIAL) return;
    f.state.picks.push(f.state.position);
    f.state.dirs.push(f.state.lastDir);
    f.state.lastDir = 0;
    this.emit('set', { value: f.state.position, picks: [...f.state.picks], of: f.def.code.length });
    if (f.state.picks.length === f.def.code.length) this.submit(f);
  },

  dialClear() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_DIAL) return;
    resetDial(f.state);
    this.emit('clear');
  },

  wheelSpin(index, dir) {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_WHEELS) return;
    const n = f.def.alphabet.length;
    f.state.wheels[index] = (f.state.wheels[index] + dir + n) % n;
    this.emit('tick', { dir });
  },

  wheelTry() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_WHEELS) return;
    this.submit(f);
  },

  /** The lever opens when the room agrees with the glass; a jam does not say how close it was. */
  leverPull() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_LEVER) return;
    f.state.pull = this.state.clock;
    if (f.def.agrees(this)) this.openLock(f.def.id);
    else this.wrong(f, f.def.wrongText ?? 'The lever jams.');
  },

  submit(f) {
    if (answerIsRight(f.def, f.state)) this.openLock(f.def.id);
    else this.wrong(f, f.def.wrongText ?? 'Wrong.');
  },

  /** A wrong answer: +30 s, a crack in the glass, and after three in a row the device seizes. */
  wrong(f, text) {
    const s = this.state;
    f.state.streak += 1;
    f.state.wrong += 1;
    f.state.flash = s.clock;
    s.cracks += 1;
    s.penalty += RULES.wrongPenaltySeconds;
    if (f.def.kind === KIND_KEYPAD) f.state.entry = '';
    if (f.def.kind === KIND_DIAL) resetDial(f.state);
    let line = `${text} The glass cracks: +${RULES.wrongPenaltySeconds} s.`;
    const seized = f.state.streak >= RULES.lockoutAfter;
    if (seized) {
      f.state.lockoutUntil = s.clock + RULES.lockoutSeconds;
      f.state.streak = 0;
      line += ` It seizes for ${RULES.lockoutSeconds} s.`;
    }
    this.emit('crack', { lock: f.def.id, seized });
    this.say(line, 'bad');
  },
};
