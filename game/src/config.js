// Layout, palette and rule constants for The Unfaithful Glass. Everything is laid out on a fixed
// 1280x800 logical canvas that the page scales to fit; the room is drawn once for the real half and
// once, flipped about MIRROR_X, for the glass half.

export const VIEW = { width: 1280, height: 800 };

/** The mirror's axis: the real room is drawn left of it, its reflection right of it. */
export const MIRROR_X = 640;
/** Half the width of the gilt frame that stands on the axis. */
export const FRAME_HALF = 16;

export const LAYOUT = {
  hud: { x: 0, y: 0, w: 1280, h: 40 },
  scene: { x: 0, y: 40, w: 1280, h: 560 },
  floorY: 500,
  tray: { x: 0, y: 600, w: 1280, h: 200 },
  inventory: { x: 10, y: 610, w: 404, h: 182 },
  journal: { x: 424, y: 610, w: 432, h: 182 },
  device: { x: 866, y: 610, w: 404, h: 182 },
};

/** Uneasy colours: bruised teal walls, sodium-ochre light, oxblood accents, a cold violet glass. */
export const PALETTE = {
  ink: '#07090b',
  wallDeep: '#0f2226',
  wall: '#1b3a3b',
  wallLight: '#2c5650',
  trim: '#3b2a1c',
  wood: '#4a2f1d',
  woodLight: '#7a4f2c',
  woodDark: '#24160d',
  floor: '#2a1d14',
  brass: '#c9a24a',
  brassDark: '#7a5a1e',
  gilt: '#d8b660',
  ochre: '#e0b25a',
  lamp: '#f6d58a',
  oxblood: '#7d1d23',
  blood: '#b8343a',
  bone: '#e8dcc2',
  paper: '#d9caa6',
  sick: '#a8b86a',
  glass: '#9fb4d8',
  glassDeep: '#1a1730',
  violet: '#5a4a86',
  clue: '#ff4b4b',
  hint: '#7fe0c8',
  ok: '#8fd18a',
  text: '#efe6d2',
  dim: '#8f8a7c',
  tray: '#0c0f12',
  trayLine: '#2b2f33',
};

export const FONTS = {
  title: 'bold 18px Georgia, "Times New Roman", serif',
  label: '13px Georgia, "Times New Roman", serif',
  small: '11px Georgia, "Times New Roman", serif',
  mono: 'bold 22px "Courier New", monospace',
};

export const RULES = {
  /** Seconds without progress before the hint lamp lights. */
  stallSeconds: 70,
  /** Seconds added to the clock for each wrong code. */
  wrongPenaltySeconds: 30,
  /** Wrong codes in a row before a device locks out. */
  lockoutAfter: 3,
  lockoutSeconds: 15,
  inventorySlots: 8,
  /** Seconds the escape flash holds before the next room. */
  escapeSeconds: 2.6,
};
