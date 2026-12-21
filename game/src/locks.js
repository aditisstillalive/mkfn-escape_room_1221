// The four kinds of lock and their state, with no drawing in them: a key lock (an item opens it), a
// keypad (digits, then enter), a dial (turn to a number, set, three times) and letter or digit
// wheels. A fifth, the accord lever, opens when room states match a rule the room supplies.

export const KIND_KEY = 'key';
export const KIND_KEYPAD = 'keypad';
export const KIND_DIAL = 'dial';
export const KIND_WHEELS = 'wheels';
export const KIND_LEVER = 'lever';

/** Fresh state for one lock definition. */
export function createLockState(def) {
  const state = { open: false, streak: 0, lockoutUntil: 0, wrong: 0, flash: 0, status: '' };
  if (def.kind === KIND_KEYPAD) state.entry = '';
  if (def.kind === KIND_DIAL) {
    state.position = def.start ?? 12;
    state.picks = [];
    state.angle = 0;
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
  if (def.kind === KIND_DIAL) return state.picks.join('-') === def.code.join('-');
  return lockAnswer(def, state) === def.code;
}

/** The dial position one click on from `position` going `dir` (+1 clockwise, -1 anticlockwise), 1..size. */
export function dialStep(position, dir, size = 12) {
  const next = position + dir;
  if (next < 1) return size;
  if (next > size) return 1;
  return next;
}

/** The turning direction the dial expects for its next pick: left, right, left. */
export function dialDirectionFor(pickIndex) {
  return pickIndex % 2 === 0 ? 'left' : 'right';
}
