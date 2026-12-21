// Moments drawn over the whole room: the room's title as it begins, the silver flood when a final
// lock opens and you step through, and the closing card with the run's numbers.

import { LAYOUT, PALETTE, RULES, VIEW } from './config.js';
import { formatTime } from './hud.js';
import { roundRect, shadowText } from './art/paint.js';

const SCENE = LAYOUT.scene;

export function drawOverlays(ctx, game) {
  const s = game.state;
  const sinceRoom = s.clock - s.roomStartedAt;
  if (s.phase === 'play' && sinceRoom < 2.6) {
    const a = sinceRoom < 2 ? 1 : 1 - (sinceRoom - 2) / 0.6;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(0, SCENE.y + 200, VIEW.width, 120);
    shadowText(ctx, `ROOM ${game.room.number}`, VIEW.width / 2, SCENE.y + 236, PALETTE.gilt, 'bold 18px Georgia, serif');
    shadowText(ctx, game.room.title.toUpperCase(), VIEW.width / 2, SCENE.y + 274, PALETTE.bone, 'bold 40px Georgia, serif');
    ctx.restore();
  }
  if (s.phase === 'escaping') {
    const p = Math.min(1, (s.clock - s.escapeAt) / RULES.escapeSeconds);
    ctx.save();
    const g = ctx.createRadialGradient(VIEW.width / 2, SCENE.y + SCENE.h / 2, 10, VIEW.width / 2, SCENE.y + SCENE.h / 2, 80 + p * 700);
    g.addColorStop(0, `rgba(230,236,255,${0.2 + p * 0.75})`);
    g.addColorStop(1, 'rgba(230,236,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, SCENE.y, VIEW.width, SCENE.h);
    shadowText(ctx, 'THROUGH THE GLASS', VIEW.width / 2, SCENE.y + SCENE.h / 2, PALETTE.ink, 'bold 34px Georgia, serif');
    ctx.restore();
  }
  if (s.phase === 'won') drawEndCard(ctx, game);
}

function drawEndCard(ctx, game) {
  const s = game.state;
  const w = 520;
  const h = 300;
  const x = (VIEW.width - w) / 2;
  const y = SCENE.y + 120;
  ctx.fillStyle = 'rgba(4,4,8,0.6)';
  ctx.fillRect(0, SCENE.y, VIEW.width, SCENE.h);
  ctx.fillStyle = 'rgba(14,12,18,0.95)';
  roundRect(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gilt;
  ctx.lineWidth = 2;
  ctx.stroke();
  shadowText(ctx, 'YOU ARE THE REFLECTION NOW', VIEW.width / 2, y + 40, PALETTE.gilt, 'bold 24px Georgia, serif');
  const rows = [
    ['Time, with penalties', formatTime(game.shownTime)],
    ['Rooms', s.roomTimes.map((t) => formatTime(t)).join(' · ')],
    ['Cracks in the glass', String(s.cracks)],
    ['Hints taken', String(s.hintsUsed)],
  ];
  rows.forEach(([k, v], i) => {
    shadowText(ctx, k, x + 40, y + 96 + i * 36, PALETTE.dim, '16px Georgia, serif', 'left');
    shadowText(ctx, v, x + w - 40, y + 96 + i * 36, PALETTE.bone, 'bold 18px Georgia, serif', 'right');
  });
  shadowText(ctx, 'Press R to play again', VIEW.width / 2, y + h - 30, PALETTE.hint, 'italic 14px Georgia, serif');
}
