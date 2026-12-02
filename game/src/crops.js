// Crop catalogue for Sunnypatch Garden: five original crops, each with its own
// schedule, price and favourite season. Yield doubles in the favourite season.
export const CROPS = {
  lettuce: {
    id: 'lettuce', name: 'Lettuce', emoji: '🥬', seedPrice: 2, sellPrice: 5,
    growDays: 1, season: 'spring', color: '#7dc383', fruitColor: '#a8e063',
    blurb: 'Ready tomorrow. The quick coin.',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', emoji: '🥕', seedPrice: 3, sellPrice: 9,
    growDays: 2, season: 'summer', color: '#e8913a', fruitColor: '#ff7f2a',
    blurb: 'Two days in the ground, sweet and steady.',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', emoji: '🍅', seedPrice: 5, sellPrice: 16,
    growDays: 3, season: 'summer', color: '#d94f3d', fruitColor: '#e8382a',
    blurb: 'Summer loves it. Three days to a red harvest.',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', emoji: '🌻', seedPrice: 4, sellPrice: 14,
    growDays: 3, season: 'spring', color: '#f2c230', fruitColor: '#ffcf3d',
    blurb: 'Tall, bright, and kind to spring soil.',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', emoji: '🎃', seedPrice: 8, sellPrice: 26,
    growDays: 4, season: 'autumn', color: '#e07b28', fruitColor: '#ff8c1a',
    blurb: 'Four slow days, then the biggest pay of the patch.',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

/** Growth stage 0..3 from days grown: 0 seed, 1 sprout, 2 growing, 3 mature. */
export function growthStage(crop, daysGrown) {
  if (daysGrown <= 0) return 0;
  if (daysGrown >= crop.growDays) return 3;
  if (daysGrown >= Math.ceil(crop.growDays * 0.66)) return 2;
  return 1;
}

/** Coins one harvest pays; double yield in the crop's favourite season. */
export function harvestValue(crop, seasonId) {
  return crop.sellPrice * (seasonId === crop.season ? 2 : 1);
}
