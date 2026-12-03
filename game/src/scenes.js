// Scene painters for NEBULA WATCH. Each level paints one cosmic scene twice,
// side by side: panel A and panel B are identical except for the 7
// differences the level defines. The base is painted from the level's fixed
// seed, so the two panels match exactly; each difference draws its own
// variant per side (a detail present, missing, moved or recoloured).
//
// Panel-local coordinates are 600 x 560. Painters take the panel origin and
// size and scale everything, so the same code paints at any size.

import { mulberry32, range } from './random.js';

export const PANEL_W = 600;
export const PANEL_H = 560;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function disc(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function starField(ctx, rng, x0, y0, w, h, n) {
  for (let i = 0; i < n; i += 1) {
    const x = x0 + rng() * w;
    const y = y0 + rng() * h;
    const r = 0.6 + rng() * 1.6;
    ctx.globalAlpha = 0.35 + rng() * 0.65;
    disc(ctx, x, y, r, '#ffffff');
  }
  ctx.globalAlpha = 1;
}

function nebulaBlob(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

// ---- Level 1: Observatory Deck -----------------------------------------
// Differences (panel-local x, y, radius):
//  1 planet ring (390,150)  2 eyepiece light (150,380)  3 chart X (105,145)
//  4 plant leaves (520,440) 5 console lights (440,415) 6 lamp glow (480,110)
//  7 dish angle (180,300)
export function paintObservatory(ctx, ox, oy, w, h, side) {
  const s = w / PANEL_W;
  const rng = mulberry32(11);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);

  // wall + floor
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#1a1033');
  wall.addColorStop(1, '#241a4a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 600, 560);
  ctx.fillStyle = '#120b26';
  ctx.fillRect(0, 470, 600, 90);
  ctx.strokeStyle = 'rgba(140,120,220,0.25)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 600; x += 75) {
    ctx.beginPath();
    ctx.moveTo(x, 470);
    ctx.lineTo(x, 560);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 515);
  ctx.lineTo(600, 515);
  ctx.stroke();

  // big round window with nebula sky
  ctx.save();
  ctx.beginPath();
  ctx.arc(300, 210, 150, 0, Math.PI * 2);
  ctx.clip();
  const sky = ctx.createLinearGradient(0, 60, 0, 360);
  sky.addColorStop(0, '#0b1030');
  sky.addColorStop(1, '#2a1a5e');
  ctx.fillStyle = sky;
  ctx.fillRect(150, 60, 300, 300);
  nebulaBlob(ctx, 250, 160, 90, 'rgba(64,224,208,0.55)');
  nebulaBlob(ctx, 360, 260, 80, 'rgba(255,110,199,0.5)');
  nebulaBlob(ctx, 200, 290, 60, 'rgba(150,120,255,0.5)');
  starField(ctx, rng, 150, 60, 300, 300, 70);
  // ringed planet (ring only in A)
  disc(ctx, 390, 150, 34, '#e8b34b');
  ctx.fillStyle = 'rgba(232,179,75,0.35)';
  ctx.fillRect(356, 132, 68, 10);
  if (side === 'A') {
    ctx.strokeStyle = '#f5d78e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(390, 150, 56, 14, -0.35, 0, Math.PI * 2);
    ctx.stroke();
  }
  // satellite dish outside, low in the window
  ctx.strokeStyle = '#8f86b8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(180, 340);
  ctx.lineTo(side === 'A' ? 168 : 196, 300);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(180, 300, 22, Math.PI * 0.15, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
  // window frame
  ctx.strokeStyle = '#6f63a8';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(300, 210, 150, 0, Math.PI * 2);
  ctx.stroke();

  // star chart poster (red X only in A)
  ctx.fillStyle = '#0e2a3a';
  rr(ctx, 60, 90, 90, 110, 8);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  rr(ctx, 60, 90, 90, 110, 8);
  ctx.stroke();
  const crng = mulberry32(99);
  starField(ctx, crng, 68, 98, 74, 94, 12);
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(72, 180);
  ctx.lineTo(138, 112);
  ctx.stroke();
  if (side === 'A') {
    ctx.strokeStyle = '#ff5a5a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(96, 136);
    ctx.lineTo(114, 154);
    ctx.moveTo(114, 136);
    ctx.lineTo(96, 154);
    ctx.stroke();
  }

  // hanging lamp (warm glow only in A)
  ctx.strokeStyle = '#3a2f5e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(480, 0);
  ctx.lineTo(480, 78);
  ctx.stroke();
  ctx.fillStyle = '#2a2140';
  ctx.beginPath();
  ctx.moveTo(452, 108);
  ctx.lineTo(508, 108);
  ctx.lineTo(492, 76);
  ctx.lineTo(468, 76);
  ctx.closePath();
  ctx.fill();
  if (side === 'A') {
    glow(ctx, 480, 112, 46, 'rgba(255,200,110,0.85)', 0.8);
    disc(ctx, 480, 110, 12, '#ffd88a');
  } else {
    disc(ctx, 480, 110, 12, '#4a3f66');
  }

  // telescope on a tripod (eyepiece light green in A, red in B)
  ctx.strokeStyle = '#5b4d8a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(150, 380);
  ctx.lineTo(110, 470);
  ctx.moveTo(150, 380);
  ctx.lineTo(190, 470);
  ctx.moveTo(150, 380);
  ctx.lineTo(150, 470);
  ctx.stroke();
  ctx.save();
  ctx.translate(190, 310);
  ctx.rotate(-0.6);
  ctx.fillStyle = '#3d3466';
  rr(ctx, -16, -95, 32, 190, 12);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-16, -60, 32, 10);
  ctx.fillRect(-16, 10, 32, 10);
  ctx.restore();
  disc(ctx, 150, 380, 9, side === 'A' ? '#39d98a' : '#ff5a5a');
  if (side === 'A') glow(ctx, 150, 380, 26, 'rgba(57,217,138,0.7)', 0.7);

  // console desk (4 lights in A, 3 in B)
  ctx.fillStyle = '#1c1436';
  rr(ctx, 360, 400, 200, 90, 10);
  ctx.fill();
  ctx.strokeStyle = '#6f63a8';
  ctx.lineWidth = 3;
  rr(ctx, 360, 400, 200, 90, 10);
  ctx.stroke();
  ctx.fillStyle = '#0a2e2a';
  rr(ctx, 376, 414, 84, 52, 6);
  ctx.fill();
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(382, 448);
  for (let x = 382; x <= 454; x += 9) {
    ctx.lineTo(x, 448 - Math.abs(Math.sin(x * 0.35)) * 22);
  }
  ctx.stroke();
  const lights = side === 'A' ? 4 : 3;
  for (let i = 0; i < lights; i += 1) {
    disc(ctx, 486 + i * 20, 424, 7, ['#39d98a', '#ffd166', '#2dd4bf', '#ff7ab8'][i]);
  }
  ctx.fillStyle = '#8f86b8';
  ctx.fillRect(480, 452, 64, 6);

  // potted plant (3 leaves in A, 2 in B)
  ctx.fillStyle = '#b3543f';
  ctx.beginPath();
  ctx.moveTo(500, 470);
  ctx.lineTo(540, 470);
  ctx.lineTo(534, 500);
  ctx.lineTo(506, 500);
  ctx.closePath();
  ctx.fill();
  const leaves = side === 'A' ? 3 : 2;
  ctx.strokeStyle = '#39d98a';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < leaves; i += 1) {
    const lx = 512 + i * 10;
    ctx.beginPath();
    ctx.moveTo(520, 470);
    ctx.quadraticCurveTo(lx - 8, 440, lx, 418);
    ctx.stroke();
  }

  ctx.restore();
}

