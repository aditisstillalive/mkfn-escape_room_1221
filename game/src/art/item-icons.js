// Inventory icons, drawn in about 44x36 pixels around a centre point: keys, notes, a knob, matches,
// a letter, cranks and a card. Shared by the tray and the item that flies to it.

import { PALETTE } from '../config.js';
import { brassDisc, roundRect } from './paint.js';
import { drawFlame } from './fixtures.js';

export function drawItemIcon(ctx, icon, x, y, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  const draw = ICONS[icon] ?? ICONS.card;
  draw(ctx, t);
  ctx.restore();
}

function keyShape(ctx, bowOnly = false, stemOnly = false) {
  ctx.strokeStyle = PALETTE.brass;
  ctx.fillStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  if (!stemOnly) {
    ctx.beginPath();
    ctx.arc(-12, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (!bowOnly) {
    ctx.fillRect(-4, -2, 24, 4);
    ctx.fillRect(12, 2, 4, 7);
    ctx.fillRect(17, 2, 3, 5);
  }
}

function paper(ctx, w, h, torn) {
  ctx.fillStyle = PALETTE.paper;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2);
  ctx.lineTo(w / 2, -h / 2);
  if (torn === 'right') {
    for (let i = 0; i <= 6; i += 1) ctx.lineTo(w / 2 - (i % 2) * 4, -h / 2 + (i * h) / 6);
  } else ctx.lineTo(w / 2, h / 2);
  ctx.lineTo(-w / 2, h / 2);
  if (torn === 'left') {
    for (let i = 6; i >= 0; i -= 1) ctx.lineTo(-w / 2 + (i % 2) * 4, -h / 2 + (i * h) / 6);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,20,0.6)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(-w / 2 + 5, -h / 2 + 7 + i * 6);
    ctx.lineTo(w / 2 - 6, -h / 2 + 7 + i * 6);
    ctx.stroke();
  }
}

const ICONS = {
  key: (ctx) => keyShape(ctx),
  bow: (ctx) => keyShape(ctx, true),
  stem: (ctx) => keyShape(ctx, false, true),
  'winding-key': (ctx) => {
    keyShape(ctx);
    ctx.strokeStyle = PALETTE.hint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(-12, 0, 12, 0, Math.PI * 2);
    ctx.stroke();
  },
  note: (ctx) => {
    ctx.rotate(-0.12);
    paper(ctx, 26, 30, 'right');
    ctx.fillStyle = PALETTE.blood;
    ctx.fillRect(-8, 10, 10, 2);
  },
  'note-whole': (ctx) => {
    ctx.rotate(-0.08);
    paper(ctx, 36, 30);
    ctx.strokeStyle = 'rgba(120,80,40,0.8)';
    ctx.beginPath();
    ctx.moveTo(0, -15);
    ctx.lineTo(2, 15);
    ctx.stroke();
  },
  letter: (ctx) => {
    ctx.fillStyle = '#cdb88a';
    ctx.fillRect(-18, -12, 36, 24);
    ctx.strokeStyle = '#6a5030';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-18, -12);
    ctx.lineTo(0, 2);
    ctx.lineTo(18, -12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.oxblood;
    ctx.beginPath();
    ctx.arc(0, 2, 4, 0, Math.PI * 2);
    ctx.fill();
  },
  card: (ctx) => {
    ctx.rotate(0.1);
    ctx.fillStyle = PALETTE.bone;
    roundRect(ctx, -16, -11, 32, 22, 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.oxblood;
    ctx.strokeRect(-13, -8, 26, 16);
    ctx.fillStyle = PALETTE.oxblood;
    ctx.fillRect(-8, -2, 16, 2);
  },
  knob: (ctx) => {
    brassDisc(ctx, 0, 0, 14);
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.lineTo(Math.cos(a) * 13, Math.sin(a) * 13);
      ctx.stroke();
    }
    ctx.fillStyle = '#1a1208';
    ctx.fillRect(-3, -3, 6, 6);
  },
  match: (ctx) => {
    ctx.rotate(-0.5);
    ctx.fillStyle = '#d8b878';
    ctx.fillRect(-16, -1.5, 28, 3);
    ctx.fillStyle = '#b8343a';
    ctx.beginPath();
    ctx.ellipse(13, 0, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  },
  'lit-match': (ctx, t) => {
    ctx.rotate(-0.5);
    ctx.fillStyle = '#d8b878';
    ctx.fillRect(-16, -1.5, 28, 3);
    ctx.fillStyle = '#3a1a10';
    ctx.beginPath();
    ctx.ellipse(13, 0, 4, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.rotate(0.5 + Math.PI / 2);
    drawFlame(ctx, 0, -14, 1, t);
  },
  matchbox: (ctx) => {
    ctx.fillStyle = '#6a2a1a';
    ctx.fillRect(-18, -10, 36, 20);
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(-18, 6, 36, 4);
    ctx.fillStyle = PALETTE.bone;
    ctx.beginPath();
    ctx.arc(0, -2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6a2a1a';
    ctx.beginPath();
    ctx.arc(0, -2, 3, 0, Math.PI * 2);
    ctx.fill();
  },
  crank: (ctx) => {
    ctx.strokeStyle = '#b0b0b8';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-14, 10);
    ctx.lineTo(-14, -6);
    ctx.lineTo(10, -6);
    ctx.lineTo(10, 4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(10, 8, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#505058';
    ctx.fillRect(-17, 8, 6, 6);
  },
};
