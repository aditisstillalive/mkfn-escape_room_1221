// Small fixtures several rooms share: a clock face, a numbered dial with optional red marks, a
// candle flame and a glint. Drawn in room coordinates, so the glass view turns them as it turns
// everything: numerals backwards, marks on the other side.

import { PALETTE } from '../config.js';
import { dot, fillPoly, brassDisc } from './paint.js';

/** Angle of clock position p (1..12, or fractional) in canvas radians. */
export function clockAngle(p) {
  return (p / 12) * Math.PI * 2 - Math.PI / 2;
}

export function drawClockFace(ctx, cx, cy, r, time) {
  dot(ctx, cx, cy, r, '#e4d8bc');
  ctx.strokeStyle = 'rgba(80,60,30,0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#1a120a';
  ctx.font = `bold ${Math.round(r * 0.3)}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let n = 1; n <= 12; n += 1) {
    const a = clockAngle(n);
    ctx.fillText(String(n), cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.8);
  }
  const hour = (time.h % 12) + time.m / 60;
  hand(ctx, cx, cy, clockAngle(hour), r * 0.48, 4.5, '#140c06');
  hand(ctx, cx, cy, clockAngle(time.m / 5), r * 0.72, 3, '#140c06');
  brassDisc(ctx, cx, cy, 4);
}

function hand(ctx, cx, cy, a, len, width, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - Math.cos(a) * len * 0.15, cy - Math.sin(a) * len * 0.15);
  ctx.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len);
  ctx.stroke();
  ctx.restore();
}

/**
 * A brass combination dial numbered 1..12 with a pointer at `position`. `marks` lists positions
 * painted with red wedges and one, two, three dots for their order. With `glow` the marked numerals
 * burn; `pulse` is the index of the mark whose turn it is, which flares brighter than the rest.
 */
export function drawDialFace(ctx, cx, cy, r, { position = 12, marks = [], glow = 0, pulse = -1, numerals = true }) {
  brassDisc(ctx, cx, cy, r + 4, '#d8b660', '#4a3210');
  dot(ctx, cx, cy, r, '#1e1a14');
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1;
  for (let n = 1; n <= 12; n += 1) {
    const a = clockAngle(n);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.82, cy + Math.sin(a) * r * 0.82);
    ctx.lineTo(cx + Math.cos(a) * r * 0.96, cy + Math.sin(a) * r * 0.96);
    ctx.stroke();
  }
  if (numerals) {
    ctx.fillStyle = '#e8d8a8';
    ctx.font = `bold ${Math.max(7, Math.round(r * 0.26))}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let n = 1; n <= 12; n += 1) {
      const a = clockAngle(n);
      ctx.fillText(String(n), cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62);
    }
  }
  drawDialMarks(ctx, cx, cy, r, marks, { glow, pulse });
  // pointer
  const a = clockAngle(position);
  ctx.strokeStyle = '#f2e2b0';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(a) * r * 0.85, cy + Math.sin(a) * r * 0.85);
  ctx.stroke();
  brassDisc(ctx, cx, cy, Math.max(3, r * 0.2));
}

/**
 * The marks of a dial: a red wedge outside each marked numeral with one, two, three dots for its order.
 * With `glow` every marked numeral burns under a red halo and is written again bright over it; the
 * mark at index `pulse` (its turn) flares larger. Also drawn alone, over the glass after its wash.
 */
export function drawDialMarks(ctx, cx, cy, r, marks, { glow = 0, pulse = -1 } = {}) {
  marks.forEach((p, i) => {
    const a = clockAngle(p);
    if (glow) {
      const nx = cx + Math.cos(a) * r * 0.62;
      const ny = cy + Math.sin(a) * r * 0.62;
      const turn = i === pulse ? glow : 0;
      const halo = ctx.createRadialGradient(nx, ny, 0, nx, ny, r * (0.36 + 0.24 * turn));
      halo.addColorStop(0, `rgba(255,96,72,${0.75 + 0.25 * turn})`);
      halo.addColorStop(1, 'rgba(255,90,70,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(nx - r, ny - r, r * 2, r * 2);
      ctx.font = `bold ${Math.max(8, Math.round(r * (0.3 + 0.08 * turn)))}px Georgia, serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#fff2e8';
      ctx.fillText(String(p), nx, ny);
    }
    ctx.save();
    ctx.translate(cx + Math.cos(a) * (r + 6), cy + Math.sin(a) * (r + 6));
    ctx.rotate(a + Math.PI / 2);
    fillPoly(ctx, [[0, 4], [-6, -7], [6, -7]], glow ? `rgba(255,80,72,${i === pulse ? 1 : 0.85})` : PALETTE.clue);
    for (let d = 0; d <= i; d += 1) dot(ctx, (d - i / 2) * 5, -12, 1.9, glow ? '#ffd8d0' : undefined);
    ctx.restore();
  });
}

export function drawFlame(ctx, x, y, scale, t) {
  const flick = Math.sin(t * 13) * 0.6 + Math.sin(t * 7.3) * 0.4;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const g = ctx.createRadialGradient(0, -4, 1, 0, -4, 12);
  g.addColorStop(0, '#fff6d0');
  g.addColorStop(0.5, '#f6b040');
  g.addColorStop(1, 'rgba(200,80,20,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(7, -4, flick, -16);
  ctx.quadraticCurveTo(-7, -4, 0, 2);
  ctx.fill();
  ctx.restore();
}

/** A four-point sparkle that says "something small and metal is here". */
export function drawGlint(ctx, x, y, t) {
  const s = 5 + 3 * Math.abs(Math.sin(t * 3));
  ctx.save();
  fillPoly(ctx, [[x, y - s], [x + 1.5, y - 1.5], [x + s, y], [x + 1.5, y + 1.5], [x, y + s], [x - 1.5, y + 1.5], [x - s, y], [x - 1.5, y - 1.5]], 'rgba(255,245,200,0.95)');
  ctx.restore();
}

/** A candle on a brass holder; lit or cold. */
export function drawCandle(ctx, x, baseY, h, lit, t) {
  brassDisc(ctx, x, baseY, 12, '#caa04c', '#4a3210');
  ctx.fillStyle = '#e8dcc2';
  ctx.fillRect(x - 5, baseY - h, 10, h);
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  ctx.fillRect(x - 4, baseY - h, 3, h);
  // drips
  ctx.fillStyle = '#d8ccb0';
  ctx.fillRect(x + 3, baseY - h, 3, 12);
  ctx.strokeStyle = '#1a1208';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, baseY - h);
  ctx.lineTo(x, baseY - h - 5);
  ctx.stroke();
  if (lit) drawFlame(ctx, x, baseY - h - 4, 1.1, t);
}
