// Room I, The Vanity: the rules of the glass are learned here. Lipstick writing reads only in the
// reflection; the glass rug is turned up where a key lies; the glass clock keeps its own hour with
// its face turned (10:20, which a careless eye reads as 2:40); and the glass door dial carries three
// marks that give the door's code once you turn them back the true way (10, 5, 1).

import { KIND_DIAL, KIND_KEY, KIND_KEYPAD } from '../locks.js';

export const VANITY_CLOCK_REAL = { h: 4, m: 50 };
export const VANITY_CLOCK_GLASS = { h: 10, m: 20 };
export const VANITY_DIAL_MARKS = [10, 5, 1];

export const vanity = {
  id: 'vanity',
  number: 'I',
  title: 'The Vanity',
  intro: 'The mirror fills the wall. What it shows is this room. Not quite.',
  objects: [
    {
      id: 'writing',
      name: 'Lipstick writing',
      rect: [318, 66, 284, 62],
      look: 'Letters smeared in lipstick, every one of them backwards.',
      glass: { tag: ['backwards', 'reads'], note: 'Read in the glass, the lipstick says: IT KEEPS ITS OWN HOUR.' },
    },
    {
      id: 'clock',
      name: 'Clock',
      rect: [196, 82, 104, 104],
      look: 'The clock stopped at ten to five. It does not tick.',
      glass: { tag: ['4:50', '10:20'], note: 'The glass clock says another hour, and its face is turned: read its numerals, not where its hands point.' },
    },
    {
      id: 'door',
      name: 'Door',
      rect: [22, 170, 128, 330],
      click(game) {
        if (!game.flag('knobFitted')) {
          game.emit('rattle');
          game.say('The door is locked. Where its dial should be, a bare spindle.');
          return true;
        }
        return false;
      },
      lock: 'door',
      use: {
        'dial-knob': (game) => {
          game.take('dial-knob');
          game.setFlag('knobFitted');
          game.emit('fit');
          game.focusLock('door');
          game.progress();
          game.say('The knob slides onto the spindle. The dial turns, heavy, 1 to 12.', 'good');
        },
      },
      glass: { tag: ['locked', 'ajar'], note: 'In the glass the door stands ajar. It already lets someone out.' },
    },
    {
      id: 'door-dial',
      name: 'Door dial',
      rect: [160, 268, 64, 66],
      lock: 'door',
      click(game) {
        if (!game.flag('knobFitted')) {
          game.emit('rattle');
          game.say('A bare spindle. A dial knob would fit it.');
          return true;
        }
        return false;
      },
      use: {
        'dial-knob': (game) => game.object('door').use['dial-knob'](game),
      },
      glass: { tag: ['bare', '3 marks'], note: 'The glass dial carries three red marks with one, two and three dots. They sit where the glass puts them: turned.' },
    },
    {
      id: 'vanity-top',
      name: 'Perfume bottles',
      rect: [312, 300, 150, 42],
      look: 'Three perfume bottles, all dry. Something sweet and rotten lingers.',
    },
    {
      id: 'drawer',
      name: 'Vanity drawer',
      rect: [322, 368, 128, 44],
      lock: 'drawer',
    },
    {
      id: 'wardrobe',
      name: 'Wardrobe',
      rect: [478, 150, 134, 350],
      lock: 'wardrobe',
    },
    {
      id: 'rug',
      name: 'Rug',
      rect: [176, 512, 268, 64],
      click(game) {
        if (game.flag('rugKey')) {
          game.say('Bare boards under the rug now.');
          return true;
        }
        if (!game.noted('rug')) {
          game.say('A threadbare rug, lying flat. Nothing seems odd about it here.');
          return true;
        }
        game.setFlag('rugKey');
        game.say('You lift the corner the glass shows turned up. A brass key.', 'good');
        game.give('brass-key', 'rug');
        return true;
      },
      glass: {
        tag: ['flat', 'turned up'],
        note: 'In the glass, the rug\'s near corner is turned up. Something small glints under it.',
        when: (game) => !game.flag('rugKey'),
      },
    },
  ],
  locks: [
    {
      id: 'drawer',
      kind: KIND_KEY,
      label: 'Drawer',
      item: 'brass-key',
      lockedText: 'The drawer is locked: a small brass keyhole.',
      openText: 'The key turns. In the drawer, half of a torn note.',
      openLook: 'An empty drawer lined with yellowed paper.',
      onOpen: (game) => game.give('note-left', 'drawer'),
    },
    {
      id: 'wardrobe',
      kind: KIND_KEYPAD,
      label: 'Wardrobe keypad',
      code: '1020',
      prompt: 'A four-digit keypad on the wardrobe door. It wants an hour.',
      wrongText: 'The keypad buzzes.',
      openText: 'The wardrobe swings open: a dial knob, and the other half of the note.',
      openLook: 'Moth-eaten dresses and an empty hook.',
      onOpen: (game) => {
        game.give('note-right', 'wardrobe');
        game.give('dial-knob', 'wardrobe');
      },
    },
    {
      id: 'door',
      kind: KIND_DIAL,
      label: 'Door dial',
      size: 12,
      start: 12,
      code: VANITY_DIAL_MARKS,
      final: true,
      // the knob makes it turn; the mended note says how ("set left, right, left"), so it is not optional
      requires: (game) => game.flag('knobFitted') && game.has('whole-note'),
      fitted: (game) => game.flag('knobFitted'),
      notReadyText: (game) => (game.flag('knobFitted')
        ? 'The dial turns, but which way to set it? Something torn in two must say.'
        : 'There is no dial to turn, only a bare spindle.'),
      prompt: 'The door dial: turn to a number and set it, three times. Which way you turn matters.',
      wrongText: 'The bolt does not move.',
      openText: 'The bolt draws back. Beyond the door, the glass goes on.',
    },
  ],
  hints: [
    { id: 'writing', label: 'Lipstick', done: (g) => g.noted('writing'), hints: ['The lipstick on the wall is backwards. Who reads backwards writing easily?', 'Click the lipstick writing on the glass side (right half) to read it.'] },
    { id: 'rug', label: 'Rug', done: (g) => g.flag('rugKey'), hints: ['Compare the floor on both sides of the mirror.', 'The glass rug is turned up. Note it in the glass, then lift the real rug.'] },
    { id: 'drawer', label: 'Drawer', done: (g) => g.isOpen('drawer'), hints: ['A brass key wants a small keyhole.', 'Select the brass key in the tray, then click the vanity drawer.'] },
    { id: 'clock', label: 'Glass clock', done: (g) => g.isOpen('wardrobe'), hints: ['"It keeps its own hour." Whose clock is that?', 'The glass clock\'s face is turned: its hands point at the numerals 10 and 4. Ten twenty: 1020.'] },
    { id: 'note', label: 'Mend note', done: (g) => g.has('whole-note') || g.isOpen('door'), hints: ['Two torn halves in the tray.', 'Select one half of the note, then click the other.'] },
    { id: 'knob', label: 'Fit knob', done: (g) => g.flag('knobFitted'), hints: ['The door has a bare spindle.', 'Select the dial knob, then click the door.'] },
    { id: 'dial', label: 'Door dial', done: (g) => g.isOpen('door'), hints: ['"Its marks, not yours, but turned." Look at the glass door dial.', 'The glass marks sit beside the numerals 10, 5 and 1 (one, two, three dots). Set 10, then 5, then 1.'] },
  ],
};
