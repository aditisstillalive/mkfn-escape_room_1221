// Canvas helpers every drawing file shares: shapes, wood and metal fills, text that reads backwards
// in the room (and so forwards in the glass), a seeded random, a light map and film grain.

/** A small seeded random (mulberry32): the same seed always draws the same grain and scratches. */
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A filled circle; `color` is optional (the current fill otherwise). */
export function dot(ctx, x, y, r, color) {
  if (color) ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** A filled polygon through [x, y] points; `color` is optional. */
export function fillPoly(ctx, points, color) {
  if (color) ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
  ctx.fill();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** A vertical gradient between two colours over a box. */
export function vgrad(ctx, y0, y1, top, bottom) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}

export function hgrad(ctx, x0, x1, left, right) {
  const g = ctx.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, left);
  g.addColorStop(1, right);
  return g;
}

/** A wooden box: base gradient, grain lines and a dark rim. */
export function woodBox(ctx, x, y, w, h, base, dark, seed = 1) {
  ctx.fillStyle = vgrad(ctx, y, y + h, base, dark);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(seed);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 1;
  for (let i = 0; i < Math.max(3, h / 7); i += 1) {
    const yy = y + rnd() * h;
    ctx.beginPath();
    ctx.moveTo(x, yy);
    ctx.bezierCurveTo(x + w * 0.3, yy + (rnd() - 0.5) * 6, x + w * 0.7, yy + (rnd() - 0.5) * 6, x + w, yy + (rnd() - 0.5) * 4);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

/** A round brass fitting: a knob, a boss, a keyhole plate. */
export function brassDisc(ctx, x, y, r, light = '#e8c56a', dark = '#6a4a14') {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  g.addColorStop(0, light);
  g.addColorStop(1, dark);
  dot(ctx, x, y, r, g);
  ctx.strokeStyle = 'rgba(0,0,0,0.6)';
  ctx.lineWidth = 1.2;
  ctx.stroke();
}

export function keyhole(ctx, x, y, s = 1) {
  dot(ctx, x, y - 2 * s, 2.6 * s, '#050505');
  ctx.beginPath();
  ctx.moveTo(x - 1.6 * s, y - 1 * s);
  ctx.lineTo(x + 1.6 * s, y - 1 * s);
  ctx.lineTo(x + 2.4 * s, y + 5 * s);
  ctx.lineTo(x - 2.4 * s, y + 5 * s);
  ctx.closePath();
  ctx.fill();
}

/**
 * Text written backwards in the room. Drawn in the real view it reads reversed; the glass view
 * draws the whole room flipped, so the same call reads forwards there.
 */
export function writeBackwards(ctx, text, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(-1, 1);
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

/** Centred text with a soft dark shadow, for labels that must read at contact-sheet size. */
export function shadowText(ctx, text, x, y, color, font, align = 'center') {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.85)';
  ctx.fillText(text, x + 1.5, y + 1.5);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}

/** Word-wrap `text` into lines no wider than `width` in the current font. */
export function wrapLines(ctx, text, width) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      lines.push(line);
      line = word;
    } else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Darkness with holes of light. `lights` are {x, y, r, a} in the same coordinates as the drawing;
 * `ambient` is how dark the unlit room is (0..1).
 */
export function lightMap(ctx, rect, ambient, lights, tint = '4,6,12') {
  const [x, y, w, h] = rect;
  const layer = lightMap.layer ?? (lightMap.layer = makeCanvas(w, h));
  if (layer.width !== w || layer.height !== h) {
    layer.width = w;
    layer.height = h;
  }
  const l = layer.getContext('2d');
  l.globalCompositeOperation = 'source-over';
  l.clearRect(0, 0, w, h);
  l.fillStyle = `rgba(${tint},${ambient})`;
  l.fillRect(0, 0, w, h);
  l.globalCompositeOperation = 'destination-out';
  for (const light of lights) {
    const g = l.createRadialGradient(light.x - x, light.y - y, 0, light.x - x, light.y - y, light.r);
    g.addColorStop(0, `rgba(0,0,0,${light.a ?? 1})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    l.fillStyle = g;
    l.fillRect(0, 0, w, h);
  }
  ctx.drawImage(layer, x, y);
  // a warm bloom over each light
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const light of lights) {
    if (!light.warm) continue;
    const g = ctx.createRadialGradient(light.x, light.y, 0, light.x, light.y, light.r * 0.6);
    g.addColorStop(0, `rgba(255,190,90,${0.16 * light.warm})`);
    g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g;
    ctx.fillRect(light.x - light.r, light.y - light.r, light.r * 2, light.r * 2);
  }
  ctx.restore();
}

/** An offscreen canvas: an OffscreenCanvas where there is one, else a detached <canvas>. */
export function makeCanvas(w, h) {
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(w, h);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

let grainTile = null;
/** A 256px tile of film grain, made once. */
export function grain() {
  if (grainTile) return grainTile;
  grainTile = makeCanvas(256, 256);
  const g = grainTile.getContext('2d');
  const img = g.createImageData(256, 256);
  const rnd = seeded(77);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.floor(rnd() * 255);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 22;
  }
  g.putImageData(img, 0, 0);
  return grainTile;
}

/** A pulsing ring that marks something worth a second look. */
export function pulseRing(ctx, x, y, r, t, color) {
  const p = 0.5 + 0.5 * Math.sin(t * 4);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.45 + 0.4 * p;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, r + p * 4, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
