// A numbered padlock tag on each lock in the room, matching the lock badges in the top bar: red
// while shut, green once open, so the room's three locks can be counted at a glance.

import { PALETTE } from './config.js';
import { roundRect } from './art/paint.js';

const KIND_WORD = { key: 'KEY', keypad: 'KEYPAD', dial: 'DIAL', wheels: 'WHEELS', lever: 'LEVER' };

export function drawLockTags(ctx, game) {
  const s = game.state;
  game.room.locks.forEach((def, i) => {
    const obj = game.room.objects.find((o) => o.lock === def.id && game.isVisible(o));
    if (!obj) return;
    const open = s.locks[def.id]?.open;
    const [ox, oy, ow] = obj.rect;
    const label = `${i + 1} ${KIND_WORD[def.kind]}`;
    ctx.font = 'bold 11px Georgia, serif';
    const w = ctx.measureText(label).width + 24;
    const x = Math.min(600 - w, Math.max(4, ox + ow / 2 - w / 2));
    const y = oy - 2 + (def.tagOffset ?? 0);
    ctx.fillStyle = open ? 'rgba(30,70,30,0.9)' : 'rgba(80,10,14,0.92)';
    roundRect(ctx, x, y - 9, w, 18, 9);
    ctx.fill();
    ctx.strokeStyle = open ? PALETTE.ok : PALETTE.blood;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    // shackle
    ctx.strokeStyle = open ? PALETTE.ok : PALETTE.lamp;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    if (open) ctx.arc(x + 12, y - 3, 3, Math.PI, Math.PI * 1.8);
    else ctx.arc(x + 10, y - 3, 3, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = open ? PALETTE.ok : PALETTE.lamp;
    ctx.fillRect(x + 6, y - 2, 8, 6);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = open ? PALETTE.ok : PALETTE.bone;
    ctx.fillText(label, x + 18, y + 1);
  });
}
