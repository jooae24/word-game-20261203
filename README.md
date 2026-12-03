# ⛓️ CHAINBREAKER — Last-Letter Word Duel vs Lexi

[![make.fun bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jooae24/word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/jooae24/word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**7 rounds · 1 shared chain · 1 rival who never sleeps · ~900-word book · wild letters Q·X·Z·J**

Built for the [make.fun bounty: Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

A complete original word game for the make.fun word game bounty. Played with
keyboard and mouse in desktop Chrome, from static files only — no network
request, no build step.

## The twist

One **shared chain**: every word — yours *and* Lexi's — must start with the
last letter of the word before it. Lexi answers every word you play, on the
same chain, racing you to the round target. A word ending in **Q, X, Z or J**
is WILD: the next word may start with any letter. Each round has a **key
letter**: a word holding it pays ×1.5 and +3 seconds.

## How to play

You duel **Lexi**, a rival wordsmith, across 7 rounds. Reach each round's
target score before she does to clear it; clear round 7 to become Chain
Champion.

- **Play a word:** type it and press Enter, or click the on-screen letter keys.
- **Chain rule:** your word must start with the last letter of the previous
  word (Lexi's last word sets your letter). WILD after Q/X/Z/J.
- **Scoring:** letter values ×10 + length bonus, × combo (up to ×3 for valid
  words in a row). Key-letter words pay ×1.5. Rare letters J/Q/X/Z pay most.
- **Time:** each round starts with 40–45s; a valid word adds +5s (key word
  +3s more). Time out, or Lexi reaching the target first, loses the round.
- **Hearts:** 3 hearts. A lost round, a timeout, or 3 bad words in a row
  (wrong letter, too short, not in the book, already used) costs one.
- **Keys:** type + Enter to play, Esc to pause, R to restart.

## Rounds

| # | Round | Target | Min length | Time | Lexi answers |
|---|-------|--------|------------|------|--------------|
| 1 | Warm-Up | 120 | 3 | 45s | every 6.0s |
| 2 | Quickfire | 180 | 3 | 45s | every 5.0s |
| 3 | Long Words | 260 | 4 | 45s | every 4.5s |
| 4 | Key Hunt | 340 | 4 | 42s | every 4.0s |
| 5 | Pressure | 420 | 5 | 42s | every 3.5s |
| 6 | The Squeeze | 520 | 5 | 40s | every 3.0s |
| 7 | Final — Lexi Unleashed | 650 | 6 | 40s | every 2.5s |

## Structure

- `game/index.html` — the page, nothing else.
- `game/style.css` — ink-and-amber theme, tiles, HUD.
- `game/src/config.js` — all tuning: rounds, letter values, wild letters.
- `game/src/words.js` — the word book (~900 common words) + index by first letter.
- `game/src/state.js` — the rules: validation, scoring, Lexi, rounds, win/lose.
- `game/src/random.js` — seeded random, so `?seed=N` replays the same game.
- `game/src/render.js` — paints the whole state into the DOM.
- `game/src/input.js` — keyboard and mouse.
- `game/src/shots.js` — staged screenshot scenes (real renders).
- `game/src/demo.js` — the autopilot used by the playtest.
- `game/src/main.js` — boot, the fixed-step loop, screens, win/lose.

## Playtest

`?demo=win` plays itself to a win, `?demo=lose` burns strikes until Lexi
takes the game. `?shot=cover|mid|final|end` stages a screenshot scene;
`?seed=N` fixes the game's randomness.

## License

MIT — see `LICENSE`.
