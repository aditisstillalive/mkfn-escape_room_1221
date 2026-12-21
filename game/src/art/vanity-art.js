// Room I drawn: door with its dial, wall clock, lipstick writing, vanity table, wardrobe with its
// keypad, and the rug. Called once with view 'real' and once, flipped, with view 'glass'; the glass
// draws its own truth: another hour on the clock, marks on the dial, the rug turned up, the door ajar.

import { PALETTE } from '../config.js';
import { VANITY_CLOCK_GLASS, VANITY_CLOCK_REAL, VANITY_DIAL_MARKS } from '../rooms/vanity.js';
import { brassDisc, keyhole, lightMap, roundRect, vgrad, woodBox, writeBackwards } from './paint.js';
import { THEMES, drawRoomShell } from './room-shell.js';
import { drawClockFace, drawDialFace, drawFlame, drawGlint } from './fixtures.js';

export function drawVanity(ctx, game, view, t) {
  const glass = view === 'glass';
  drawRoomShell(ctx, THEMES.vanity, 11);
  drawWriting(ctx);
  drawSconce(ctx, 300, 236, t);
  drawClock(ctx, glass ? VANITY_CLOCK_GLASS : VANITY_CLOCK_REAL);
  drawDoor(ctx, game, glass, t);
  drawVanityTable(ctx, game, glass);
  drawWardrobe(ctx, game);
  drawRug(ctx, game, glass, t);
  const doorOpen = game.isOpen('door');
  const lights = [
    { x: 300, y: 232, r: 300, a: 0.95, warm: 1 },
    { x: 190, y: 300, r: 90, a: 0.6 },
    { x: 250, y: 134, r: 90, a: 0.4 },
  ];
  if (glass || doorOpen) lights.push({ x: 96, y: 330, r: 170, a: 0.8 });
  lightMap(ctx, [0, 40, 640, 560], glass ? 0.4 : 0.5, lights);
}

function drawWriting(ctx) {
  ctx.save();
  ctx.font = 'italic bold 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(184,52,58,0.35)';
  writeBackwards(ctx, 'IT KEEPS', 462, 82);
  writeBackwards(ctx, 'ITS OWN HOUR', 462, 112);
  ctx.fillStyle = '#b8343a';
  writeBackwards(ctx, 'IT KEEPS', 460, 80);
  writeBackwards(ctx, 'ITS OWN HOUR', 460, 110);
  // smears
  ctx.strokeStyle = 'rgba(184,52,58,0.5)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(352, 126);
  ctx.quadraticCurveTo(420, 138, 560, 124);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(548, 96);
  ctx.lineTo(552, 150);
  ctx.stroke();
  ctx.restore();
}

function drawSconce(ctx, x, y, t) {
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(x - 3, y, 6, 22);
  brassDisc(ctx, x, y + 26, 8);
  ctx.fillStyle = '#e8dcc2';
  ctx.fillRect(x - 4, y - 18, 8, 18);
  drawFlame(ctx, x, y - 20, 1, t);
}

function drawClock(ctx, time) {
  const cx = 248;
  const cy = 134;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.beginPath();
  ctx.arc(cx, cy, 52, 0, Math.PI * 2);
  ctx.fill();
  brassDisc(ctx, cx, cy, 48, '#caa04c', '#4a3210');
  drawClockFace(ctx, cx, cy, 42, time);
}

