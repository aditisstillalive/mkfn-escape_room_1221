// Room II drawn: bookcase with nine numbered books, a blotting sheet, the portrait that hides a
// safe, the desk with its letter-wheel drawer, an hourglass, a candle, an ashtray, a globe and the
// lever door. The glass is lit where the room is dark: its candle burns, its painting hangs open,
// four of its books stand pulled out, its hourglass is turned and its globe shows another face.

import { PALETTE } from '../config.js';
import { STUDY_BOOKS, STUDY_GLOBE_GLASS, STUDY_STRAYS } from '../rooms/study.js';
import { dot, fillPoly, brassDisc, lightMap, roundRect, seeded, vgrad, woodBox, writeBackwards } from './paint.js';
import { THEMES, drawRoomShell } from './room-shell.js';
import { drawCandle } from './fixtures.js';

const BOOK_COLORS = ['#7a2a2a', '#2a4a6a', '#6a6a2a', '#3a5a3a', '#5a2a5a', '#8a5a2a', '#2a5a5a', '#6a3a1a', '#4a4a5a'];

export function drawStudy(ctx, game, view, t) {
  if (view === 'glow') {
    drawPulledBooksGlow(ctx);
    return;
  }
  const glass = view === 'glass';
  const lit = glass || game.flag('candleLit');
  drawRoomShell(ctx, THEMES.study, 23);
  drawRug(ctx);
  drawBookcase(ctx, glass);
  drawBlotter(ctx);
  drawPaintingAndSafe(ctx, game, glass);
  drawDoor(ctx, game);
  drawGlobe(ctx, game, glass);
  drawFloorClutter(ctx);
  drawDesk(ctx, game, glass, t, lit);
  if (glass) drawMoth(ctx, t);
  const lights = [{ x: 300, y: 90, r: 160, a: 0.35 }, { x: 330, y: 560, r: 220, a: 0.45 }];
  if (lit) lights.push({ x: 367, y: 240, r: 330, a: 1, warm: 1.2 });
  lightMap(ctx, [0, 40, 640, 560], lit ? 0.36 : 0.62, lights);
}

function drawBookcase(ctx, glass) {
  const [x, y, w, h] = [14, 84, 176, 416];
  woodBox(ctx, x, y, w, h, '#3a2212', '#1a0e06', 41);
  ctx.fillStyle = '#0c0704';
  ctx.fillRect(x + 8, y + 10, w - 16, h - 20);
  const shelves = [y + 82, y + 164, y + 246, y + 328];
  const rnd = seeded(9);
  for (const sy of shelves) {
    ctx.fillStyle = '#4a2c16';
    ctx.fillRect(x + 6, sy, w - 12, 8);
  }
  // decorative rows (dim), on every shelf but the numbered one
  for (const [i, sy] of shelves.entries()) {
    if (i === 2) continue;
    let bx = x + 12;
    while (bx < x + w - 20) {
      const bw = 9 + rnd() * 10;
      const bh = 44 + rnd() * 26;
      ctx.fillStyle = `hsl(${Math.floor(rnd() * 360)},25%,${14 + rnd() * 12}%)`;
      ctx.fillRect(bx, sy - bh, bw, bh);
      bx += bw + 1;
    }
  }
  // a jar with something pale in it
  ctx.fillStyle = 'rgba(160,190,150,0.35)';
  roundRect(ctx, x + 120, y + 300, 34, 28, 6);
  ctx.fill();
  dot(ctx, x + 137, y + 314, 7, '#d8d0b8');
  // the numbered row
  STUDY_BOOKS.forEach((n, i) => {
    const pulled = glass && STUDY_STRAYS.includes(i);
    const { bx, top, bw, bh, rowY } = bookRect(i, pulled);
    if (pulled) {
      // the side of a pulled book catches light
      ctx.fillStyle = '#d8c8a0';
      ctx.fillRect(bx - 5, top + 3, 5, bh - 4);
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      ctx.fillRect(bx, rowY - 2, bw, 4);
    }
    ctx.fillStyle = BOOK_COLORS[i];
    ctx.fillRect(bx, top, bw, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(bx + 2, top, 2, bh);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(bx + 1, top + 8, bw - 2, 2);
    ctx.fillRect(bx + 1, top + bh - 10, bw - 2, 2);
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.bone;
    ctx.fillText(String(n), bx + bw / 2, top + bh / 2);
  });
}

/** Where book `i` of the numbered row stands; a pulled book sits 14 px further out and down. */
function bookRect(i, pulled) {
  const bw = 17;
  const bh = 70;
  const rowY = 84 + 246;
  return { bx: 26 + i * (bw + 1), top: rowY - bh + (pulled ? 14 : 0), bw, bh, rowY };
}

/** Drawn over the glass after its cold wash: the four pulled books rim-lit, their numbers large. */
function drawPulledBooksGlow(ctx) {
  ctx.save();
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const i of STUDY_STRAYS) {
    const { bx, top, bw, bh } = bookRect(i, true);
    ctx.shadowColor = '#ffe2a0';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = '#fff4d8';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(bx - 1, top - 1, bw + 2, bh + 2);
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,236,190,0.22)';
    ctx.fillRect(bx, top, bw, bh);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#140c04';
    ctx.strokeText(String(STUDY_BOOKS[i]), bx + bw / 2, top + bh / 2);
    ctx.fillStyle = '#fffaf0';
    ctx.fillText(String(STUDY_BOOKS[i]), bx + bw / 2, top + bh / 2);
  }
  ctx.restore();
}

