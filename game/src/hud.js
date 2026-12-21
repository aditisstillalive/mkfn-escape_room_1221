// The top bar: the game's name and the room, one badge per lock (open or shut, by kind), and the
// telemetry a player watches: glass clues noted, cracks, hints taken and the clock with penalties.

import { LAYOUT, PALETTE } from './config.js';
import { KIND_DIAL, KIND_KEY, KIND_KEYPAD, KIND_LEVER, KIND_WHEELS } from './locks.js';
import { vgrad } from './art/paint.js';

const KIND_GLYPH = { [KIND_KEY]: 'KEY', [KIND_KEYPAD]: 'KEYPAD', [KIND_DIAL]: 'DIAL', [KIND_WHEELS]: 'WHEELS', [KIND_LEVER]: 'LEVER' };

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export function drawHud(ctx, game) {
  const { x, y, w, h } = LAYOUT.hud;
  const s = game.state;
  const room = game.room;
  ctx.fillStyle = vgrad(ctx, y, y + h, '#14100e', '#080605');
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = PALETTE.oxblood;
  ctx.fillRect(x, y + h - 2, w, 2);

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillStyle = PALETTE.gilt;
  ctx.fillText('THE UNFAITHFUL GLASS', 14, 20);
  ctx.font = 'italic 15px Georgia, serif';
  ctx.fillStyle = PALETTE.bone;
  ctx.fillText(`Room ${room.number} of III · ${room.title}`, 222, 20);

  // lock badges
  let bx = 470;
  room.locks.forEach((def, i) => {
    const open = s.locks[def.id]?.open;
    const label = `${i + 1} ${KIND_GLYPH[def.kind]}`;
    ctx.font = 'bold 12px Georgia, serif';
    const bw = ctx.measureText(label).width + 30;
    ctx.fillStyle = open ? 'rgba(80,140,80,0.35)' : 'rgba(125,29,35,0.45)';
    ctx.fillRect(bx, 8, bw, 24);
    ctx.strokeStyle = open ? PALETTE.ok : PALETTE.blood;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 0.5, 8.5, bw - 1, 23);
    drawPadlock(ctx, bx + 12, 20, open);
    ctx.fillStyle = open ? PALETTE.ok : PALETTE.bone;
    ctx.fillText(label, bx + 22, 21);
    bx += bw + 6;
  });

  // telemetry, right-aligned
  const clues = game.glassClues().length;
  const items = [
    [`CLUES ${s.noted.length}/${clues}`, PALETTE.hint],
    [`CRACKS ${s.cracks}`, s.cracks ? '#ff8080' : PALETTE.dim],
    [`HINTS ${s.hintsUsed}`, PALETTE.dim],
    [formatTime(game.shownTime), PALETTE.bone],
  ];
  ctx.textAlign = 'right';
  let rx = w - 14;
  for (let i = items.length - 1; i >= 0; i -= 1) {
    const [text, color] = items[i];
    ctx.font = i === items.length - 1 ? 'bold 18px "Courier New", monospace' : 'bold 13px Georgia, serif';
    ctx.fillStyle = color;
    ctx.fillText(text, rx, 21);
    rx -= ctx.measureText(text).width + 18;
  }
}

function drawPadlock(ctx, x, y, open) {
  ctx.save();
  ctx.strokeStyle = open ? PALETTE.ok : PALETTE.brass;
  ctx.fillStyle = open ? PALETTE.ok : PALETTE.brass;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (open) ctx.arc(x + 3, y - 4, 4, Math.PI, Math.PI * 1.9);
  else ctx.arc(x, y - 4, 4, Math.PI, 0);
  ctx.stroke();
  ctx.fillRect(x - 5, y - 3, 10, 8);
  ctx.restore();
}
