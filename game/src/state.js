// Game state for Sunnypatch Garden: beds, plots, water, coins and the day loop.
// A plot is { crop, daysGrown, watered }. Water carries between days; a dry
// crop does not grow, so watering is the daily decision that matters.
import { CROPS, growthStage, harvestValue } from './crops.js';
import { SEASONS, seasonForDay, makeRng } from './seasons.js';

export const BED_ROWS = 4;
export const BED_COLS = 6;
export const CAN_CAPACITY = 10;
export const START_COINS = 40;

export function newGame(seed = 20261202) {
  const plots = [];
  for (let bed = 0; bed < BED_ROWS; bed += 1) {
    for (let col = 0; col < BED_COLS; col += 1) {
      plots.push({ bed, col, crop: null, daysGrown: 0, watered: false });
    }
  }
  return {
    day: 1,
    coins: START_COINS,
    earned: 0,
    canWater: CAN_CAPACITY,
    seeds: { lettuce: 3, carrot: 2, tomato: 1, sunflower: 1, pumpkin: 0 },
    harvest: { lettuce: 0, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    plots,
    tool: 'lettuce',
    selectedCrop: 'lettuce',
    weather: 'clear',
    message: 'Welcome to Sunnypatch! Plant your first lettuce — it is ready tomorrow.',
    over: false,
    won: false,
    rng: makeRng(seed),
  };
}

/** Plant the selected seed on an empty plot. Returns true when it worked. */
export function plantSeed(state, plot) {
  const cropId = state.selectedCrop;
  if (plot.crop) return fail(state, 'That plot is already planted.');
  if ((state.seeds[cropId] ?? 0) <= 0) return fail(state, `No ${CROPS[cropId].name} seeds left — buy more at the market.`);
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.daysGrown = 0;
  plot.watered = false;
  state.message = `${CROPS[cropId].emoji} Planted ${CROPS[cropId].name}. Water it so it grows tonight!`;
  return true;
}

/** Water one plot from the can. */
export function waterPlot(state, plot) {
  if (state.canWater <= 0) return fail(state, 'The can is empty! Click the pond (or press R) to refill.');
  if (!plot.crop) return fail(state, 'Nothing planted here to water.');
  if (plot.watered) return fail(state, 'This plot is already wet for today.');
  state.canWater -= 1;
  plot.watered = true;
  state.message = '💧 Splish! The soil drinks it up.';
  return true;
}

/** Harvest a mature crop: it sells at once at the stall. */
export function harvestPlot(state, plot) {
  if (!plot.crop) return fail(state, 'Nothing to harvest here.');
  const crop = CROPS[plot.crop];
  const stage = growthStage(crop, plot.daysGrown);
  if (stage < 3) return fail(state, `${crop.name} is not ripe yet — ${crop.growDays - plot.daysGrown} day(s) to go.`);
  const { season } = seasonForDay(state.day);
  const value = harvestValue(crop, season.id);
  state.coins += value;
  state.earned += value;
  state.harvest[plot.crop] += 1;
  plot.crop = null;
  plot.daysGrown = 0;
  plot.watered = false;
  state.message = `${crop.emoji} Harvested ${crop.name} for ${value} coins${season.id === crop.season ? ' — season bonus!' : ''}!`;
  return true;
}

/** Clear a plot with the shovel (no refund). */
export function clearPlot(state, plot) {
  if (!plot.crop) return fail(state, 'Nothing to clear here.');
  plot.crop = null;
  plot.daysGrown = 0;
  plot.watered = false;
  state.message = '🪓 Cleared the plot.';
  return true;
}

/** Buy one seed of a crop at the market. */
export function buySeed(state, cropId) {
  const crop = CROPS[cropId];
  if (state.coins < crop.seedPrice) return fail(state, `Not enough coins for ${crop.name} seeds (${crop.seedPrice} 🪙).`);
  state.coins -= crop.seedPrice;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + 1;
  state.message = `🛒 Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
  return true;
}

/** Refill the watering can at the pond. */
export function refillCan(state) {
  state.canWater = CAN_CAPACITY;
  state.message = '🪣 Can refilled at the pond. Full again!';
  return true;
}

function fail(state, message) {
  state.message = message;
  return false;
}

/** End the day: watered crops grow, rain may water everything, season may turn. */
export function endDay(state) {
  const { season } = seasonForDay(state.day);
  const rng = state.rng;
  let rained = false;
  if (rng() < season.rainChance) {
    rained = true;
    for (const plot of state.plots) if (plot.crop) plot.watered = true;
  }
  let grew = 0;
  for (const plot of state.plots) {
    if (!plot.crop) continue;
    const crop = CROPS[plot.crop];
    if (season.id === 'winter') continue;
    if (plot.watered) {
      plot.daysGrown += 1;
      grew += 1;
    }
    plot.watered = false;
  }
  state.day += 1;
  const next = seasonForDay(state.day);
  if (next.index !== seasonForDay(state.day - 1).index) {
    state.message = `${next.season.emoji} ${next.season.name} arrives! ${next.season.blurb}`;
  } else if (rained) {
    state.message = `🌧️ Rain fell overnight — every crop is watered. ${grew} crop(s) grew.`;
  } else {
    state.message = `🌙 Day ${state.day - 1} ends. ${grew} crop(s) grew overnight.`;
  }
  state.weather = rained ? 'rain' : 'clear';
  if (state.day > SEASONS.length * 8) {
    state.over = true;
    state.won = state.earned >= 120;
    state.message = state.won
      ? '🏆 Golden Trowel earned! You grew a fortune in Sunnypatch.'
      : `The year ends. You earned ${state.earned} coins — the Golden Trowel needed 120. Play again!`;
  }
  return { rained, grew };
}

/** A plot's growth stage, or -1 when empty. */
export function plotStage(state, plot) {
  if (!plot.crop) return -1;
  return growthStage(CROPS[plot.crop], plot.daysGrown);
}
