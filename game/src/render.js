// Rendering for NEBULA WATCH. One fixed 1280 x 720 stage: a HUD bar on
// top, the two panels side by side below it, and a message line at the
// foot. Found differences get a gold ring on BOTH panels, hinted ones an
// amber dashed ring, and the counter always says how many remain.

import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { formatTime, remaining } from './levels.js';
import { PANEL, BUTTONS } from './input.js';

const GOLD = '#ffd166';
const TEAL = '#2dd4bf';
const VIOLET = '#8f86b8';
const INK = '#0d0a1f';

function text(ctx, str, x, y, size, colour, align = 'left', weight = '700') {
  ctx.font = `${weight} ${size}px "Trebuchet MS", "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = colour;
  ctx.fillText(str, x, y);
}

function button(ctx, b, label, enabled = true) {
  ctx.fillStyle = enabled ? '#2a2140' : '#1a1430';
  ctx.strokeStyle = enabled ? GOLD : '#555070';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.stroke();
  text(ctx, label, b.x + b.w / 2, b.y + b.h / 2 + 1, 18, enabled ? GOLD : '#8a84a8', 'center');
}

function drawPanelFrame(ctx, x, y, w, h, tag) {
  ctx.fillStyle = '#14102a';
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);
  ctx.strokeStyle = VIOLET;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 4, y - 4, w + 8, h + 8);
  text(ctx, tag, x, y - 14, 16, VIOLET, 'left', '600');
}

function drawMarkers(ctx, game, level, px, py) {
  const s = PANEL.w / PANEL_W;
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(s, s);
  game.found.forEach((i) => {
    const d = level.diffs[i];
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(d.x - 10, d.y);
    ctx.lineTo(d.x - 2, d.y + 8);
    ctx.lineTo(d.x + 12, d.y - 9);
    ctx.stroke();
  });
  game.hinted.forEach((i) => {
    if (game.found.has(i)) return;
    const d = level.diffs[i];
    ctx.strokeStyle = '#ffb020';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r + 6, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  });
  ctx.restore();
}

function drawHud(ctx, game) {
  ctx.fillStyle = '#171130';
  ctx.fillRect(0, 0, 1280, 64);
  ctx.strokeStyle = '#3a2f5e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 64);
  ctx.lineTo(1280, 64);
  ctx.stroke();
  text(ctx, 'NEBULA WATCH', 24, 33, 26, GOLD);
  const level = LEVELS[game.levelIndex];
  text(ctx, `Level ${game.levelIndex + 1} · ${level.name}`, 280, 33, 18, '#e8e4f8', 'left', '600');
  const low = game.timeLeft <= 30;
  text(ctx, `⏱ ${formatTime(game.timeLeft)}`, 640, 33, 22, low ? '#ff5a5a' : '#e8e4f8', 'center');
  text(ctx, `Score ${game.score}`, 800, 33, 20, '#e8e4f8', 'center', '600');
  const left = remaining(game);
  text(ctx, `${left} remaining`, 920, 33, 20, left === 0 ? '#39d98a' : GOLD, 'center');
  button(ctx, BUTTONS.hint, `Hint (${game.hintsLeft})`, game.hintsLeft > 0 && game.screen === 'play');
  button(ctx, BUTTONS.mute, game.muted ? 'Unmute' : 'Mute');
}

function drawPlay(ctx, game) {
  const level = LEVELS[game.levelIndex];
  drawHud(ctx, game);
  drawPanelFrame(ctx, PANEL.leftX, PANEL.y, PANEL.w, PANEL.h, 'PANEL A');
  drawPanelFrame(ctx, PANEL.rightX, PANEL.y, PANEL.w, PANEL.h, 'PANEL B');
  level.paint(ctx, PANEL.leftX, PANEL.y, PANEL.w, PANEL.h, 'A');
  level.paint(ctx, PANEL.rightX, PANEL.y, PANEL.w, PANEL.h, 'B');
  drawMarkers(ctx, game, level, PANEL.leftX, PANEL.y);
  drawMarkers(ctx, game, level, PANEL.rightX, PANEL.y);
  // message line under the panels
  const fresh = Date.now() - game.messageAt < 2500;
  if (game.message && fresh) {
    text(ctx, game.message, 640, 676, 18, '#c9b8ff', 'center', '600');
  } else {
    text(ctx, 'Click a difference in either picture — it counts in both.', 640, 676, 16, '#8a84a8', 'center', '400');
  }
  // level progress dots
  for (let i = 0; i < LEVELS.length; i += 1) {
    const cx = 600 + i * 28;
    ctx.fillStyle = i < game.levelIndex ? '#39d98a' : i === game.levelIndex ? GOLD : '#3a2f5e';
    ctx.beginPath();
    ctx.arc(cx, 700, 6, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function render(ctx, game) {
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, 1280, 720);
  if (game.screen === 'title') {
    drawTitle(ctx, game);
    return;
  }
  if (game.screen === 'play') {
    drawPlay(ctx, game);
    return;
  }
  // overlays sit on top of the last play frame
  drawPlay(ctx, game);
  ctx.fillStyle = 'rgba(10,6,26,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  if (game.screen === 'levelDone') drawLevelDone(ctx, game);
  else if (game.screen === 'win') drawWin(ctx, game);
  else if (game.screen === 'gameOver') drawGameOver(ctx, game);
}

function starryBack(ctx, seed) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#0d1030');
  g.addColorStop(1, '#241a4a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1280, 720);
  let a = seed;
  for (let i = 0; i < 220; i += 1) {
    a = (a * 16807) % 2147483647;
    const x = (a % 1280);
    a = (a * 16807) % 2147483647;
    const y = (a % 720);
    a = (a * 16807) % 2147483647;
    const r = 0.6 + (a % 100) / 100 * 1.6;
    ctx.globalAlpha = 0.3 + (a % 70) / 100;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const neb = ctx.createRadialGradient(960, 180, 0, 960, 180, 320);
  neb.addColorStop(0, 'rgba(64,224,208,0.25)');
  neb.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb;
  ctx.fillRect(640, 0, 640, 500);
  const neb2 = ctx.createRadialGradient(220, 480, 0, 220, 480, 300);
  neb2.addColorStop(0, 'rgba(255,110,199,0.22)');
  neb2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = neb2;
  ctx.fillRect(0, 180, 520, 540);
}

function drawTitle(ctx, game) {
  starryBack(ctx, 7);
  text(ctx, 'NEBULA WATCH', 640, 150, 72, GOLD, 'center');
  text(ctx, 'Spot the difference among the stars', 640, 210, 26, '#e8e4f8', 'center', '400');
  text(ctx, 'Two pictures of the same place. Seven differences hide between them.', 640, 300, 20, '#c9b8ff', 'center', '400');
  text(ctx, 'Click a difference in either picture. Wrong clicks cost 5 seconds.', 640, 332, 20, '#c9b8ff', 'center', '400');
  text(ctx, 'Hints cost 50 points. Find all 7 before the clock runs out.', 640, 364, 20, '#c9b8ff', 'center', '400');
  text(ctx, '1 · Observatory Deck      2 · Lunar Dock      3 · Deep-Space Array', 640, 420, 18, VIOLET, 'center', '600');
  button(ctx, BUTTONS.level1, 'Level 1');
  button(ctx, BUTTONS.level2, 'Level 2');
  button(ctx, BUTTONS.level3, 'Level 3');
  button(ctx, BUTTONS.play, '▶  Play');
  text(ctx, 'H hint · M mute · R restart level', 640, 640, 16, '#8a84a8', 'center', '400');
}

function drawLevelDone(ctx, game) {
  const level = LEVELS[game.levelIndex];
  text(ctx, 'Level complete!', 640, 220, 56, GOLD, 'center');
  text(ctx, `${level.name} — all 7 differences found`, 640, 280, 22, '#e8e4f8', 'center', '400');
  for (let i = 0; i < 3; i += 1) {
    const cx = 580 + i * 60;
    ctx.fillStyle = i < game.stars ? GOLD : '#3a2f5e';
    ctx.beginPath();
    ctx.moveTo(cx, 320);
    ctx.lineTo(cx + 12, 348);
    ctx.lineTo(cx + 30, 352);
    ctx.lineTo(cx + 16, 372);
    ctx.lineTo(cx + 20, 396);
    ctx.lineTo(cx, 382);
    ctx.lineTo(cx - 20, 396);
    ctx.lineTo(cx - 16, 372);
    ctx.lineTo(cx - 30, 352);
    ctx.lineTo(cx - 12, 348);
    ctx.closePath();
    ctx.fill();
  }
  text(ctx, `Time bonus +${Math.round(game.timeLeft) * 2}  ·  Score ${game.score}`, 640, 450, 22, '#e8e4f8', 'center', '600');
  button(ctx, BUTTONS.next, game.levelIndex + 1 >= LEVELS.length ? 'Finish' : 'Next level →');
}

function drawWin(ctx, game) {
  text(ctx, 'You found them all!', 640, 210, 56, GOLD, 'center');
  text(ctx, 'Every difference across all three stations — sharp eyes, Watcher.', 640, 270, 22, '#e8e4f8', 'center', '400');
  text(ctx, `Final score: ${game.score}`, 640, 340, 30, TEAL, 'center');
  text(ctx, `${game.totalFound} differences found · ${LEVELS.length} levels cleared`, 640, 390, 20, '#c9b8ff', 'center', '400');
  button(ctx, BUTTONS.again, '↻  Play again');
}

function drawGameOver(ctx, game) {
  const level = LEVELS[game.levelIndex];
  text(ctx, "Time's up", 640, 220, 56, '#ff5a5a', 'center');
  text(ctx, `${level.name} — ${remaining(game)} difference${remaining(game) === 1 ? '' : 's'} still hiding`, 640, 280, 22, '#e8e4f8', 'center', '400');
  text(ctx, `Score ${game.score}  ·  ${game.totalFound} found so far`, 640, 330, 20, '#c9b8ff', 'center', '600');
  button(ctx, BUTTONS.again, '↻  Try this level again');
}
