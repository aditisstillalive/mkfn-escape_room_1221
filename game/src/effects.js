// Instant answers to what the player does: a picked-up item flies from the room into its tray
// slot, a combine sparks, an opened lock rings gold, a noted glass clue ripples, a wrong code shakes
// the room and flashes the glass, and the big moments get a stamp (stamps.js). Fed by the game's
// events, drawn over everything each frame.

import { dot } from './art/paint.js';
import { FRAME_HALF, MIRROR_X, PALETTE } from './config.js';
import { ITEMS } from './items.js';
import { SIDE_GLASS } from './game.js';
import { slotRect } from './inventory-tray.js';
import { drawItemIcon } from './art/item-icons.js';
import { drawStamps, resetStamps, stampFor } from './stamps.js';

let live = [];
let shakeUntil = 0;
let shakePower = 0;
let press = null;

/** The last keypad key pressed and when, for the key to draw itself down. */
export function lastPress() {
  return press;
}

export function resetEffects() {
  live = [];
  shakeUntil = 0;
  press = null;
  resetStamps();
}

/** Turn the game's events into effects; `now` is the game clock. */
export function absorbEvents(game, events) {
  for (const e of events) {
    const now = e.at ?? game.state.clock;
    stampFor(game, e, now);
    if (e.type === 'pickup') {
      const to = slotRect(e.slot);
      live.push({ kind: 'fly', item: e.item, x0: e.x ?? 640, y0: e.y ?? 300, x1: to.x + to.w / 2, y1: to.y + 22, t0: now, life: 0.7 });
    } else if (e.type === 'combine') {
      const to = slotRect(Math.max(0, e.slot));
      live.push({ kind: 'spark', x: to.x + to.w / 2, y: to.y + 22, t0: now, life: 0.9 });
    } else if (e.type === 'unlock') {
      const obj = game.room.objects.find((o) => o.lock === e.lock);
      const c = obj ? game.objectCenter(obj, 'real') : { x: 320, y: 300 };
      live.push({ kind: 'ring', x: c.x, y: c.y, t0: now, life: 1.1, color: PALETTE.gilt });
    } else if (e.type === 'note') {
      const c = game.objectCenter(e.id, SIDE_GLASS);
      if (c) live.push({ kind: 'ripple', x: c.x, y: c.y, t0: now, life: 1.0 });
    } else if (e.type === 'crack') {
      shakeUntil = now + 0.45;
      shakePower = 7;
      live.push({ kind: 'flash', t0: now, life: 0.35 });
    } else if (e.type === 'deny' || e.type === 'rattle') {
      shakeUntil = Math.max(shakeUntil, now + 0.15);
      shakePower = Math.max(2, shakePower);
    } else if (e.type === 'key') press = { label: String(e.digit), at: now };
    else if (e.type === 'clear') press = { label: 'C', at: now };
  }
}

/** How far to jolt the room this frame. */
export function shakeOffset(now) {
  if (now >= shakeUntil) return { x: 0, y: 0 };
  const k = (shakeUntil - now) * shakePower * 2;
  return { x: Math.sin(now * 97) * k, y: Math.cos(now * 83) * k * 0.6 };
}

export function drawEffects(ctx, now) {
  drawStamps(ctx, now);
  live = live.filter((fx) => now - fx.t0 < fx.life);
  for (const fx of live) {
    const p = (now - fx.t0) / fx.life;
    if (fx.kind === 'fly') {
      const e = 1 - (1 - p) ** 3;
      const x = fx.x0 + (fx.x1 - fx.x0) * e;
      const y = fx.y0 + (fx.y1 - fx.y0) * e - Math.sin(p * Math.PI) * 80;
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.shadowColor = PALETTE.lamp;
      ctx.shadowBlur = 18;
      drawItemIcon(ctx, ITEMS[fx.item]?.icon, x, y, now);
      ctx.restore();
    } else if (fx.kind === 'spark') {
      ctx.save();
      for (let i = 0; i < 12; i += 1) {
        const a = (i / 12) * Math.PI * 2;
        const r = 8 + p * 40;
        dot(ctx, fx.x + Math.cos(a) * r, fx.y + Math.sin(a) * r, 2.5, `rgba(255,220,140,${1 - p})`);
      }
      ctx.restore();
    } else if (fx.kind === 'ring') {
      ctx.save();
      ctx.strokeStyle = fx.color;
      ctx.globalAlpha = 1 - p;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, 20 + p * 90, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    } else if (fx.kind === 'ripple') {
      ctx.save();
      ctx.strokeStyle = '#c8d4ff';
      for (let k = 0; k < 3; k += 1) {
        const q = Math.max(0, p - k * 0.15);
        ctx.globalAlpha = Math.max(0, 0.8 - q);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(fx.x, fx.y, 10 + q * 70, 6 + q * 40, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    } else if (fx.kind === 'flash') {
      ctx.save();
      ctx.fillStyle = `rgba(255,240,240,${0.35 * (1 - p)})`;
      // the glass half only: the gilt frame stays solid
      ctx.fillRect(MIRROR_X + FRAME_HALF, 40, MIRROR_X - FRAME_HALF, 560);
      ctx.restore();
    }
  }
}