// ---- Level 3: Deep-Space Array -----------------------------------------
// Differences:
//  1 comet tail (150,115)  2 solar panel tilt (520,300)
//  3 tower beacon (60,190)  4 asteroid (500,130)  5 middle dish (300,380)
//  6 cable sag (225,250)  7 bright star (300,90)
export function paintDeepArray(ctx, ox, oy, w, h, side) {
  const s = w / PANEL_W;
  const rng = mulberry32(37);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);

  // night sky + ridge
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  sky.addColorStop(0, '#0d1030');
  sky.addColorStop(1, '#1a1445');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 600, 560);
  nebulaBlob(ctx, 180, 120, 110, 'rgba(64,224,208,0.4)');
  nebulaBlob(ctx, 460, 90, 90, 'rgba(255,110,199,0.35)');
  starField(ctx, rng, 0, 0, 600, 440, 90);
  // bright 4-point star only in A
  if (side === 'A') {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(300, 72);
    ctx.lineTo(305, 86);
    ctx.lineTo(318, 90);
    ctx.lineTo(305, 94);
    ctx.lineTo(300, 108);
    ctx.lineTo(295, 94);
    ctx.lineTo(282, 90);
    ctx.lineTo(295, 86);
    ctx.closePath();
    ctx.fill();
    glow(ctx, 300, 90, 30, 'rgba(255,255,255,0.8)', 0.6);
  }
  // comet (tail only in A)
  disc(ctx, 120, 110, 16, '#eaf6ff');
  if (side === 'A') {
    const tail = ctx.createLinearGradient(120, 110, 210, 170);
    tail.addColorStop(0, 'rgba(234,246,255,0.8)');
    tail.addColorStop(1, 'rgba(234,246,255,0)');
    ctx.fillStyle = tail;
    ctx.beginPath();
    ctx.moveTo(120, 110);
    ctx.lineTo(210, 150);
    ctx.lineTo(214, 176);
    ctx.closePath();
    ctx.fill();
  }
  // asteroid only in A
  if (side === 'A') {
    ctx.fillStyle = '#6b6486';
    ctx.beginPath();
    ctx.arc(500, 130, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a4468';
    disc(ctx, 492, 124, 6, '#4a4468');
    disc(ctx, 508, 138, 5, '#4a4468');
  }
  // ridge ground
  ctx.fillStyle = '#0f0b22';
  ctx.beginPath();
  ctx.moveTo(0, 440);
  ctx.quadraticCurveTo(150, 420, 300, 440);
  ctx.quadraticCurveTo(450, 460, 600, 438);
  ctx.lineTo(600, 560);
  ctx.lineTo(0, 560);
  ctx.closePath();
  ctx.fill();

  // control tower (beacon red in A, green in B)
  ctx.fillStyle = '#2a2547';
  ctx.fillRect(44, 220, 34, 220);
  ctx.fillStyle = '#3d3466';
  ctx.fillRect(36, 200, 50, 24);
  ctx.strokeStyle = '#8f86b8';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 200, 50, 24);
  disc(ctx, 60, 190, 9, side === 'A' ? '#ff5a5a' : '#39d98a');
  glow(ctx, 60, 190, 26, side === 'A' ? 'rgba(255,90,90,0.7)' : 'rgba(57,217,138,0.7)', 0.7);
  ctx.fillStyle = '#ffd166';
  ctx.fillRect(52, 260, 18, 14);
  ctx.fillRect(52, 300, 18, 14);

  // dishes (middle dish missing in B)
  const dishes = side === 'A' ? [120, 300, 480] : [120, 480];
  dishes.forEach((dx) => {
    ctx.strokeStyle = '#8f86b8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(dx, 440);
    ctx.lineTo(dx, 392);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(dx, 380, 30, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(dx - 26, 366);
    ctx.lineTo(dx + 26, 366);
    ctx.stroke();
  });

  // solar panel (tilted in A, flat in B)
  ctx.save();
  ctx.translate(520, 300);
  if (side === 'A') ctx.rotate(-0.28);
  ctx.fillStyle = '#1d4e6e';
  ctx.fillRect(-34, -16, 68, 32);
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 2;
  ctx.strokeRect(-34, -16, 68, 32);
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(0, 16);
  ctx.moveTo(-34, 0);
  ctx.lineTo(34, 0);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#5b4d8a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(520, 316);
  ctx.lineTo(520, 440);
  ctx.stroke();

  // cable from tower to the dish field (sagging in A, straight in B)
  ctx.strokeStyle = '#6f63a8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(78, 240);
  if (side === 'A') ctx.quadraticCurveTo(180, 300, 300, 250);
  else ctx.lineTo(300, 250);
  ctx.stroke();

  ctx.restore();
}

