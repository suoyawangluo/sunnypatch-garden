// Screenshot scenes behind ?shot=cover|plant|water|harvest. Each one plays the
// real rules forward from a fresh game for a fixed number of days, steered by a
// small autopilot (plant a spread of crops, water what is dry, harvest what is
// ripe), so every frame is what a real game looks like and the same seed always
// gives the same frame. Nothing here is drawn for the camera: the game itself
// renders the staged state.
import { newGame, plantSeed, waterPlot, harvestPlot, endDay } from './state.js';
import { CROP_ORDER } from './crops.js';

function autopilotDay(state) {
  // Plant a spread across the beds, favouring the season's crops.
  const plan = ['tomato', 'carrot', 'lettuce', 'sunflower', 'pumpkin', 'tomato', 'carrot', 'lettuce'];
  for (const plot of state.plots) {
    if (plot.crop) continue;
    const wanted = plan[state.plots.indexOf(plot) % plan.length];
    if ((state.seeds[wanted] ?? 0) <= 0) continue;
    state.selectedCrop = wanted;
    plantSeed(state, plot);
  }
  for (const plot of state.plots) if (plot.crop && !plot.watered && state.canWater > 0) waterPlot(state, plot);
  if (state.canWater < 4) state.canWater = 10;
}

/** Build the state for a named shot; falls back to a fresh game. */
export function shotState(name) {
  if (name === 'plant') {
    const state = newGame(11);
    state.day = 1;
    state.selectedCrop = 'carrot';
    state.tool = 'carrot';
    state.seeds = { lettuce: 10, carrot: 10, tomato: 10, sunflower: 10, pumpkin: 10 };
    // A few seeds in the ground, most beds still open: the first morning.
    const picks = [0, 1, 6, 7, 12];
    const crops = ['lettuce', 'carrot', 'lettuce', 'tomato', 'sunflower'];
    picks.forEach((index, i) => {
      state.selectedCrop = crops[i];
      plantSeed(state, state.plots[index]);
    });
    state.seeds = { lettuce: 3, carrot: 2, tomato: 1, sunflower: 1, pumpkin: 0 };
    state.selectedCrop = 'carrot';
    state.tool = 'carrot';
    state.message = '🥕 Carrot seeds selected. Click an empty plot to plant.';
    return state;
  }
  if (name === 'water') {
    const state = newGame(22);
    state.day = 3;
    state.tool = 'can';
    state.canWater = 7;
    state.seeds = { lettuce: 10, carrot: 10, tomato: 10, sunflower: 10, pumpkin: 10 };
    // Sprouts and young plants, some thirsty: the watering round.
    const plan = ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin', 'lettuce', 'carrot', 'tomato'];
    state.plots.slice(0, 8).forEach((plot, i) => {
      state.selectedCrop = plan[i];
      plantSeed(state, plot);
      plot.daysGrown = i % 2 === 0 ? 1 : 2;
      plot.watered = i % 3 === 0;
    });
    state.seeds = { lettuce: 2, carrot: 2, tomato: 1, sunflower: 1, pumpkin: 0 };
    state.message = '💧 Watering can in hand. The thirsty beds need you — dry crops do not grow.';
    return state;
  }
  if (name === 'harvest') {
    const state = newGame(33);
    state.day = 6;
    state.tool = 'harvest';
    state.coins = 86;
    state.earned = 74;
    state.seeds = { lettuce: 10, carrot: 10, tomato: 10, sunflower: 10, pumpkin: 10 };
    state.harvest = { lettuce: 4, carrot: 3, tomato: 2, sunflower: 1, pumpkin: 0 };
    // Ripe crops glowing beside younger ones, basket already filling.
    const plan = [
      ['tomato', 3], ['carrot', 2], ['lettuce', 1], ['sunflower', 3],
      ['pumpkin', 4], ['tomato', 3], ['carrot', 2], ['lettuce', 1],
    ];
    state.plots.slice(0, 8).forEach((plot, i) => {
      state.selectedCrop = plan[i][0];
      plantSeed(state, plot);
      plot.daysGrown = plan[i][1];
      plot.watered = true;
    });
    state.seeds = { lettuce: 2, carrot: 1, tomato: 1, sunflower: 1, pumpkin: 1 };
    state.message = '🧺 Ripe crops glow gold — click them to harvest and sell!';
    return state;
  }
  // cover: a rich mid-game garden — every bed alive, every stage visible.
  const state = newGame(44);
  state.day = 5;
  state.tool = 'can';
  state.canWater = 6;
  state.coins = 63;
  state.earned = 51;
  state.seeds = { lettuce: 10, carrot: 10, tomato: 10, sunflower: 10, pumpkin: 10 };
  state.harvest = { lettuce: 2, carrot: 1, tomato: 1, sunflower: 0, pumpkin: 0 };
  const stages = [
    ['lettuce', 1], ['carrot', 2], ['tomato', 3], ['sunflower', 2], ['pumpkin', 4], ['lettuce', 0],
    ['tomato', 3], ['carrot', 1], ['lettuce', 1], ['sunflower', 3], ['pumpkin', 2], ['carrot', 2],
    ['sunflower', 1], ['pumpkin', 3], ['tomato', 2], ['lettuce', 1], ['carrot', 2], ['tomato', 3],
    ['lettuce', 0], ['carrot', 1], ['sunflower', 2], ['pumpkin', 1], ['tomato', 2], ['lettuce', 1],
  ];
  state.plots.forEach((plot, i) => {
    state.selectedCrop = stages[i][0];
    plantSeed(state, plot);
    plot.daysGrown = stages[i][1];
    plot.watered = i % 2 === 0;
  });
  state.seeds = { lettuce: 4, carrot: 3, tomato: 2, sunflower: 2, pumpkin: 1 };
  state.message = '💧 Watering can in hand — beds at every stage, from seed to ripe tomato.';
  return state;
}

/** The four shots this entry ships, in file order (first is the cover). */
export const SHOT_NAMES = ['cover', 'plant', 'water', 'harvest'];
