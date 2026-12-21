// Lock kinds and their state, no drawing: key, keypad, dial (three set numbers), letter or digit
// wheels, and the accord lever that opens when the room matches a rule.

export const KIND_KEY = 'key';
export const KIND_KEYPAD = 'keypad';
export const KIND_DIAL = 'dial';
export const KIND_WHEELS = 'wheels';
export const KIND_LEVER = 'lever';

/** The word each lock kind goes by on badges and tags. */
export const KIND_WORD = { [KIND_KEY]: 'KEY', [KIND_KEYPAD]: 'KEYPAD', [KIND_DIAL]: 'DIAL', [KIND_WHEELS]: 'WHEELS', [KIND_LEVER]: 'LEVER' };

/** Why a lock that `requires` something is not ready yet: a fixed line, or one that depends on the game. */
export function notReadyText(def, game) {
  return typeof def.notReadyText === 'function' ? def.notReadyText(game) : def.notReadyText;
}

/** Fresh state for one lock definition. */
export function createLockState(def) {
  const state = { open: false, streak: 0, lockoutUntil: 0, wrong: 0, flash: 0, status: '' };
  if (def.kind === KIND_KEYPAD) state.entry = '';
  if (def.kind === KIND_DIAL) {
    state.position = def.start ?? 12;
    resetDial(state);
  }
  if (def.kind === KIND_WHEELS) state.wheels = def.code.split('').map(() => 0);
  if (def.kind === KIND_LEVER) state.pull = 0;
  return state;
}

/** The symbol shown on wheel `index` of a wheels lock at `position`. */
export function wheelSymbol(def, position) {
  return def.alphabet[((position % def.alphabet.length) + def.alphabet.length) % def.alphabet.length];
}

/** What the lock currently spells, for a code lock: the keypad entry, dial picks or wheel symbols. */
export function lockAnswer(def, state) {
  if (def.kind === KIND_KEYPAD) return state.entry;
  if (def.kind === KIND_DIAL) return state.picks.join('-');
  if (def.kind === KIND_WHEELS) return state.wheels.map((p) => wheelSymbol(def, p)).join('');
  return '';
}

/** Whether a code lock's answer is its code. */
export function answerIsRight(def, state) {
  if (def.kind === KIND_DIAL) return state.picks.join('-') === def.code.join('-') && dialTurnsRight(state.dirs);
  return lockAnswer(def, state) === def.code;
}

/** The dial position one click on from `position` going `dir` (+1 clockwise, -1 anticlockwise), 1..size. */
export function dialStep(position, dir, size = 12) {
  const next = position + dir;
  if (next < 1) return size;
  if (next > size) return 1;
  return next;
}

/** Forget a dial's picks and the way it was last turned. */
export function resetDial(state) {
  state.picks = [];
  state.dirs = [];
  state.lastDir = 0;
}

/** The turning direction the dial expects for pick `pickIndex`: left, right, left. */
export function dialDirectionFor(pickIndex) {
  return pickIndex % 2 === 0 ? 'left' : 'right';
}

/** Whether each pick was turned to the way the dial expects: -1 (left), +1 (right), -1 (left). */
export function dialTurnsRight(dirs) {
  return dirs.every((d, i) => d === (dialDirectionFor(i) === 'left' ? -1 : 1));
}
