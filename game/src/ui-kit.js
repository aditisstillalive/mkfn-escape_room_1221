// The tray's shared pieces: the dark panel behind the inventory, journal and device, and the brass
// button every device uses. A button registers its own click region as it is drawn.

import { PALETTE } from './config.js';
import { roundRect } from './art/paint.js';
import { addHit } from './ui-hits.js';

/** A dark rounded panel with a thin warm edge. */
export function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(18,16,15,0.96)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a2e22';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** A labelled device button that calls `action` when clicked. */
export function deviceButton(ctx, x, y, w, h, label, action, color = PALETTE.bone) {
  ctx.fillStyle = '#2a2418';
  roundRect(ctx, x, y, w, h, 5);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
  addHit(x, y, w, h, action);
}
