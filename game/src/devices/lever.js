// The accord lever, up close: a long iron lever that only pulls through when the room agrees with
// the glass. It shows no lamps for the parts: a pull that fails says how many agree, and cracks.

import { PALETTE } from '../config.js';
import { brassDisc } from '../art/paint.js';
import { deviceButton } from './dial.js';

export function drawLever(ctx, game, def, state, box) {
  const px = box.x + 70;
  const py = box.y + 120;
  const since = game.state.clock - (state.pull || -10);
  const swing = state.open ? 1 : since < 0.5 ? Math.sin((since / 0.5) * Math.PI) * 0.35 : 0;
  const a = -1.1 + swing * 1.6;
  ctx.fillStyle = '#2a2a2e';
  ctx.fillRect(px - 40, py - 6, 80, 22);
  ctx.strokeStyle = '#6a6a70';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.lineTo(px + Math.cos(a) * 100, py + Math.sin(a) * 100);
  ctx.stroke();
  ctx.fillStyle = PALETTE.oxblood;
  ctx.beginPath();
  ctx.arc(px + Math.cos(a) * 100, py + Math.sin(a) * 100, 12, 0, Math.PI * 2);
  ctx.fill();
  brassDisc(ctx, px, py, 10);
  const sx = box.x + 190;
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = PALETTE.bone;
  ctx.fillText('Pulls only when the room', sx, box.y + 18);
  ctx.fillText('agrees with the glass.', sx, box.y + 36);
  deviceButton(ctx, sx, box.y + 54, 180, 40, state.open ? 'PULLED' : 'PULL', () => game.leverPull(), state.open ? PALETTE.ok : PALETTE.lamp);
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('a failed pull cracks the glass', sx, box.y + 112);
}
