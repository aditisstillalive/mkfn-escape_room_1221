// The shell every room stands in: papered back wall with an ogee pattern and damp stains, a
// wainscot, a skirting board and floorboards that run toward a vanishing point on the mirror's
// axis, so the real floor and its reflection meet as one floor.

import { LAYOUT, MIRROR_X } from '../config.js';
import { seeded, vgrad } from './paint.js';

const WALL_TOP = LAYOUT.scene.y;
const FLOOR_Y = LAYOUT.floorY;
const BOTTOM = LAYOUT.scene.y + LAYOUT.scene.h;
const WAINSCOT_Y = 404;

/** Draw the shell for a room theme over the real half (x 0..MIRROR_X). */
export function drawRoomShell(ctx, theme, seed) {
  const w = MIRROR_X;
  // wallpaper
  ctx.fillStyle = vgrad(ctx, WALL_TOP, WAINSCOT_Y, theme.wallTop, theme.wallBottom);
  ctx.fillRect(0, WALL_TOP, w, WAINSCOT_Y - WALL_TOP);
  drawOgeePattern(ctx, theme.pattern, w);
  drawStains(ctx, theme.stain, seed, w);
  // picture rail and crown shadow
  ctx.fillStyle = vgrad(ctx, WALL_TOP, WALL_TOP + 26, 'rgba(0,0,0,0.65)', 'rgba(0,0,0,0)');
  ctx.fillRect(0, WALL_TOP, w, 26);
  ctx.fillStyle = theme.rail;
  ctx.fillRect(0, WALL_TOP + 22, w, 5);
  // wainscot panels
  ctx.fillStyle = vgrad(ctx, WAINSCOT_Y, FLOOR_Y, theme.wainscotTop, theme.wainscotBottom);
  ctx.fillRect(0, WAINSCOT_Y, w, FLOOR_Y - WAINSCOT_Y);
  ctx.fillStyle = theme.rail;
  ctx.fillRect(0, WAINSCOT_Y - 4, w, 6);
  ctx.strokeStyle = 'rgba(0,0,0,0.45)';
  ctx.lineWidth = 2;
  for (let x = 12; x < w - 20; x += 78) {
    ctx.strokeRect(x, WAINSCOT_Y + 14, 64, FLOOR_Y - WAINSCOT_Y - 28);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 1;
  for (let x = 12; x < w - 20; x += 78) ctx.strokeRect(x + 2, WAINSCOT_Y + 16, 64, FLOOR_Y - WAINSCOT_Y - 28);
  // skirting
  ctx.fillStyle = theme.skirting;
  ctx.fillRect(0, FLOOR_Y - 10, w, 10);
  // floor
  ctx.fillStyle = vgrad(ctx, FLOOR_Y, BOTTOM, theme.floorFar, theme.floorNear);
  ctx.fillRect(0, FLOOR_Y, w, BOTTOM - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)';
  ctx.lineWidth = 1.2;
  for (let i = -12; i <= 0; i += 1) {
    const x0 = MIRROR_X + i * 52;
    const x1 = MIRROR_X + i * 52 * 1.9;
    ctx.beginPath();
    ctx.moveTo(x0, FLOOR_Y);
    ctx.lineTo(x1, BOTTOM);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let y = FLOOR_Y + 12; y < BOTTOM; y += 14 + (y - FLOOR_Y) * 0.25) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.fillStyle = vgrad(ctx, FLOOR_Y, FLOOR_Y + 30, 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0)');
  ctx.fillRect(0, FLOOR_Y, w, 30);
}

function drawOgeePattern(ctx, color, w) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.3;
  const cw = 46;
  const ch = 58;
  for (let row = 0; row * ch < WAINSCOT_Y - WALL_TOP + ch; row += 1) {
    for (let col = -1; col * cw < w + cw; col += 1) {
      const x = col * cw + (row % 2 ? cw / 2 : 0);
      const y = WALL_TOP + 26 + row * ch;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.bezierCurveTo(x + cw * 0.45, y + ch * 0.2, x + cw * 0.05, y + ch * 0.4, x + cw * 0.5, y + ch * 0.5);
      ctx.bezierCurveTo(x + cw * 0.05, y + ch * 0.6, x + cw * 0.45, y + ch * 0.8, x, y + ch);
      ctx.stroke();
      // a small eye-like motif in each cell: a pattern that seems to watch
      ctx.beginPath();
      ctx.ellipse(x + cw * 0.5, y + ch * 0.5, 4.5, 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + cw * 0.5, y + ch * 0.5, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawStains(ctx, color, seed, w) {
  const rnd = seeded(seed);
  ctx.save();
  for (let i = 0; i < 7; i += 1) {
    const x = rnd() * w;
    const y = WALL_TOP + 40 + rnd() * 300;
    const r = 30 + rnd() * 70;
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.6 + rnd() * 0.8), rnd() * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // drips from the rail
  ctx.strokeStyle = color;
  for (let i = 0; i < 9; i += 1) {
    const x = rnd() * w;
    ctx.lineWidth = 1 + rnd() * 2;
    ctx.beginPath();
    ctx.moveTo(x, WALL_TOP + 27);
    ctx.lineTo(x + (rnd() - 0.5) * 4, WALL_TOP + 40 + rnd() * 90);
    ctx.stroke();
  }
  ctx.restore();
}

/** Themes: each room's walls, wainscot and floor. */
export const THEMES = {
  vanity: {
    wallTop: '#173a3a', wallBottom: '#0d2526', pattern: 'rgba(160,200,170,0.10)', stain: 'rgba(60,48,20,0.35)',
    rail: '#2b1c12', wainscotTop: '#2a1b13', wainscotBottom: '#160d08', skirting: '#100906',
    floorFar: '#2e1f15', floorNear: '#120b07',
  },
  study: {
    wallTop: '#2a3220', wallBottom: '#141a10', pattern: 'rgba(210,190,120,0.09)', stain: 'rgba(30,40,20,0.45)',
    rail: '#2a170e', wainscotTop: '#30190e', wainscotBottom: '#140a05', skirting: '#0d0604',
    floorFar: '#332015', floorNear: '#100905',
  },
  nursery: {
    wallTop: '#4a3540', wallBottom: '#2a1d28', pattern: 'rgba(230,200,215,0.10)', stain: 'rgba(70,60,30,0.35)',
    rail: '#3a2a30', wainscotTop: '#3d3036', wainscotBottom: '#1d151b', skirting: '#140e12',
    floorFar: '#3a2c22', floorNear: '#140e0a',
  },
};
