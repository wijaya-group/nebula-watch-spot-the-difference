// Game state and rules for NEBULA WATCH. One state object carries the
// screen, the level, the differences found so far, the score, the hints and
// the countdown. Clicking a difference in EITHER panel marks it in both:
// that is how the game is played, and how its screenshots are read.

import { LEVELS } from './scenes.js';

export const POINTS_FOUND = 100;
export const POINTS_HINT = 50;
export const WRONG_PENALTY_SECONDS = 5;
export const HINTS_PER_LEVEL = 3;

export function newGame() {
  return {
    screen: 'title',
    levelIndex: 0,
    found: new Set(),
    hinted: new Set(),
    score: 0,
    levelScore: 0,
    hintsLeft: HINTS_PER_LEVEL,
    timeLeft: LEVELS[0].seconds,
    wrongAt: 0,
    wrongSide: null,
    message: '',
    messageAt: 0,
    stars: 0,
    totalFound: 0,
    muted: false,
    shot: null,
  };
}

export function levelOf(game) {
  return LEVELS[game.levelIndex];
}

export function remaining(game) {
  return levelOf(game).diffs.length - game.found.size;
}

export function startLevel(game, index, preFound = []) {
  game.levelIndex = index;
  game.screen = 'play';
  game.found = new Set(preFound);
  game.hinted = new Set();
  game.levelScore = 0;
  game.hintsLeft = HINTS_PER_LEVEL;
  game.timeLeft = LEVELS[index].seconds;
  game.message = '';
  game.wrongAt = 0;
}

// A click at panel-local coordinates (x, y) on either panel. Returns
// 'found' | 'already' | 'wrong' and updates the state.
export function clickSpot(game, x, y) {
  if (game.screen !== 'play') return 'idle';
  const level = levelOf(game);
  let hit = -1;
  for (let i = 0; i < level.diffs.length; i += 1) {
    const d = level.diffs[i];
    const dx = x - d.x;
    const dy = y - d.y;
    if (dx * dx + dy * dy <= d.r * d.r) {
      hit = i;
      break;
    }
  }
  if (hit === -1) {
    game.timeLeft = Math.max(0, game.timeLeft - WRONG_PENALTY_SECONDS);
    game.wrongAt = Date.now();
    game.message = `-${WRONG_PENALTY_SECONDS}s — nothing there`;
    game.messageAt = Date.now();
    return 'wrong';
  }
  if (game.found.has(hit)) return 'already';
  game.found.add(hit);
  game.totalFound += 1;
  game.score += POINTS_FOUND;
  game.levelScore += POINTS_FOUND;
  game.message = `Found: ${level.diffs[hit].label}`;
  game.messageAt = Date.now();
  if (game.found.size === level.diffs.length) {
    game.screen = 'levelDone';
    const bonus = Math.round(game.timeLeft) * 2;
    game.score += bonus;
    game.stars = game.timeLeft > 60 ? 3 : game.timeLeft > 30 ? 2 : 1;
  }
  return 'found';
}

// Spend a hint: mark one unfound difference as hinted (ringed in amber).
// Returns the index revealed, or -1 when there is nothing to reveal.
export function useHint(game) {
  if (game.screen !== 'play') return -1;
  if (game.hintsLeft <= 0) return -1;
  const level = levelOf(game);
  for (let i = 0; i < level.diffs.length; i += 1) {
    if (!game.found.has(i) && !game.hinted.has(i)) {
      game.hinted.add(i);
      game.hintsLeft -= 1;
      game.score = Math.max(0, game.score - POINTS_HINT);
      game.message = `Hint: ${level.diffs[i].label}`;
      game.messageAt = Date.now();
      return i;
    }
  }
  return -1;
}

export function nextLevel(game) {
  if (game.levelIndex + 1 >= LEVELS.length) {
    game.screen = 'win';
    return false;
  }
  startLevel(game, game.levelIndex + 1);
  return true;
}

export function tick(game, dtSeconds) {
  if (game.screen !== 'play') return;
  game.timeLeft -= dtSeconds;
  if (game.timeLeft <= 0) {
    game.timeLeft = 0;
    game.screen = 'gameOver';
  }
}

export function formatTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r < 10 ? '0' : ''}${r}`;
}
