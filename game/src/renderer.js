// Composes one frame: the real half, the glass half and the gilt frame between them, the clue
// badges and links, the hovered object's outline, grain and vignette, then the HUD, the inventory,
// the journal, the device tray, the effects and the overlays, and the held item at the cursor.

import { LAYOUT, MIRROR_X, PALETTE, VIEW } from './config.js';
import { ITEMS } from './items.js';
import { SIDE_GLASS } from './game.js';
import { drawGlassHalf, drawMirrorFrame, drawRealHalf } from './mirror.js';
import { drawClueLinks } from './clue-links.js';
import { drawClueChain } from './clue-chain.js';
import { drawLockTags } from './lock-tags.js';
import { drawHud } from './hud.js';
import { drawInventory } from './inventory-tray.js';
import { drawJournal } from './journal.js';
import { drawDevicePanel } from './devices/device-panel.js';
import { drawEffects, shakeOffset } from './effects.js';
import { drawOverlays } from './overlays.js';
import { drawRoomArt } from './art/room-art.js';
import { drawItemIcon } from './art/item-icons.js';
import { grain, shadowText } from './art/paint.js';
import { clearHits } from './ui-hits.js';

const SCENE = LAYOUT.scene;

/** Draw a whole frame. `pointer` is the cursor in logical coordinates, or null. */
export function drawFrame(ctx, game, t, pointer) {
  clearHits();
  ctx.fillStyle = PALETTE.ink;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  const shake = shakeOffset(game.state.clock);
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawRealHalf(ctx, game, t, drawRoomArt);
  drawGlassHalf(ctx, game, t, drawRoomArt);
  drawMirrorFrame(ctx, t);
  drawHover(ctx, game, pointer);
  drawClueLinks(ctx, game, t);
  drawLockTags(ctx, game);
  ctx.restore();
  drawGrainAndVignette(ctx);
  drawSideLabels(ctx);

  ctx.fillStyle = PALETTE.tray;
  ctx.fillRect(LAYOUT.tray.x, LAYOUT.tray.y, LAYOUT.tray.w, LAYOUT.tray.h);
  drawHud(ctx, game);
  drawClueChain(ctx, game, t);
  drawInventory(ctx, game, t);
  drawJournal(ctx, game, t);
  drawDevicePanel(ctx, game, t);
  drawEffects(ctx, game.state.clock);
  drawOverlays(ctx, game);
  drawHeldItem(ctx, game, pointer, t);
}

function drawHover(ctx, game, pointer) {
  if (!pointer || game.state.phase !== 'play') return;
  const hit = game.hitTest(pointer.x, pointer.y);
  if (!hit?.object) return;
  const [x, y, w, h] = hit.object.rect;
  const rx = hit.side === SIDE_GLASS ? 2 * MIRROR_X - x - w : x;
  ctx.save();
  ctx.strokeStyle = hit.side === SIDE_GLASS ? 'rgba(200,212,255,0.7)' : 'rgba(246,213,138,0.7)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(rx - 2, y - 2, w + 4, h + 4);
  shadowText(ctx, hit.object.name, rx + w / 2, Math.max(SCENE.y + 12, y - 12), PALETTE.bone, 'bold 13px Georgia, serif');
  ctx.restore();
}

function drawGrainAndVignette(ctx) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
  ctx.clip();
  const tile = grain();
  for (let x = 0; x < SCENE.w; x += 256) for (let y = SCENE.y; y < SCENE.y + SCENE.h; y += 256) ctx.drawImage(tile, x, y);
  const g = ctx.createRadialGradient(VIEW.width / 2, SCENE.y + SCENE.h / 2, SCENE.h * 0.45, VIEW.width / 2, SCENE.y + SCENE.h / 2, VIEW.width * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = g;
  ctx.fillRect(SCENE.x, SCENE.y, SCENE.w, SCENE.h);
  ctx.restore();
}

function drawSideLabels(ctx) {
  const y = SCENE.y + SCENE.h - 14;
  shadowText(ctx, 'THE ROOM', 60, y, 'rgba(246,213,138,0.85)', 'bold 12px Georgia, serif');
  shadowText(ctx, 'THE GLASS', VIEW.width - 62, y, 'rgba(200,212,255,0.9)', 'bold 12px Georgia, serif');
}

function drawHeldItem(ctx, game, pointer, t) {
  const s = game.state;
  if (s.selected === null || !pointer) return;
  const item = ITEMS[s.inventory[s.selected]];
  if (!item) return;
  ctx.save();
  ctx.globalAlpha = 0.9;
  drawItemIcon(ctx, item.icon, pointer.x + 22, pointer.y + 18, t);
  ctx.restore();
}