// ---- Level catalogue ----------------------------------------------------
// x, y are panel-local coordinates of each difference; r is the click radius.
export const LEVELS = [
  {
    name: 'Observatory Deck',
    seed: 11,
    seconds: 120,
    paint: paintObservatory,
    diffs: [
      { x: 390, y: 150, r: 42, label: 'planet ring' },
      { x: 150, y: 380, r: 20, label: 'eyepiece light' },
      { x: 105, y: 145, r: 22, label: 'chart mark' },
      { x: 520, y: 440, r: 28, label: 'plant leaves' },
      { x: 440, y: 415, r: 32, label: 'console lights' },
      { x: 480, y: 110, r: 28, label: 'lamp glow' },
      { x: 180, y: 300, r: 28, label: 'dish angle' },
    ],
  },
  {
    name: 'Lunar Dock',
    seed: 23,
    seconds: 120,
    paint: paintLunarDock,
    diffs: [
      { x: 185, y: 95, r: 18, label: 'small moon' },
      { x: 180, y: 445, r: 32, label: 'rover wheels' },
      { x: 355, y: 330, r: 26, label: 'top crate' },
      { x: 485, y: 100, r: 18, label: 'airlock light' },
      { x: 540, y: 190, r: 20, label: 'mast flag' },
      { x: 300, y: 40, r: 18, label: 'valve handle' },
      { x: 380, y: 430, r: 24, label: 'robot claw' },
    ],
  },
  {
    name: 'Deep-Space Array',
    seed: 37,
    seconds: 120,
    paint: paintDeepArray,
    diffs: [
      { x: 150, y: 115, r: 32, label: 'comet tail' },
      { x: 520, y: 300, r: 30, label: 'solar panel' },
      { x: 60, y: 190, r: 18, label: 'tower beacon' },
      { x: 500, y: 130, r: 26, label: 'asteroid' },
      { x: 300, y: 380, r: 32, label: 'middle dish' },
      { x: 225, y: 250, r: 32, label: 'cable sag' },
      { x: 300, y: 90, r: 20, label: 'bright star' },
    ],
  },
];

