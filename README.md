# LAST PASS: THE BREAKTHROUGH

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/agungtriyonode/soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/agungtriyonode/soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

Every goal begins before the shot.

LAST PASS is a 5v5 arcade-tactical soccer game: two 45-minute halves on a
closed boarded pitch, AZURE (electric blue) against EMBER (orange-red),
played with keyboard and mouse, offline, from static files. No build step,
no library, all art procedural, sound synthesised with WebAudio.

**Signature mechanic: THIRD-MAN RUN + PASS CHAIN.** Every completed pass
raises the CHAIN (max x5, +1 deg shot accuracy and +4% shot power per
level, shown in the HUD), and every pass sends a third teammate sprinting
diagonally into open space to receive the next ball. A move is built, not
chased: pass, run, pass again, then shoot — or lose the ball and watch the
chain die.

## How to play

- **WASD / arrows** — move
- **J** — pass (aim with your movement direction; the dashed line shows the target)
- **Hold K, release** — shoot (charge 0.5 s or more to loft it; aim high/low with up/down)
- **Hold K while defending** — PRESS (your two nearest teammates close in)
- **L** — sprint (drains stamina; under 25 you slow down and shoot worse)
- **Space** — switch player (auto-switches to whoever wins the ball)
- **R** — restart the match, **Enter / click** — kick off, rematch

Stamina, tackles, keeper dives, goal celebrations with a jumping crowd,
and a full match flow: kick-off, half time, full time, rematch.

## Under the hood

- Classic scripts, one global namespace, no ES modules (the game runs from
  `file://` and from a static server alike); a 5x7 pixel font drawn by code.
- Fixed 60 Hz simulation with per-stream seeded RNG — no `Math.random`,
  `Date.now` or `performance.now` in the sim, so a fixed seed replays the
  exact same match. Three physics sub-steps per tick so an 820 px/s shot
  cannot tunnel through the keeper.
- Bot tests: AI vs AI over 20 seeds averages 3-6 goals with no stalls, a
  greedy bot wins 55-65% against the AI, and a golden replay hashes
  identical twice. Run them with `node tools/bot-test.mjs` (outside the repo).
- Screenshots are deterministic renders of the game itself:
  `?shot=01-match|02-build|03-shot|04-goal&seed=1` builds a fixed scene and
  renders one frame.

Serve it with `node serve.ts` (http://localhost:8080), or open
`game/index.html` directly.
