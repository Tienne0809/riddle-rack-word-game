# Riddle Rack — One Rack, Three Riddles

[![make.fun bounty](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)](https://make.fun/c/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original browser word game. No install, no network, no
build step — serve `game/` with any static server and open `index.html`.

## The twist

Each round gives you **three riddles but only one shared rack of letters**.
Every tile can be used once across all three words, so the three answers
compete for the same letters. Spend them where they count.

## How to play

1. Pick a riddle, then click rack tiles (or type the letters) to fill its boxes.
   Click a filled box to take its letter back.
2. Press **Enter** or **CHECK**. A right word locks in green and scores
   10 points a letter. A wrong word costs one of your 3 sparks for the round.
3. Solve all three riddles to bank 25 points per spark left.
4. Five rounds, fifteen riddles — clear the rack and take the stars.

## Run it

```sh
node serve.ts        # game/ on http://localhost:8080
```

Screenshots are taken from the game itself with fixed seeds
(`?shot=start|play|end&seed=7`, see `shots.json`).

## License

MIT — see `LICENSE`.
