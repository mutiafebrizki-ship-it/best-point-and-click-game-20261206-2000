// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world by calling the same click methods a player uses, so the frame is what a
// short game really looks like and the same seed always gives the same frame.
//
//   start — the title plaque over the painted attic, dust drifting
//   play  — mid-puzzle: the portrait examined, its hint line showing, brass key and oil can
//           in the inventory, all four hotspot labels visible
//   end   — the puzzle solved: chest open, music box playing, heart in the clock, win plaque

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';

/** Seconds of drifting dust the title scene gets before its picture is taken. */
const START_SECONDS = 4;
/** The play scene's staged clicks, in order: look at the portrait, then at the chest. */
const PLAY_CLICKS = [
  { x: 200, y: 200 }, // the portrait
  { x: 1160, y: 520 }, // the locked chest (still locked: a hint, not a solution)
];

function clickAt(world, x, y) {
  world.clickAt(x, y);
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    world.state.screen = SCREEN_TITLE;
    for (let i = 0; i < START_SECONDS * 60; i += 1) world.step(1 / 60);
    return { screen: SCREEN_TITLE };
  }

  // Both staged scenes begin by starting the game from the title.
  world.clickAt(640, 360);
  for (let i = 0; i < 30; i += 1) world.step(1 / 60);

  if (name === 'play') {
    for (const click of PLAY_CLICKS) {
      clickAt(world, click.x, click.y);
      for (let i = 0; i < 15; i += 1) world.step(1 / 60);
    }
    // The chest's locked line is the one showing: it names the key the player already holds.
    return { screen: SCREEN_PLAY };
  }

  // End: solve the whole chain the way a player does.
  world.clickAt(200, 200); // portrait: the hint
  world.step(1 / 60);
  world.selectByNumber(1); // brass key
  world.clickAt(1160, 520); // chest: opens, heart joins the inventory
  world.step(1 / 60);
  world.selectByNumber(2); // oil can
  world.clickAt(466, 390); // music box: oiled, the lullaby plays
  world.step(1 / 60);
  world.selectByNumber(3); // clockwork heart
  world.clickAt(981, 200); // the clock: the heart goes home
  for (let i = 0; i < 120; i += 1) world.step(1 / 60);
  return { screen: SCREEN_WIN };
}
