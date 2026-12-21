// The mirror: draws the room a second time flipped about MIRROR_X into the right half, washes it in
// cold silver-violet, lays the cracks each wrong code has left, and stands the gilt frame on the axis.

import { FRAME_HALF, LAYOUT, MIRROR_X, PALETTE } from './config.js';
import { dot, seeded, vgrad } from './art/paint.js';

const SCENE = LAYOUT.scene;
const GLASS_X = MIRROR_X + FRAME_HALF;
const GLASS_W = SCENE.w - GLASS_X;

/** Draw the real half: the room as it is. */
export function drawRealHalf(ctx, game, t, drawRoom) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, SCENE.y, MIRROR_X - FRAME_HALF, SCENE.h);
  ctx.clip();
  drawRoom(ctx, game, 'real', t);
  ctx.restore();
}

/** Draw the glass half: the same room, flipped, in its own version of the truth. */
export function drawGlassHalf(ctx, game, t, drawRoom) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(GLASS_X, SCENE.y, GLASS_W, SCENE.h);
  ctx.clip();
  ctx.save();
  ctx.translate(2 * MIRROR_X, 0);
  ctx.scale(-1, 1);
  drawRoom(ctx, game, 'glass', t);
  ctx.restore();
  washGlass(ctx, t);
  // what burns through the wash (rim-lit books, lit dial marks), flipped like the rest
  ctx.save();
  ctx.translate(2 * MIRROR_X, 0);
  ctx.scale(-1, 1);
  drawRoom(ctx, game, 'glow', t);
  ctx.restore();
  drawCracks(ctx, game.state.cracks);
  ctx.restore();
}

function washGlass(ctx, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  ctx.fillStyle = 'rgb(128,146,222)';
  ctx.fillRect(GLASS_X, SCENE.y, GLASS_W, SCENE.h);
  ctx.globalCompositeOperation = 'saturation';
  ctx.fillStyle = 'rgba(128,128,128,0.35)';
  ctx.fillRect(GLASS_X, SCENE.y, GLASS_W, SCENE.h);
  ctx.globalCompositeOperation = 'source-over';
  // slow diagonal sheen
  const sx = GLASS_X + ((t * 40) % (GLASS_W + 400)) - 200;
  const g = ctx.createLinearGradient(sx, SCENE.y, sx + 160, SCENE.y + SCENE.h);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(220,230,255,0.07)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(GLASS_X, SCENE.y, GLASS_W, SCENE.h);
  ctx.restore();
  // silvering gone at the edges: dark, mottled
  ctx.save();
  const edge = ctx.createLinearGradient(GLASS_X, 0, GLASS_X + 70, 0);
  edge.addColorStop(0, 'rgba(10,8,20,0.7)');
  edge.addColorStop(1, 'rgba(10,8,20,0)');
  ctx.fillStyle = edge;
  ctx.fillRect(GLASS_X, SCENE.y, 70, SCENE.h);
  ctx.fillStyle = vgrad(ctx, SCENE.y, SCENE.y + 60, 'rgba(10,8,20,0.6)', 'rgba(10,8,20,0)');
  ctx.fillRect(GLASS_X, SCENE.y, GLASS_W, 60);
  const rnd = seeded(5);
  ctx.fillStyle = 'rgba(30,24,40,0.35)';
  for (let i = 0; i < 26; i += 1) {
    const x = GLASS_X + rnd() * GLASS_W;
    const y = rnd() < 0.5 ? SCENE.y + rnd() * 50 : SCENE.y + SCENE.h - rnd() * 40;
    dot(ctx, x, y, 2 + rnd() * 9);
  }
  ctx.restore();
}

/** One star of cracks for each wrong answer, each in its own seeded place. */
export function drawCracks(ctx, count) {
  ctx.save();
  for (let c = 0; c < count; c += 1) {
    const rnd = seeded(101 + c * 17);
    const ox = GLASS_X + 80 + rnd() * (GLASS_W - 160);
    const oy = SCENE.y + 70 + rnd() * (SCENE.h - 160);
    ctx.strokeStyle = 'rgba(235,240,255,0.75)';
    ctx.lineWidth = 1.2;
    const rays = 6 + Math.floor(rnd() * 4);
    for (let r = 0; r < rays; r += 1) {
      let a = (r / rays) * Math.PI * 2 + rnd() * 0.5;
      let x = ox;
      let y = oy;
      ctx.beginPath();
      ctx.moveTo(x, y);
      const segments = 3 + Math.floor(rnd() * 4);
      for (let s = 0; s < segments; s += 1) {
        a += (rnd() - 0.5) * 0.7;
        const len = 14 + rnd() * 30;
        x += Math.cos(a) * len;
        y += Math.sin(a) * len;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(235,240,255,0.45)';
    ctx.beginPath();
    ctx.arc(ox, oy, 10 + rnd() * 8, 0, Math.PI * 2);
    ctx.stroke();
    dot(ctx, ox, oy, 3, 'rgba(255,255,255,0.5)');
  }
  ctx.restore();
}

/** The gilt frame standing on the mirror's axis, with a crest at its top. */
export function drawMirrorFrame(ctx, t) {
  const x = MIRROR_X - FRAME_HALF;
  const w = FRAME_HALF * 2;
  ctx.save();
  // shadow on the real side
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(x - 10, SCENE.y, 10, SCENE.h);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#5a3e12');
  g.addColorStop(0.25, '#e8c870');
  g.addColorStop(0.5, '#8a6420');
  g.addColorStop(0.75, '#f0d890');
  g.addColorStop(1, '#4a320c');
  ctx.fillStyle = g;
  ctx.fillRect(x, SCENE.y, w, SCENE.h);
  // beading
  ctx.fillStyle = 'rgba(60,40,10,0.7)';
  for (let y = SCENE.y + 8; y < SCENE.y + SCENE.h; y += 12) {
    dot(ctx, MIRROR_X, y, 3);
  }
  ctx.fillStyle = 'rgba(255,240,190,0.6)';
  for (let y = SCENE.y + 7; y < SCENE.y + SCENE.h; y += 12) {
    dot(ctx, MIRROR_X - 1, y - 1, 1);
  }
  // crest
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(MIRROR_X - 34, SCENE.y);
  ctx.quadraticCurveTo(MIRROR_X, SCENE.y + 52, MIRROR_X + 34, SCENE.y);
  ctx.closePath();
  ctx.fill();
  const eye = 0.6 + 0.4 * Math.sin(t * 1.3);
  ctx.fillStyle = '#1a0a0a';
  ctx.beginPath();
  ctx.ellipse(MIRROR_X, SCENE.y + 16, 9, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  dot(ctx, MIRROR_X, SCENE.y + 16, 3, `rgba(184,52,58,${eye})`);
  ctx.restore();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, SCENE.y, w - 1, SCENE.h);
}
