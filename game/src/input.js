// Pointer and keyboard input for NEBULA WATCH. The canvas is a fixed
// 1280 x 720 stage scaled to the window, so every pointer position is
// mapped back into stage coordinates before hit-testing. Clicking a
// difference in either panel counts; the HUD buttons live on the canvas.

export const STAGE_W = 1280;
export const STAGE_H = 720;

// Panel geometry on the stage (must match render.js).
export const PANEL = {
  w: 600,
  h: 560,
  y: 88,
  leftX: 24,
  rightX: 656,
};

export function stagePoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * STAGE_W,
    y: ((clientY - rect.top) / rect.height) * STAGE_H,
  };
}

// Which panel (if any) a stage point falls in, and its panel-local point.
export function panelAt(x, y) {
  if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
  if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) {
    return { side: 'A', x: x - PANEL.leftX, y: y - PANEL.y };
  }
  if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) {
    return { side: 'B', x: x - PANEL.rightX, y: y - PANEL.y };
  }
  return null;
}

// HUD buttons, in stage coordinates (must match render.js).
export const BUTTONS = {
  hint: { x: 1030, y: 14, w: 110, h: 40 },
  mute: { x: 1150, y: 14, w: 110, h: 40 },
  next: { x: 540, y: 560, w: 200, h: 56 },
  again: { x: 540, y: 560, w: 200, h: 56 },
  play: { x: 540, y: 545, w: 200, h: 56 },
  level1: { x: 340, y: 470, w: 150, h: 56 },
  level2: { x: 565, y: 470, w: 150, h: 56 },
  level3: { x: 790, y: 470, w: 150, h: 56 },
};

export function buttonAt(x, y) {
  for (const [name, b] of Object.entries(BUTTONS)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return name;
  }
  return null;
}
