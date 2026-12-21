// The journal: every glass clue noted so far, numbered as its badges in the room are, with how
// the two halves disagree; the latest thing said; and the hint lamp, dark until the room stalls.

import { LAYOUT, PALETTE } from './config.js';
import { badgeColor } from './clue-links.js';
import { panel } from './ui-kit.js';
import { dot, roundRect, wrapLines } from './art/paint.js';
import { addHit } from './ui-hits.js';
import { secondsUntilHint } from './hints.js';

const TONE = { clue: '#ffb0a0', good: PALETTE.ok, bad: '#ff7070', hint: PALETTE.hint, item: PALETTE.lamp, room: PALETTE.gilt, info: PALETTE.bone };

export function drawJournal(ctx, game, t) {
  const { x, y, w, h } = LAYOUT.journal;
  const s = game.state;
  panel(ctx, x, y, w, h);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = PALETTE.gilt;
  ctx.fillText(`WHERE THE GLASS DISAGREES ${s.noted.length}/${game.glassClues().length}`, x + 12, y + 16);
  drawHintLamp(ctx, game, x + w - 112, y + 5, t);

  // noted clues in two columns
  ctx.font = '12px Georgia, serif';
  s.noted.slice(0, 8).forEach((id, i) => {
    const obj = game.object(id);
    if (!obj) return;
    const col = i < 4 ? 0 : 1;
    const row = i % 4;
    const cx = x + 12 + col * 212;
    const cy = y + 40 + row * 18;
    dot(ctx, cx + 7, cy, 7, badgeColor(i + 1));
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(i + 1), cx + 7, cy + 1);
    ctx.textAlign = 'left';
    ctx.font = '12px Georgia, serif';
    ctx.fillStyle = PALETTE.bone;
    const tag = obj.glass.tag;
    const text = tag ? `${obj.name}: ${tag[0]} ≠ ${tag[1]}` : obj.name;
    ctx.fillText(fit(ctx, text, 190), cx + 18, cy + 1);
  });
  if (s.noted.length === 0) {
    ctx.font = 'italic 12px Georgia, serif';
    ctx.fillStyle = PALETTE.dim;
    ctx.fillText('Click things in the glass (right half) to compare them with the room.', x + 12, y + 44);
  }

  // what was last said
  const m = s.message;
  const boxY = y + 116;
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  roundRect(ctx, x + 8, boxY, w - 16, h - 124, 5);
  ctx.fill();
  if (m) {
    const age = s.clock - m.at;
    ctx.globalAlpha = Math.min(1, 0.55 + Math.max(0, 1 - age) * 0.45);
    ctx.font = m.tone === 'hint' ? 'italic 13px Georgia, serif' : '13px Georgia, serif';
    ctx.fillStyle = TONE[m.tone] ?? PALETTE.bone;
    const lines = wrapLines(ctx, m.tone === 'hint' ? `The glass whispers: ${m.text}` : m.text, w - 32);
    lines.slice(0, 3).forEach((line, i) => ctx.fillText(line, x + 16, boxY + 13 + i * 17));
    ctx.globalAlpha = 1;
  }
}

function drawHintLamp(ctx, game, x, y, t) {
  // lit while a hint is showing as well as when one is ready: a whisper never sits beside a dark lamp
  const active = Boolean(game.state.hint);
  const ready = game.hintReady();
  const lit = active || ready;
  const w = 104;
  const h = 22;
  ctx.save();
  if (lit) {
    ctx.shadowColor = PALETTE.hint;
    ctx.shadowBlur = active ? 14 : 10 + 6 * Math.sin(t * 4);
  }
  ctx.fillStyle = lit ? 'rgba(127,224,200,0.22)' : 'rgba(255,255,255,0.04)';
  roundRect(ctx, x, y, w, h, 11);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = lit ? PALETTE.hint : PALETTE.trayLine;
  ctx.lineWidth = 1.2;
  roundRect(ctx, x, y, w, h, 11);
  ctx.stroke();
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = lit ? PALETTE.hint : PALETTE.dim;
  const wait = Math.ceil(secondsUntilHint(game));
  const label = ready ? 'HINT READY (H)' : active ? 'HINT ACTIVE' : `hint lamp: ${wait}s`;
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
  addHit(x, y, w, h, () => game.requestHint());
}

function fit(ctx, text, width) {
  if (ctx.measureText(text).width <= width) return text;
  let out = text;
  while (out.length > 3 && ctx.measureText(`${out}…`).width > width) out = out.slice(0, -1);
  return `${out}…`;
}
