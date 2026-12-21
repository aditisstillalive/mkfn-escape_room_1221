// Room II drawn: bookcase with nine numbered books, a blotting sheet, the portrait that hides a
// safe, the desk with its letter-wheel drawer, an hourglass, a candle, an ashtray, a globe and the
// lever door. The glass is lit where the room is dark: its candle burns, its painting hangs open,
// four of its books stand pulled out, its hourglass is turned and its globe shows another face.

import { PALETTE } from '../config.js';
import { STUDY_BOOKS, STUDY_GLOBE_GLASS, STUDY_STRAYS } from '../rooms/study.js';
import { brassDisc, lightMap, roundRect, seeded, vgrad, woodBox, writeBackwards } from './paint.js';
import { THEMES, drawRoomShell } from './room-shell.js';
import { drawCandle } from './fixtures.js';

const BOOK_COLORS = ['#7a2a2a', '#2a4a6a', '#6a6a2a', '#3a5a3a', '#5a2a5a', '#8a5a2a', '#2a5a5a', '#6a3a1a', '#4a4a5a'];

export function drawStudy(ctx, game, view, t) {
  const glass = view === 'glass';
  const lit = glass || game.flag('candleLit');
  drawRoomShell(ctx, THEMES.study, 23);
  drawBookcase(ctx, glass);
  drawBlotter(ctx);
  drawPaintingAndSafe(ctx, game, glass);
  drawDoor(ctx, game);
  drawGlobe(ctx, game, glass);
  drawDesk(ctx, game, glass, t, lit);
  if (glass) drawMoth(ctx, t);
  const lights = [{ x: 300, y: 90, r: 160, a: 0.35 }];
  if (lit) lights.push({ x: 367, y: 240, r: 330, a: 1, warm: 1.2 });
  lightMap(ctx, [0, 40, 640, 560], lit ? 0.42 : 0.7, lights);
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
  ctx.fillStyle = '#d8d0b8';
  ctx.beginPath();
  ctx.arc(x + 137, y + 314, 7, 0, Math.PI * 2);
  ctx.fill();
  // the numbered row
  const rowY = shelves[2];
  const bw = 17;
  STUDY_BOOKS.forEach((n, i) => {
    const pulled = glass && STUDY_STRAYS.includes(i);
    const bx = x + 12 + i * (bw + 1);
    const bh = 70;
    const top = rowY - bh + (pulled ? 8 : 0);
    if (pulled) {
      // the side of a pulled book catches light
      ctx.fillStyle = '#d8c8a0';
      ctx.fillRect(bx - 3, top + 2, 3, bh - 4);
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
    if (pulled) {
      ctx.strokeStyle = 'rgba(255,240,200,0.8)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx - 0.5, top - 0.5, bw + 1, bh + 1);
    }
  });
}

function drawBlotter(ctx) {
  const [x, y, w, h] = [372, 96, 120, 76];
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate(0.04);
  ctx.fillStyle = '#c8c0d8';
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.fillStyle = 'rgba(30,30,70,0.25)';
  for (const [bx, by, r] of [[-40, -20, 8], [30, 22, 6], [44, -26, 4]]) {
    ctx.beginPath();
    ctx.arc(bx, by, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1a1a4a';
  ctx.font = 'italic bold 34px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  writeBackwards(ctx, 'MOTH', 0, 4);
  ctx.fillStyle = '#8a1a1a';
  ctx.beginPath();
  ctx.arc(0, -h / 2 + 4, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPaintingAndSafe(ctx, game, glass) {
  const open = glass || game.flag('paintingOpen');
  const [px, py, pw, ph] = [204, 78, 152, 178];
  if (open) {
    drawSafe(ctx, game);
    // the painting swung out on its left hinge, seen edge-on
    ctx.fillStyle = vgrad(ctx, py, py + ph, '#c9a24a', '#6a4a14');
    ctx.beginPath();
    ctx.moveTo(px - 6, py);
    ctx.lineTo(px + 26, py + 14);
    ctx.lineTo(px + 26, py + ph - 14);
    ctx.lineTo(px - 6, py + ph);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1a120a';
    ctx.beginPath();
    ctx.moveTo(px - 1, py + 8);
    ctx.lineTo(px + 20, py + 18);
    ctx.lineTo(px + 20, py + ph - 18);
    ctx.lineTo(px - 1, py + ph - 8);
    ctx.closePath();
    ctx.fill();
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
  ctx.fillStyle = '#2a1a10';
  ctx.beginPath();
  ctx.arc(px + pw / 2, py + 52, 12, 0, Math.PI * 2);
  ctx.fill();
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
  ctx.fillStyle = PALETTE.oxblood;
  ctx.beginPath();
  ctx.arc(lx, open ? ly + 70 : ly - 12, 8, 0, Math.PI * 2);
  ctx.fill();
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
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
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
  ctx.fillStyle = front ? PALETTE.clue : 'rgba(255,75,75,0.3)';
  ctx.beginPath();
  ctx.arc(px, cy - 6, 5, 0, Math.PI * 2);
  ctx.fill();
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
    ctx.fillStyle = PALETTE.blood;
    ctx.beginPath();
    ctx.arc(425, 316, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHourglass(ctx, x, cy, flipped) {
  ctx.fillStyle = '#3a2414';
  ctx.fillRect(x - 15, cy - 29, 30, 5);
  ctx.fillRect(x - 15, cy + 24, 30, 5);
  ctx.fillStyle = 'rgba(200,220,230,0.25)';
  ctx.beginPath();
  ctx.moveTo(x - 11, cy - 24);
  ctx.lineTo(x + 11, cy - 24);
  ctx.lineTo(x + 2, cy);
  ctx.lineTo(x + 11, cy + 24);
  ctx.lineTo(x - 11, cy + 24);
  ctx.lineTo(x - 2, cy);
  ctx.closePath();
  ctx.fill();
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
