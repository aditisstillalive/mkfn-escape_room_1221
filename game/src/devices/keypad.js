// The keypad, up close: twelve brass keys (1-9, clear, 0, enter), a green display of what is
// entered, and three lamps that count down the wrong tries left before it seizes.

import { PALETTE, RULES } from '../config.js';
import { roundRect } from '../art/paint.js';
import { addHit } from '../ui-hits.js';
import { lastPress } from '../effects.js';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '↵'];

export function drawKeypad(ctx, game, def, state, box, t) {
  const kw = 42;
  const kh = 31;
  const press = lastPress();
  KEYS.forEach((label, i) => {
    const kx = box.x + 14 + (i % 3) * (kw + 5);
    const ky = box.y + 6 + Math.floor(i / 3) * (kh + 6);
    const down = press && press.label === label && game.state.clock - press.at < 0.15;
    ctx.fillStyle = down ? '#6a5020' : '#2a2418';
    roundRect(ctx, kx, ky + (down ? 2 : 0), kw, kh, 5);
    ctx.fill();
    ctx.fillStyle = down ? '#8a6a30' : '#4a3e28';
    roundRect(ctx, kx + 2, ky + 2 + (down ? 2 : 0), kw - 4, kh - 7, 4);
    ctx.fill();
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = label === '↵' ? PALETTE.ok : label === 'C' ? '#ff8080' : PALETTE.bone;
    ctx.fillText(label, kx + kw / 2, ky + kh / 2 - 1 + (down ? 2 : 0));
    addHit(kx, ky, kw, kh, () => {
      if (label === 'C') game.keypadClear();
      else if (label === '↵') game.keypadEnter();
      else game.keypadPress(label);
    });
  });
  ctx.textAlign = 'left';

  // display
  const dx = box.x + 168;
  const dy = box.y + 8;
  const dw = box.w - 182;
  ctx.fillStyle = '#0a1a10';
  roundRect(ctx, dx, dy, dw, 52, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 2;
  ctx.stroke();
  const wrongNow = state.flash && game.state.clock - state.flash < 1.2;
  const shown = state.open ? 'OPEN' : wrongNow ? 'ERR' : def.code.split('').map((_, i) => state.entry[i] ?? '_').join(' ');
  ctx.font = 'bold 32px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = state.open ? PALETTE.ok : wrongNow ? '#ff5050' : '#7dffa8';
  ctx.shadowColor = ctx.fillStyle;
  ctx.shadowBlur = 8;
  ctx.fillText(shown, dx + dw / 2, dy + 28);
  ctx.shadowBlur = 0;

  // tries left before it seizes
  ctx.textAlign = 'left';
  ctx.font = '12px Georgia, serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText('tries before it seizes', dx, dy + 72);
  for (let i = 0; i < RULES.lockoutAfter; i += 1) {
    const lit = i < RULES.lockoutAfter - state.streak;
    ctx.fillStyle = lit ? '#e0b25a' : '#3a1010';
    ctx.beginPath();
    ctx.arc(dx + 136 + i * 16, dy + 72, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.fillText(`wrong: +${RULES.wrongPenaltySeconds}s and a crack`, dx, dy + 94);
  ctx.fillText('keys: 0-9, Backspace, Enter', dx, dy + 112);
}
