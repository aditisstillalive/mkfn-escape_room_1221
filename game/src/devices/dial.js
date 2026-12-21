// The combination dial, up close: a heavy brass dial numbered 1 to 12 that clicks a stop at a
// time, the three numbers set so far, and which way to turn next (left, right, left).

import { PALETTE } from '../config.js';
import { dialDirectionFor } from '../locks.js';
import { drawDialFace } from '../art/fixtures.js';
import { roundRect } from '../art/paint.js';
import { addHit } from '../ui-hits.js';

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
    ctx.fillText(def.notReadyText, box.x + box.w / 2 + 60, box.y + 76);
    ctx.textAlign = 'left';
    return;
  }

  // the numbers set so far
  const sx = box.x + 170;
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

  // buttons: turn left, turn right, set
  const by = box.y + 76;
  button(ctx, sx, by, 64, 32, '⟲ LEFT', () => game.dialTurn(-1));
  button(ctx, sx + 70, by, 64, 32, 'RIGHT ⟳', () => game.dialTurn(1));
  button(ctx, sx + 140, by, 70, 32, 'SET', () => game.dialSet(), PALETTE.ok);
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(`at ${state.position} · arrows turn, Enter sets · wrong = crack`, sx, by + 44);
}

function button(ctx, x, y, w, h, label, action, color = PALETTE.bone) {
  ctx.fillStyle = '#2a2418';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
  addHit(x, y, w, h, action);
}

export { button as deviceButton };
