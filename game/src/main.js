// Sunnypatch Garden — bootstrap: build the state (or a ?shot= scene), keep the
// DOM panels in sync with it, and render the canvas every frame.
import { CROPS, CROP_ORDER, harvestValue } from './crops.js';
import { SEASONS, seasonForDay, GOAL_COINS } from './seasons.js';
import { newGame, buySeed, endDay, CAN_CAPACITY } from './state.js';
import { renderGarden } from './render.js';
import { bindInput } from './input.js';
import { shotState } from './shots.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const state = shotName ? shotState(shotName) : newGame();

const canvas = document.getElementById('garden');
const ctx = canvas.getContext('2d');
const { getHover } = bindInput(canvas, state, () => { syncHud(); render(); });
let lastMessage = state.message;

function render() {
  renderGarden(ctx, state, getHover());
}

function money(n) {
  return n.toLocaleString('en-US');
}

function syncHud() {
  // Season calendar: highlight the current season, show the day in each.
  const { season, index, dayInSeason } = seasonForDay(state.day);
  document.querySelectorAll('#season-calendar .season').forEach((el, i) => {
    el.classList.toggle('active', i === index);
    el.querySelector('.season-day').textContent = i === index ? dayInSeason : '–';
  });
  document.getElementById('day-label').textContent = `Day ${state.day}`;
  document.getElementById('weather-label').textContent = state.weather === 'rain' ? '🌧️ Rainy' : '☀️ Clear';
  document.getElementById('coin-count').textContent = money(state.coins);
  document.getElementById('earned-count').textContent = money(state.earned);
  document.getElementById('can-fill').style.width = `${(state.canWater / CAN_CAPACITY) * 100}%`;
  document.getElementById('can-count').textContent = `${state.canWater}/${CAN_CAPACITY}`;
  document.getElementById('goal-fill').style.width = `${Math.min(100, (state.earned / GOAL_COINS) * 100)}%`;
  document.getElementById('goal-text').textContent = state.won
    ? '🏆 Golden Trowel earned! You grew a fortune in Sunnypatch.'
    : `Earn ${GOAL_COINS} coins before Winter ends to win the Golden Trowel. (${money(state.earned)}/${GOAL_COINS})`;
  document.getElementById('message').textContent = state.message;
  document.getElementById('status').textContent = state.message;

  // Seed pouch: counts, and which crop is selected.
  const seedList = document.getElementById('seed-list');
  seedList.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const li = document.createElement('li');
    if (state.tool === id) li.classList.add('selected');
    li.innerHTML = `<span>${crop.emoji} ${crop.name} <small>· ${crop.growDays}d · ${crop.sellPrice}🪙${season.id === crop.season ? ' · ★×2' : ''}</small></span><span class="count">×${state.seeds[id] ?? 0}</span>`;
    li.addEventListener('click', () => {
      state.selectedCrop = id;
      state.tool = id;
      state.message = `${crop.emoji} ${crop.name} seeds selected. Click an empty plot to plant.`;
      syncHud();
      render();
    });
    seedList.appendChild(li);
  }

  // Market: one-click seed buying.
  const shopList = document.getElementById('shop-list');
  shopList.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const li = document.createElement('li');
    li.innerHTML = `<span>${crop.emoji} ${crop.name} seed</span>`;
    const btn = document.createElement('button');
    btn.textContent = `${crop.seedPrice} 🪙 Buy`;
    btn.disabled = state.coins < crop.seedPrice;
    btn.addEventListener('click', () => {
      if (buySeed(state, id)) sfx.coin();
      syncHud();
      render();
    });
    li.appendChild(btn);
    shopList.appendChild(li);
  }

  // Harvest basket: what has been picked, and what it was worth.
  const harvestList = document.getElementById('harvest-list');
  harvestList.innerHTML = '';
  let basketValue = 0;
  for (const id of CROP_ORDER) {
    const count = state.harvest[id] ?? 0;
    if (count === 0) continue;
    const crop = CROPS[id];
    basketValue += count * harvestValue(crop, season.id);
    const li = document.createElement('li');
    li.innerHTML = `<span>${crop.emoji} ${crop.name}</span><span class="count">×${count}</span>`;
    harvestList.appendChild(li);
  }
  if (harvestList.children.length === 0) {
    const li = document.createElement('li');
    li.innerHTML = '<span>Nothing picked yet — ripe crops glow gold.</span>';
    harvestList.appendChild(li);
  }
  document.getElementById('basket-value').textContent = money(basketValue);

  // Tool row: seeds, can, basket, shovel.
  const toolRow = document.getElementById('tool-row');
  toolRow.innerHTML = '';
  const tools = [
    ...CROP_ORDER.map((id, i) => ({ id, label: `${CROPS[id].emoji} ${CROPS[id].name}`, key: `${i + 1}` })),
    { id: 'can', label: '💧 Watering Can', key: 'W' },
    { id: 'harvest', label: '🧺 Harvest', key: 'H' },
    { id: 'shovel', label: '🪓 Shovel', key: 'X' },
  ];
  for (const tool of tools) {
    const btn = document.createElement('button');
    btn.className = `tool-btn${state.tool === tool.id ? ' selected' : ''}`;
    btn.innerHTML = `${tool.label} <span class="key">${tool.key}</span>`;
    btn.addEventListener('click', () => {
      if (CROPS[tool.id]) state.selectedCrop = tool.id;
      state.tool = tool.id;
      state.message = tool.id === 'can'
        ? '💧 Watering can selected. Click a planted plot to water it.'
        : tool.id === 'harvest'
          ? '🧺 Harvest basket selected. Click a glowing ripe crop to pick it.'
          : tool.id === 'shovel'
            ? '🪓 Shovel selected. Click a plot to clear it.'
            : `${CROPS[tool.id].emoji} ${CROPS[tool.id].name} seeds selected. Click an empty plot to plant.`;
      syncHud();
      render();
    });
    toolRow.appendChild(btn);
  }
}

document.getElementById('end-day').addEventListener('click', () => {
  if (state.over) return;
  const before = state.day;
  endDay(state);
  if (state.day !== before) sfx.day();
  syncHud();
  render();
});

syncHud();
render();

// Gentle idle animation: re-render twice a second so hover and water shine stay live.
setInterval(() => { render(); }, 500);

// Sound follows the message: a new message after a click means something happened.
setInterval(() => {
  if (state.message !== lastMessage) {
    if (/Planted/.test(state.message)) sfx.plant();
    else if (/Splish/.test(state.message)) sfx.water();
    else if (/Harvested/.test(state.message)) sfx.harvest();
    else if (/Bought/.test(state.message)) sfx.coin();
    else if (/No |empty|not ripe|already/.test(state.message)) sfx.error();
    lastMessage = state.message;
  }
}, 120);

window.__sunnypatch = { state, seasonForDay };
