// Every tuning number, colour, hotspot and line of dialogue in one place. The scene is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size.

export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const PALETTE = {
  wall: '#4a3423',
  wallDark: '#3a2818',
  wallLight: '#5d422c',
  floor: '#6b4a2f',
  floorDark: '#54371f',
  beam: '#2e1f12',
  windowGlow: '#f6d98a',
  nightSky: '#1d2b4d',
  moon: '#f7ecc8',
  rug: '#7a2e2e',
  rugTrim: '#c9a227',
  clockWood: '#3d2716',
  clockGold: '#d9a441',
  clockFace: '#f3e6c8',
  brass: '#d9a441',
  brassDark: '#9a6f22',
  parchment: '#f3e6c8',
  ink: '#2e1f12',
  dialogueBg: '#f7ecd2',
  apprenticeCoat: '#3f6b4f',
  apprenticeSkin: '#e8b88a',
  apprenticeHair: '#6b4423',
  catOrange: '#d98a3d',
  catCream: '#f2d3a0',
  musicBox: '#7a3b2e',
  chestWood: '#5a3a1e',
  panel: '#2e1f12',
  text: '#f7ecd2',
  muted: '#c9b18a',
  sparkle: '#ffe9a8',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest) win is kept between visits (this browser only). */
export const BEST_KEY = 'clockwork-attic.best-seconds';

/**
 * The clickable things in the attic. Each hotspot has a rect in logical coordinates, a short
 * label the scene always shows, and a longer name for dialogue. The clock is the final target;
 * the other three are the ones the opening puzzle turns on.
 */
export const HOTSPOTS = {
  portrait: {
    id: 'portrait',
    label: 'Portrait',
    name: 'the portrait of Grandfather',
    rect: { x: 112, y: 96, w: 178, h: 214 },
  },
  musicBox: {
    id: 'musicBox',
    label: 'Music Box',
    name: 'the music box',
    rect: { x: 388, y: 344, w: 156, h: 96 },
  },
  chest: {
    id: 'chest',
    label: 'Locked Chest',
    name: 'the locked chest',
    rect: { x: 1072, y: 462, w: 176, h: 122 },
  },
  clock: {
    id: 'clock',
    label: 'Grandfather Clock',
    name: 'the grandfather clock',
    rect: { x: 892, y: 104, w: 178, h: 462 },
  },
};

/** The apprentice and the cat are clickable too, for flavour lines only. */
export const CHARACTERS = {
  apprentice: {
    id: 'apprentice',
    label: 'Pip, the apprentice',
    rect: { x: 600, y: 296, w: 120, h: 268 },
  },
  cat: {
    id: 'cat',
    label: 'Miso the cat',
    rect: { x: 150, y: 540, w: 120, h: 72 },
  },
};

/** The two objects the player starts with, in inventory order. */
export const START_INVENTORY = ['key', 'oil'];

export const ITEMS = {
  key: { id: 'key', name: 'Brass Key', key: '1', blurb: 'A small brass key, warm from your pocket.' },
  oil: { id: 'oil', name: 'Oil Can', key: '2', blurb: 'A little oil can. Just a drop will do.' },
  heart: { id: 'heart', name: 'Clockwork Heart', key: '3', blurb: 'A brass heart, ticking softly.' },
};

/** Every dialogue line the game can show: speaker, text, and how long it lingers. */
export const LINES = {
  intro: {
    speaker: 'Pip',
    text: 'The old clock stopped at midnight, and the whole attic went quiet. Grandfather would know what to do…',
  },
  portrait: {
    speaker: 'Pip',
    text: 'Grandfather’s portrait… his painted eyes keep drifting toward the chest. As if he is hiding something in there.',
  },
  portraitAgain: {
    speaker: 'Pip',
    text: 'His eyes still point at the chest. Something is definitely in there.',
  },
  chestLocked: {
    speaker: 'Pip',
    text: 'Locked tight. The keyhole is brass — my brass key should fit.',
  },
  chestWrongItem: {
    speaker: 'Pip',
    text: 'That won’t open it. The lock wants a key, not that.',
  },
  chestOpened: {
    speaker: 'Pip',
    text: 'It clicks open! Inside, wrapped in velvet: a clockwork heart, still ticking softly.',
  },
  chestEmpty: {
    speaker: 'Pip',
    text: 'The chest stands open and empty. The heart is already in my pocket.',
  },
  musicBoxStiff: {
    speaker: 'Pip',
    text: 'The music box is stiff with rust. One drop of oil should free it.',
  },
  musicBoxWrongItem: {
    speaker: 'Pip',
    text: 'That doesn’t belong on the music box. It needs oil, not that.',
  },
  musicBoxOiled: {
    speaker: 'Miso',
    text: 'The music box winds up — a little lullaby fills the attic. The clock’s hands twitch, as if listening.',
  },
  musicBoxPlaying: {
    speaker: 'Pip',
    text: 'The lullaby plays on. Somewhere inside the clock, a gear turns…',
  },
  clockSilent: {
    speaker: 'Pip',
    text: 'The grandfather clock is silent. Its heart is missing — the case stands open, waiting.',
  },
  clockWrongItem: {
    speaker: 'Pip',
    text: 'The clock doesn’t want that. It needs its heart back.',
  },
  clockNeedsMusic: {
    speaker: 'Pip',
    text: 'The heart fits — but the gears are still asleep. Something must wake them first… the music box, perhaps?',
  },
  win: {
    speaker: 'Pip',
    text: 'It ticks! The attic ticks again — and somewhere above, the stars seem to chime along.',
  },
  apprentice: {
    speaker: 'Pip',
    text: 'That’s me — Pip, apprentice clockmaker, third of my name. The attic is my whole world.',
  },
  cat: {
    speaker: 'Miso',
    text: 'Mrrp! The cat blinks at you slowly, then curls tighter around the warm floorboards.',
  },
  catAfterMusic: {
    speaker: 'Miso',
    text: 'Mrrp! Miso’s tail beats time to the lullaby, one-two, one-two.',
  },
  nothing: {
    speaker: 'Pip',
    text: 'Just dust and old wood there. The puzzle is in the portrait, the chest, the music box — and the clock.',
  },
};

export const WIN_TITLE = 'The attic ticks again!';
export const WIN_SUBTITLE = 'You wound the clockwork heart, woke the gears with the lullaby, and the old clock lives.';
export const TITLE = 'The Clockwork Attic';
export const TITLE_SUBTITLE = 'A point-and-click tale of gears, dust & one very sleepy cat';
export const TITLE_HINT = 'Click to begin  ·  Click things to look closer  ·  1 / 2 / 3 use inventory';
