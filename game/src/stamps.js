// Big words for big moments, stamped over the scene for a second or two: a crack and its cost, a
// seized device, the glass's whisper, the numbers a dial has been set to, a lock giving way. Large
// enough to read across the room; the glass's own reactions land on the glass half.

import { MIRROR_X, PALETTE, RULES } from './config.js';
import { roundRect, wrapLines } from './art/paint.js';

const GLASS_CX = MIRROR_X + MIRROR_X / 2;
const REAL_CX = MIRROR_X / 2;

let stamps = [];

export function resetStamps() {
  stamps = [];
}

/** One stamp per half at a time: a new one replaces what is showing there. */
function stamp(entry) {
  stamps = stamps.filter((s) => s.x !== entry.x);
  stamps.push(entry);
}

/** Turn a game event (already timed at `now`) into a stamp, if it deserves one. */
export function stampFor(game, e, now) {
  if (e.type === 'crack') {
    stamp(e.seized
      ? { x: GLASS_CX, y: 300, big: 'SEIZED', small: `${RULES.lockoutSeconds} s, and the glass cracks`, color: '#ff5a5a', t0: now, life: 2.6 }
      : { x: GLASS_CX, y: 300, big: 'CRACK', small: `+${RULES.wrongPenaltySeconds} s`, color: '#ff7a6a', t0: now, life: 1.6 });
  } else if (e.type === 'hint') {
    stamp({ x: GLASS_CX, y: 300, label: 'THE GLASS WHISPERS', whisper: e.text, color: PALETTE.hint, t0: now, life: 4 });
  } else if (e.type === 'set') {
    const shown = [...e.picks, ...Array(Math.max(0, e.of - e.picks.length)).fill('?')];
    stamp({ x: REAL_CX, y: 150, label: 'DIAL SET', big: shown.join(' · '), color: PALETTE.gilt, t0: now, life: 2.6 });
  } else if (e.type === 'unlock' && !e.final) {
    stamp({ x: REAL_CX, y: 150, big: 'OPEN', color: PALETTE.ok, t0: now, life: 1.4 });
  }
}

export function drawStamps(ctx, now) {
  stamps = stamps.filter((s) => now - s.t0 < s.life);
  for (const s of stamps) {
    const p = (now - s.t0) / s.life;
    const alpha = p < 0.06 ? p / 0.06 : p > 0.8 ? (1 - p) / 0.2 : 1;
    const pop = 1 + Math.max(0, 0.12 - p) * 1.5;
    ctx.save();
    ctx.globalAlpha = Math.max(0, alpha);
    ctx.translate(s.x, s.y);
    ctx.scale(pop, pop);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (s.whisper) drawWhisper(ctx, s);
    else drawWord(ctx, s);
    ctx.restore();
  }
}

function plate(ctx, w, h) {
  ctx.fillStyle = 'rgba(8,6,10,0.72)';
  roundRect(ctx, -w / 2, -h / 2, w, h, 14);
  ctx.fill();
}

function outlined(ctx, text, y, font, color) {
  ctx.font = font;
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#0a0606';
  ctx.strokeText(text, 0, y);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, y);
}

function drawWord(ctx, s) {
  ctx.font = 'bold 84px Georgia, serif';
  const w = Math.min(600, ctx.measureText(s.big).width + 70);
  const top = s.label ? -26 : 0;
  plate(ctx, w, 120 + (s.label ? 30 : 0) + (s.small ? 34 : 0));
  if (s.label) outlined(ctx, s.label, top - 40, 'bold 24px Georgia, serif', PALETTE.bone);
  outlined(ctx, s.big, top + (s.label ? 26 : -8), 'bold 84px Georgia, serif', s.color);
  if (s.small) outlined(ctx, s.small, top + 56, 'bold 26px Georgia, serif', PALETTE.bone);
}

function drawWhisper(ctx, s) {
  ctx.font = 'italic bold 46px Georgia, serif';
  const lines = wrapLines(ctx, s.whisper, 540).slice(0, 2);
  const h = 70 + lines.length * 54;
  plate(ctx, 600, h);
  outlined(ctx, s.label, -h / 2 + 30, 'bold 22px Georgia, serif', s.color);
  lines.forEach((line, i) => outlined(ctx, line, -h / 2 + 82 + i * 54, 'italic bold 46px Georgia, serif', '#e8fff8'));
}
