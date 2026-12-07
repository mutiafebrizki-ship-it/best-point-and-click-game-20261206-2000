// Keyboard and pointer input for a point-and-click game. Clicks are reported as logical
// scene coordinates (the renderer scales the 1280x720 field to the window); one-shot presses
// (start, restart, select, dismiss) are queued as bit flags and taken once by the loop, so a
// press between two frames is never lost and never counted twice.

export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_DISMISS = 4;

const SELECT_KEYS = new Set(['Digit1', 'Digit2', 'Digit3']);
const CONFIRM = new Set(['Space', 'Enter']);
const RESTART = new Set(['KeyR']);
const DISMISS = new Set(['Escape']);

export function createInput(canvas) {
  let actions = 0;
  let selectedNumber = 0;
  let pointer = null;
  let pointerMoved = false;

  function toLogical(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const ox = (rect.width - 1280 * scale) / 2;
    const oy = (rect.height - 720 * scale) / 2;
    return {
      x: (clientX - rect.left - ox) / scale,
      y: (clientY - rect.top - oy) / scale,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (SELECT_KEYS.has(event.code)) {
      if (!event.repeat) selectedNumber = Number(event.code.slice(-1));
    } else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (RESTART.has(event.code)) {
      if (!event.repeat) actions |= ACTION_RESTART;
    } else if (DISMISS.has(event.code)) {
      if (!event.repeat) actions |= ACTION_DISMISS;
    } else return;
    event.preventDefault();
  });

  canvas.addEventListener('pointerdown', (event) => {
    pointer = toLogical(event.clientX, event.clientY);
  });
  canvas.addEventListener('pointermove', (event) => {
    pointerMoved = toLogical(event.clientX, event.clientY);
  });

  return {
    /** The click since the last call, in logical coordinates, or null. */
    takePointer() {
      const taken = pointer;
      pointer = null;
      return taken;
    },
    /** The latest hover position in logical coordinates, or null when never moved. */
    takeHover() {
      const taken = pointerMoved;
      pointerMoved = false;
      return taken;
    },
    /** The inventory number pressed since the last call (1-3), or 0. */
    takeNumber() {
      const taken = selectedNumber;
      selectedNumber = 0;
      return taken;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
