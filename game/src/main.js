// Boot and game loop for NEBULA WATCH. The canvas is a fixed 1280 x 720
// stage scaled to the window. The URL query stages the game for
// screenshots: ?shot=start shows the title, ?shot=play&found=3 opens level
// 1 with three differences already marked, ?shot=play2 opens level 2 with
// two marked, ?shot=win shows the win screen. In staged mode the clock is
// frozen so every render is identical.

import { newGame, startLevel, clickSpot, useHint, nextLevel, tick } from './levels.js';
import { render } from './render.js';
import { stagePoint, panelAt, buttonAt } from './input.js';
import { soundFound, soundWrong, soundHint, soundLevel, soundWin, toggleMute } from './audio.js';
import { LEVELS } from './scenes.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const game = newGame();

function announce(msg) {
  if (statusEl) statusEl.textContent = msg;
}

function fitCanvas() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  canvas.style.width = `${Math.floor(1280 * scale)}px`;
  canvas.style.height = `${Math.floor(720 * scale)}px`;
}

function applyShot() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  if (!shot) return;
  game.shot = shot;
  if (shot === 'start') {
    game.screen = 'title';
  } else if (shot === 'play') {
    const n = Number(q.get('found') || '3');
    startLevel(game, 0, [0, 1, 2].slice(0, n));
    game.timeLeft = 107;
    game.score = n * 100;
    game.message = 'Found: planet ring';
    game.messageAt = Date.now();
  } else if (shot === 'play2') {
    const n = Number(q.get('found') || '2');
    startLevel(game, 1, [0, 3].slice(0, n));
    game.timeLeft = 88;
    game.score = 700 + n * 100;
    game.message = 'Found: small moon';
    game.messageAt = Date.now();
  } else if (shot === 'win') {
    game.screen = 'win';
    game.score = 2450;
    game.totalFound = 21;
    game.levelIndex = 2;
    game.found = new Set(LEVELS[2].diffs.map((_, i) => i));
  }
  // staged shots freeze the clock: the frame must not change between runs
  game.shotFrozen = true;
}

function onPointer(clientX, clientY) {
  const p = stagePoint(canvas, clientX, clientY);
  const btn = buttonAt(p.x, p.y);
  if (btn === 'hint' && game.screen === 'play') {
    const hit = useHint(game);
    if (hit >= 0) soundHint();
    return;
  }
  if (btn === 'mute') {
    game.muted = toggleMute();
    return;
  }
  if (game.screen === 'title') {
    if (btn === 'play') {
      startLevel(game, 0);
      soundLevel();
    } else if (btn === 'level1') startLevel(game, 0);
    else if (btn === 'level2') startLevel(game, 1);
    else if (btn === 'level3') startLevel(game, 2);
    return;
  }
  if (game.screen === 'levelDone' && btn === 'next') {
    const more = nextLevel(game);
    if (more) soundLevel();
    else soundWin();
    return;
  }
  if ((game.screen === 'win' || game.screen === 'gameOver') && btn === 'again') {
    if (game.screen === 'win') {
      Object.assign(game, newGame());
      startLevel(game, 0);
    } else {
      startLevel(game, game.levelIndex);
    }
    soundLevel();
    return;
  }
  if (game.screen !== 'play') return;
  const hit = panelAt(p.x, p.y);
  if (!hit) return;
  const before = game.found.size;
  const result = clickSpot(game, hit.x, hit.y);
  if (result === 'found') {
    soundFound();
    if (game.screen === 'levelDone') {
      announce(`Level ${game.levelIndex + 1} complete.`);
    }
  } else if (result === 'wrong') {
    soundWrong();
  }
  if (game.found.size !== before) announce(`${game.found.size} of 7 found.`);
}

canvas.addEventListener('pointerdown', (e) => onPointer(e.clientX, e.clientY));

window.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') {
    if (game.screen === 'play') {
      const hit = useHint(game);
      if (hit >= 0) soundHint();
    }
  } else if (e.key === 'm' || e.key === 'M') {
    game.muted = toggleMute();
  } else if (e.key === 'r' || e.key === 'R') {
    if (game.screen === 'play' || game.screen === 'gameOver') startLevel(game, game.levelIndex);
  } else if (e.key === 'Enter' && game.screen === 'title') {
    startLevel(game, 0);
  }
});

window.addEventListener('resize', fitCanvas);
fitCanvas();
applyShot();
announce('NEBULA WATCH: find 7 differences in each level.');

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (!game.shotFrozen) tick(game, dt);
  render(ctx, game);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