// ---- Level 2: Lunar Dock -----------------------------------------------
// Differences:
//  1 small moon by Earth (185,95)  2 rover wheels (180,445)
//  3 top crate (355,330)  4 airlock light (485,100)  5 mast flag (540,190)
//  6 pipe valve (300,40)  7 robot claw (380,430)
export function paintLunarDock(ctx, ox, oy, w, h, side) {
  const s = w / PANEL_W;
  const rng = mulberry32(23);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(s, s);

  // walls + floor
  const wall = ctx.createLinearGradient(0, 0, 0, 560);
  wall.addColorStop(0, '#232038');
  wall.addColorStop(1, '#171423');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 600, 560);
  ctx.fillStyle = '#100d1c';
  ctx.fillRect(0, 470, 600, 90);
  ctx.strokeStyle = 'rgba(255,209,102,0.5)';
  ctx.lineWidth = 3;
  ctx.setLineDash([26, 18]);
  ctx.beginPath();
  ctx.moveTo(0, 520);
  ctx.lineTo(600, 520);
  ctx.stroke();
  ctx.setLineDash([]);

  // pipes along the top (valve handle red in A, blue in B)
  ctx.strokeStyle = '#4a4468';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(0, 32);
  ctx.lineTo(600, 32);
  ctx.stroke();
  ctx.strokeStyle = '#6f63a8';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.lineTo(600, 48);
  ctx.stroke();
  ctx.fillStyle = side === 'A' ? '#ff5a5a' : '#4f8ef7';
  ctx.beginPath();
  ctx.arc(300, 40, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#d9d4f5';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(300, 40);
  ctx.lineTo(300, 22);
  ctx.stroke();

  // square window with Earth (small moon beside it only in A)
  ctx.fillStyle = '#050914';
  ctx.fillRect(60, 60, 200, 150);
  ctx.strokeStyle = '#6f63a8';
  ctx.lineWidth = 8;
  ctx.strokeRect(60, 60, 200, 150);
  starField(ctx, rng, 64, 64, 192, 142, 26);
  disc(ctx, 140, 120, 34, '#3f8ef7');
  ctx.fillStyle = '#39d98a';
  ctx.beginPath();
  ctx.arc(128, 112, 12, 0, Math.PI * 2);
  ctx.arc(152, 132, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fillRect(112, 96, 56, 10);
  if (side === 'A') disc(ctx, 185, 95, 10, '#cfc8e8');

  // airlock door (light green in A, amber in B)
  ctx.fillStyle = '#2a2547';
  rr(ctx, 430, 120, 110, 220, 12);
  ctx.fill();
  ctx.strokeStyle = '#8f86b8';
  ctx.lineWidth = 4;
  rr(ctx, 430, 120, 110, 220, 12);
  ctx.stroke();
  disc(ctx, 485, 210, 26, '#0e2a3a');
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(485, 210, 26, 0, Math.PI * 2);
  ctx.stroke();
  disc(ctx, 485, 100, 9, side === 'A' ? '#39d98a' : '#ffb020');
  if (side === 'A') glow(ctx, 485, 100, 24, 'rgba(57,217,138,0.7)', 0.7);
  ctx.fillStyle = '#8f86b8';
  ctx.fillRect(470, 250, 30, 8);

  // antenna mast (flag only in A)
  ctx.strokeStyle = '#5b4d8a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(540, 360);
  ctx.lineTo(540, 190);
  ctx.stroke();
  disc(ctx, 540, 188, 6, '#d9a441');
  if (side === 'A') {
    ctx.fillStyle = '#ff7ab8';
    ctx.beginPath();
    ctx.moveTo(540, 190);
    ctx.lineTo(568, 198);
    ctx.lineTo(540, 206);
    ctx.closePath();
    ctx.fill();
  }

  // rover (3 wheels in A, 2 in B)
  ctx.fillStyle = '#c98a2e';
  rr(ctx, 90, 380, 180, 60, 12);
  ctx.fill();
  ctx.fillStyle = '#8f86b8';
  rr(ctx, 110, 392, 60, 26, 6);
  ctx.fill();
  ctx.fillStyle = '#2a2547';
  ctx.fillRect(200, 396, 52, 18);
  const wheels = side === 'A' ? [120, 180, 240] : [120, 220];
  ctx.fillStyle = '#14101f';
  wheels.forEach((wx) => disc(ctx, wx, 448, 16, '#14101f'));
  ctx.fillStyle = '#6f63a8';
  wheels.forEach((wx) => disc(ctx, wx, 448, 6, '#6f63a8'));

  // crates (top crate only in A)
  ctx.fillStyle = '#7a5a2e';
  ctx.fillRect(330, 420, 56, 50);
  ctx.fillRect(392, 420, 56, 50);
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 3;
  ctx.strokeRect(330, 420, 56, 50);
  ctx.strokeRect(392, 420, 56, 50);
  ctx.beginPath();
  ctx.moveTo(330, 420);
  ctx.lineTo(386, 470);
  ctx.moveTo(386, 420);
  ctx.lineTo(330, 470);
  ctx.stroke();
  if (side === 'A') {
    ctx.fillStyle = '#7a5a2e';
    ctx.fillRect(358, 366, 56, 50);
    ctx.strokeStyle = '#d9a441';
    ctx.strokeRect(358, 366, 56, 50);
  }

  // robot arm (claw open in A, closed in B)
  ctx.strokeStyle = '#8f86b8';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(300, 480);
  ctx.lineTo(340, 452);
  ctx.lineTo(380, 430);
  ctx.stroke();
  ctx.fillStyle = '#2a2547';
  disc(ctx, 300, 480, 14, '#2a2547');
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 6;
  if (side === 'A') {
    ctx.beginPath();
    ctx.moveTo(380, 430);
    ctx.lineTo(396, 416);
    ctx.moveTo(380, 430);
    ctx.lineTo(396, 444);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(380, 430);
    ctx.lineTo(394, 424);
    ctx.moveTo(380, 430);
    ctx.lineTo(394, 436);
    ctx.stroke();
  }

  ctx.restore();
}
