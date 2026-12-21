// Which drawing belongs to which room.
import { drawVanity } from './vanity-art.js';
import { drawStudy } from './study-art.js';
import { drawNursery } from './nursery-art.js';

const ROOM_ART = { vanity: drawVanity, study: drawStudy, nursery: drawNursery };

/** Draw the current room for a view, in room coordinates: 'real', 'glass', or 'glow' (only what
 *  shines through the glass, drawn over it after its cold wash). */
export function drawRoomArt(ctx, game, view, t) {
  ROOM_ART[game.room.id](ctx, game, view, t);
}