function drawBlotter(ctx) {
  const [x, y, w, h] = [372, 96, 120, 76];
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(0.04);
  // a dim blotting sheet: the backwards word reads, but the eye goes to the glass first
  ctx.fillStyle = '#8a8298';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(30,30,70,0.25)';
  for (const [bx, by, r] of [[-40, -20, 8], [30, 22, 6], [44, -26, 4]]) {
    dot(ctx, bx, by, r);
  }
  ctx.fillStyle = '#121236';
  ctx.font = 'italic bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  writeBackwards(ctx, 'MOTH', 0, 4);
  dot(ctx, 0, -h / 2 + 4, 4, '#8a1a1a');
  ctx.restore();
}

function drawPaintingAndSafe(ctx, game, glass) {
  const open = glass || game.flag('paintingOpen');
  const [px, py, pw, ph] = [204, 78, 152, 178];
  if (open) {
    drawSafe(ctx, game);
    // the painting swung out on its left hinge, seen edge-on
    fillPoly(ctx, [[px - 6, py], [px + 26, py + 14], [px + 26, py + ph - 14], [px - 6, py + ph]], vgrad(ctx, py, py + ph, '#c9a24a', '#6a4a14'));
    fillPoly(ctx, [[px - 1, py + 8], [px + 20, py + 18], [px + 20, py + ph - 18], [px - 1, py + ph - 8]], '#1a120a');
    return;
  }
  ctx.fillStyle = vgrad(ctx, py, py + ph, '#d8b660', '#5a3e12');
  ctx.fillRect(px - 8, py - 8, pw + 16, ph + 16);
  ctx.fillStyle = '#1a1410';
  ctx.fillRect(px, py, pw, ph);
  // a woman seen from behind: dark hair, pale nape, a grey dress
  ctx.fillStyle = vgrad(ctx, py, py + ph, '#2a3430', '#0c100e');
  ctx.fillRect(px + 4, py + 4, pw - 8, ph - 8);
  ctx.fillStyle = '#4a4a52';
  ctx.beginPath();
  ctx.moveTo(px + 30, py + ph - 4);
  ctx.quadraticCurveTo(px + pw / 2, py + 96, px + pw - 30, py + ph - 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8c8b0';
  ctx.fillRect(px + pw / 2 - 9, py + 92, 18, 16);
  ctx.fillStyle = '#140c08';
  ctx.beginPath();
  ctx.ellipse(px + pw / 2, py + 72, 27, 33, 0, 0, Math.PI * 2);
  ctx.fill();
  dot(ctx, px + pw / 2, py + 52, 12, '#2a1a10');
  // the hinge, only worth seeing by candlelight
  if (game.flag('candleLit')) {
    ctx.fillStyle = PALETTE.lamp;
    ctx.fillRect(px - 8, py + 20, 5, 14);
    ctx.fillRect(px - 8, py + ph - 34, 5, 14);
  }
}

function drawSafe(ctx, game) {
  const [x, y, w, h] = [222, 100, 116, 130];
  ctx.fillStyle = '#0a0a0c';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  const open = game.isOpen('safe');
  if (open) {
    ctx.fillStyle = '#121418';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = vgrad(ctx, y, y + h, '#6a6e78', '#2a2c32');
    ctx.fillRect(x + w, y - 4, 22, h + 8);
    return;
  }
  ctx.fillStyle = vgrad(ctx, y, y + h, '#6a6e78', '#2a2c32');
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  // keypad and handle
  ctx.fillStyle = '#1a1c20';
  roundRect(ctx, x + 18, y + 22, 46, 76, 4);
  ctx.fill();
  ctx.fillStyle = '#2a5a3a';
  ctx.fillRect(x + 22, y + 26, 38, 12);
  ctx.fillStyle = '#7dffa8';
  ctx.font = 'bold 10px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const entry = game.state.locks.safe?.entry ?? '';
  ctx.fillText(entry.padEnd(4, '_').split('').join(' '), x + 41, y + 33);
  ctx.fillStyle = '#9a9aa0';
  for (let r = 0; r < 4; r += 1) for (let c = 0; c < 3; c += 1) ctx.fillRect(x + 23 + c * 13, y + 44 + r * 13, 10, 9);
  ctx.fillStyle = '#9a9aa0';
  ctx.fillRect(x + 82, y + 40, 8, 50);
  brassDisc(ctx, x + 86, y + 40, 7, '#d0d0d8', '#3a3a40');
}

function drawDoor(ctx, game) {
  const [x, y, w, h] = [536, 110, 92, 390];
  const open = game.isOpen('lever');
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y - 10, w + 16, h + 10);
  if (open) {
    ctx.fillStyle = vgrad(ctx, y, y + h, '#dfe6f2', '#6a7488');
    ctx.fillRect(x, y, w, h);
  } else {
    woodBox(ctx, x, y, w, h, '#3e2414', '#180c05', 51);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 12, y + 18, w - 24, 140);
    ctx.strokeRect(x + 12, y + 200, w - 24, 170);
    // iron straps
    ctx.fillStyle = '#2a2a2e';
    ctx.fillRect(x, y + 60, w, 8);
    ctx.fillRect(x, y + 320, w, 8);
  }
  // the lever on its plate
  const lx = 606;
  const ly = 300;
  ctx.fillStyle = '#2a2a2e';
  roundRect(ctx, lx - 14, ly - 18, 28, 90, 4);
  ctx.fill();
  ctx.strokeStyle = '#7a7a80';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(lx, ly + 30);
  ctx.lineTo(lx, open ? ly + 70 : ly - 10);
  ctx.stroke();
  dot(ctx, lx, open ? ly + 70 : ly - 12, 8, PALETTE.oxblood);
}

