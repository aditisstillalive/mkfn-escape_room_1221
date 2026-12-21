// Letter or number wheels, up close: each wheel shows the symbol above and below its window and
// turns a notch per click on its arrows; TRY pulls the shackle.

import { PALETTE } from '../config.js';
import { wheelSymbol } from '../locks.js';
import { roundRect, vgrad } from '../art/paint.js';
import { addHit } from '../ui-hits.js';
import { deviceButton } from './dial.js';

export function drawWheels(ctx, game, def, state, box) {
  const n = def.code.length;
  const ww = 50;
  const gap = 10;
  const x0 = box.x + 16;
  const y0 = box.y + 20;
  for (let i = 0; i < n; i += 1) {
    const wx = x0 + i * (ww + gap);
    const pos = state.open ? def.alphabet.indexOf(def.code[i]) : state.wheels[i];
    ctx.fillStyle = vgrad(ctx, y0, y0 + 104, '#1a140c', '#1a140c');
    ctx.fillStyle = (() => {
      const g = ctx.createLinearGradient(0, y0, 0, y0 + 104);
      g.addColorStop(0, '#2a2014');
      g.addColorStop(0.5, '#d8c8a0');
      g.addColorStop(1, '#2a2014');
      return g;
    })();
    roundRect(ctx, wx, y0, ww, 104, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = 'rgba(30,20,10,0.55)';
    ctx.fillText(wheelSymbol(def, pos - 1), wx + ww / 2, y0 + 18);
    ctx.fillText(wheelSymbol(def, pos + 1), wx + ww / 2, y0 + 88);
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillStyle = state.open ? '#2a6a2a' : '#1a0e06';
    ctx.fillText(wheelSymbol(def, pos), wx + ww / 2, y0 + 53);
    ctx.strokeStyle = PALETTE.blood;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(wx - 2, y0 + 36, ww + 4, 34);
    // arrows
    arrow(ctx, wx + ww / 2, y0 - 10, -1);
    arrow(ctx, wx + ww / 2, y0 + 116, 1);
    addHit(wx, y0 - 20, ww, 54, () => game.wheelSpin(i, -1));
    addHit(wx, y0 + 70, ww, 56, () => game.wheelSpin(i, 1));
  }
  ctx.textAlign = 'left';
  const bx = x0 + n * (ww + gap) + 8;
  deviceButton(ctx, bx, y0 + 30, box.x + box.w - bx - 14, 44, 'TRY', () => game.wheelTry(), PALETTE.ok);
  ctx.font = 'italic 11px Georgia, serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('click above or below', bx, y0 + 92);
  ctx.fillText('a wheel to turn it', bx, y0 + 106);
}

function arrow(ctx, x, y, dir) {
  ctx.fillStyle = PALETTE.gilt;
  ctx.beginPath();
  ctx.moveTo(x - 7, y - 3 * dir);
  ctx.lineTo(x + 7, y - 3 * dir);
  ctx.lineTo(x, y + 5 * dir);
  ctx.closePath();
  ctx.fill();
}
