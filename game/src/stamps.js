// Big words for big moments, stamped over the scene for a second or two: a crack and its cost, a
// seized device, the glass's whisper, the numbers a dial has been set to, a lock giving way. Each
// stamp finds the emptiest patch of wall or floor, so it never sits on a clue, its badge or a lock.

import { FRAME_HALF, LAYOUT, MIRROR_X, PALETTE, RULES } from './config.js';
import { roundRect, wrapLines } from './art/paint.js';
import { tagPillCenter } from './clue-links.js';

const SCENE = LAYOUT.scene;
const WORD_FONT = 'bold 60px Georgia, serif';
const WHISPER_FONT = 'italic bold 32px Georgia, serif';
const PAD = 12; // around each object: its dashed outline

let stamps = [];

export function resetStamps() {
  stamps = [];
}

/** The stamp on show, if any (for tests and the shot scenes). */
export function currentStamp() {
  return stamps[0] ?? null;
}

/** Turn a game event (already timed at `now`) into a stamp, if it deserves one. */
export function stampFor(game, e, now) {
  if (e.type === 'room') {
    // a new room starts clean: last room's stamp would point at things no longer there
    stamps = [];
    return;
  }
  let s = null;
  if (e.type === 'crack') {
    s = e.seized
      ? { big: 'SEIZED', small: `${RULES.lockoutSeconds} s, and the glass cracks`, color: '#ff5a5a', life: 2.6, side: 'glass' }
      : { big: 'CRACK', small: `+${RULES.wrongPenaltySeconds} s`, color: '#ff7a6a', life: 1.6, side: 'glass' };
  } else if (e.type === 'hint') {
    s = { label: 'THE GLASS WHISPERS', whisper: e.text, color: PALETTE.hint, life: 4, side: 'glass' };
  } else if (e.type === 'set') {
    const shown = [...e.picks, ...Array(Math.max(0, e.of - e.picks.length)).fill('?')];
    s = { label: 'DIAL SET', big: shown.join(' · '), color: PALETTE.gilt, life: 2.6, side: 'real' };
  } else if (e.type === 'unlock' && !e.final) {
    s = { big: 'OPEN', color: PALETTE.ok, life: 1.4, side: 'real' };
  }
  if (!s) return;
  // one stamp at a time: a new moment replaces the last
  stamps = [{ ...s, t0: now, avoid: busyRects(game), spot: null }];
}

/** What a stamp should not cover, each with a weight: numbered badges, lock tags and the HERE / GLASS
 *  pill are all but forbidden; clue and lock objects cost more than plain furniture. Both halves. */
function busyRects(game) {
  const rects = [];
  const both = (r) => rects.push(r, { ...r, x: 2 * MIRROR_X - r.x - r.w });
  for (const o of game.room.objects) {
    if (!game.isVisible(o)) continue;
    const [x, y, w, h] = o.rect;
    const marked = Boolean(o.glass || o.lock);
    both({ x: x - PAD, y: y - PAD, w: w + PAD * 2, h: h + PAD * 2, weight: marked ? 3 : 1 });
    // the badge sits on the outline's top-right corner, the lock tag across the top edge
    if (o.glass) both({ x: x + w - 22, y: y - 14, w: 36, h: 36, weight: 40 });
    if (o.lock) both({ x: x + w / 2 - 50, y: y - 16, w: 100, h: 28, weight: 40 });
  }
  // the pill is placed exactly as clue-links.js draws it: on the frame, above the link's arc
  const last = game.state.noted[game.state.noted.length - 1];
  const c = last ? tagPillCenter(game, game.object(last)) : null;
  if (c) rects.push({ x: c.x - 180, y: c.y - 16, w: 360, h: 32, weight: 40 });
  return rects;
}

function overlap(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** The centre of the w x h patch that covers the least, searched over the scene a half at a time;
 *  the stamp's own side wins a tie. */
function findSpot(s, w, h) {
  let best = null;
  const halves = s.side === 'glass' ? ['glass', 'real'] : ['real', 'glass'];
  halves.forEach((half, rank) => {
    const x0 = half === 'real' ? 6 : MIRROR_X + FRAME_HALF + 6;
    const x1 = half === 'real' ? MIRROR_X - FRAME_HALF - 6 - w : SCENE.w - 6 - w;
    for (let y = SCENE.y + 6; y <= SCENE.y + SCENE.h - 6 - h; y += 8) {
      for (let x = x0; x <= x1; x += 8) {
        const box = { x, y, w, h };
        const cost = s.avoid.reduce((sum, r) => sum + overlap(box, r) * r.weight, 0) + rank * 400;
        if (!best || cost < best.cost) best = { cost, x: x + w / 2, y: y + h / 2 };
      }
    }
  });
  return best;
}

/** The plate's size for a stamp, measured in its fonts. */
function measure(ctx, s) {
  if (s.whisper) {
    ctx.font = WHISPER_FONT;
    s.lines = wrapLines(ctx, s.whisper, 400).slice(0, 2);
    const w = Math.max(...s.lines.map((l) => ctx.measureText(l).width));
    return { w: Math.max(300, w + 40), h: 44 + s.lines.length * 38 };
  }
  ctx.font = WORD_FONT;
  const w = Math.max(ctx.measureText(s.big).width, s.small ? 280 : 0) + 40;
  return { w, h: 72 + (s.label ? 22 : 0) + (s.small ? 24 : 0) };
}

export function drawStamps(ctx, now) {
  stamps = stamps.filter((s) => now - s.t0 < s.life);
  for (const s of stamps) {
    if (!s.spot) {
      const size = measure(ctx, s);
      s.size = size;
      s.spot = findSpot(s, size.w, size.h);
    }
    const p = (now - s.t0) / s.life;
    const alpha = p < 0.06 ? p / 0.06 : p > 0.8 ? (1 - p) / 0.2 : 1;
    const pop = 1 + Math.max(0, 0.12 - p) * 1.2;
    ctx.save();
    ctx.globalAlpha = 0.94 * Math.max(0, alpha);
    ctx.translate(s.spot.x, s.spot.y);
    ctx.scale(pop, pop);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(8,6,10,0.5)';
    roundRect(ctx, -s.size.w / 2, -s.size.h / 2, s.size.w, s.size.h, 12);
    ctx.fill();
    const top = -s.size.h / 2;
    if (s.whisper) {
      outlined(ctx, s.label, top + 18, 'bold 16px Georgia, serif', s.color);
      s.lines.forEach((line, i) => outlined(ctx, line, top + 54 + i * 38, WHISPER_FONT, '#e8fff8'));
    } else {
      let y = top + 6;
      if (s.label) {
        outlined(ctx, s.label, y + 12, 'bold 17px Georgia, serif', PALETTE.bone);
        y += 22;
      }
      outlined(ctx, s.big, y + 36, WORD_FONT, s.color);
      if (s.small) outlined(ctx, s.small, y + 82, 'bold 19px Georgia, serif', PALETTE.bone);
    }
    ctx.restore();
  }
}

function outlined(ctx, text, y, font, color) {
  ctx.font = font;
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#0a0606';
  ctx.strokeText(text, 0, y);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, y);
}