function drawGlobe(ctx, game, glass) {
  const cx = 492;
  const cy = 372;
  const r = 36;
  // stand
  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(cx, cy + r);
  ctx.lineTo(cx, cy + 90);
  ctx.moveTo(cx - 34, cy + 128);
  ctx.lineTo(cx, cy + 90);
  ctx.lineTo(cx + 34, cy + 128);
  ctx.stroke();
  // sphere
  const g = ctx.createRadialGradient(cx - 12, cy - 14, 6, cx, cy, r);
  g.addColorStop(0, '#c8b888');
  g.addColorStop(1, '#4a4228');
  dot(ctx, cx, cy, r, g);
  const stop = glass ? STUDY_GLOBE_GLASS : Number(game.state.flags.globe ?? 0);
  const theta = (stop / 8) * Math.PI * 2;
  // land masses slide with the turn
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = 'rgba(70,90,50,0.8)';
  for (const [lon, lat, s] of [[0.3, -10, 14], [2.1, 8, 18], [3.9, -4, 12], [5.2, 14, 10]]) {
    const a = lon + theta;
    if (Math.cos(a) < -0.2) continue;
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(a) * r * 0.8, cy + lat, s * Math.max(0.2, Math.cos(a)), s * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // the red pin
  const px = cx + Math.sin(theta) * r * 0.78;
  const front = Math.cos(theta) >= -0.1;
  dot(ctx, px, cy - 6, 5, front ? PALETTE.clue : 'rgba(255,75,75,0.3)');
  ctx.strokeStyle = '#1a0a0a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(px, cy - 6);
  ctx.lineTo(px, cy + 4);
  ctx.stroke();
  // meridian ring
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 5, -Math.PI * 0.85, Math.PI * 0.85);
  ctx.stroke();
  if (glass || game.flag('globeKey')) brassDisc(ctx, cx, cy - r - 7, 5);
  else {
    ctx.fillStyle = '#1a1208';
    ctx.fillRect(cx - 4, cy - r - 11, 8, 8);
  }
}

