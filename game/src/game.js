// The game's rules with no drawing in them: which room you are in, what you hold, which glass
// clues you have noted, which locks are open, the clock, cracks and hints. Input, the screenshot
// scenes and the node walkthrough all drive the game through these same methods, and the game
// reports what happened as events (pickup, unlock, crack, ...) for the sound and effects to answer.

import { FRAME_HALF, LAYOUT, MIRROR_X, RULES } from './config.js';
import { ITEMS, findRecipe } from './items.js';
import { KIND_DIAL, KIND_KEY, KIND_KEYPAD, KIND_LEVER, KIND_WHEELS, answerIsRight, createLockState, dialStep } from './locks.js';
import { ROOMS } from './rooms/index.js';
import { hintFor, isStalled } from './hints.js';

export const SIDE_REAL = 'real';
export const SIDE_GLASS = 'glass';

export class EscapeGame {
  constructor(rooms = ROOMS) {
    this.rooms = rooms;
    this.events = [];
    this.state = {
      roomIndex: 0,
      clock: 0,
      penalty: 0,
      cracks: 0,
      hintsUsed: 0,
      lastProgress: 0,
      flags: {},
      inventory: [],
      selected: null,
      locks: {},
      noted: [],
      focus: null,
      message: null,
      hint: null,
      hintTiers: {},
      phase: 'play',
      escapeAt: 0,
      roomTimes: [],
      roomStartedAt: 0,
      cracksByRoom: [],
    };
    this.enterRoom(0);
  }

  get room() {
    return this.rooms[this.state.roomIndex];
  }

  /** Seconds shown on the clock: time played plus penalties. */
  get shownTime() {
    return this.state.clock + this.state.penalty;
  }

  // ---- rooms ----

  enterRoom(index) {
    const s = this.state;
    s.roomIndex = index;
    s.locks = {};
    for (const def of this.room.locks) s.locks[def.id] = createLockState(def);
    s.noted = [];
    s.inventory = s.inventory.filter((id) => ITEMS[id]?.keep);
    s.selected = null;
    s.focus = this.room.locks.find((d) => d.kind !== KIND_KEY)?.id ?? null;
    s.phase = 'play';
    s.hint = null;
    s.roomStartedAt = s.clock;
    s.lastProgress = s.clock;
    this.room.init?.(this);
    this.say(this.room.intro, 'room');
    this.emit('room', { index });
  }

  /** The room's glass clues, in the order the room lists them. */
  glassClues() {
    return this.room.objects.filter((o) => o.glass);
  }

  // ---- small helpers the rooms call ----

  flag(name) {
    return Boolean(this.state.flags[name]);
  }

  setFlag(name, value = true) {
    this.state.flags[name] = value;
  }

  has(item) {
    return this.state.inventory.includes(item);
  }

  noted(id) {
    return this.state.noted.includes(id);
  }

  isOpen(lockId) {
    return Boolean(this.state.locks[lockId]?.open);
  }

  lockDef(lockId) {
    return this.room.locks.find((d) => d.id === lockId) ?? null;
  }

  object(id) {
    return this.room.objects.find((o) => o.id === id) ?? null;
  }

  say(text, tone = 'info') {
    if (!text) return;
    this.state.message = { text, tone, at: this.state.clock };
  }

  emit(type, data = {}) {
    this.events.push({ type, at: this.state.clock, ...data });
  }

  /** Something moved the room forward: resets the stall timer that gates hints. */
  progress() {
    this.state.lastProgress = this.state.clock;
    this.state.hint = null;
  }

  give(item, fromObject = null) {
    const s = this.state;
    if (s.inventory.includes(item) || s.inventory.length >= RULES.inventorySlots) return;
    s.inventory.push(item);
    const center = fromObject ? this.objectCenter(fromObject, SIDE_REAL) : null;
    this.emit('pickup', { item, x: center?.x, y: center?.y, slot: s.inventory.length - 1 });
    this.progress();
  }

  take(item) {
    const s = this.state;
    const index = s.inventory.indexOf(item);
    if (index === -1) return;
    s.inventory.splice(index, 1);
    if (s.selected !== null && s.selected >= s.inventory.length) s.selected = null;
  }

  objectCenter(objOrId, side) {
    const obj = typeof objOrId === 'string' ? this.object(objOrId) : objOrId;
    if (!obj) return null;
    const [x, y, w, h] = obj.rect;
    const cx = x + w / 2;
    return { x: side === SIDE_GLASS ? 2 * MIRROR_X - cx : cx, y: y + h / 2 };
  }

  isVisible(obj) {
    return obj.visible ? obj.visible(this) : true;
  }

  // ---- the world: clicks on the real half and on the glass ----