function drawDoor(ctx, game, glass, t) {
  const [x, y, w, h] = [22, 170, 128, 330];
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y - 10, w + 16, h + 10);
  const ajar = glass || game.isOpen('door');
  if (ajar) {
    // the opening: pale, cold light, and something standing in it
    ctx.fillStyle = vgrad(ctx, y, y + h, '#cfd8e6', '#58647a');
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = 'rgba(10,10,16,0.85)';
    const sway = Math.sin(t * 0.7) * 2;
    ctx.beginPath();
    ctx.ellipse(x + 84 + sway, y + 92, 13, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 64 + sway, y + 110);
    ctx.quadraticCurveTo(x + 84 + sway, y + 100, x + 104 + sway, y + 110);
    ctx.lineTo(x + 112, y + h);
    ctx.lineTo(x + 56, y + h);
    ctx.closePath();
    ctx.fill();
    // the door leaf, swung toward the room
    ctx.fillStyle = vgrad(ctx, y, y + h, '#5a3a22', '#2a180c');
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 44, y - 12);
    ctx.lineTo(x + 44, y + h + 8);
    ctx.lineTo(x, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)';
    ctx.stroke();
  } else {
    woodBox(ctx, x, y, w, h, '#5a3a22', '#2a180c', 5);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 14, y + 16, w - 28, 110);
    ctx.strokeRect(x + 14, y + 190, w - 28, 120);
  }
  brassDisc(ctx, x + 18, y + 176, 6);
  drawWallDial(ctx, game, glass);
}

