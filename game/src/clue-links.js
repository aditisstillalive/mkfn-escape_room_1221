// What makes the mirror's lies visible at a glance: each glass clue the player has noted gets the
// same numbered badge on the real object and on its reflection, and the newest is joined across the
// frame by a dashed link with a tag saying how the two halves disagree ("here 4:50 / glass 10:20").

import { dot } from './art/paint.js';
import { MIRROR_X, PALETTE } from './config.js';
import { SIDE_GLASS, SIDE_REAL } from './game.js';

/** Badge colours, one per clue number, so the pairs read apart. */
const BADGE = ['#ff4b4b', '#ffb03a', '#7fe0c8', '#c88aff', '#8fd18a', '#ff7ab8', '#6ab0ff'];

export function badgeColor(number) {
  return BADGE[(number - 1) % BADGE.length];
}

export function drawClueLinks(ctx, game, t) {
  const noted = game.state.noted;
  if (noted.length === 0) return;
  const newest = noted[noted.length - 1];
  noted.forEach((id, i) => {
    const obj = game.object(id);
    if (!obj) return;
    const number = i + 1;
    const color = badgeColor(number);
    const isNewest = id === newest;
    for (const side of [SIDE_REAL, SIDE_GLASS]) {
      const box = sideRect(obj.rect, side);
      outline(ctx, box, color, isNewest ? 0.85 + 0.15 * Math.sin(t * 5) : 0.45, isNewest ? 2.5 : 1.5);
      badge(ctx, side === SIDE_REAL ? box[0] + box[2] - 4 : box[0] + 4, box[1] + 4, number, color);
    }
    if (isNewest) link(ctx, game, obj, color, t);
  });
}

function sideRect([x, y, w, h], side) {
  if (side === SIDE_REAL) return [x, y, w, h];
  return [2 * MIRROR_X - x - w, y, w, h];
}

function outline(ctx, [x, y, w, h], color, alpha, width) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash([7, 4]);
  ctx.strokeRect(x - 3, y - 3, w + 6, h + 6);
  ctx.restore();
}

function badge(ctx, x, y, number, color) {
  ctx.save();
  dot(ctx, x + 1, y + 1, 11, 'rgba(0,0,0,0.75)');
  dot(ctx, x, y, 10, color);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(number), x, y + 1);
  ctx.restore();
}

/** How high a link arcs: lifted above both ends by a share of its span. */
function linkMidY(a, b) {
  const lift = Math.max(40, Math.min(110, (b.x - a.x) * 0.18));
  return Math.max(70, Math.min(a.y, b.y) - lift);
}

function pillY(midY) {
  return Math.max(64, midY - 18);
}

/** Where the HERE / GLASS pill for `obj` sits on the frame (its centre), or null if it has none. */
export function tagPillCenter(game, obj) {
  if (!obj?.glass?.tag) return null;
  const a = game.objectCenter(obj, SIDE_REAL);
  const b = game.objectCenter(obj, SIDE_GLASS);
  return a && b ? { x: MIRROR_X, y: pillY(linkMidY(a, b)) } : null;
}

function link(ctx, game, obj, color, t) {
  const a = game.objectCenter(obj, SIDE_REAL);
  const b = game.objectCenter(obj, SIDE_GLASS);
  const midY = linkMidY(a, b);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -t * 30;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.quadraticCurveTo(MIRROR_X, midY - 40, b.x, b.y);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const p of [a, b]) {
    dot(ctx, p.x, p.y, 3.5, color);
  }
  const tag = obj.glass.tag;
  if (tag) tagPill(ctx, MIRROR_X, pillY(midY), tag, color);
  ctx.restore();
}

/** The "here X / glass Y" tag that sits on the frame where the link crosses it. */
function tagPill(ctx, x, y, tag, color) {
  ctx.font = 'bold 13px Georgia, serif';
  const left = `HERE ${tag[0]}`;
  const right = `GLASS ${tag[1]}`;
  const lw = ctx.measureText(left).width;
  const rw = ctx.measureText(right).width;
  const pad = 9;
  const w = lw + rw + pad * 4 + 14;
  const x0 = x - (lw + pad * 2 + 7);
  ctx.fillStyle = 'rgba(8,8,12,0.88)';
  ctx.fillRect(x0, y - 12, w, 24);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x0, y - 12, w, 24);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.bone;
  ctx.fillText(left, x0 + pad, y + 1);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.fillText('≠', x, y + 1);
  ctx.fillStyle = '#c8d4ff';
  ctx.textAlign = 'left';
  ctx.fillText(right, x + 7 + pad, y + 1);
}
