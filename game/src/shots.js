// The screenshot scenes behind ?shot=name. Each plays the real solution forward to a moment of play
// (and, where the shot shows a mistake, makes the mistake), so every shot is the game's own state:
//   cover   Room II mid-solve: candle lit, painting swung, safe keypad half entered, books link
//   vanity  Room I: the glass clock read wrong twice - two cracks - then the right hour half typed
//   nursery Room III: counting what the glass has more of, chest wheels half set, a hint after a stall
//   final   Room III: the music has played, the glass moon dial lights its marks, the last dial turning

import { RULES } from './config.js';
import { EscapeGame } from './game.js';
import { SOLUTION, playStep, playToRoom } from './walkthrough.js';

const PACE = 38;

function play(game, steps) {
  for (const step of steps) playStep(game, step, PACE);
}

const SCENES = {
  cover() {
    const game = new EscapeGame();
    playToRoom(game, 1, PACE);
    play(game, SOLUTION.study.slice(0, 11));
    game.keypadPress('8');
    game.keypadPress('6');
    game.update(3);
    game.say('In the glass, four of the nine books stand pulled out. Which four are they, here?', 'clue');
    return { game, t: 14.2 };
  },
  vanity() {
    const game = new EscapeGame();
    play(game, SOLUTION.vanity.slice(0, 6));
    for (const wrong of ['0240', '0250']) {
      for (const d of wrong) game.keypadPress(d);
      game.keypadEnter();
      game.update(PACE);
    }
    game.keypadPress('1');
    game.keypadPress('0');
    game.update(0.5);
    game.say('The glass clock says another hour, and its face is turned: read its numerals, not where its hands point.', 'clue');
    return { game, t: 3.1 };
  },
  nursery() {
    const game = new EscapeGame();
    playToRoom(game, 2, PACE);
    play(game, [['glass', 'tally'], ['glass', 'horse'], ['click', 'horse'], ['glass', 'mobile'], ['glass', 'window'], ['glass', 'dolls'], ['click', 'chest']]);
    const chest = game.state.locks.chest;
    chest.wheels = [3, 1, 0, 0];
    game.update(RULES.stallSeconds + 2);
    game.requestHint();
    game.update(0.5);
    return { game, t: 7.7 };
  },
  final() {
    const game = new EscapeGame();
    playToRoom(game, 2, PACE);
    play(game, SOLUTION.nursery.slice(0, 13));
    game.dialTurn(-1);
    while (game.state.locks.moon.position !== 4) game.dialTurn(-1);
    game.dialSet();
    while (game.state.locks.moon.position !== 11) game.dialTurn(1);
    game.dialSet();
    game.dialTurn(-1);
    game.dialTurn(-1);
    game.update(2);
    game.say('While the music plays, the glass moon dial lights three numerals in turn: one dot, two, three. Turned, as the glass turns everything.', 'clue');
    return { game, t: 21.4 };
  },
};

export function buildShot(name) {
  const scene = SCENES[name] ?? SCENES.cover;
  return scene();
}
