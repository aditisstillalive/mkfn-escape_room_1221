// Room III drawn: crib and bird mobile, a night window, a shelf of porcelain dolls, the moon dial,
// the chalk tally board, a rocking horse, toy blocks, the music box on its stool and the toy chest.
// The glass has more of everything - birds, dolls, moons, starred blocks - its horse is tipped over a
// key bow, and once the music has played its moon dial lights three numerals.

import { PALETTE } from '../config.js';
import { NURSERY_COUNTS, NURSERY_MOON_MARKS } from '../rooms/nursery.js';
import { brassDisc, keyhole, lightMap, roundRect, seeded, vgrad, woodBox, writeBackwards } from './paint.js';
import { THEMES, drawRoomShell } from './room-shell.js';
import { drawDialFace, drawGlint } from './fixtures.js';

const count = (key, glass) => NURSERY_COUNTS.find((c) => c.key === key)[glass ? 'glass' : 'real'];

export function drawNursery(ctx, game, view, t) {
  const glass = view === 'glass';
  drawRoomShell(ctx, THEMES.nursery, 37);
  drawWindow(ctx, count('moon', glass));
  drawMobile(ctx, count('bird', glass), t);
  drawDollShelf(ctx, count('doll', glass));
  drawMoonDial(ctx, game, glass, t);
  drawTally(ctx);
  drawCrib(ctx);
  drawHorse(ctx, game, glass, t);
  drawMusicBox(ctx, game, t);
  drawChest(ctx, game);
  drawBlocks(ctx, count('star', glass));
  const lights = [
    { x: 264, y: 150, r: 200, a: 0.8 },
    { x: 410, y: 380, r: 200, a: 0.7, warm: 0.6 },
  ];
  lightMap(ctx, [0, 40, 640, 560], glass ? 0.38 : 0.5, lights, '10,4,14');
}

function drawWindow(ctx, moons) {
  const [x, y, w, h] = [196, 70, 136, 150];
  ctx.fillStyle = '#2a1a20';
  ctx.fillRect(x - 8, y - 8, w + 16, h + 16);
  ctx.fillStyle = vgrad(ctx, y, y + h, '#0a1030', '#1a2a4a');
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(3);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 18; i += 1) ctx.fillRect(x + rnd() * w, y + rnd() * h, 1.5, 1.5);
  const spots = [[x + 40, y + 40, 18], [x + 98, y + 34, 12], [x + 78, y + 96, 14]];
  for (let i = 0; i < moons; i += 1) {
    const [mx, my, r] = spots[i];
    ctx.fillStyle = '#f2ecc8';
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(160,150,120,0.5)';
    ctx.beginPath();
    ctx.arc(mx - r * 0.3, my - r * 0.2, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#2a1a20';
  ctx.fillRect(x + w / 2 - 3, y, 6, h);
  ctx.fillRect(x, y + h / 2 - 3, w, 6);
  // curtains
  ctx.fillStyle = 'rgba(120,60,80,0.85)';
  ctx.beginPath();
  ctx.moveTo(x - 14, y - 12);
  ctx.quadraticCurveTo(x + 18, y + h / 2, x - 6, y + h + 20);
  ctx.lineTo(x - 18, y + h + 20);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + w + 14, y - 12);
  ctx.quadraticCurveTo(x + w - 18, y + h / 2, x + w + 6, y + h + 20);
  ctx.lineTo(x + w + 18, y + h + 20);
  ctx.closePath();
  ctx.fill();
}

function drawBird(ctx, x, y, s, t) {
  const flap = Math.sin(t * 2 + x) * 0.3;
  ctx.fillStyle = '#e8dcc2';
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y - 6 * s * (1 + flap));
  ctx.quadraticCurveTo(x - 4 * s, y - 2 * s, x, y + 2 * s);
  ctx.quadraticCurveTo(x + 4 * s, y - 2 * s, x + 12 * s, y - 6 * s * (1 - flap));
  ctx.quadraticCurveTo(x + 4 * s, y + 4 * s, x, y + 6 * s);
  ctx.quadraticCurveTo(x - 4 * s, y + 4 * s, x - 12 * s, y - 6 * s * (1 + flap));
  ctx.fill();
  ctx.fillStyle = PALETTE.blood;
  ctx.fillRect(x - 1, y + 1, 2, 2);
}

