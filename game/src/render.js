// Canvas rendering for Sunnypatch Garden: grass, pond, four soil beds and the
// plants at every stage, plus the gardener holding the watering can.
import { CROPS } from './crops.js';
import { plotStage } from './state.js';

export const CANVAS_W = 880;
export const CANVAS_H = 640;
const BED_X = 36;
const BED_W = 660;
const BED_Y = 84;
const BED_H = 108;
const BED_GAP = 14;
const PLOT_W = 100;
const PLOT_GAP = 8;
const POND = { x: 724, y: 84, w: 120, h: 150 };
const GARDENER = { x: 780, y: 470 };

/** Plot rectangles, in the same order as state.plots. */
export function plotRects() {
  const rects = [];
  for (let bed = 0; bed < 4; bed += 1) {
    for (let col = 0; col < 6; col += 1) {
      rects.push({
        x: BED_X + 6 + col * (PLOT_W + PLOT_GAP),
        y: BED_Y + bed * (BED_H + BED_GAP) + 6,
        w: PLOT_W,
        h: BED_H - 12,
      });
    }
  }
  return rects;
}

export function plotAtPoint(px, py) {
  const rects = plotRects();
  for (let i = 0; i < rects.length; i += 1) {
    const r = rects[i];
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return i;
  }
  return -1;
}

export function pondAtPoint(px, py) {
  return px >= POND.x && px <= POND.x + POND.w && py >= POND.y && py <= POND.y + POND.h;
}

export function renderGarden(ctx, state, hover) {
  drawGrass(ctx);
  drawPond(ctx, state);
  drawBeds(ctx, state, hover);
  drawGardener(ctx, state);
  drawLabels(ctx, state);
}

function drawGrass(ctx) {
  ctx.fillStyle = '#79b34a';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // Mown stripes and scattered flowers keep the lawn alive without stealing focus.
  ctx.fillStyle = '#6fa843';
  for (let i = 0; i < 4; i += 1) ctx.fillRect(0, i * 160 + 40, CANVAS_W, 80);
  ctx.fillStyle = '#ffffff';
  const flowers = [[60, 30], [420, 22], [700, 30], [30, 600], [470, 612], [830, 600]];
  for (const [x, y] of flowers) {
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
  }
}

function drawPond(ctx, state) {
  ctx.fillStyle = '#7c5a2e';
  roundRect(ctx, POND.x - 6, POND.y - 6, POND.w + 12, POND.h + 12, 18);
  ctx.fill();
  ctx.fillStyle = '#5aa7d9';
  roundRect(ctx, POND.x, POND.y, POND.w, POND.h, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(POND.x + 42, POND.y + 48, 22, 0.3, 2.4); ctx.stroke();
  ctx.beginPath(); ctx.arc(POND.x + 78, POND.y + 100, 16, 0.5, 2.8); ctx.stroke();
  ctx.fillStyle = '#2f5d3a';
  ctx.font = 'bold 15px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('💧 Pond', POND.x + POND.w / 2, POND.y + POND.h - 10);
  ctx.fillStyle = '#ffffff';
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillText('click to refill', POND.x + POND.w / 2, POND.y + POND.h + 16);
}

function drawBeds(ctx, state, hover) {
  const rects = plotRects();
  for (let bed = 0; bed < 4; bed += 1) {
    const y = BED_Y + bed * (BED_H + BED_GAP);
    ctx.fillStyle = '#8a6d3b';
    roundRect(ctx, BED_X, y, BED_W, BED_H, 12);
    ctx.fill();
  }
  state.plots.forEach((plot, i) => {
    const r = rects[i];
    const stage = plotStage(state, plot);
    ctx.fillStyle = plot.watered ? '#5d4126' : '#7a5230';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 2;
    for (let f = 1; f < 4; f += 1) {
      ctx.beginPath();
      ctx.moveTo(r.x + 8, r.y + (f * r.h) / 4);
      ctx.lineTo(r.x + r.w - 8, r.y + (f * r.h) / 4);
      ctx.stroke();
    }
    if (hover === i) {
      ctx.strokeStyle = '#ffd94d';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 4, 10);
      ctx.stroke();
    }
    if (stage >= 0) drawPlant(ctx, r, CROPS[plot.crop], stage, plot.watered);
    if (plot.watered && stage >= 0) {
      ctx.fillStyle = '#7cc4f5';
      ctx.font = '14px Trebuchet MS, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('💧', r.x + r.w - 4, r.y + 18);
    }
  });
}

