// The inventory tray: eight slots, each with the item's drawn icon and name. Click one to hold it
// (then click the room to use it), or click a second to combine the two.

import { LAYOUT, PALETTE, RULES } from './config.js';
import { ITEMS } from './items.js';
import { drawItemIcon } from './art/item-icons.js';
import { roundRect } from './art/paint.js';
import { addHit } from './ui-hits.js';

const COLS = 4;
const SLOT_W = 92;
const SLOT_H = 58;
const GAP = 6;

/** Where slot `index` is drawn: the effects fly picked-up items to it. */
export function slotRect(index) {
  const { x, y } = LAYOUT.inventory;
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return { x: x + 10 + col * (SLOT_W + GAP), y: y + 30 + row * (SLOT_H + GAP), w: SLOT_W, h: SLOT_H };
}

export function drawInventory(ctx, game, t) {
  const { x, y, w, h } = LAYOUT.inventory;
  const s = game.state;
  panel(ctx, x, y, w, h);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillStyle = PALETTE.gilt;
  ctx.fillText(`INVENTORY ${s.inventory.length}/${RULES.inventorySlots}`, x + 12, y + 16);
  ctx.font = 'italic 12px Georgia, serif';
  ctx.fillStyle = PALETTE.dim;
  ctx.textAlign = 'right';
  ctx.fillText(s.selected !== null ? 'holding: click the room, or another item to combine' : 'click an item to hold it · two to combine', x + w - 10, y + 16);

  for (let i = 0; i < RULES.inventorySlots; i += 1) {
    const r = slotRect(i);
    const item = s.inventory[i];
    const selected = s.selected === i;
    ctx.fillStyle = selected ? 'rgba(201,162,74,0.25)' : 'rgba(255,255,255,0.04)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gilt : PALETTE.trayLine;
    ctx.lineWidth = selected ? 2 : 1;
    ctx.stroke();
    if (!item) continue;
    const bob = selected ? Math.sin(t * 6) * 2 : 0;
    drawItemIcon(ctx, ITEMS[item].icon, r.x + r.w / 2, r.y + 22 + bob, t);
    ctx.font = '11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = selected ? PALETTE.lamp : PALETTE.bone;
    ctx.fillText(shortName(ITEMS[item].name), r.x + r.w / 2, r.y + r.h - 8);
    ctx.font = 'bold 10px Georgia, serif';
    ctx.fillStyle = PALETTE.dim;
    ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), r.x + 5, r.y + 9);
    addHit(r.x, r.y, r.w, r.h, () => game.selectItem(i));
  }
}

function shortName(name) {
  return name.length > 15 ? `${name.slice(0, 14)}…` : name;
}

export function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(18,16,15,0.96)';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = '#3a2e22';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
