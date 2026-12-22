// The device tray: shows the lock the player last went to (a keypad, dial, letter wheels or lever)
// up close, with its status, and hands its drawing to the device's own file.

import { LAYOUT, PALETTE } from '../config.js';
import { KIND_DIAL, KIND_KEYPAD, KIND_LEVER, KIND_WHEELS } from '../locks.js';
import { panel } from '../ui-kit.js';
import { drawKeypad } from './keypad.js';
import { drawDial } from './dial.js';
import { drawWheels } from './wheels.js';
import { drawLever } from './lever.js';

const DRAW = { [KIND_KEYPAD]: drawKeypad, [KIND_DIAL]: drawDial, [KIND_WHEELS]: drawWheels, [KIND_LEVER]: drawLever };

export function drawDevicePanel(ctx, game, t) {
  const box = LAYOUT.device;
  const { x, y, w, h } = box;
  panel(ctx, x, y, w, h);
  const focused = game.focusedLock();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = PALETTE.gilt;
  if (!focused) {
    ctx.fillText('NO DEVICE', x + 12, y + 16);
    return;
  }
  const { def, state } = focused;
  ctx.fillText(def.label.toUpperCase(), x + 12, y + 16);
  const status = statusOf(game, def, state);
  ctx.textAlign = 'right';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillStyle = status.color;
  ctx.fillText(status.text, x + w - 12, y + 16);
  ctx.textAlign = 'left';

  const shake = state.flash && game.state.clock - state.flash < 0.4 ? Math.sin(t * 90) * 4 * (0.4 - (game.state.clock - state.flash)) * 2.5 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  DRAW[def.kind](ctx, game, def, state, { x, y: y + 28, w, h: h - 28 }, t);
  ctx.restore();
  if (state.lockoutUntil > game.state.clock) {
    // heavy enough to read in a thumbnail: a blood wash, a red rim, and the countdown in large type
    ctx.fillStyle = 'rgba(70,0,0,0.72)';
    ctx.fillRect(x + 2, y + 28, w - 4, h - 30);
    ctx.strokeStyle = '#ff4a4a';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 4, y + 30, w - 8, h - 34);
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1a0000';
    const label = `SEIZED ${Math.ceil(state.lockoutUntil - game.state.clock)}s`;
    ctx.strokeText(label, x + w / 2, y + h / 2 + 12);
    ctx.fillStyle = '#ff5a5a';
    ctx.fillText(label, x + w / 2, y + h / 2 + 12);
    ctx.textBaseline = 'alphabetic';
    ctx.textAlign = 'left';
  }
}

function statusOf(game, def, state) {
  if (state.open) return { text: 'OPEN', color: PALETTE.ok };
  if (state.lockoutUntil > game.state.clock) return { text: 'SEIZED', color: '#ff6060' };
  // fitted but still missing something (the door dial without the mended note) reads NOT READY
  if (def.requires && !def.requires(game)) return { text: def.fitted?.(game) ? 'NOT READY' : 'NOT FITTED', color: PALETTE.dim };
  if (state.wrong) return { text: `LOCKED · ${state.wrong} WRONG`, color: '#ff8080' };
  return { text: 'LOCKED', color: PALETTE.blood };
}
