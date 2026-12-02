[![Rubik's Cube Solver](https://make.fun/badge/rubiks-cube-solver-01-run-20261129.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![Rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/YTXOXTY/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)
[![Reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261129/YTXOXTY/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129)

# Rubik's Cube Solver

A Rubik's Cube solver that beats the house two-phase baseline: it runs the Kociemba two-phase search as a portfolio over 3 U/D axes × {cube, inverse cube} with 8,000,000 nodes per solve and keeps the shortest solution found. Every candidate is replayed on the original cube and only accepted if it solves it.

Practice set (kit's own checker): 715,552 / 1,000,000 vs house baseline 564,967 — 185 moves total vs 218, all 10 instances solved in 23.7 s (limit 60 s).

Entry for the [Rubik's Cube solver bounty](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129) on make.fun.
