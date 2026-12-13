[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/qiu1213888/emberbound-deck-crawl/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/qiu1213888/emberbound-deck-crawl/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

# Emberbound — The Verdigris Court

A complete roguelike deckbuilder in a drowned palace garden. Climb eight floors
of branching rooms, draft a deck card by card, read every enemy's intent before
it strikes — and dethrone the Hollow Queen.

![Battle: hand, energy orb, enemy intents](screenshots/1-battle.jpg)

## How to play

- **Map:** click a glowing room to enter it — battles, elites, rest sites,
  treasure, a shop, and the Queen at the top. Every path ends the run, one way
  or another.
- **Battle:** you have **3 Energy** a turn and a hand of 5. Click a card to play
  it; attack cards then ask for a target — click an enemy. The badge above each
  enemy is its **intent**: the exact move it will make next. Block absorbs damage,
  Poison ticks each turn, Weak blunts attacks, Vulnerable makes hits land harder.
- **Draft:** after every victory choose 1 of 3 cards (or skip to stay lean).
  Elites and treasure grant relics; potions ride on your belt into battle.
- **Keys:** `1`–`9` select/play a card, `Enter` strike the chosen target,
  `Space` end turn, `M` mute, `Esc` close/deselect.
- **Seeds:** `?seed=42` makes the whole court repeatable — same map, same drafts.

![The room map](screenshots/2-map.jpg)
![Draft a reward card](screenshots/3-reward.jpg)
![The Hollow Queen](screenshots/4-boss.jpg)

## What's inside

- 24 original cards (attacks, skills, powers; poison, thorns, retain, exhaust…)
- 8 original creatures with hand-drawn SVG sprites and telegraphed intents,
  including a summoning boss
- 6 relics, 3 potions, rest-site upgrades, a shop with card removal
- Synthesized WebAudio sound effects, zero assets, zero network requests

## Run it

Static files, no build step: serve `game/` with any static server, or

```sh
node serve.ts        # then open http://localhost:8080
```

`main.ts` (Node 22) hands the entry in: it copies `game/` and `screenshots/` to
`/output` (or `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored
make.fun library.

## License

MIT — see [LICENSE](LICENSE).