function drawDesk(ctx, game, glass, t, lit) {
  const top = 330;
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(204, top + 80, 12, 90);
  ctx.fillRect(426, top + 80, 12, 90);
  woodBox(ctx, 200, top + 10, 242, 76, '#5a341c', '#22120a', 61);
  ctx.fillStyle = vgrad(ctx, top, top + 12, '#7a4a28', '#3a200e');
  ctx.fillRect(190, top, 262, 12);
  // drawer with four letter wheels
  const [dx, dy, dw, dh] = [254, 408, 134, 42];
  const open = game.isOpen('desk-drawer');
  if (open) {
    ctx.fillStyle = '#0a0503';
    ctx.fillRect(dx, dy, dw, dh);
    woodBox(ctx, dx - 6, dy + 20, dw + 12, dh, '#6a3e20', '#2a160a', 62);
  } else {
    woodBox(ctx, dx, dy, dw, dh, '#6a3e20', '#2a160a', 62);
    const st = game.state.locks['desk-drawer'];
    const def = game.lockDef('desk-drawer');
    for (let i = 0; i < 4; i += 1) {
      const wx = dx + 22 + i * 24;
      ctx.fillStyle = '#d8c8a0';
      ctx.fillRect(wx, dy + 10, 18, 22);
      ctx.fillStyle = '#1a0e06';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(def.alphabet[st.wheels[i]], wx + 9, dy + 22);
    }
  }
  // hourglass: the glass's is turned (sand on top)
  const flipped = glass || game.flag('hourglassFlipped');
  drawHourglass(ctx, 226, 299, flipped);
  drawCandle(ctx, 367, 328, 50, lit, t);
  // ashtray with its one match
  ctx.fillStyle = '#3a3a3e';
  ctx.beginPath();
  ctx.ellipse(415, 324, 22, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6a6a6e';
  ctx.beginPath();
  ctx.ellipse(415, 322, 16, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!game.flag('matchTaken') || glass) {
    ctx.strokeStyle = '#d8b878';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(404, 322);
    ctx.lineTo(424, 316);
    ctx.stroke();
    dot(ctx, 425, 316, 2.5, PALETTE.blood);
  }
}

function drawHourglass(ctx, x, cy, flipped) {
  ctx.fillStyle = '#3a2414';
  ctx.fillRect(x - 15, cy - 29, 30, 5);
  ctx.fillRect(x - 15, cy + 24, 30, 5);
  fillPoly(ctx, [[x - 11, cy - 24], [x + 11, cy - 24], [x + 2, cy], [x + 11, cy + 24], [x - 11, cy + 24], [x - 2, cy]], 'rgba(200,220,230,0.25)');
  ctx.fillStyle = '#d8b060';
  ctx.beginPath();
  if (flipped) {
    ctx.moveTo(x - 10, cy - 22);
    ctx.lineTo(x + 10, cy - 22);
    ctx.lineTo(x + 2, cy - 2);
    ctx.lineTo(x - 2, cy - 2);
  } else {
    ctx.moveTo(x - 10, cy + 23);
    ctx.lineTo(x + 10, cy + 23);
    ctx.lineTo(x + 4, cy + 10);
    ctx.lineTo(x - 4, cy + 10);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a2414';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 14, cy - 26);
  ctx.lineTo(x - 14, cy + 26);
  ctx.moveTo(x + 14, cy - 26);
  ctx.lineTo(x + 14, cy + 26);
  ctx.stroke();
}

function drawMoth(ctx, t) {
  const x = 367 + Math.cos(t * 2.3) * 26;
  const y = 250 + Math.sin(t * 3.1) * 16;
  const flap = Math.abs(Math.sin(t * 22));
  ctx.fillStyle = 'rgba(220,210,180,0.85)';
  ctx.beginPath();
  ctx.ellipse(x - 5, y, 6, 4 * flap + 1, -0.4, 0, Math.PI * 2);
  ctx.ellipse(x + 5, y, 6, 4 * flap + 1, 0.4, 0, Math.PI * 2);
  ctx.fill();
}

/** A worn rug under the desk, its pattern half eaten. */
function drawRug(ctx) {
  fillPoly(ctx, [[214, 506], [530, 506], [560, 584], [186, 584]], '#3a1a1c');
  ctx.strokeStyle = 'rgba(201,162,74,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(226, 512);
  ctx.lineTo(518, 512);
  ctx.lineTo(544, 578);
  ctx.lineTo(202, 578);
  ctx.closePath();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(201,162,74,0.3)';
  for (let i = 0; i < 7; i += 1) {
    ctx.beginPath();
    ctx.ellipse(372, 545, 20 + i * 14, 6 + i * 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** An armchair with its back to the room, scattered pages, a wastebasket. */
function drawFloorClutter(ctx) {
  // pages, one with a word circled
  const pages = [[250, 560, 0.3], [300, 574, -0.2], [470, 552, 0.5]];
  for (const [x, y, a] of pages) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = '#cfc0a0';
    ctx.fillRect(-14, -9, 28, 18);
    ctx.fillStyle = 'rgba(40,30,20,0.5)';
    for (let i = 0; i < 3; i += 1) ctx.fillRect(-10, -5 + i * 5, 20, 1);
    ctx.restore();
  }
  ctx.strokeStyle = PALETTE.blood;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(300, 574, 9, 5, -0.2, 0, Math.PI * 2);
  ctx.stroke();
  // wastebasket
  fillPoly(ctx, [[436, 576], [462, 576], [466, 536], [432, 536]], '#2a2a24');
  ctx.fillStyle = '#d8c8a0';
  ctx.beginPath();
  ctx.arc(444, 534, 6, 0, Math.PI * 2);
  ctx.arc(455, 532, 5, 0, Math.PI * 2);
  ctx.fill();
  // armchair, seen from behind, in front of the bookcase
  ctx.fillStyle = vgrad(ctx, 430, 590, '#4a2a2e', '#1a0c0e');
  roundRect(ctx, 40, 438, 136, 120, 18);
  ctx.fill();
  ctx.fillStyle = '#3a1e22';
  roundRect(ctx, 28, 486, 30, 84, 10);
  ctx.fill();
  roundRect(ctx, 158, 486, 30, 84, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,74,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(60 + i * 30, 448);
    ctx.lineTo(60 + i * 30, 548);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(44, 566, 10, 22);
  ctx.fillRect(162, 566, 10, 22);
}
