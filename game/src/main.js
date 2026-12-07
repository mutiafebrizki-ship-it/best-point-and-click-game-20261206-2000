// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is there.
// The game moves between three screens: title, play and win.
//
// ?seed=N fixes the dust and the stars. ?shot=start|play|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
// window.__attic exposes the world for automated play-testing; it is not part of the game.
import { BEST_KEY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_DISMISS, ACTION_RESTART, createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { playTick, unlockSound } from './sound.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);

window.__attic = { world, seed };

function readBest() {
  try {
    return Number.parseFloat(window.localStorage.getItem(BEST_KEY) ?? '0') || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  let playStartedAt = 0;
  let lastTickSecond = -1;

  // Screen readers (and anyone watching the page's text) hear the screen changes.
  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.start();
    screen = SCREEN_PLAY;
    playStartedAt = world.state.time;
    announce('Playing. Click things to look closer. Your inventory holds a brass key and an oil can.');
  }

  function endGame() {
    screen = SCREEN_WIN;
    const seconds = world.state.time - playStartedAt;
    if (!best || seconds < best) {
      best = seconds;
      saveBest(best);
    }
    announce(`You won. The attic ticks again, in ${seconds.toFixed(1)} seconds. Best ${best.toFixed(1)}.`);
  }

  function handleInput() {
    const actions = input.takeActions();
    const number = input.takeNumber();
    const click = input.takePointer();
    const hover = input.takeHover();

    if (number && screen === SCREEN_PLAY) world.selectByNumber(number);
    if (actions & ACTION_DISMISS && screen === SCREEN_PLAY) {
      world.state.selected = null;
    }
    if (actions & ACTION_CONFIRM && screen === SCREEN_TITLE) startGame();
    else if (actions & (ACTION_CONFIRM | ACTION_RESTART) && screen === SCREEN_WIN) {
      world.restart();
      screen = SCREEN_PLAY;
      playStartedAt = world.state.time;
      announce('Playing again.');
    }
    if (hover && screen === SCREEN_PLAY) world.hoverAt(hover.x, hover.y);
    if (click) {
      unlockSound();
      if (screen === SCREEN_TITLE) startGame();
      else if (screen === SCREEN_WIN) {
        world.restart();
        screen = SCREEN_PLAY;
        playStartedAt = world.state.time;
        announce('Playing again.');
      } else {
        const result = world.clickAt(click.x, click.y);
        if (result.kind === 'look' || result.kind === 'use' || result.kind === 'talk') {
          announce(`${world.state.dialogue?.speaker ?? ''}: ${world.state.dialogue?.text ?? ''}`);
        }
        if (world.state.won && screen === SCREEN_PLAY) endGame();
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleInput();
    while (accumulator >= STEP) {
      if (screen === SCREEN_PLAY || screen === SCREEN_TITLE) {
        world.step(STEP);
        // The clock ticks softly once a second while it lives.
        if (world.state.heartPlaced || world.state.won) {
          const second = Math.floor(world.state.time);
          if (second !== lastTickSecond) {
            lastTickSecond = second;
            playTick();
          }
        }
      }
      accumulator -= STEP;
    }
    renderer.draw(world.state, screen);
  }

  announce('The Clockwork Attic. Click or press Enter to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