  /** Which side and which object a point on the canvas falls on. */
  hitTest(x, y) {
    const { scene } = LAYOUT;
    if (y < scene.y || y > scene.y + scene.h) return null;
    let side;
    let rx = x;
    if (x < MIRROR_X - FRAME_HALF) side = SIDE_REAL;
    else if (x > MIRROR_X + FRAME_HALF) {
      side = SIDE_GLASS;
      rx = 2 * MIRROR_X - x;
    } else return { side: 'frame', object: null };
    const objects = this.room.objects;
    for (let i = objects.length - 1; i >= 0; i -= 1) {
      const o = objects[i];
      if (!this.isVisible(o)) continue;
      const [ox, oy, ow, oh] = o.rect;
      if (rx >= ox && rx <= ox + ow && y >= oy && y <= oy + oh) return { side, object: o };
    }
    return { side, object: null };
  }

  clickWorld(x, y) {
    if (this.state.phase !== 'play') return;
    const hit = this.hitTest(x, y);
    if (!hit) return;
    if (hit.side === 'frame') {
      this.say('Cold gilt. The glass is fixed to the wall and will not move.');
      return;
    }
    if (!hit.object) {
      if (this.state.selected !== null) this.state.selected = null;
      return;
    }
    if (hit.side === SIDE_GLASS) this.inspectGlass(hit.object);
    else this.useObject(hit.object);
  }

  /** Click an object by id on a side, as a player would: the walkthrough and the shots use this. */
  clickObject(id, side = SIDE_REAL) {
    const obj = this.object(id);
    if (!obj) throw new Error(`no object ${id} in ${this.room.id}`);
    const c = this.objectCenter(obj, side);
    this.clickWorld(c.x, c.y);
  }

  inspectGlass(obj) {
    const clue = obj.glass;
    const differs = clue && (!clue.when || clue.when(this));
    this.emit('glance', { id: obj.id });
    if (!differs) {
      this.say(`In the glass, the ${obj.name.toLowerCase()} is just as it is here.`);
      return;
    }
    if (!this.noted(obj.id)) {
      this.state.noted.push(obj.id);
      this.emit('note', { id: obj.id, number: this.state.noted.length });
      this.progress();
    }
    this.say(typeof clue.note === 'function' ? clue.note(this) : clue.note, 'clue');
  }

  useObject(obj) {
    const s = this.state;
    const held = s.selected !== null ? s.inventory[s.selected] : null;
    const lock = obj.lock ? this.lockDef(obj.lock) : null;
    if (held) {
      s.selected = null;
      const use = obj.use?.[held];
      if (use) {
        use(this);
        return;
      }
      if (lock && lock.kind === KIND_KEY && lock.item === held && !this.isOpen(lock.id)) {
        this.take(held);
        this.openLock(lock.id);
        return;
      }
      this.emit('deny');
      this.say(`The ${ITEMS[held].name.toLowerCase()} does nothing with the ${obj.name.toLowerCase()}.`);
      return;
    }
    if (obj.click && obj.click(this) !== false) return;
    if (lock) {
      if (this.isOpen(lock.id)) {
        this.say(typeof lock.openLook === 'function' ? lock.openLook(this) : lock.openLook ?? 'Open.');
        return;
      }
      if (lock.kind === KIND_KEY) {
        this.emit('rattle');
        this.say(lock.lockedText);
        return;
      }
      this.focusLock(lock.id);
      this.say(lock.prompt);
      return;
    }
    this.emit('glance', { id: obj.id });
    this.say(typeof obj.look === 'function' ? obj.look(this) : obj.look);
  }

  // ---- inventory ----

  selectItem(index) {
    const s = this.state;
    if (index < 0 || index >= s.inventory.length || s.phase !== 'play') return;
    if (s.selected === null) {
      s.selected = index;
      this.emit('select');
      this.say(`${ITEMS[s.inventory[index]].name}: ${ITEMS[s.inventory[index]].text}`, 'item');
      return;
    }
    if (s.selected === index) {
      s.selected = null;
      return;
    }
    this.combine(s.selected, index);
  }

  combine(firstIndex, secondIndex) {
    const s = this.state;
    const first = s.inventory[firstIndex];
    const second = s.inventory[secondIndex];
    s.selected = null;
    const recipe = findRecipe(first, second);
    if (!recipe) {
      this.emit('deny');
      this.say(`The ${ITEMS[first].name.toLowerCase()} and the ${ITEMS[second].name.toLowerCase()} do not go together.`);
      return;
    }
    for (const id of [first, second]) if (id !== recipe.keep) this.take(id);
    this.give(recipe.makes);
    this.emit('combine', { item: recipe.makes, slot: s.inventory.indexOf(recipe.makes) });
    this.say(recipe.text, 'good');
  }

  // ---- code locks ----

  focusLock(lockId) {
    this.state.focus = lockId;
    this.emit('focus', { lock: lockId });
  }

