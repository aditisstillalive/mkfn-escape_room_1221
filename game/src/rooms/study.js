// Room II, The Study: the glass is lit where this room is dark. A blotting sheet reads only in the
// glass (MOTH, for the desk's letter wheels); a match and a matchbox make a flame for the candle; by
// its light the painting shows its hinge and the safe behind it. Four books stand pulled out in the
// glass: read their real numbers as you stand, left to right (8647). Last, make the room agree with
// the glass - candle, hourglass, and a globe turned the true way, not the way it looks - and pull.

import { KIND_KEY, KIND_KEYPAD, KIND_LEVER, KIND_WHEELS } from '../locks.js';

/** Spine numbers of the nine books, left to right as you stand. */
export const STUDY_BOOKS = [3, 8, 1, 6, 2, 9, 4, 7, 5];
/** Which of them the glass shows pulled out. */
export const STUDY_STRAYS = [1, 3, 6, 7];
/** The globe has eight stops; the glass shows it at this one. */
export const STUDY_GLOBE_GLASS = 1;
export const STUDY_GLOBE_START = 6;

const strayCode = STUDY_STRAYS.map((i) => STUDY_BOOKS[i]).join('');

export const study = {
  id: 'study',
  number: 'II',
  title: 'The Study',
  intro: 'A study, cold and unlit. In the glass, a candle burns.',
  init(game) {
    game.setFlag('globe', STUDY_GLOBE_START);
  },
  objects: [
    {
      id: 'shelf',
      name: 'Bookcase',
      rect: [14, 84, 176, 416],
      look: 'Dust, and a smell of wet paper.',
    },
    {
      id: 'books',
      name: 'Numbered books',
      rect: [22, 248, 160, 76],
      look: `Nine books, spines numbered left to right: ${STUDY_BOOKS.join(' ')}.`,
      glass: { tag: ['in line', '4 pulled'], note: 'In the glass, four of the nine books stand pulled out. Which four are they, here?' },
    },
    {
      id: 'blotter',
      name: 'Blotting sheet',
      rect: [372, 96, 120, 76],
      look: 'A blotting sheet pinned to the wall. The ink it drank reads backwards.',
      glass: { tag: ['backwards', 'MOTH'], note: 'The glass reads the blotting sheet plainly: MOTH.' },
    },
    {
      id: 'painting',
      name: 'Painting',
      rect: [204, 78, 152, 178],
      visible: (game) => !game.flag('paintingOpen'),
      click(game) {
        if (!game.flag('candleLit')) {
          game.say('A portrait of a woman facing away. Too dark here to see how it hangs.');
          return true;
        }
        game.setFlag('paintingOpen');
        game.emit('creak');
        game.progress();
        game.say('By candlelight you find the hinge. The painting swings out: a safe.', 'good');
        return true;
      },
      glass: {
        tag: ['hanging', 'open'],
        note: 'In the glass the painting hangs open on a hinge. Something square and steel behind it.',
        when: (game) => !game.flag('paintingOpen'),
      },
    },
    {
      id: 'safe',
      name: 'Wall safe',
      rect: [222, 100, 116, 130],
      visible: (game) => game.flag('paintingOpen'),
      lock: 'safe',
    },
    {
      id: 'desk',
      name: 'Desk',
      rect: [196, 330, 250, 170],
      look: 'A writing desk, scarred with knife marks.',
    },
    {
      id: 'desk-drawer',
      name: 'Desk drawer',
      rect: [254, 408, 134, 42],
      lock: 'desk-drawer',
    },
    {
      id: 'hourglass',
      name: 'Hourglass',
      rect: [210, 270, 32, 58],
      click(game) {
        game.setFlag('hourglassFlipped', !game.flag('hourglassFlipped'));
        game.emit('flip');
        game.say(game.flag('hourglassFlipped') ? 'You turn the hourglass. The sand hangs, then falls.' : 'You turn it back.');
        return true;
      },
      glass: {
        tag: ['sand down', 'sand up'],
        note: 'The glass hourglass has its sand on top, as if just turned.',
        when: (game) => !game.flag('hourglassFlipped'),
      },
    },
    {
      id: 'candle',
      name: 'Candle',
      rect: [352, 254, 30, 74],
      look: (game) => (game.flag('candleLit') ? 'The flame leans toward the glass.' : 'A cold candle. The wick is dry.'),
      use: {
        'lit-match': (game) => {
          game.take('lit-match');
          game.setFlag('candleLit');
          game.emit('ignite');
          game.progress();
          game.say('The wick takes. Light crawls up the wall, and something on the painting shines.', 'good');
        },
        match: (game) => game.say('It needs to be lit first. Something to strike it on.'),
      },
      glass: {
        tag: ['cold', 'lit'],
        note: 'In the glass the candle is lit, and the painting beside it hangs crooked.',
        when: (game) => !game.flag('candleLit'),
      },
    },
    {
      id: 'ashtray',
      name: 'Ashtray',
      rect: [392, 312, 46, 18],
      click(game) {
        if (game.flag('matchTaken')) {
          game.say('Grey ash, and a smell of old smoke.');
          return true;
        }
        game.setFlag('matchTaken');
        game.say('Among the ash, one unstruck match.', 'good');
        game.give('match', 'ashtray');
        return true;
      },
    },
    {
      id: 'globe',
      name: 'Globe',
      rect: [452, 320, 80, 180],
      click(game) {
        if (!game.flag('globeKey')) {
          game.emit('rattle');
          game.say('The globe will not turn. Its axle ends in a square socket.');
          return true;
        }
        game.setFlag('globe', (Number(game.state.flags.globe) + 1) % 8);
        game.emit('tick', { dir: 1 });
        game.say('The globe grinds round one stop.');
        return true;
      },
      use: {
        'globe-key': (game) => {
          game.take('globe-key');
          game.setFlag('globeKey');
          game.emit('fit');
          game.progress();
          game.say('The key seats in the axle. Click the globe to turn it a stop at a time.', 'good');
        },
      },
      glass: {
        tag: ['pin away', 'pin near'],
        note: 'The glass globe is turned to another face. Its red pin sits on the side nearest the glass.',
        when: (game) => Number(game.state.flags.globe) !== STUDY_GLOBE_GLASS,
      },
    },
    {
      id: 'door',
      name: 'Door',
      rect: [536, 110, 92, 390],
      look: 'A heavy door with no handle, only a lever.',
    },
    {
      id: 'lever',
      name: 'Lever',
      rect: [588, 280, 36, 92],
      lock: 'lever',
    },
  ],
  locks: [
    {
      id: 'desk-drawer',
      kind: KIND_WHEELS,
      label: 'Drawer wheels',
      alphabet: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
      code: 'MOTH',
      prompt: 'Four letter wheels on the desk drawer.',
      wrongText: 'The wheels will not give.',
      openText: 'The wheels give. Inside: a matchbox and a letter.',
      openLook: 'An empty drawer.',
      onOpen: (game) => {
        game.give('matchbox', 'desk-drawer');
        game.give('study-letter', 'desk-drawer');
      },
    },
    {
      id: 'safe',
      kind: KIND_KEYPAD,
      label: 'Safe keypad',
      code: strayCode,
      prompt: 'The safe takes four digits.',
      wrongText: 'The safe clanks.',
      openText: 'The safe door swings: a globe key and a card.',
      openLook: 'An empty steel box.',
      onOpen: (game) => {
        game.give('globe-key', 'safe');
        game.give('agree-card', 'safe');
      },
    },
    {
      id: 'lever',
      kind: KIND_LEVER,
      label: 'Door lever',
      final: true,
      prompt: 'A lever beside the door. It will only pull through once.',
      /** True only when all three agree with the glass; a jam never says how many do. */
      agrees: (game) => [game.flag('candleLit'), game.flag('hourglassFlipped'), Number(game.state.flags.globe) === STUDY_GLOBE_GLASS].every(Boolean),
      wrongText: 'The lever jams. Something here still differs from the glass.',
      openText: 'The room agrees with the glass. The lever pulls through and the door falls open.',
    },
  ],
  hints: [
    { id: 'blotter', label: 'Blotter', done: (g) => g.noted('blotter') || g.isOpen('desk-drawer'), hints: ['The ink on the blotting sheet is backwards.', 'Click the blotting sheet in the glass: it reads MOTH.'] },
    { id: 'drawer', label: 'Wheels', done: (g) => g.isOpen('desk-drawer'), hints: ['The desk drawer wants a word.', 'Spin the drawer wheels to M O T H and try them.'] },
    { id: 'match', label: 'Strike', done: (g) => g.has('lit-match') || g.flag('candleLit'), hints: ['A match needs something to strike on.', 'Take the match from the ashtray, then select it and click the matchbox.'] },
    { id: 'candle', label: 'Candle', done: (g) => g.flag('candleLit'), hints: ['The glass candle burns.', 'Select the lit match and click the candle.'] },
    { id: 'painting', label: 'Painting', done: (g) => g.flag('paintingOpen'), hints: ['By the new light, look again at the painting.', 'Click the painting: it swings on a hinge.'] },
    { id: 'books', label: 'Books', done: (g) => g.isOpen('safe'), hints: ['Compare the bookcase with the glass.', `Four books stand out in the glass. Find the same four here (by colour) and read their numbers left to right: ${strayCode}.`] },
    { id: 'globe', label: 'Globe key', done: (g) => g.flag('globeKey'), hints: ['The globe has a square socket.', 'Select the globe key, then click the globe.'] },
    { id: 'agree', label: 'Accord', done: (g) => g.isOpen('lever'), hints: ['"Make the room agree with the glass." Three things differ.', 'Light the candle, turn the hourglass, and turn the globe until its pin sits nearest the glass, as the glass globe\'s does. Then pull.'] },
  ],
};
