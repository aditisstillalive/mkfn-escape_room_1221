// Clickable regions of the interface (inventory slots, keypad keys, dial buttons, the hint lamp).
// Each frame's drawing registers them; a click checks them, newest first, before the room itself.

let regions = [];

export function clearHits() {
  regions = [];
}

export function addHit(x, y, w, h, action, cursor = 'pointer') {
  regions.push({ x, y, w, h, action, cursor });
}

/** The topmost region under a point, or null. */
export function hitAt(x, y) {
  for (let i = regions.length - 1; i >= 0; i -= 1) {
    const r = regions[i];
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}
