// The item catalogue and the combine recipes. An item is a name, a line read when it is inspected,
// and an icon key the tray draws; a recipe turns two held items into one (or keeps one of them).

export const ITEMS = {
  'brass-key': { name: 'Brass key', icon: 'key', text: 'A small brass key. It was under the rug only where the glass said it was.' },
  'note-left': { name: 'Torn note (left)', icon: 'note', text: '"Its time, not yours. / Its marks, not y—" The rest is torn away.' },
  'note-right': { name: 'Torn note (right)', icon: 'note', text: '"—ours, but turned. / Set left, right, left." Half of something.' },
  'whole-note': { name: 'Mended note', icon: 'note-whole', keep: true, text: '"Its time, not yours. Its marks, not yours, but turned. Set left, right, left."' },
  'dial-knob': { name: 'Dial knob', icon: 'knob', text: 'A knurled brass knob, numbered 1 to 12. It would fit a bare spindle.' },
  'match': { name: 'Match', icon: 'match', text: 'One match, red-headed. Nothing to strike it on.' },
  'matchbox': { name: 'Matchbox', icon: 'matchbox', text: 'An empty matchbox with a good striker strip.' },
  'lit-match': { name: 'Lit match', icon: 'lit-match', text: 'It will not burn for long.' },
  'study-letter': { name: 'Letter', icon: 'letter', text: '"The strays tell the number. Read them as you stand: left to right."' },
  'globe-key': { name: 'Globe key', icon: 'crank', text: 'A small winding key shaped to a globe\'s axle.' },
  'agree-card': { name: 'Card', icon: 'card', text: '"Make the room agree with the glass. Then pull."' },
  'key-bow': { name: 'Key bow', icon: 'bow', text: 'The looped head of a winding key, snapped from its stem.' },
  'key-stem': { name: 'Key stem', icon: 'stem', text: 'A toothed stem. Its head is missing.' },
  'winding-key': { name: 'Winding key', icon: 'winding-key', text: 'Bow and stem, pressed back together. It turns.' },
  'moon-crank': { name: 'Moon crank', icon: 'crank', text: 'A crank with a crescent handle.' },
};

/**
 * Two held items that make a third. `keep` names an ingredient that stays in the tray.
 * The pair is matched in either order.
 */
export const RECIPES = [
  { a: 'note-left', b: 'note-right', makes: 'whole-note', text: 'The torn edges meet. The note reads whole.' },
  { a: 'match', b: 'matchbox', makes: 'lit-match', keep: 'matchbox', text: 'You strike the match. It flares, too bright.' },
  { a: 'key-bow', b: 'key-stem', makes: 'winding-key', text: 'The bow clicks onto the stem: a winding key.' },
];

/** The recipe for a pair of item ids, or null. */
export function findRecipe(first, second) {
  return RECIPES.find((r) => (r.a === first && r.b === second) || (r.a === second && r.b === first)) ?? null;
}
