# 🌻 Sunnypatch Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/suoyawangluo/sunnypatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/suoyawangluo/sunnypatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete, original gardening game for the [best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200) on [make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200). Plant seeds, keep the soil wet, harvest before the season turns — and earn the Golden Trowel.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

Desktop browser, keyboard + mouse, fully offline: every file the game loads lives under `game/`.

## The game

Four beds, 24 plots, five original crops on different schedules:

| Crop | Days | Price | Sells | Loves |
| --- | --- | --- | --- | --- |
| 🥬 Lettuce | 1 | 2 🪙 | 5 🪙 | Spring |
| 🥕 Carrot | 2 | 3 🪙 | 9 🪙 | Summer |
| 🍅 Tomato | 3 | 5 🪙 | 16 🪙 | Summer |
| 🌻 Sunflower | 3 | 4 🪙 | 14 🪙 | Spring |
| 🎃 Pumpkin | 4 | 8 🪙 | 26 🪙 | Autumn |

- **Plant** with seeds (keys 1–5), **water** with the can (W) — a dry crop does not grow overnight, and water carries between days.
- **Harvest** glowing ripe crops (H) — they sell at once at the market stall.
- **Seasons matter**: a crop pays double in its favourite season; Winter is fallow, so plan ahead.
- **Weather**: rain waters every bed for free; the pond refills the can (R or click it).
- **Goal**: earn 120 coins before Winter ends to win the Golden Trowel.

## Files

- `game/index.html` — page + HUD (season calendar, seed pouch, harvest basket, market)
- `game/styles.css` — the garden's look
- `game/src/main.js` — bootstrap, HUD sync, game loop
- `game/src/state.js` — beds, water, coins, the day loop
- `game/src/crops.js` — the five crops, growth stages, season bonuses
- `game/src/seasons.js` — the 8-day season calendar and weather
- `game/src/render.js` — canvas: beds, plants at every stage, gardener with watering can
- `game/src/input.js` — mouse + keyboard
- `game/src/shots.js` — deterministic `?shot=` scenes for the screenshots
- `game/src/audio.js` — synthesised Web Audio blips (no audio files)
- `main.ts` — the hand-in program: copies `game/` + `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — 4 real renders of the game (cover first)

## Screenshots

`?shot=cover|plant|water|harvest` stages a real game state — the same code, the same rules — for each frame.

## License

MIT — see [LICENSE](LICENSE).