  focusedLock() {
    const id = this.state.focus;
    if (!id) return null;
    return { def: this.lockDef(id), state: this.state.locks[id] };
  }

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
      this.say(f.def.notReadyText, 'bad');
      return null;
    }
    return f;
  }

  keypadPress(digit) {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_KEYPAD) return;
    if (f.state.entry.length >= f.def.code.length) return;
    f.state.entry += String(digit);
    this.emit('key', { digit });
  }

  keypadClear() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_KEYPAD) return;
    f.state.entry = '';
    this.emit('clear');
  }

  keypadEnter() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_KEYPAD) return;
    if (f.state.entry.length < f.def.code.length) {
      this.emit('deny');
      this.say(`It wants ${f.def.code.length} digits.`);
      return;
    }
    this.submit(f);
  }

  dialTurn(dir) {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_DIAL) return;
    f.state.position = dialStep(f.state.position, dir, f.def.size);
    f.state.angle += dir;
    this.emit('tick', { dir });
  }

  dialSet() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_DIAL) return;
    f.state.picks.push(f.state.position);
    this.emit('set', { value: f.state.position });
    if (f.state.picks.length === f.def.code.length) this.submit(f);
  }

  wheelSpin(index, dir) {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_WHEELS) return;
    const n = f.def.alphabet.length;
    f.state.wheels[index] = (f.state.wheels[index] + dir + n) % n;
    this.emit('tick', { dir });
  }

  wheelTry() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_WHEELS) return;
    this.submit(f);
  }

  leverPull() {
    const f = this.deviceReady();
    if (!f || f.def.kind !== KIND_LEVER) return;
    f.state.pull = this.state.clock;
    const agree = f.def.agreement(this);
    if (agree.matched === agree.total) this.openLock(f.def.id);
    else this.wrong(f, `The lever jams. ${agree.matched} of ${agree.total} agree with the glass.`);
  }

  submit(f) {
    if (answerIsRight(f.def, f.state)) this.openLock(f.def.id);
    else this.wrong(f, f.def.wrongText ?? 'Wrong.');
  }

  wrong(f, text) {
    const s = this.state;
    f.state.streak += 1;
    f.state.wrong += 1;
    f.state.flash = s.clock;
    s.cracks += 1;
    s.penalty += RULES.wrongPenaltySeconds;
    if (f.def.kind === KIND_KEYPAD) f.state.entry = '';
    if (f.def.kind === KIND_DIAL) f.state.picks = [];
    let line = `${text} The glass cracks: +${RULES.wrongPenaltySeconds} s.`;
    if (f.state.streak >= RULES.lockoutAfter) {
      f.state.lockoutUntil = s.clock + RULES.lockoutSeconds;
      f.state.streak = 0;
      line += ` It seizes for ${RULES.lockoutSeconds} s.`;
    }
    this.emit('crack', { lock: f.def.id });
    this.say(line, 'bad');
  }

  openLock(lockId) {
    const s = this.state;
    const def = this.lockDef(lockId);
    const st = s.locks[lockId];
    if (!def || st.open) return;
    st.open = true;
    st.streak = 0;
    this.emit('unlock', { lock: lockId, final: Boolean(def.final) });
    this.progress();
    this.say(def.openText, 'good');
    def.onOpen?.(this);
    if (def.final) {
      s.phase = 'escaping';
      s.escapeAt = s.clock;
      s.roomTimes.push(s.clock - s.roomStartedAt);
      this.emit('escape');
    } else if (s.focus === lockId) {
      s.focus = this.room.locks.find((d) => d.kind !== KIND_KEY && !s.locks[d.id].open)?.id ?? lockId;
    }
  }

  // ---- hints ----

  hintReady() {
    return this.state.phase === 'play' && isStalled(this);
  }

  requestHint() {
    const s = this.state;
    if (!this.hintReady()) {
      this.say('The glass has nothing to whisper yet. Look longer.');
      this.emit('deny');
      return;
    }
    const hint = hintFor(this);
    if (!hint) return;
    s.hintsUsed += 1;
    s.hint = { text: hint.text, at: s.clock, tier: hint.tier };
    s.lastProgress = s.clock;
    this.emit('hint');
    this.say(hint.text, 'hint');
  }

  // ---- time ----

  update(dt) {
    const s = this.state;
    s.clock += dt;
    if (s.phase === 'escaping' && s.clock - s.escapeAt >= RULES.escapeSeconds) {
      if (s.roomIndex + 1 < this.rooms.length) this.enterRoom(s.roomIndex + 1);
      else {
        s.phase = 'won';
        this.emit('won');
      }
    }
  }

  drainEvents() {
    const out = this.events;
    this.events = [];
    return out;
  }
}

export { KIND_DIAL, KIND_KEY, KIND_KEYPAD, KIND_LEVER, KIND_WHEELS };