function drawMobile(ctx, birds, t) {
  const hx = 106;
  ctx.strokeStyle = '#8a7a6a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(hx, 62);
  ctx.lineTo(hx, 86);
  ctx.moveTo(hx - 60, 90);
  ctx.lineTo(hx + 60, 86);
  ctx.stroke();
  const spots = [[-50, 140], [40, 150], [-14, 118], [56, 112], [-36, 176]];
  for (let i = 0; i < birds; i += 1) {
    const [dx, y] = spots[i];
    const x = hx + dx;
    ctx.strokeStyle = 'rgba(200,190,170,0.6)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x, 88);
    ctx.lineTo(x, y - 4);
    ctx.stroke();
    drawBird(ctx, x, y, 1.15, t);
  }
}

function drawDoll(ctx, x, y, facing) {
  ctx.fillStyle = '#6a3a4a';
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 12, y);
  ctx.lineTo(x + 7, y - 26);
  ctx.lineTo(x - 7, y - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#efe2d2';
  ctx.beginPath();
  ctx.arc(x, y - 34, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2010';
  ctx.beginPath();
  ctx.arc(x, y - 38, 10, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#111';
  if (facing) {
    ctx.beginPath();
    ctx.arc(x - 3.5, y - 33, 2, 0, Math.PI * 2);
    ctx.arc(x + 3.5, y - 33, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.blood;
    ctx.fillRect(x - 2, y - 28, 4, 1.5);
  } else {
    // eyes turned toward the mirror
    ctx.beginPath();
    ctx.arc(x + 4, y - 33, 1.8, 0, Math.PI * 2);
    ctx.arc(x + 9, y - 33, 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDollShelf(ctx, dolls) {
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(344, 184, 176, 8);
  ctx.fillStyle = '#24140c';
  ctx.fillRect(356, 192, 8, 14);
  ctx.fillRect(500, 192, 8, 14);
  for (let i = 0; i < dolls; i += 1) drawDoll(ctx, 370 + i * 40, 184, i === 3);
}

function drawMoonDial(ctx, game, glass, t) {
  const cx = 400;
  const cy = 262;
  ctx.fillStyle = '#2a1a24';
  ctx.beginPath();
  ctx.arc(cx, cy, 50, 0, Math.PI * 2);
  ctx.fill();
  // crescent crown
  ctx.fillStyle = PALETTE.gilt;
  ctx.beginPath();
  ctx.arc(cx, cy - 52, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2a1a24';
  ctx.beginPath();
  ctx.arc(cx + 5, cy - 55, 9, 0, Math.PI * 2);
  ctx.fill();
  const lit = glass && game.flag('tunePlayed');
  const st = game.state.locks.moon;
  drawDialFace(ctx, cx, cy, 38, {
    position: glass ? 12 : st?.position ?? 12,
    marks: lit ? NURSERY_MOON_MARKS : [],
    glow: lit ? 0.5 + 0.5 * Math.sin(t * 3) : 0,
  });
  if (game.flag('crankFitted') && !glass) {
    ctx.strokeStyle = '#b0b0b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + 30, cy + 30);
    ctx.stroke();
    brassDisc(ctx, cx + 30, cy + 30, 6);
  }
}

function drawTally(ctx) {
  const [x, y, w, h] = [470, 196, 148, 112];
  ctx.fillStyle = '#5a3a24';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  ctx.fillStyle = '#1e2422';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = 'rgba(230,230,220,0.85)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  writeBackwards(ctx, 'WHAT IT HAS', x + w / 2, y + 16);
  writeBackwards(ctx, 'THAT YOU LACK', x + w / 2, y + 32);
  const icons = ['bird', 'doll', 'moon', 'star'];
  icons.forEach((icon, i) => {
    const ix = x + 20 + i * 36;
    const iy = y + 62;
    ctx.strokeStyle = 'rgba(230,230,220,0.8)';
    ctx.fillStyle = 'rgba(230,230,220,0.8)';
    ctx.lineWidth = 1.5;
    chalkIcon(ctx, icon, ix, iy);
    ctx.strokeRect(ix - 11, iy + 16, 22, 22);
  });
}

function chalkIcon(ctx, icon, x, y) {
  ctx.beginPath();
  if (icon === 'bird') {
    ctx.moveTo(x - 10, y - 4);
    ctx.quadraticCurveTo(x - 4, y - 2, x, y + 3);
    ctx.quadraticCurveTo(x + 4, y - 2, x + 10, y - 4);
    ctx.stroke();
  } else if (icon === 'doll') {
    ctx.arc(x, y - 5, 4, 0, Math.PI * 2);
    ctx.moveTo(x - 6, y + 8);
    ctx.lineTo(x, y - 1);
    ctx.lineTo(x + 6, y + 8);
    ctx.closePath();
    ctx.stroke();
  } else if (icon === 'moon') {
    ctx.arc(x, y, 8, 0.6, Math.PI * 2 - 0.6);
    ctx.stroke();
  } else {
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      const b = a + Math.PI / 5;
      ctx.lineTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9);
      ctx.lineTo(x + Math.cos(b) * 4, y + Math.sin(b) * 4);
    }
    ctx.closePath();
    ctx.stroke();
  }
}

function drawCrib(ctx) {
  const [x, y, w, h] = [24, 300, 168, 200];
  ctx.fillStyle = '#c8b8b0';
  ctx.fillRect(x, y + 20, w, 10);
  ctx.fillRect(x, y + 150, w, 10);
  ctx.fillRect(x, y + 10, 10, h - 10);
  ctx.fillRect(x + w - 10, y + 10, 10, h - 10);
  ctx.fillStyle = '#d8c8c0';
  for (let bx = x + 20; bx < x + w - 14; bx += 14) ctx.fillRect(bx, y + 30, 5, 120);
  // blanket spilling over
  ctx.fillStyle = 'rgba(140,90,120,0.9)';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 150);
  ctx.quadraticCurveTo(x + 80, y + 120, x + 140, y + 150);
  ctx.lineTo(x + 150, y + 186);
  ctx.quadraticCurveTo(x + 110, y + 170, x + 60, y + 190);
  ctx.closePath();
  ctx.fill();
}

function drawHorse(ctx, game, glass, t) {
  const tipped = glass && !game.flag('keyBow');
  const rocking = tipped ? -0.28 : Math.sin(t * 1.2) * 0.04;
  const cx = 277;
  const baseY = 494;
  if (tipped) {
    // the key bow under the lifted rocker
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(330, 490, 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(336, 488, 8, 3);
    drawGlint(ctx, 332, 484, t);
  }
  ctx.save();
  ctx.translate(cx - 60, baseY);
  ctx.rotate(rocking);
  ctx.translate(60, 0);
  // rocker
  ctx.strokeStyle = '#5a2a1a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, -150, 152, Math.PI * 0.32, Math.PI * 0.68);
  ctx.stroke();
  // legs
  ctx.strokeStyle = '#d8c8b8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-34, -6);
  ctx.lineTo(-24, -52);
  ctx.moveTo(34, -6);
  ctx.lineTo(24, -52);
  ctx.stroke();
  // body and head
  ctx.fillStyle = '#e4d8cc';
  ctx.beginPath();
  ctx.ellipse(0, -62, 42, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-30, -70);
  ctx.lineTo(-44, -112);
  ctx.lineTo(-62, -100);
  ctx.lineTo(-58, -88);
  ctx.lineTo(-40, -92);
  ctx.lineTo(-22, -66);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7d1d23';
  ctx.beginPath();
  ctx.moveTo(-42, -114);
  ctx.quadraticCurveTo(-20, -100, -18, -74);
  ctx.lineTo(-26, -78);
  ctx.quadraticCurveTo(-30, -100, -44, -106);
  ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(-50, -102, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.oxblood;
  ctx.fillRect(-10, -80, 26, 8);
  ctx.restore();
}

function drawMusicBox(ctx, game, t) {
  const open = game.isOpen('music');
  // stool
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(372, 412, 76, 8);
  ctx.fillRect(378, 420, 6, 80);
  ctx.fillRect(436, 420, 6, 80);
  woodBox(ctx, 378, 382, 64, 30, '#6a2a3a', '#2a0e18', 71);
  ctx.fillStyle = PALETTE.gilt;
  ctx.fillRect(378, 394, 64, 2);
  if (open) {
    ctx.fillStyle = '#4a1a2a';
    ctx.beginPath();
    ctx.moveTo(378, 382);
    ctx.lineTo(442, 382);
    ctx.lineTo(436, 352);
    ctx.lineTo(384, 352);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(200,210,240,0.5)';
    ctx.fillRect(388, 356, 44, 22);
    // dancer
    const spin = Math.sin(t * 3);
    ctx.fillStyle = PALETTE.bone;
    ctx.beginPath();
    ctx.arc(410, 362, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(410, 365);
    ctx.lineTo(410 - 8 * spin, 378);
    ctx.lineTo(410 + 8 * spin, 378);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.fillStyle = '#5a2232';
    ctx.fillRect(376, 376, 68, 8);
    keyhole(ctx, 410, 397, 0.9);
  }
}

function drawChest(ctx, game) {
  const [x, y, w, h] = [470, 380, 150, 120];
  const open = game.isOpen('chest');
  woodBox(ctx, x, y + 14, w, h - 14, '#4a6a6a', '#1a2a2a', 81);
  ctx.fillStyle = open ? '#0a0a0a' : '#5a7a7a';
  if (open) {
    ctx.fillRect(x + 4, y + 10, w - 8, 10);
    ctx.fillStyle = '#3a5a5a';
    ctx.fillRect(x, y - 30, w, 16);
  } else ctx.fillRect(x - 4, y, w + 8, 18);
  // number wheels under four painted pictograms
  const st = game.state.locks.chest;
  const icons = ['bird', 'doll', 'moon', 'star'];
  for (let i = 0; i < 4; i += 1) {
    const wx = x + 22 + i * 28;
    ctx.strokeStyle = PALETTE.bone;
    ctx.fillStyle = PALETTE.bone;
    ctx.lineWidth = 1.2;
    ctx.save();
    ctx.translate(wx + 10, y + 42);
    ctx.scale(0.8, 0.8);
    chalkIcon(ctx, icons[i], 0, 0);
    ctx.restore();
    ctx.fillStyle = '#d8c8a0';
    roundRect(ctx, wx, y + 58, 20, 28, 3);
    ctx.fill();
    ctx.fillStyle = '#1a0e06';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const v = open ? game.lockDef('chest').code[i] : String(st?.wheels[i] ?? 0);
    ctx.fillText(v, wx + 10, y + 73);
  }
}

function drawBlocks(ctx, stars) {
  const total = Math.max(5, stars + 1);
  const rnd = seeded(stars * 7 + 1);
  const positions = [];
  for (let i = 0; i < total; i += 1) {
    const row = i < 5 ? 0 : 1;
    const col = row === 0 ? i : i - 5 + 0.5;
    positions.push([182 + col * 36, 548 - row * 30]);
  }
  positions.forEach(([bx, by], i) => {
    const starred = i < stars;
    ctx.save();
    ctx.translate(bx + 14, by + 14);
    ctx.rotate((rnd() - 0.5) * 0.25);
    ctx.fillStyle = ['#a84a4a', '#4a7aa8', '#c8a84a', '#6aa86a'][i % 4];
    ctx.fillRect(-14, -14, 28, 28);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.strokeRect(-14, -14, 28, 28);
    ctx.fillStyle = PALETTE.bone;
    ctx.strokeStyle = PALETTE.bone;
    if (starred) {
      ctx.beginPath();
      for (let k = 0; k < 5; k += 1) {
        const a = (k / 5) * Math.PI * 2 - Math.PI / 2;
        const b = a + Math.PI / 5;
        ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
        ctx.lineTo(Math.cos(b) * 4, Math.sin(b) * 4);
      }
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.font = 'bold 15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('ABCDE'[i % 5], 0, 1);
    }
    ctx.restore();
  });
}
