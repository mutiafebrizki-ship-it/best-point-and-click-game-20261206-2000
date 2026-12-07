// The attic's state and its puzzle: what is open, what the player carries, what is selected,
// what is said, and when the clock lives again. The renderer only paints this state; input
// only calls these methods. Nothing here touches the canvas or the DOM.
//
// The puzzle chain, in order:
//   1. the portrait hints at the chest
//   2. the brass key opens the chest, giving the clockwork heart
//   3. the oil can frees the music box, which wakes the gears
//   4. the clockwork heart, placed in the clock while the music plays, wins the game
import { CHARACTERS, HOTSPOTS, ITEMS, LINES, START_INVENTORY } from './config.js';
import { playClick, playMusicBox, playPickUp, playUnlock, playWinChime } from './sound.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

/** How long a dialogue line stays up before it fades on its own. */
const DIALOGUE_SECONDS = 9;

/** Inventory strip geometry, shared with the renderer so clicks land on the same slots. */
export const INVENTORY = {
  y: 646,
  slot: 84,
  gap: 14,
  height: 62,
};

/** The rect of slot `index` when the inventory holds `count` items: centred on x=640. */
export function inventoryRectFor(count, index) {
  const total = count * INVENTORY.slot + (count - 1) * INVENTORY.gap;
  const startX = 640 - total / 2;
  return {
    x: startX + index * (INVENTORY.slot + INVENTORY.gap),
    y: INVENTORY.y,
    w: INVENTORY.slot,
    h: INVENTORY.height,
  };
}

