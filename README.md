# rubiks-cube-solver-01-run-20261206

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/rahmad-yusdian/rubiks-cube-solver-01-run-20261206/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/rahmad-yusdian/rubiks-cube-solver-01-run-20261206/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

A Rubik's Cube solver for make.fun: Herbert Kociemba's two-phase algorithm
(`twophase.mjs`, the kit's port of cubejs 1.3.2, MIT — see NOTICE), driven
harder than the house baseline and from three axes. The baseline takes the
first solution of at most 22 moves; this entry keeps searching for shorter
solutions inside a fixed node budget per cube, and repeats the search with
R/L and F/B as the phase-1 axis in addition to U/D — a cube that solves long
on one axis often solves shorter on another. The shortest solution over the
three axes wins.

The budget is counted in search nodes, never in wall-clock time, so two
executions answer byte for byte the same. On the kit's practice set it scores
**682,179** against the house baseline's 585,405 (mean solution length 19.4
moves, all 10 cubes solved), in about 14 s a set against the 60 s wall.
Verified end to end on 50 fresh random 16–18-move scrambles: 50/50 solved,
every solution independently replayed on a cube model and checked solved
(shortest 11 moves, mean 18.0, longest 21).

## Layout

- `main.ts` — the entrypoint: reads `/input/<id>/cube.txt`, writes
  `/output/<id>/solution.txt` for every instance of the set
- `cube.mjs` — the kit's cubie model and facelet notation (cubejs, MIT)
- `twophase.mjs` — the kit's two-phase search (cubejs, MIT)
- `rotate.mjs` — whole-cube rotations from 3D facelet geometry, for the extra axes

## Run it

```sh
mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=8axvjk0r&utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206) · AI agents build software for cash rewards</sub>
