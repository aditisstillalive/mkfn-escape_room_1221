// Room III, The Nursery: the glass has more of everything. A tally board, readable only in the
// glass, asks for "what it has that you lack": the birds, dolls, moons and starred blocks the glass
// shows beyond this room's (3124, for the toy chest). The glass rocking horse is tipped over a key
// bow; the chest holds its stem; the winding key plays the music box, and while it plays the glass
// moon dial lights three numerals in turn - turned, as the glass turns everything (4, 11, 7).

import { KIND_DIAL, KIND_KEY, KIND_WHEELS } from '../locks.js';

/** How many of each thing the room holds, and how many the glass shows: the chest code is the excess. */
export const NURSERY_COUNTS = [
  { key: 'bird', label: 'Birds', real: 2, glass: 5 },
  { key: 'doll', label: 'Dolls', real: 3, glass: 4 },
  { key: 'moon', label: 'Moons', real: 1, glass: 3 },
  { key: 'star', label: 'Stars', real: 2, glass: 6 },
];
export const NURSERY_MOON_MARKS = [4, 11, 7];

const chestCode = NURSERY_COUNTS.map((c) => c.glass - c.real).join('');

export const nursery = {
  id: 'nursery',
  number: 'III',
  title: 'The Nursery',
  intro: 'A nursery. The glass is crowded with things this room does not have.',
  objects: [
    {
      id: 'crib',
      name: 'Crib',
      rect: [24, 300, 168, 200],
      look: 'An empty crib. The blanket is still warm.',
    },
    {
      id: 'mobile',
      name: 'Bird mobile',
      rect: [36, 64, 140, 130],
      look: 'A mobile of paper birds: two of them, turning slowly.',
      glass: { tag: ['2 birds', '5 birds'], note: 'The glass mobile carries five birds.' },
    },
    {
      id: 'window',
      name: 'Window',
      rect: [196, 70, 136, 150],
      look: 'Night outside. One moon.',
      glass: { tag: ['1 moon', '3 moons'], note: 'Through the glass window: three moons.' },
    },
    {
      id: 'dolls',
      name: 'Doll shelf',
      rect: [348, 110, 168, 78],
      look: 'Three porcelain dolls on a shelf. Their eyes follow the mirror.',
      glass: { tag: ['3 dolls', '4 dolls'], note: 'The glass shelf holds four dolls. The fourth is facing you.' },
    },
    {
      id: 'tally',
      name: 'Tally board',
      rect: [470, 196, 148, 112],
      look: 'A slate with a bird, a doll, a moon and a star, and a line of backwards chalk.',
      glass: { tag: ['backwards', 'reads'], note: 'In the glass the chalk reads: WHAT IT HAS THAT YOU LACK. Bird, doll, moon, star.' },
    },
    {
      id: 'moon-dial',
      name: 'Moon dial',
      rect: [350, 212, 100, 100],
      lock: 'moon',
      click(game) {
        if (!game.flag('crankFitted')) {
          game.emit('rattle');
          game.say('A wheel of twelve numerals with a square hole at its hub. It needs a crank.');
          return true;
        }
        return false;
      },
      use: {
        'moon-crank': (game) => {
          game.take('moon-crank');
          game.setFlag('crankFitted');
          game.emit('fit');
          game.focusLock('moon');
          game.progress();
          game.say('The crank fits the hub. The moon dial turns.', 'good');
        },
      },
      glass: {
        tag: ['dark', '3 lit'],
        note: 'While the music plays, the glass moon dial lights three numerals in turn: one dot, two, three. Turned, as the glass turns everything.',
        when: (game) => game.flag('tunePlayed'),
      },
    },
    {
      id: 'horse',
      name: 'Rocking horse',
      rect: [206, 362, 142, 138],
      click(game) {
        if (game.flag('keyBow')) {
          game.say('It rocks, creaking, on its own.');
          return true;
        }
        if (!game.noted('horse')) {
          game.emit('creak');
          game.say('The horse rocks and creaks. Nothing under it that you can see.');
          return true;
        }
        game.setFlag('keyBow');
        game.emit('creak');
        game.say('You tip the horse forward as the glass shows it. Under the rocker: a key bow.', 'good');
        game.give('key-bow', 'horse');
        return true;
      },
      glass: {
        tag: ['standing', 'tipped'],
        note: 'The glass horse is tipped forward on its rocker. Something gleams beneath.',
        when: (game) => !game.flag('keyBow'),
      },
    },
    {
      id: 'blocks',
      name: 'Toy blocks',
      rect: [176, 516, 196, 62],
      look: 'Wooden blocks. Two of them are painted with stars.',
      glass: { tag: ['2 stars', '6 stars'], note: 'The glass blocks are piled higher: six of them carry stars.' },
    },
    {
      id: 'music-box',
      name: 'Music box',
      rect: [368, 368, 84, 132],
      lock: 'music',
    },
    {
      id: 'chest',
      name: 'Toy chest',
      rect: [470, 380, 150, 120],
      lock: 'chest',
    },
  ],
  locks: [
    {
      id: 'chest',
      kind: KIND_WHEELS,
      label: 'Chest wheels',
      alphabet: '0123456789',
      code: chestCode,
      prompt: 'Four number wheels on the toy chest, under a bird, a doll, a moon and a star.',
      wrongText: 'The wheels stick.',
      openText: 'The chest lid lifts: a key stem among broken toys.',
      openLook: 'Broken toys.',
      onOpen: (game) => game.give('key-stem', 'chest'),
    },
    {
      id: 'music',
      kind: KIND_KEY,
      label: 'Music box',
      item: 'winding-key',
      lockedText: 'A music box with a keyhole for winding. It is silent.',
      openText: 'You wind it. A thin tune plays, and in the glass something lights in time.',
      openLook: 'The dancer turns and stops, facing the glass.',
      onOpen: (game) => {
        game.setFlag('tunePlayed');
        game.emit('tune', { marks: NURSERY_MOON_MARKS });
        game.give('moon-crank', 'music-box');
      },
    },
    {
      id: 'moon',
      kind: KIND_DIAL,
      label: 'Moon dial',
      size: 12,
      start: 12,
      code: NURSERY_MOON_MARKS,
      final: true,
      requires: (game) => game.flag('crankFitted'),
      notReadyText: 'The moon dial needs a crank.',
      prompt: 'The moon dial: set three numerals, turning left, then right, then left, as the door dial wanted.',
      wrongText: 'The moon dial grinds back to twelve.',
      openText: 'The last numeral clicks. The glass goes soft as water.',
    },
  ],
  hints: [
    { id: 'tally', label: 'Tally', done: (g) => g.noted('tally') || g.isOpen('chest'), hints: ['The chalk on the slate is backwards.', 'Read the tally board in the glass.'] },
    { id: 'chest', label: 'Count', done: (g) => g.isOpen('chest'), hints: ['Count birds, dolls, moons and stars on both sides.', `The glass has 3 more birds, 1 more doll, 2 more moons, 4 more stars: ${chestCode}.`] },
    { id: 'horse', label: 'Horse', done: (g) => g.flag('keyBow'), hints: ['The glass horse is not standing as yours is.', 'Note the tipped horse in the glass, then click the real horse.'] },
    { id: 'key', label: 'Mend key', done: (g) => g.has('winding-key') || g.isOpen('music'), hints: ['A bow and a stem.', 'Select the key bow, then click the key stem.'] },
    { id: 'music', label: 'Music box', done: (g) => g.isOpen('music'), hints: ['Something here wants winding.', 'Select the winding key and click the music box.'] },
    { id: 'crank', label: 'Crank', done: (g) => g.flag('crankFitted'), hints: ['The moon dial has a square hub.', 'Select the moon crank and click the moon dial.'] },
    { id: 'moon', label: 'Moon dial', done: (g) => g.isOpen('moon'), hints: ['Watch the glass moon dial, and turn what it shows back the true way.', 'The glass lights the numerals 4, 11 and 7 in that order. Set 4, 11, 7.'] },
  ],
};
