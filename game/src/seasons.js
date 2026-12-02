// Seasons and weather for Sunnypatch Garden. A season lasts 8 days; the year
// runs Spring, Summer, Autumn, Winter, then Spring again. Winter is fallow:
// nothing grows, so the calendar itself becomes the plan.
export const SEASONS = [
  { id: 'spring', name: 'Spring', emoji: '🌱', days: 8, rainChance: 0.35, blurb: 'Lettuce and sunflowers thrive.' },
  { id: 'summer', name: 'Summer', emoji: '☀️', days: 8, rainChance: 0.15, blurb: 'Tomatoes and carrots pay double.' },
  { id: 'autumn', name: 'Autumn', emoji: '🍂', days: 8, rainChance: 0.3, blurb: 'Pumpkins pay double. Last rush.' },
  { id: 'winter', name: 'Winter', emoji: '❄️', days: 8, rainChance: 0.2, blurb: 'Fallow. Rest, plan, save seeds.' },
];

export const DAYS_PER_SEASON = 8;
export const GOAL_COINS = 120;

/** Season index (0..3) and day-in-season (1..8) for an absolute day number. */
export function seasonForDay(day) {
  const index = Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
  const dayInSeason = ((day - 1) % DAYS_PER_SEASON) + 1;
  return { season: SEASONS[index], index, dayInSeason };
}

/** Small deterministic RNG (mulberry32) so screenshot scenes are identical every run. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
