// The combination dial, up close: a heavy brass dial numbered 1 to 12 that clicks a stop at a
// time, the three numbers set so far, which way to turn for each (left, right, left: checked when the
// third is set), and buttons to turn, set or clear.

import { PALETTE } from '../config.js';
import { dialDirectionFor, notReadyText } from '../locks.js';
import { drawDialFace } from '../art/fixtures.js';
import { roundRect, wrapLines } from '../art/paint.js';
import { deviceButton } from '../ui-kit.js';

export function drawDial(ctx, game, def, state, box, t) {
  const ready = !def.requires || def.requires(game);
  const cx = box.x + 82;
  const cy = box.y + 68;
  ctx.globalAlpha = ready ? 1 : 0.35;
  drawDialFace(ctx, cx, cy, 54, { position: state.open ? def.code[def.code.length - 1] : state.position });
  ctx.globalAlpha = 1;
  if (!ready) {
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.bone;
    const lines = wrapLines(ctx, notReadyText(def, game), 220);
    lines.forEach((line, i) => ctx.fillText(line, box.x + box.w / 2 + 60, box.y + 76 + (i - (lines.length - 1) / 2) * 17));
    ctx.textAlign = 'left';
    return;
  }

  // the numbers set so far
  const sx = box.x + 158;
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.textAlign = 'left';
  ctx.fillText('set so far', sx, box.y + 10);
  for (let i = 0; i < def.code.length; i += 1) {
    const value = state.open ? def.code[i] : state.picks[i];
    ctx.fillStyle = value ? 'rgba(201,162,74,0.25)' : 'rgba(255,255,255,0.05)';
    roundRect(ctx, sx + i * 52, box.y + 20, 44, 36, 5);
    ctx.fill();
    ctx.strokeStyle = i === state.picks.length && !state.open ? PALETTE.gilt : PALETTE.trayLine;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = value ? PALETTE.lamp : PALETTE.dim;
    ctx.fillText(value ? String(value) : '·', sx + i * 52 + 22, box.y + 39);
    ctx.font = '10px Georgia, serif';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText(dialDirectionFor(i) === 'left' ? 'L' : 'R', sx + i * 52 + 22, box.y + 64);
  }
  ctx.textAlign = 'left';

  // buttons: turn left, turn right, set, clear
  const by = box.y + 76;
  deviceButton(ctx, sx, by, 58, 32, '⟲ LEFT', () => game.dialTurn(-1));
  deviceButton(ctx, sx + 62, by, 58, 32, 'RIGHT ⟳', () => game.dialTurn(1));
  deviceButton(ctx, sx + 124, by, 48, 32, 'SET', () => game.dialSet(), PALETTE.ok);
  deviceButton(ctx, sx + 176, by, 52, 32, 'CLEAR', () => game.dialClear(), PALETTE.dim);
  const turned = state.lastDir < 0 ? 'left' : state.lastDir > 0 ? 'right' : '-';
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(`at ${state.position}, turned ${turned} · Enter sets, Backspace clears`, sx, by + 44);
}
