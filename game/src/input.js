// Mouse and keyboard input for Sunnypatch Garden. One click does the job:
// the selected tool decides what a click on a plot means.
import { plotAtPoint, pondAtPoint } from './render.js';
import { CROPS, CROP_ORDER } from './crops.js';
import { plantSeed, waterPlot, harvestPlot, clearPlot, refillCan, endDay } from './state.js';

export function bindInput(canvas, state, onChange) {
  let hover = -1;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const { x, y } = canvasPoint(event);
    const next = plotAtPoint(x, y);
    if (next !== hover) {
      hover = next;
      onChange();
    }
  });
  canvas.addEventListener('mouseleave', () => {
    hover = -1;
    onChange();
  });
  canvas.addEventListener('click', (event) => {
    const { x, y } = canvasPoint(event);
    if (pondAtPoint(x, y)) {
      refillCan(state);
      onChange();
      return;
    }
    const index = plotAtPoint(x, y);
    if (index < 0) return;
    const plot = state.plots[index];
    if (state.tool === 'can') waterPlot(state, plot);
    else if (state.tool === 'harvest') harvestPlot(state, plot);
    else if (state.tool === 'shovel') clearPlot(state, plot);
    else plantSeed(state, plot);
    onChange();
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '5') {
      const cropId = CROP_ORDER[Number(key) - 1];
      state.selectedCrop = cropId;
      state.tool = cropId;
      state.message = `${CROPS[cropId].emoji} ${CROPS[cropId].name} seeds selected. Click an empty plot to plant.`;
    } else if (key === 'w') {
      state.tool = 'can';
      state.message = '💧 Watering can selected. Click a planted plot to water it.';
    } else if (key === 'h') {
      state.tool = 'harvest';
      state.message = '🧺 Harvest basket selected. Click a glowing ripe crop to pick it.';
    } else if (key === 'x') {
      state.tool = 'shovel';
      state.message = '🪓 Shovel selected. Click a plot to clear it.';
    } else if (key === 'r') {
      refillCan(state);
    } else if (key === ' ') {
      event.preventDefault();
      endDay(state);
    } else {
      return;
    }
    onChange();
  });

  return { getHover: () => hover };
}