function drawPlant(ctx, r, crop, stage, watered) {
  const cx = r.x + r.w / 2;
  const base = r.y + r.h - 10;
  ctx.textAlign = 'center';
  if (stage === 0) {
    ctx.fillStyle = '#3a2c17';
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath(); ctx.arc(cx + dx, base - 4, 3, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#e8dcb0';
    ctx.font = '11px Trebuchet MS, sans-serif';
    ctx.fillText(crop.name, cx, r.y + 14);
    return;
  }
  if (stage === 1) {
    // Sprout: two small leaves.
    drawLeaf(ctx, cx - 7, base - 8, -0.7, 10, '#6fbf5a');
    drawLeaf(ctx, cx + 7, base - 8, 0.7, 10, '#7dc383');
    ctx.strokeStyle = '#4a7c2f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 12); ctx.stroke();
  } else if (stage === 2) {
    // Growing bush: stem and broad leaves.
    ctx.strokeStyle = '#3f7a2c'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 30); ctx.stroke();
    drawLeaf(ctx, cx - 14, base - 18, -0.9, 18, '#5da84e');
    drawLeaf(ctx, cx + 14, base - 18, 0.9, 18, '#6fbf5a');
    drawLeaf(ctx, cx - 8, base - 30, -0.5, 14, '#7dc383');
    drawLeaf(ctx, cx + 8, base - 30, 0.5, 14, '#7dc383');
  } else {
    // Mature: full plant, fruit, and a golden glow so ripe crops shout.
    ctx.strokeStyle = '#ffd94d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, base - 26, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#3f7a2c'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(cx, base); ctx.lineTo(cx, base - 38); ctx.stroke();
    drawLeaf(ctx, cx - 18, base - 22, -0.9, 20, '#5da84e');
    drawLeaf(ctx, cx + 18, base - 22, 0.9, 20, '#6fbf5a');
    drawLeaf(ctx, cx, base - 40, 0, 16, '#7dc383');
    ctx.fillStyle = crop.fruitColor;
    const fruits = [[-14, -30], [12, -34], [0, -20]];
    for (const [dx, dy] of fruits) {
      ctx.beginPath(); ctx.arc(cx + dx, base + dy, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.arc(cx + dx - 2, base + dy - 2, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.fruitColor;
    }
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 12px Trebuchet MS, sans-serif';
    ctx.fillText('★ RIPE!', cx, r.y + r.h - 6);
  }
  ctx.fillStyle = '#efe3bb';
  ctx.font = '12px Trebuchet MS, sans-serif';
  ctx.fillText(crop.name, cx, r.y + 14);
}

function drawLeaf(ctx, x, y, angle, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 2.4, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGardener(ctx, state) {
  const { x, y } = GARDENER;
  // The gardener stands by the beds, watering can in hand — the tool you hold.
  ctx.fillStyle = '#8a6d3b';
  ctx.beginPath(); ctx.ellipse(x, y + 62, 34, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Body: overalls.
  ctx.fillStyle = '#4a7c9e';
  roundRect(ctx, x - 16, y, 32, 46, 10);
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(x, y - 14, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e0a92e';
  ctx.beginPath(); ctx.ellipse(x, y - 24, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 12, y - 34, 24, 12);
  // Eyes.
  ctx.fillStyle = '#2b2b2b';
  ctx.beginPath(); ctx.arc(x - 5, y - 15, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, y - 15, 1.8, 0, Math.PI * 2); ctx.fill();
  // Watering can in hand, tipped when it is the active tool.
  const tipped = state.tool === 'can';
  ctx.save();
  ctx.translate(x + 26, y + 22);
  ctx.rotate(tipped ? -0.5 : -0.1);
  ctx.fillStyle = '#5b8fd9';
  roundRect(ctx, -12, -10, 26, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#4a7ec2';
  ctx.fillRect(12, -16, 16, 5);
  ctx.beginPath(); ctx.arc(30, -13, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a7ec2'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(-14, 0, 10, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
  ctx.restore();
  if (tipped) {
    // Droplets falling from the spout.
    ctx.fillStyle = '#7cc4f5';
    for (const [dx, dy] of [[34, 6], [40, 16], [30, 22]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.fillStyle = '#2f5d3a';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  const toolName = state.tool === 'can' ? 'Watering can in hand 💧'
    : state.tool === 'shovel' ? 'Shovel in hand 🪓'
    : state.tool === 'harvest' ? 'Basket in hand 🧺'
    : `${CROPS[state.selectedCrop].emoji} ${CROPS[state.selectedCrop].name} seeds in hand`;
  ctx.fillText(toolName, x, y + 82);
}

function drawLabels(ctx, state) {
  ctx.fillStyle = '#2f5d3a';
  ctx.font = 'bold 17px Trebuchet MS, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌿 The Patch — 4 beds, 24 plots', 36, 34);
  ctx.fillStyle = '#5c4a26';
  ctx.font = '13px Trebuchet MS, sans-serif';
  ctx.fillText('Click a plot to plant, water or harvest — the tool below decides what happens.', 36, 56);
  ctx.textAlign = 'right';
  ctx.fillText('Sunnypatch Garden', CANVAS_W - 24, CANVAS_H - 14);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