export function createWorld(random) {
  const state = {
    screen: SCREEN_TITLE,
    time: 0,
    dialogue: null,
    dialogueUntil: 0,
    selected: null,
    inventory: [...START_INVENTORY],
    chestOpen: false,
    musicBoxOiled: false,
    heartPlaced: false,
    won: false,
    winSeconds: 0,
    hover: null,
    hoverKind: null,
    portraitSeen: false,
    dust: [],
    stars: [],
    notes: [],
    tickAccumulator: 0,
  };

  // Fixed decoration, seeded once so every run paints the same attic.
  for (let i = 0; i < 42; i += 1) {
    state.dust.push({
      x: random() * 1280,
      y: random() * 560,
      r: 0.8 + random() * 1.8,
      speed: 4 + random() * 9,
      phase: random() * Math.PI * 2,
    });
  }
  for (let i = 0; i < 26; i += 1) {
    state.stars.push({
      x: 528 + random() * 224,
      y: 92 + random() * 216,
      r: 0.8 + random() * 1.4,
      phase: random() * Math.PI * 2,
    });
  }

  function reset() {
    state.screen = SCREEN_TITLE;
    state.time = 0;
    state.dialogue = null;
    state.dialogueUntil = 0;
    state.selected = null;
    state.inventory = [...START_INVENTORY];
    state.chestOpen = false;
    state.musicBoxOiled = false;
    state.heartPlaced = false;
    state.won = false;
    state.winSeconds = 0;
    state.hover = null;
    state.hoverKind = null;
    state.portraitSeen = false;
    state.notes = [];
    state.tickAccumulator = 0;
  }

  function say(lineKey) {
    const line = LINES[lineKey];
    state.dialogue = { speaker: line.speaker, text: line.text, key: lineKey };
    state.dialogueUntil = state.time + DIALOGUE_SECONDS;
  }

  function start() {
    state.screen = SCREEN_PLAY;
    state.time = 0;
    say('intro');
  }

  function restart() {
    reset();
    start();
  }

  function inventoryRect(index) {
    return inventoryRectFor(state.inventory.length, index);
  }

  function pointIn(rect, x, y) {
    return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
  }

  /** The inventory slot under a point, or -1. */
  function inventorySlotAt(x, y) {
    for (let i = 0; i < state.inventory.length; i += 1) {
      if (pointIn(inventoryRect(i), x, y)) return i;
    }
    return -1;
  }

  /** The hotspot or character under a point, or null. */
  function targetAt(x, y) {
    for (const hotspot of Object.values(HOTSPOTS)) {
      if (pointIn(hotspot.rect, x, y)) return { kind: 'hotspot', id: hotspot.id };
    }
    for (const character of Object.values(CHARACTERS)) {
      if (pointIn(character.rect, x, y)) return { kind: 'character', id: character.id };
    }
    return null;
  }

  function selectItem(itemId) {
    if (!state.inventory.includes(itemId)) return false;
    state.selected = state.selected === itemId ? null : itemId;
    playClick();
    return true;
  }

  function selectByNumber(n) {
    const itemId = state.inventory[n - 1];
    if (itemId) selectItem(itemId);
  }

  /** Using the selected item on a hotspot: the heart of the puzzle. Returns the line shown. */
  function useSelectedOn(hotspotId) {
    const selected = state.selected;
    if (!selected) return null;
    state.selected = null;

    if (hotspotId === 'chest') {
      if (selected === 'key' && !state.chestOpen) {
        state.chestOpen = true;
        state.inventory.push('heart');
        playUnlock();
        playPickUp();
        say('chestOpened');
        return 'chestOpened';
      }
      if (state.chestOpen) {
        say('chestEmpty');
        return 'chestEmpty';
      }
      playClick();
      say('chestWrongItem');
      return 'chestWrongItem';
    }

    if (hotspotId === 'musicBox') {
      if (selected === 'oil' && !state.musicBoxOiled) {
        state.musicBoxOiled = true;
        playMusicBox();
        say('musicBoxOiled');
        return 'musicBoxOiled';
      }
      if (state.musicBoxOiled) {
        say('musicBoxPlaying');
        return 'musicBoxPlaying';
      }
      playClick();
      say('musicBoxWrongItem');
      return 'musicBoxWrongItem';
    }

    if (hotspotId === 'clock') {
      if (selected === 'heart' && !state.heartPlaced) {
        if (!state.musicBoxOiled) {
          state.selected = 'heart';
          say('clockNeedsMusic');
          return 'clockNeedsMusic';
        }
        state.heartPlaced = true;
        state.inventory = state.inventory.filter((id) => id !== 'heart');
        win();
        return 'win';
      }
      playClick();
      say('clockWrongItem');
      return 'clockWrongItem';
    }

    // The portrait takes no item.
    playClick();
    say('nothing');
    return 'nothing';
  }

  /** Looking at a hotspot with empty hands. */
  function lookAt(hotspotId) {
    if (hotspotId === 'portrait') {
      const key = state.portraitSeen ? 'portraitAgain' : 'portrait';
      state.portraitSeen = true;
      playClick();
      say(key);
      return key;
    }
    if (hotspotId === 'chest') {
      playClick();
      say(state.chestOpen ? 'chestEmpty' : 'chestLocked');
      return state.chestOpen ? 'chestEmpty' : 'chestLocked';
    }
    if (hotspotId === 'musicBox') {
      playClick();
      say(state.musicBoxOiled ? 'musicBoxPlaying' : 'musicBoxStiff');
      return state.musicBoxOiled ? 'musicBoxPlaying' : 'musicBoxStiff';
    }
    if (hotspotId === 'clock') {
      playClick();
      say(state.heartPlaced ? 'win' : 'clockSilent');
      return state.heartPlaced ? 'win' : 'clockSilent';
    }
    return null;
  }

  function talkTo(characterId) {
    playClick();
    if (characterId === 'apprentice') {
      say('apprentice');
      return 'apprentice';
    }
    if (characterId === 'cat') {
      const key = state.musicBoxOiled ? 'catAfterMusic' : 'cat';
      say(key);
      return key;
    }
    return null;
  }

  function win() {
    state.won = true;
    state.winSeconds = 0;
    state.screen = SCREEN_WIN;
    playWinChime();
    say('win');
  }

  /** One click in the scene, in logical coordinates. */
  function clickAt(x, y) {
    if (state.screen === SCREEN_TITLE) {
      start();
      return { kind: 'start' };
    }
    if (state.screen === SCREEN_WIN) {
      restart();
      return { kind: 'restart' };
    }

    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      const itemId = state.inventory[slot];
      selectItem(itemId);
      return { kind: 'inventory', id: itemId };
    }

    const target = targetAt(x, y);
    if (target) {
      if (state.selected) {
        if (target.kind === 'hotspot') {
          const line = useSelectedOn(target.id);
          return { kind: 'use', id: target.id, line };
        }
        state.selected = null;
        const line = talkTo(target.id);
        return { kind: 'talk', id: target.id, line };
      }
      if (target.kind === 'hotspot') {
        const line = lookAt(target.id);
        return { kind: 'look', id: target.id, line };
      }
      const line = talkTo(target.id);
      return { kind: 'talk', id: target.id, line };
    }

    // Clicked bare wall or floor: clear the selection, clear a stale line.
    if (state.selected) state.selected = null;
    else if (state.dialogue && state.time > state.dialogueUntil - DIALOGUE_SECONDS + 1) state.dialogue = null;
    return { kind: 'empty' };
  }

  function hoverAt(x, y) {
    if (state.screen !== SCREEN_PLAY) {
      state.hover = null;
      state.hoverKind = null;
      return null;
    }
    const slot = inventorySlotAt(x, y);
    if (slot >= 0) {
      state.hover = state.inventory[slot];
      state.hoverKind = 'item';
      return state.hover;
    }
    const target = targetAt(x, y);
    if (target) {
      state.hover = target.id;
      state.hoverKind = target.kind;
      return state.hover;
    }
    state.hover = null;
    state.hoverKind = null;
    return null;
  }

  function step(dt) {
    state.time += dt;
    if (state.dialogue && state.time > state.dialogueUntil) state.dialogue = null;
    if (state.won) state.winSeconds += dt;

    // The music box, once oiled, lets a note drift up every couple of seconds.
    if (state.musicBoxOiled && state.screen === SCREEN_PLAY) {
      state.tickAccumulator += dt;
      if (state.tickAccumulator > 1.6) {
        state.tickAccumulator = 0;
        state.notes.push({ x: 466 + Math.random() * 40, y: 340, life: 0, max: 2.4 });
        if (state.notes.length > 8) state.notes.shift();
      }
    }
    for (const note of state.notes) note.life += dt;
    state.notes = state.notes.filter((note) => note.life < note.max);
  }

  return {
    state,
    reset,
    start,
    restart,
    clickAt,
    hoverAt,
    selectItem,
    selectByNumber,
    inventorySlotAt,
    targetAt,
    inventoryRect,
    step,
    itemName(id) {
      return ITEMS[id]?.name ?? id;
    },
  };
}
