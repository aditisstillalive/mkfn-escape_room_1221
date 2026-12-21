// The clue chain strip above the tray: the room's steps in solving order, the done ones named, the
// current one pulsing, the rest still unknown - so the player sees how deep the room goes and how
// far into it they are, without being told what comes next.

import { LAYOUT, PALETTE } from './config.js';
import { currentStep } from './hints.js';

export function drawClueChain(ctx, game, t) {
  const { x, y, w, h } = LAYOUT.chain;
  const steps = game.room.hints;
  const current = currentStep(game);
  const done = steps.filter((s) => s.done(game)).length;
  ctx.fillStyle = 'rgba(20,16,14,0.95)';
  ctx.fillRect(x, y, w, h);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillStyle = PALETTE.gilt;
  const head = `CLUE CHAIN ${done}/${steps.length}`;
  ctx.fillText(head, x + 6, y + h / 2 + 1);
  const x0 = x + 16 + ctx.measureText(head).width;
  const span = (w - (x0 - x) - 20) / steps.length;
  let prevEnd = null;
  steps.forEach((step, i) => {
    const cx = x0 + i * span + 8;
    const cy = y + h / 2;
    const isDone = step.done(game);
    const isCurrent = step === current;
    const text = isDone ? step.label : isCurrent ? 'now…' : '?';
    ctx.font = isDone ? '12px Georgia, serif' : 'italic 12px Georgia, serif';
    if (prevEnd !== null && cx - 10 > prevEnd) {
      ctx.strokeStyle = isDone ? PALETTE.gilt : '#3a332c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(prevEnd, cy);
      ctx.lineTo(cx - 9, cy);
      ctx.stroke();
    }
    prevEnd = cx + 16 + ctx.measureText(text).width;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    if (isDone) {
      ctx.fillStyle = PALETTE.gilt;
      ctx.fill();
    } else {
      ctx.strokeStyle = isCurrent ? PALETTE.hint : '#4a4238';
      ctx.lineWidth = isCurrent ? 2 + Math.sin(t * 5) : 1.5;
      ctx.stroke();
    }
    ctx.fillStyle = isDone ? PALETTE.bone : isCurrent ? PALETTE.hint : '#5a5248';
    ctx.fillText(text, cx + 10, cy + 1);
  });
}
