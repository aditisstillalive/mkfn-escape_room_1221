// Boot: size the canvas to the window (letterboxed 1280x800), start a game - or, with ?shot=name,
// build that screenshot scene - and run the loop: advance the clock, let sound and effects answer
// the game's events, draw.

import { VIEW } from './config.js';
import { EscapeGame } from './game.js';
import { attachInput } from './input.js';
import { playEvents } from './audio.js';
import { drawFrame } from './renderer.js';
import { absorbEvents, resetEffects } from './effects.js';
import { resetStamps } from './stamps.js';
import { buildShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const view = { scale: 1, offsetX: 0, offsetY: 0 };

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
let game;
let frozenAt = null;
if (shotName) {
  const shot = buildShot(shotName);
  game = shot.game;
  frozenAt = shot.t;
  absorbEvents(game, game.drainEvents());
  resetStamps(); // a screenshot shows the whole room: no stamp over it
} else game = new EscapeGame();

function restart() {
  resetEffects();
  game = new EscapeGame();
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  view.scale = Math.min(w / VIEW.width, h / VIEW.height);
  view.offsetX = (w - VIEW.width * view.scale) / 2;
  view.offsetY = (h - VIEW.height * view.scale) / 2;
  view.dpr = dpr;
}
window.addEventListener('resize', resize);
resize();

const pointer = attachInput(canvas, () => game, view, restart);

let last = performance.now();
let lastSaid = null;
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (frozenAt === null) {
    game.update(dt);
    const events = game.drainEvents();
    playEvents(events);
    absorbEvents(game, events);
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, view.dpr * view.offsetX, view.dpr * view.offsetY);
  drawFrame(ctx, game, frozenAt ?? now / 1000, frozenAt === null && pointer.inside ? pointer : null);
  const said = game.state.message?.text;
  if (said && said !== lastSaid) {
    status.textContent = said;
    lastSaid = said;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