/** The door's lock is a dial on a brass plate in the wall beside it, wired to the bolt. */
function drawWallDial(ctx, game, glass) {
  const dx = 192;
  const dy = 301;
  ctx.fillStyle = '#3a2a10';
  roundRect(ctx, dx - 32, dy - 34, 64, 68, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  // the bolt rod running to the door
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(150, dy - 3, 10, 6);
  const fitted = game.flag('knobFitted') || glass;
  if (fitted) {
    drawDialFace(ctx, dx, dy, 24, {
      position: glass ? 12 : game.state.locks.door?.position ?? 12,
      marks: glass ? VANITY_DIAL_MARKS : [],
    });
  } else {
    brassDisc(ctx, dx, dy, 13, '#b8904a', '#3a2808');
    ctx.fillStyle = '#1a1208';
    ctx.fillRect(dx - 4, dy - 4, 8, 8);
  }
}

function drawVanityTable(ctx, game, glass) {
  const top = 340;
  // legs
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(306, top + 70, 10, 90);
  ctx.fillRect(456, top + 70, 10, 90);
  woodBox(ctx, 300, top + 8, 172, 66, '#6a4024', '#2a1509', 21);
  ctx.fillStyle = vgrad(ctx, top, top + 10, '#8a5a32', '#4a2a14');
  ctx.fillRect(292, top, 188, 10);
  // bottles: dry, one tipped
  const bottles = [
    [326, '#6a8a5a', 34, 0],
    [356, '#7a3a5a', 26, 0],
    [392, '#9a8a4a', 30, glass ? 0 : 1.3],
  ];
  for (const [bx, color, h, tilt] of bottles) {
    ctx.save();
    ctx.translate(bx, top);
    ctx.rotate(tilt);
    ctx.fillStyle = color;
    roundRect(ctx, -8, -h, 16, h, 4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(-5, -h + 4, 3, h - 8);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(-4, -h - 7, 8, 7);
    ctx.restore();
  }
  // a dish of hairpins
  ctx.fillStyle = '#c8c0b0';
  ctx.beginPath();
  ctx.ellipse(444, top - 3, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // drawer
  const open = game.isOpen('drawer');
  const [dx, dy, dw, dh] = [322, 368, 128, 44];
  if (open) {
    ctx.fillStyle = '#120a05';
    ctx.fillRect(dx, dy, dw, dh);
    woodBox(ctx, dx - 6, dy + 18, dw + 12, dh, '#7a4a28', '#3a200e', 22);
    ctx.fillStyle = '#d9caa6';
    ctx.fillRect(dx + 8, dy + 20, dw - 4, 8);
  } else {
    woodBox(ctx, dx, dy, dw, dh, '#7a4a28', '#3a200e', 22);
    brassDisc(ctx, dx + dw / 2, dy + dh / 2, 9);
    keyhole(ctx, dx + dw / 2, dy + dh / 2, 1);
  }
}

function drawWardrobe(ctx, game) {
  const [x, y, w, h] = [478, 150, 134, 350];
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 6, y - 18, w + 12, 20);
  ctx.fillStyle = '#3a2414';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 18);
  ctx.quadraticCurveTo(x + w / 2, y - 44, x + w + 10, y - 18);
  ctx.closePath();
  ctx.fill();
  const open = game.isOpen('wardrobe');
  if (open) {
    ctx.fillStyle = '#0b0604';
    ctx.fillRect(x, y, w, h);
    // hanging dresses, pale and empty
    for (let i = 0; i < 3; i += 1) {
      const cx = x + 30 + i * 38;
      ctx.strokeStyle = '#6a6a6a';
      ctx.beginPath();
      ctx.moveTo(cx, y + 16);
      ctx.lineTo(cx, y + 26);
      ctx.stroke();
      ctx.fillStyle = ['#6a5a6a', '#4a5a5a', '#7a6a5a'][i];
      ctx.beginPath();
      ctx.moveTo(cx - 10, y + 28);
      ctx.lineTo(cx + 10, y + 28);
      ctx.lineTo(cx + 22, y + 210);
      ctx.lineTo(cx - 22, y + 210);
      ctx.closePath();
      ctx.fill();
    }
    woodBox(ctx, x - 40, y, 40, h, '#5a361e', '#24140a', 31);
    woodBox(ctx, x + w, y, 22, h, '#5a361e', '#24140a', 32);
  } else {
    woodBox(ctx, x, y, w / 2, h, '#5e3a20', '#26150a', 31);
    woodBox(ctx, x + w / 2, y, w / 2, h, '#5e3a20', '#26150a', 32);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 10, y + 16, w / 2 - 20, h - 40);
    ctx.strokeRect(x + w / 2 + 10, y + 16, w / 2 - 20, h - 40);
    // keypad plate on the right door
    const st = game.state.locks.wardrobe;
    const kx = x + w / 2 + 20;
    const ky = y + 128;
    ctx.fillStyle = '#2a2a26';
    roundRect(ctx, kx, ky, 30, 46, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = st && st.lockoutUntil > game.state.clock ? '#ff3030' : '#4a7a5a';
    ctx.fillRect(kx + 4, ky + 4, 22, 7);
    ctx.fillStyle = '#9a9a8a';
    for (let r = 0; r < 4; r += 1) for (let c = 0; c < 3; c += 1) ctx.fillRect(kx + 4 + c * 8, ky + 15 + r * 7.5, 6, 5);
  }
}

function drawRug(ctx, game, glass, t) {
  const lifted = glass ? !game.flag('rugKey') : game.flag('rugKey');
  ctx.save();
  ctx.fillStyle = '#5a1418';
  ctx.beginPath();
  ctx.moveTo(196, 514);
  ctx.lineTo(424, 514);
  ctx.lineTo(446, 576);
  ctx.lineTo(lifted ? 208 : 174, 576);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a24a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(206, 520);
  ctx.lineTo(416, 520);
  ctx.lineTo(434, 570);
  ctx.lineTo(lifted ? 214 : 188, 570);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,74,0.4)';
  for (let i = 0; i < 6; i += 1) {
    ctx.beginPath();
    ctx.arc(310, 545, 6 + i * 4, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (lifted) {
    // the near-left corner, folded up: the pale underside shows
    ctx.fillStyle = '#c8a88a';
    ctx.beginPath();
    ctx.moveTo(174, 576);
    ctx.lineTo(208, 576);
    ctx.lineTo(196, 514 + 30);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#9a7a5a';
    ctx.beginPath();
    ctx.moveTo(174, 576);
    ctx.lineTo(196, 544);
    ctx.lineTo(164, 552);
    ctx.closePath();
    ctx.fill();
    if (glass) {
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(186, 568, 14, 4);
      ctx.beginPath();
      ctx.arc(184, 570, 4, 0, Math.PI * 2);
      ctx.fill();
      drawGlint(ctx, 190, 568, t);
    }
  }
  ctx.restore();
}
