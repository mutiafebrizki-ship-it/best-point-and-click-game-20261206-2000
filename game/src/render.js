// Everything the player sees, painted on one canvas in a soft storybook style: warm wood,
// moonlight through a round window, dust in the light, and a cat asleep on the rug. The scene
// is drawn from the world's state only — the same state always paints the same frame — with
// the clock's pendulum, the cat's tail and the dust drifting on the world's clock.

import {
  CHARACTERS,
  FIELD,
  FONT,
  HOTSPOTS,
  ITEMS,
  PALETTE,
  TITLE,
  TITLE_HINT,
  TITLE_SUBTITLE,
  UI_FONT,
  WIN_SUBTITLE,
  WIN_TITLE,
} from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, inventoryRectFor } from './world.js';

const INVENTORY_LABEL_Y = 636;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function fitCanvas() {
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || window.innerWidth;
    const height = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    return { width, height, ratio };
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function ellipse(x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }

  // ---- the attic itself -------------------------------------------------

  function drawWall(state) {
    const wall = ctx.createLinearGradient(0, 0, 0, 560);
    wall.addColorStop(0, PALETTE.wallLight);
    wall.addColorStop(1, PALETTE.wallDark);
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, FIELD.width, 560);

    // Plank seams and a little wood grain.
    ctx.strokeStyle = 'rgba(0,0,0,0.22)';
    ctx.lineWidth = 2;
    for (let y = 70; y < 560; y += 70) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,220,160,0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 24; i += 1) {
      const y = 20 + ((i * 137) % 540);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(300, y + 6, 800, y - 6, 1280, y + 3);
      ctx.stroke();
    }

    // Roof beams.
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(0, 0, FIELD.width, 26);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(210, 0);
    ctx.lineTo(150, 560);
    ctx.lineTo(96, 560);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(1280, 0);
    ctx.lineTo(1070, 0);
    ctx.lineTo(1130, 560);
    ctx.lineTo(1184, 560);
    ctx.closePath();
    ctx.fill();
  }

  function drawWindow(state) {
    const cx = 640;
    const cy = 200;
    const r = 112;
    // Moonlight spilling onto the floor.
    const spill = ctx.createLinearGradient(cx, cy, cx - 90, 720);
    spill.addColorStop(0, 'rgba(246,217,138,0.20)');
    spill.addColorStop(1, 'rgba(246,217,138,0)');
    ctx.fillStyle = spill;
    ctx.beginPath();
    ctx.moveTo(cx - 70, cy + 60);
    ctx.lineTo(cx + 70, cy + 60);
    ctx.lineTo(cx - 30, 720);
    ctx.lineTo(cx - 210, 720);
    ctx.closePath();
    ctx.fill();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const sky = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    sky.addColorStop(0, '#16223f');
    sky.addColorStop(1, '#2c4a7a');
    ctx.fillStyle = sky;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    for (const star of state.stars) {
      const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(state.time * 1.3 + star.phase));
      ctx.fillStyle = `rgba(255,244,200,${(0.75 * twinkle).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // The moon, low and round.
    ctx.fillStyle = PALETTE.moon;
    ctx.beginPath();
    ctx.arc(cx + 38, cy - 42, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(210,190,140,0.5)';
    for (const [craterX, craterY, craterR] of [[-12, -8, 7], [12, 12, 5], [6, -12, 4]]) {
      ctx.beginPath();
      ctx.arc(cx + 38 + craterX, cy - 42 + craterY, craterR, 0, Math.PI * 2);
      ctx.fill();
    }
    // Distant rooftops under the moon.
    ctx.fillStyle = '#101a30';
    ctx.beginPath();
    ctx.moveTo(cx - r, cy + 78);
    ctx.lineTo(cx - 60, cy + 30);
    ctx.lineTo(cx - 10, cy + 78);
    ctx.lineTo(cx + 40, cy + 44);
    ctx.lineTo(cx + 95, cy + 78);
    ctx.lineTo(cx + r, cy + 78);
    ctx.lineTo(cx + r, cy + r);
    ctx.lineTo(cx - r, cy + r);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Frame, mullions and sill.
    ctx.strokeStyle = PALETTE.clockWood;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(61,39,22,0.9)';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();
    ctx.fillStyle = PALETTE.clockWood;
    ctx.fillRect(cx - 130, cy + r + 4, 260, 16);
  }

  function drawFloor(state) {
    const floor = ctx.createLinearGradient(0, 560, 0, 720);
    floor.addColorStop(0, PALETTE.floor);
    floor.addColorStop(1, PALETTE.floorDark);
    ctx.fillStyle = floor;
    ctx.fillRect(0, 560, FIELD.width, 160);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let y = 596; y < 720; y += 36) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    for (let i = 0; i < 9; i += 1) {
      const x = 90 + i * 140;
      ctx.beginPath();
      ctx.moveTo(x, 560);
      ctx.lineTo(x - 24, 720);
      ctx.stroke();
    }

    // The rug under the apprentice and the cat.
    ctx.fillStyle = PALETTE.rug;
    ellipse(660, 628, 300, 52);
    ctx.fill();
    ctx.strokeStyle = PALETTE.rugTrim;
    ctx.lineWidth = 4;
    ellipse(660, 628, 282, 44);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(201,162,39,0.55)';
    ctx.lineWidth = 2;
    ellipse(660, 628, 180, 28);
    ctx.stroke();
    ctx.fillStyle = 'rgba(201,162,39,0.7)';
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(660 + Math.cos(a) * 232, 628 + Math.sin(a) * 36, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawPortrait(state) {
    const { x, y, w, h } = HOTSPOTS.portrait.rect;
    const hovered = state.hover === 'portrait';
    ctx.save();
    if (hovered) ctx.shadowColor = PALETTE.sparkle, (ctx.shadowBlur = 22);
    ctx.fillStyle = PALETTE.clockGold;
    roundRect(x - 8, y - 8, w + 16, h + 16, 6);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#2b3a55';
    ctx.fillRect(x, y, w, h);
    // The old clockmaker: grey hair, kind eyes, a brass pocket watch.
    ctx.fillStyle = '#e8c9a0';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 78, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 52, 44, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#2e1f12';
    ctx.beginPath();
    ctx.arc(x + w / 2 - 16, y + 74, 4, 0, Math.PI * 2);
    ctx.arc(x + w / 2 + 16, y + 74, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e1f12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 96, 12, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = '#e8e8e8';
    ctx.beginPath();
    ctx.arc(x + w / 2 - 26, y + 108, 10, 0, Math.PI * 2);
    ctx.arc(x + w / 2 + 26, y + 108, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3d2b1f';
    ctx.fillRect(x, y + 128, w, h - 128);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 168, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.clockFace;
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 168, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e1f12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 168);
    ctx.lineTo(x + w / 2, y + 162);
    ctx.moveTo(x + w / 2, y + 168);
    ctx.lineTo(x + w / 2 + 5, y + 170);
    ctx.stroke();
    // A small brass plate under the portrait.
    ctx.fillStyle = PALETTE.brass;
    roundRect(x + 34, y + h + 16, w - 68, 22, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('Grandfather', x + w / 2, y + h + 27);
  }

  function drawTableAndMusicBox(state) {
    // A low worktable under the window's left edge.
    ctx.fillStyle = PALETTE.chestWood;
    ctx.fillRect(340, 428, 260, 18);
    ctx.fillStyle = PALETTE.beam;
    ctx.fillRect(356, 446, 14, 118);
    ctx.fillRect(570, 446, 14, 118);
    // Gears and tools scattered on the table.
    ctx.fillStyle = PALETTE.brass;
    for (const [gx, gy, gr] of [[360, 420, 9], [580, 418, 7], [540, 424, 6]]) {
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.clockWood;
      ctx.beginPath();
      ctx.arc(gx, gy, gr * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
    }

    const { x, y, w, h } = HOTSPOTS.musicBox.rect;
    const hovered = state.hover === 'musicBox';
    ctx.save();
    if (hovered) ctx.shadowColor = PALETTE.sparkle, (ctx.shadowBlur = 22);
    // Open lid, hinged at the box's back edge and leaning back.
    ctx.fillStyle = '#8a4636';
    ctx.beginPath();
    ctx.moveTo(x + 10, y + 32);
    ctx.lineTo(x + 34, y - 8);
    ctx.lineTo(x + w - 14, y - 8);
    ctx.lineTo(x + w - 10, y + 32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 34, y - 8);
    ctx.lineTo(x + w - 14, y - 8);
    ctx.stroke();
    // The box itself.
    ctx.fillStyle = PALETTE.musicBox;
    roundRect(x, y + 30, w, h - 30, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 6, y + 36, w - 12, h - 42);
    // The brass cylinder inside, turning when oiled.
    const spin = state.musicBoxOiled ? state.time * 1.5 : 0;
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + 22, 52, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassDark;
    for (let i = 0; i < 6; i += 1) {
      const a = spin + (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(x + w / 2 + Math.cos(a) * 40, y + 22 + Math.sin(a) * 10, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Rust drips until it is oiled; a soft glow once it plays.
    if (!state.musicBoxOiled) {
      ctx.fillStyle = 'rgba(120,70,30,0.8)';
      ctx.beginPath();
      ctx.arc(x + 26, y + 34, 5, 0, Math.PI * 2);
      ctx.arc(x + w - 30, y + 40, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,233,168,0.25)';
      ellipse(x + w / 2, y + 10, 90, 40);
      ctx.fill();
    }
  }

  function drawChest(state) {
    const { x, y, w, h } = HOTSPOTS.chest.rect;
    const hovered = state.hover === 'chest';
    ctx.save();
    if (hovered) ctx.shadowColor = PALETTE.sparkle, (ctx.shadowBlur = 22);
    ctx.fillStyle = PALETTE.chestWood;
    roundRect(x, y + 26, w, h - 26, 8);
    ctx.fill();
    ctx.fillStyle = '#4a2e16';
    roundRect(x, y + 26, w, 14, 6);
    ctx.fill();
    // Brass bands.
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(x + 22, y + 26, 10, h - 26);
    ctx.fillRect(x + w - 32, y + 26, 10, h - 26);
    if (!state.chestOpen) {
      // Domed lid, shut.
      ctx.fillStyle = '#6b4423';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + 28, w / 2, 30, 0, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(x + w / 2 - 16, y + 14, 32, 22);
      ctx.fillStyle = PALETTE.ink;
      ctx.beginPath();
      ctx.arc(x + w / 2, y + 28, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Lid thrown open, hinged at the back-left corner, brass bands and all.
      ctx.fillStyle = '#6b4423';
      ctx.save();
      ctx.translate(x + 6, y + 28);
      ctx.rotate(-0.55);
      ctx.fillRect(0, -24, w - 12, 24);
      ctx.fillStyle = PALETTE.brass;
      ctx.fillRect(22, -24, 8, 24);
      ctx.fillRect(w - 42, -24, 8, 24);
      ctx.restore();
      ctx.fillStyle = '#8a2f4d';
      ctx.fillRect(x + 10, y + 30, w - 20, 18);
      ctx.fillStyle = 'rgba(255,233,168,0.35)';
      ellipse(x + w / 2, y + 40, 60, 16);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawClock(state) {
    const { x, y, w, h } = HOTSPOTS.clock.rect;
    const hovered = state.hover === 'clock';
    const alive = state.heartPlaced || state.won;
    ctx.save();
    if (hovered) ctx.shadowColor = PALETTE.sparkle, (ctx.shadowBlur = 24);
    if (state.won) {
      const glow = ctx.createRadialGradient(x + w / 2, y + 90, 10, x + w / 2, y + 90, 260);
      glow.addColorStop(0, 'rgba(255,214,120,0.5)');
      glow.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 160, y - 120, w + 320, h + 200);
    }
    // Case.
    ctx.fillStyle = PALETTE.clockWood;
    roundRect(x, y, w, h, 10);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    roundRect(x + 8, y + 8, w - 16, h - 16, 8);
    ctx.stroke();
    // Face.
    const cx = x + w / 2;
    const cy = y + 96;
    ctx.fillStyle = PALETTE.clockFace;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx + Math.sin(a) * 50, cy - Math.cos(a) * 50, i % 3 === 0 ? 4 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Hands: stopped at midnight until the heart returns, then running.
    const running = alive;
    const minuteAngle = running ? ((state.time * 0.5) % 60) / 60 * Math.PI * 2 : 0;
    const hourAngle = running ? (((state.time * 0.5) % 720) / 720) * Math.PI * 2 : 0;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(hourAngle) * 30, cy - Math.cos(hourAngle) * 30);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.sin(minuteAngle) * 46, cy - Math.cos(minuteAngle) * 46);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
    // The open case below the face: pendulum, or an empty heart-shaped hollow.
    ctx.fillStyle = '#241608';
    roundRect(x + 22, y + 180, w - 44, h - 210, 6);
    ctx.fill();
    if (alive) {
      const swing = Math.sin(state.time * 2.2) * 0.35;
      const px = cx;
      const py = y + 196;
      const bx = px + Math.sin(swing) * 120;
      const by = py + Math.cos(swing) * 120;
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(bx, by);
      ctx.stroke();
      // The clockwork heart itself is the pendulum's bob, glowing as it swings.
      ctx.fillStyle = '#e8a13d';
      drawHeart(bx, by - 6, 20);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(bx - 6, by - 12, 3, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // A heart-shaped hollow, waiting.
      ctx.strokeStyle = 'rgba(217,164,65,0.7)';
      ctx.lineWidth = 3;
      ctx.setLineDash([6, 5]);
      drawHeartPath(cx, y + 216, 18);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawHeartPath(cx, cy, s) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.9);
    ctx.bezierCurveTo(cx - s * 1.4, cy, cx - s * 0.7, cy - s, cx, cy - s * 0.3);
    ctx.bezierCurveTo(cx + s * 0.7, cy - s, cx + s * 1.4, cy, cx, cy + s * 0.9);
    ctx.closePath();
  }

  function drawHeart(cx, cy, s) {
    drawHeartPath(cx, cy, s);
    ctx.fill();
  }

  function drawApprentice(state) {
    const bob = Math.sin(state.time * 1.8) * 2;
    const x = 600;
    const y = 296 + bob;
    const hovered = state.hover === 'apprentice';
    ctx.save();
    if (hovered) ctx.shadowColor = PALETTE.sparkle, (ctx.shadowBlur = 18);
    // Legs and boots.
    ctx.fillStyle = '#2e2620';
    ctx.fillRect(x + 38, y + 196, 16, 62);
    ctx.fillRect(x + 66, y + 196, 16, 62);
    ctx.fillStyle = '#1f1811';
    ctx.fillRect(x + 30, y + 252, 26, 12);
    ctx.fillRect(x + 64, y + 252, 26, 12);
    // Coat and apron.
    ctx.fillStyle = PALETTE.apprenticeCoat;
    roundRect(x + 22, y + 96, 76, 106, 14);
    ctx.fill();
    ctx.fillStyle = '#d9c9a8';
    roundRect(x + 34, y + 110, 52, 88, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 60, y + 130, 7, 0, Math.PI * 2);
    ctx.fill();
    // Arms: one resting, one holding a tiny gear.
    ctx.fillStyle = PALETTE.apprenticeCoat;
    roundRect(x + 8, y + 104, 16, 62, 8);
    ctx.fill();
    ctx.save();
    ctx.translate(x + 108, y + 118);
    ctx.rotate(0.5);
    roundRect(-8, 0, 16, 56, 8);
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = PALETTE.apprenticeSkin;
    ctx.beginPath();
    ctx.arc(x + 116, y + 168, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.arc(x + 116, y + 168, 6, 0, Math.PI * 2);
    ctx.fill();
    // Head, cap and hair.
    ctx.fillStyle = PALETTE.apprenticeSkin;
    ctx.beginPath();
    ctx.arc(x + 60, y + 58, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.apprenticeHair;
    ctx.beginPath();
    ctx.arc(x + 60, y + 44, 34, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = PALETTE.apprenticeCoat;
    ctx.beginPath();
    ctx.arc(x + 60, y + 34, 36, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.fillRect(x + 22, y + 26, 76, 12);
    // Face.
    ctx.fillStyle = '#2e1f12';
    ctx.beginPath();
    ctx.arc(x + 48, y + 56, 3.5, 0, Math.PI * 2);
    ctx.arc(x + 72, y + 56, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2e1f12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 60, y + 70, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232,140,120,0.55)';
    ctx.beginPath();
    ctx.arc(x + 38, y + 70, 6, 0, Math.PI * 2);
    ctx.arc(x + 82, y + 70, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCat(state) {
    const x = 150;
    const y = 540;
    const tailSway = Math.sin(state.time * (state.musicBoxOiled ? 3.2 : 1.1)) * 10;
    const hovered = state.hover === 'cat';
    ctx.save();
    if (hovered) ctx.shadowColor = PALETTE.sparkle, (ctx.shadowBlur = 16);
    // Tail.
    ctx.strokeStyle = PALETTE.catOrange;
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 96, y + 46);
    ctx.quadraticCurveTo(x + 128, y + 20, x + 112 + tailSway, y - 6);
    ctx.stroke();
    // Curled body.
    ctx.fillStyle = PALETTE.catOrange;
    ellipse(x + 60, y + 44, 52, 26);
    ctx.fill();
    ctx.fillStyle = PALETTE.catCream;
    ellipse(x + 52, y + 52, 34, 14);
    ctx.fill();
    // Head with ears.
    ctx.fillStyle = PALETTE.catOrange;
    ctx.beginPath();
    ctx.arc(x + 18, y + 22, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 6);
    ctx.lineTo(x + 8, y - 12);
    ctx.lineTo(x + 16, y + 2);
    ctx.moveTo(x + 22, y + 2);
    ctx.lineTo(x + 30, y - 12);
    ctx.lineTo(x + 36, y + 6);
    ctx.closePath();
    ctx.fill();
    // Closed, content eyes and a pink nose.
    ctx.strokeStyle = '#2e1f12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + 10, y + 20, 4, Math.PI, 0);
    ctx.arc(x + 26, y + 20, 4, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#d97b7b';
    ctx.beginPath();
    ctx.moveTo(x + 14, y + 28);
    ctx.lineTo(x + 22, y + 28);
    ctx.lineTo(x + 18, y + 33);
    ctx.closePath();
    ctx.fill();
    // Stripes.
    ctx.strokeStyle = 'rgba(120,60,10,0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 24);
    ctx.lineTo(x + 52, y + 30);
    ctx.moveTo(x + 46, y + 34);
    ctx.lineTo(x + 58, y + 40);
    ctx.stroke();
    ctx.restore();
  }

  function drawDust(state) {
    ctx.fillStyle = 'rgba(255,240,200,0.5)';
    for (const mote of state.dust) {
      const drift = Math.sin(state.time * 0.4 + mote.phase) * 8;
      const fall = (state.time * mote.speed + mote.phase * 40) % 560;
      ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(state.time + mote.phase));
      ctx.beginPath();
      ctx.arc(mote.x + drift, fall, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawMusicNotes(state) {
    ctx.font = '28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const note of state.notes) {
      const p = note.life / note.max;
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText('♪', note.x + Math.sin(note.life * 3) * 8, note.y - p * 90);
    }
    ctx.globalAlpha = 1;
  }

  // ---- hotspot labels, dialogue and inventory ----------------------------

  function drawHotspotTags(state) {
    if (state.screen !== SCREEN_PLAY) return;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const hotspot of Object.values(HOTSPOTS)) {
      const { x, y, w } = hotspot.rect;
      const cx = x + w / 2;
      const pulse = 0.5 + 0.5 * Math.sin(state.time * 2.4 + x);
      const hovered = state.hover === hotspot.id;
      // A pulsing sparkle at the hotspot's corner.
      ctx.fillStyle = `rgba(255,233,168,${(0.55 + 0.45 * pulse).toFixed(3)})`;
      ctx.font = '20px Georgia, serif';
      ctx.fillText('✦', x + w - 8, y + 8);
      // The pill label, always visible so the scene reads as usable.
      ctx.font = `${hovered ? 'bold ' : ''}14px ${UI_FONT}`;
      const label = hotspot.label;
      const tw = ctx.measureText(label).width;
      const lx = cx - tw / 2 - 10;
      const ly = y - 26;
      ctx.fillStyle = hovered ? 'rgba(255,233,168,0.95)' : 'rgba(46,31,18,0.82)';
      roundRect(lx, ly, tw + 20, 22, 11);
      ctx.fill();
      ctx.fillStyle = hovered ? PALETTE.ink : '#ffe9a8';
      ctx.fillText(label, cx, ly + 11);
      if (hovered) {
        ctx.strokeStyle = 'rgba(255,233,168,0.9)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        roundRect(hotspot.rect.x - 4, hotspot.rect.y - 4, hotspot.rect.w + 8, hotspot.rect.h + 8, 10);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }

  function drawDialogue(state) {
    const line = state.dialogue;
    if (!line || state.screen === SCREEN_TITLE) return;
    const x = 300;
    const y = 470;
    const w = 680;
    const h = 96;
    ctx.save();
    ctx.fillStyle = 'rgba(20,12,6,0.45)';
    roundRect(x + 4, y + 5, w, h, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.dialogueBg;
    roundRect(x, y, w, h, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    roundRect(x + 4, y + 4, w - 8, h - 8, 9);
    ctx.stroke();
    // Speaker portrait dot.
    ctx.fillStyle = line.speaker === 'Miso' ? PALETTE.catOrange : PALETTE.apprenticeCoat;
    ctx.beginPath();
    ctx.arc(x + 34, y + 30, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f7ecd2';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(line.speaker === 'Miso' ? '🐱' : 'P', x + 34, y + 31);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(line.speaker, x + 60, y + 22);
    ctx.font = '17px Georgia, serif';
    wrapText(line.text, x + 60, y + 48, w - 84, 22);
    ctx.restore();
  }

  function wrapText(text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, x, cy);
  }

  function drawItemIcon(itemId, cx, cy, scale) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    if (itemId === 'key') {
      ctx.strokeStyle = PALETTE.brass;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(-8, -6, 10, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(20, 14);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(14, 8);
      ctx.lineTo(20, 16);
      ctx.moveTo(10, 4);
      ctx.lineTo(15, 11);
      ctx.stroke();
    } else if (itemId === 'oil') {
      ctx.fillStyle = '#5a6b7a';
      roundRect(-14, -4, 26, 20, 5);
      ctx.fill();
      ctx.fillStyle = '#3d4a56';
      ctx.fillRect(-18, -10, 10, 8);
      ctx.strokeStyle = '#3d4a56';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(12, 2);
      ctx.lineTo(22, -8);
      ctx.stroke();
      ctx.fillStyle = PALETTE.brass;
      ctx.beginPath();
      ctx.arc(0, 6, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (itemId === 'heart') {
      ctx.fillStyle = '#e8a13d';
      drawHeart(0, 2, 13);
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.arc(-5, -4, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawInventory(state) {
    if (state.screen === SCREEN_TITLE) return;
    const barX = 400;
    const barY = 634;
    const barW = 480;
    const barH = 76;
    ctx.save();
    ctx.fillStyle = 'rgba(46,31,18,0.92)';
    roundRect(barX, barY, barW, barH, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brassDark;
    ctx.lineWidth = 2;
    roundRect(barX + 3, barY + 3, barW - 6, barH - 6, 10);
    ctx.stroke();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 11px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('INVENTORY', barX + 14, barY + 14);
    for (let i = 0; i < state.inventory.length; i += 1) {
      const itemId = state.inventory[i];
      const slot = inventoryRectFor(state.inventory.length, i);
      const selected = state.selected === itemId;
      const hovered = state.hover === itemId;
      ctx.fillStyle = selected ? 'rgba(255,233,168,0.28)' : 'rgba(255,255,255,0.07)';
      roundRect(slot.x, slot.y, slot.w, slot.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.sparkle : hovered ? '#ffe9a8' : 'rgba(201,177,138,0.5)';
      ctx.lineWidth = selected ? 3 : 1.5;
      roundRect(slot.x, slot.y, slot.w, slot.h, 8);
      ctx.stroke();
      drawItemIcon(itemId, slot.x + slot.w / 2, slot.y + 26, 1);
      ctx.fillStyle = selected ? PALETTE.sparkle : PALETTE.text;
      ctx.font = `${selected ? 'bold ' : ''}12px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, slot.x + slot.w / 2, slot.y + 52);
    }
    // The selected item's name, as a hint of what it is for.
    if (state.selected) {
      ctx.fillStyle = PALETTE.sparkle;
      ctx.font = `italic 13px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`${ITEMS[state.selected].name} — click something to use it`, 640, barY + barH + 2);
    }
    ctx.restore();
  }

  // ---- screens ------------------------------------------------------------

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(16,10,5,0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    // A brass plaque for the title.
    ctx.fillStyle = 'rgba(46,31,18,0.92)';
    roundRect(290, 168, 700, 190, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    roundRect(298, 176, 684, 174, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.sparkle;
    ctx.font = 'bold 54px Georgia, serif';
    ctx.fillText(TITLE, 640, 232);
    ctx.fillStyle = '#e8c9a0';
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText(TITLE_SUBTITLE, 640, 282);
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 2);
    ctx.fillStyle = `rgba(247,236,210,${pulse.toFixed(3)})`;
    ctx.font = `17px ${UI_FONT}`;
    ctx.fillText(TITLE_HINT, 640, 326);
  }

  function drawWin(state) {
    ctx.fillStyle = 'rgba(255,214,120,0.16)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    const x = 320;
    const y = 150;
    const w = 640;
    const h = 210;
    ctx.fillStyle = 'rgba(46,31,18,0.94)';
    roundRect(x, y, w, h, 16);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    roundRect(x + 8, y + 8, w - 16, h - 16, 12);
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = PALETTE.sparkle;
    ctx.font = 'bold 40px Georgia, serif';
    ctx.fillText(WIN_TITLE, 640, y + 62);
    ctx.fillStyle = '#e8c9a0';
    ctx.font = 'italic 18px Georgia, serif';
    wrapTextCentered(WIN_SUBTITLE, 640, y + 118, w - 90, 24);
    const pulse = 0.6 + 0.4 * Math.sin(state.time * 2);
    ctx.fillStyle = `rgba(247,236,210,${pulse.toFixed(3)})`;
    ctx.font = `16px ${UI_FONT}`;
    ctx.fillText('Click or press R to play again', 640, y + 172);
  }

  function wrapTextCentered(text, cx, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, cx, cy);
        line = word;
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    ctx.fillText(line, cx, cy);
  }

  function drawScene(state) {
    drawWall(state);
    drawWindow(state);
    drawFloor(state);
    drawPortrait(state);
    drawTableAndMusicBox(state);
    drawChest(state);
    drawClock(state);
    drawApprentice(state);
    drawCat(state);
    drawDust(state);
    drawMusicNotes(state);
  }

  function draw(state, screen) {
    const { width, height, ratio } = fitCanvas();
    const scale = Math.min(width / FIELD.width, height / FIELD.height);
    const ox = (width - FIELD.width * scale) / 2;
    const oy = (height - FIELD.height * scale) / 2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#14100a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * ox, ratio * oy);

    drawScene(state);
    drawHotspotTags(state);
    drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_TITLE) drawTitle(state);
    else if (screen === SCREEN_WIN) drawWin(state);

    // Hover tooltip: the name of whatever the cursor rests on — hotspots and
    // characters alike — on a dark pill so it stays readable over the floor.
    if (state.hover && (state.hoverKind === 'hotspot' || state.hoverKind === 'character') && state.screen === SCREEN_PLAY) {
      const target = state.hoverKind === 'hotspot' ? HOTSPOTS[state.hover] : CHARACTERS[state.hover];
      const text = state.hoverKind === 'hotspot' ? target.name : target.label;
      ctx.font = `italic 14px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(text).width;
      ctx.fillStyle = 'rgba(46,31,18,0.85)';
      roundRect(640 - tw / 2 - 12, 601, tw + 24, 22, 11);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText(text, 640, 612);
    }
    void INVENTORY_LABEL_Y;
  }

  return { draw };
}
