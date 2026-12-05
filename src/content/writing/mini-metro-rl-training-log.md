---
title: "Mini Metro RL: a log of the BC and PPO experiments"
date: 2026-12-03
description: Every behaviour-cloning and reinforcement-learning run we tried on the Mini Metro edit policy, with its result and what we took from it.
draft: true
authors: [Brian Wang, Conan Chen, Caleb Kha-Uong]
---

<style>
  article table { width: 100%; border-collapse: collapse; margin: 1.25rem 0 1.75rem; font-size: 0.875rem; line-height: 1.45; font-variant-numeric: tabular-nums; }
  article th, article td { padding: 0.4rem 0.6rem 0.4rem 0; border-bottom: 1px solid var(--border); text-align: left; vertical-align: top; }
  article th { font-weight: 600; }
  article td:first-child, article th:first-child { padding-left: 0; }
  article .log-chart { display: block; width: 100%; height: auto; margin: 1.25rem 0 0.5rem; }
  article .chart-note { font-size: 0.8125rem; color: var(--muted); margin-top: 0; }
</style>

<!-- Working log for the writeup, compiled 2026-12-03 from the mini-metro-rl and rl-mini-metro repos. Not prose yet. -->

This is the raw log behind the [Mini Metro writeup](/essays/mini-metro-rl): every behaviour-cloning (BC) and RL run we tried, what it scored, and what we concluded. It is compiled from the project logs, training plans and LaTeX notes in our two repos.

The work happened in two eras, and **scores from the two eras cannot be compared**. They use different rules, different maps, different experts and different evaluation seeds.

| | Era 1: `mini-metro-rl` | Era 2: `rl-mini-metro` |
| --- | --- | --- |
| When | 22–29 Oct 2026 | 26 Nov – 3 Dec 2026 |
| Rules | `mm-current-6` (London, no Thames) | `mini-metro-env` (London with the Thames; riders pick a train by fastest route) |
| Experts | Claude Sonnet 5.5, then GPT-6.1 Sol (native agent loop) | Opus 5.5 and Fable 5.2 on evolved pi harnesses, games above 1,800 (mean 2,345) |
| Simulator | Python `MiniMetroEnv`, later the C sim (`csim`) | C sim for training and evaluation |
| Evaluation | 8 to 40 held-out seeds | 128 seeds (1000–1127), after 8-seed evals proved to be noise |
| Best BC | ~330–400 deliveries per game | ~555–587 (greedy) |
| Best RL | PPO with BC KL: 605 peak on 8 maps (development peak) | PPO: 1,417 on 16 maps; 1,314 on 128 seeds |

## Results at a glance

| Date | Experiment | Result | Verdict |
| --- | --- | --- | --- |
| 22 Oct | First BC (Sonnet teacher, no `wait` action) | 377 on 4 held-out games (expert 702) | Works, but can't idle |
| 22 Oct | Add a `wait` action | 377 → 781 on the same 4 games | Biggest early win |
| 22 Oct | DAgger round 1 (Sonnet relabels) | 2,098 vs 2,072 on 12 seeds (+2.2 ± 26.9 per seed) | No effect |
| 22 Oct | Switch teacher to Sol | 328.1 vs 177.3 on 40 seeds (+150.7 ± 23.0, 33 of 40 wins) | Teacher matters most |
| 22–23 Oct | Sol DAgger, then corrected DAgger (2 rounds) | 328 → 310 / 309 / 269 | No gain; found a timing-label bug |
| 23 Oct | GRPO pilot, 8 updates | Fresh test 344.05 → 367.70 (+23.65 ± 45.72) | Positive, noisy |
| 23 Oct | PPO baseline, 16 updates | Best 294.5 vs BC 329.9 | Lost to BC |
| 23 Oct | Critic warm-up (value head only) | Probe explained variance 0.22 → 0.84 | Critic fits; actor unchanged |
| 24 Oct | Expanded expert mix, uniform vs recovery-weighted BC | 400.0 vs 281.6 (old BC 363.6) | Weighting hurt; more data maybe helped |
| 24–25 Oct | PPO with decaying BC KL, ~4,300 updates | Peak 605.4, last-10 mean 504.9 (BC 329.9) | First RL gain that held |
| 24–25 Oct | GRPO with fixed KL, ~4,100 updates | Peak 528.1, last-10 mean 461.7 | Also up, below PPO |
| 27–29 Oct | From-scratch PPO (no BC) | Plateaued well below the expert (no number kept locally) | Keep BC as the start |
| 28–29 Nov | BC on new experts with `move_train` edits | 581 on 8 seeds (h128); 555 ± 23 on 128 | New baseline |
| 29 Nov | BC + lookahead search | 414 → 1,558 (K=4, H=60 s, 10 seeds) | Policy ranks badly, proposes well |
| Late Nov | PPO from BC (`ppo-d2lr1e4`) | 614 → 1,417 on 16 maps; 1,314 on 128 seeds | Biggest RL gain |
| 30 Nov | PPO batch-size and epoch study | Policy gradient unresolved inside a 1,536-decision group | One epoch, big batches |
| 30 Nov – 1 Dec | ~15 overnight PPO variants from update 2500 | Every arm that moved the policy lost 30–330 | PPO converged there |
| 1 Dec | Expert iteration: distil honest search labels | +5, −9, −51 on 128 seeds (all within noise) | No gain yet |
| 2–3 Dec | GAIL, line shaping, line designer, AWR, big-batch cluster PPO | Results not on this laptop | In flight |

## Common setup

- **Policy.** `EditPolicy`: a graph network (stations as nodes, lines as ordered edges) that scores every structurally valid single-step edit (extend, insert, drop, create, loop, remove line, fleet moves, weekly shop choices, `wait`, and later `move_train`). A separate head picks the delay before the next decision from bins of 0, 1, 2.5, 5, 10, 20, 40 or 60 s.
- **Why single-step edits.** In 6 Sonnet games, 91 of 96 accepted route changes touched exactly one station.
- **Size.** 3 layers, hidden 64 in era 1; hidden 128 in era 2. A few hundred to about 700 candidates per decision.
- **Reward.** One per delivered passenger, undiscounted (γ = 1), so the return is the game's final score. Scaled by 0.01 for the critic.
- **Checkpoint selection.** Greedy play on fixed validation maps (seeds ending in 8); seeds ending in 9 are held for a final test.

## Era 1 — behaviour cloning (`mini-metro-rl`, October)

### First BC and the `wait` action

The first run trained on 26 completed Sonnet games: 1,339 edit labels. Validation top-1 reached 57.6% at epoch 15, against 2.2% for a uniform guess, then overfit.

| Seed (split) | BC v3 (no `wait`) | Uniform random | Sonnet expert |
| --- | ---: | ---: | ---: |
| 9 (test) | 152 | 17 | 389 |
| 19 (test) | 36 | 0 | 137 |
| 8 (val) | 45 | 0 | 82 |
| 18 (val) | 144 | 0 | 94 |
| **Total** | **377** | **17** | **702** |

Failure modes: on seed 9 the policy shuffled locomotives (40 assigns, 37 unassigns); on seed 19 it dropped stations 8 times. 64% of expert turns (2,038 of 3,181) were idle, but the policy had no way to say "do nothing".

Adding a `wait` candidate (1,711 wait rows) raised validation top-1 to 75.7%, but almost all of that was `wait` itself; real-edit accuracy did not change. **Play went from 377 to 781** on the same four games, beating the expert's 702 (test seeds alone: 457 vs 526).

### DAgger with Sonnet

Sonnet relabelled up to 50 states per learner game: 409 labels from 700 states, for $5.24. Retraining on expert plus DAgger rows left validation top-1 unchanged at 75.0%.

| 12 held-out seeds | BC + wait | + DAgger round 1 |
| --- | ---: | ---: |
| Corpus seeds 9, 19, 8, 18 | 781 | 588 |
| Extra 8 seeds | 1,291 | 1,510 |
| **All 12** | **2,072** | **2,098** |

Paired difference +2.2 ± 26.9 per seed; DAgger won 5 and lost 7. About 400 labels against 2,663 expert rows is a small nudge.

### Switching the teacher to Sol

Sol's 40 finished native-loop games gave 2,849 rows. Sol idles on only 10% of decisions (Sonnet: 64%), and its states have about 512 candidates, so validation top-1 was lower (45.7%). Line creation accuracy rose to 47% (Sonnet BC: 22%).

| 40 held-out seeds | Sol BC | Sonnet BC |
| --- | ---: | ---: |
| Deliveries per game | 328.1 | 177.3 |
| Paired | +150.7 ± 23.0, Sol better on 33 of 40 | |
| On Sol's 6 held-out games (Sol expert 2,318) | 1,942 | 1,132 |
| On Sonnet's 4 held-out games (Sonnet expert 702) | 1,128 | 781 |

Sol BC reached 84% of its teacher, and beat the Sonnet expert. **The teacher mattered far more than DAgger did.**

### DAgger with Sol, and the timing-label bug

| Fixed seeds | Sol BC | Variant | Paired change |
| --- | ---: | ---: | ---: |
| 40 seeds, original DAgger (194 corrections) | 328.05 | 310.85 | −17.2 ± 26.8 |
| 20 val seeds, round 1 with timing loss masked | 328.10 | 309.45 | −18.65 ± 35.97 |
| 20 val seeds, round 2 (470 explicit-duration corrections) | 328.10 | 268.50 | −59.60 ± 33.35 |

- The relabeller asked Sol for an action but not a duration, then filled in 0 s or 5 s. Those defaults were trained as if they were expert timing (77 zero-gap and 117 five-second labels). We masked them and then collected explicit durations.
- The uncorrected DAgger policy edited far more: 1,015 loop opens/closes vs 26, and 316 rejected attempts vs 63.
- Two validation plateaus triggered the predeclared stop before round 3. Sol BC stayed selected and scored **346.1 on 40 fresh test seeds**.

### Expanded expert mix and recovery weighting

We took the best completed game per training seed across teachers (32 Sol, 8 Luna, 2 Sonnet: 2,626 examples). One arm sampled uniformly. The other doubled the weight of 262 edits found in "recovery windows", where an overcrowding timer cleared and stayed clear.

| Same 8 validation maps | Deliveries per game |
| --- | ---: |
| Previous Sol BC | 363.6 |
| Expanded mix, uniform | **400.0** (+36.4 ± 51.3 vs previous) |
| Expanded mix, recovery-weighted | 281.6 (−118.4 ± 44.4 vs uniform) |

The weighted model had *higher* offline action accuracy (39.5% vs 36.8%) and played much worse. **Offline accuracy is not a proxy for play.**

## Era 1 — RL fine-tuning (`mini-metro-rl`, October)

All runs start from Sol BC (329.9 on the 8 RL validation maps 8, 18, 28, 58, 68, 78, 88, 98).

### GRPO pilot

Each map seed plays the role of a prompt: 4 games per group, final deliveries normalised within the group, PPO clip 0.2, exact KL 0.02 to the frozen BC policy. 8 updates, 32 games.

| Checkpoint | Validation |
| --- | ---: |
| Sol BC | 329.9 |
| Update 2 / 4 / 6 | 303.3 / 254.6 / 280.6 |
| Update 8 (selected) | 371.4 |

On 20 untouched test maps, update 8 scored **367.70 vs BC's 344.05** (14 wins, 6 losses; +23.65 ± 45.72): positive but within noise.

### PPO baseline

Actor-critic PPO with GAE (λ 0.95), clip 0.2, AdamW 1e-4, minibatch 16, up to 4 epochs, target KL 0.02, **no BC tether**, and a value head that BC had never trained. 16 updates, 64 games.

| Checkpoint | Validation |
| --- | ---: |
| Sol BC | 329.9 |
| Update 2 / 4 / 6 / 8 | 294.5 / 267.6 / 286.1 / 255.8 |
| Update 10 / 12 / 14 / 16 | 267.6 / 241.5 / 273.8 / 290.9 |

No checkpoint beat BC. Every update hit the KL early stop, some before a full pass, and that stop halted the critic along with the actor.

### Critic warm-up

Fit only the value head on frozen-BC rollouts, checking after every fit that no actor weight moved (after VPT App. G.1, Phasic Policy Gradient, Secrets of RLHF §5.3.3).

- Run 1, 12 rounds: fresh-probe explained variance 0.22 → 0.79, still rising when the cap hit.
- Run 2, 5 rounds: peaked at 0.839 (round 3), then 0.507 on the same maps; stopped on the plateau rule.

### Long runs: PPO with a decaying BC KL vs GRPO

- **PPO** (`sol-ppo-tether1`): starts from the warmed critic; adds ρ·KL(π<sub>BC</sub> ‖ π<sub>θ</sub>), ρ = 0.2 × 0.9995 per update; 10,000 updates planned, validation every 32.
- **GRPO** (`sol-grpo-run2`): fixed KL 0.02, a new map every update, same budget.
- Both later moved to the C sim.

<svg class="log-chart" viewBox="0 0 640 300" role="img" aria-label="Validation deliveries per game over training updates for PPO with a decaying BC KL and GRPO with a fixed KL, both from Sol BC at 329.9"><line x1="48" x2="530" y1="264.0" y2="264.0" stroke="var(--border)" stroke-width="1"/><text x="42" y="268.0" text-anchor="end" font-size="11" fill="var(--muted)">200</text><line x1="48" x2="530" y1="208.9" y2="208.9" stroke="var(--border)" stroke-width="1"/><text x="42" y="212.9" text-anchor="end" font-size="11" fill="var(--muted)">300</text><line x1="48" x2="530" y1="153.8" y2="153.8" stroke="var(--border)" stroke-width="1"/><text x="42" y="157.8" text-anchor="end" font-size="11" fill="var(--muted)">400</text><line x1="48" x2="530" y1="98.7" y2="98.7" stroke="var(--border)" stroke-width="1"/><text x="42" y="102.7" text-anchor="end" font-size="11" fill="var(--muted)">500</text><line x1="48" x2="530" y1="43.6" y2="43.6" stroke="var(--border)" stroke-width="1"/><text x="42" y="47.6" text-anchor="end" font-size="11" fill="var(--muted)">600</text><text x="48.0" y="280" text-anchor="middle" font-size="11" fill="var(--muted)">0</text><text x="157.5" y="280" text-anchor="middle" font-size="11" fill="var(--muted)">1,000</text><text x="267.1" y="280" text-anchor="middle" font-size="11" fill="var(--muted)">2,000</text><text x="376.6" y="280" text-anchor="middle" font-size="11" fill="var(--muted)">3,000</text><text x="486.2" y="280" text-anchor="middle" font-size="11" fill="var(--muted)">4,000</text><text x="289.0" y="296" text-anchor="middle" font-size="11" fill="var(--muted)">update</text><line x1="48" x2="530" y1="192.4" y2="192.4" stroke="var(--muted)" stroke-dasharray="4 4" stroke-width="1.25"/><text x="536" y="196.4" font-size="11" fill="var(--muted)">Sol BC 330</text><polyline points="48.2,218.3 48.4,232.2 51.5,228.6 55.0,223.8 58.5,220.1 62.0,215.1 65.5,198.5 69.0,189.6 72.5,179.1 76.0,172.2 79.5,173.3 83.1,174.8 86.6,182.0 90.1,187.2 93.6,180.7 97.1,174.5 100.6,170.5 104.1,157.7 107.6,156.8 111.1,164.8 114.6,161.5 118.1,164.4 121.6,167.5 125.1,169.7 128.6,178.2 132.1,188.3 135.6,188.4 139.1,187.7 142.6,187.6 146.2,173.4 149.7,177.9 153.2,181.2 156.7,178.4 160.2,174.9 163.7,180.2 167.2,170.6 170.7,165.1 174.2,154.1 177.7,157.9 181.2,151.2 184.7,145.6 188.2,142.8 191.7,155.1 195.2,139.8 198.7,134.3 202.2,127.3 205.7,122.8 209.3,122.3 212.8,132.1 216.3,135.5 219.8,133.5 223.3,135.2 226.8,119.6 230.3,114.3 233.8,115.7 237.3,117.5 240.8,118.2 244.3,134.1 247.8,122.1 251.3,123.9 254.8,129.2 258.3,123.7 261.8,120.9 265.3,129.1 268.8,117.9 272.3,103.8 275.9,108.2 279.4,107.1 282.9,110.3 286.4,110.0 289.9,115.2 293.4,116.8 296.9,120.7 300.4,120.8 303.9,131.6 307.4,135.5 310.9,120.9 314.4,120.5 317.9,112.5 321.4,107.2 324.9,107.2 328.4,110.2 331.9,106.5 335.4,122.0 339.0,119.4 342.5,127.9 346.0,134.2 349.5,130.5 353.0,117.4 356.5,113.1 360.0,96.6 363.5,98.0 367.0,96.4 370.5,97.8 374.0,100.8 377.5,107.8 381.0,109.0 384.5,115.4 388.0,109.0 391.5,114.5 395.0,114.5 398.5,103.3 402.1,95.8 405.6,97.6 409.1,86.6 412.6,80.6 416.1,90.6 419.6,87.8 423.1,87.6 426.6,92.8 430.1,94.4 433.6,85.2 437.1,75.8 440.6,71.4 444.1,67.2 447.6,68.7 451.1,77.8 454.6,82.0 458.1,97.6 461.6,104.7 465.1,108.7 468.7,98.5 472.2,105.6 475.7,97.8 479.2,92.2 482.7,81.8 486.2,90.5 489.7,90.5 493.2,85.4 496.7,88.8 500.2,90.2 503.7,82.9 507.2,82.0 510.7,80.5 514.2,91.7 517.7,101.7" fill="none" stroke="#2a6fdb" stroke-width="2" stroke-linejoin="round"/><text x="523.7" y="97.7" font-size="11" fill="#2a6fdb">PPO + BC KL</text><polyline points="51.5,208.2 55.0,197.5 58.5,187.3 62.0,175.1 65.5,177.1 69.0,173.7 72.5,178.8 76.0,184.2 79.5,192.2 83.1,191.3 86.6,184.7 90.1,172.4 93.6,174.1 97.1,167.9 100.6,162.9 104.1,167.6 107.6,176.2 111.1,170.9 114.6,179.2 118.1,176.6 121.6,172.2 125.1,160.7 128.6,154.5 132.1,149.6 135.6,158.0 139.1,156.8 142.6,159.8 146.2,155.9 149.7,155.3 153.2,151.3 156.7,153.7 160.2,156.5 163.7,165.2 167.2,162.0 170.7,157.9 174.2,163.5 177.7,166.8 181.2,169.2 184.7,184.7 188.2,185.1 191.7,182.0 195.2,181.5 198.7,176.8 202.2,168.3 205.7,184.0 209.3,181.7 212.8,175.9 216.3,168.2 219.8,159.0 223.3,141.3 226.8,138.5 230.3,127.5 233.8,130.8 237.3,128.6 240.8,135.9 244.3,125.9 247.8,146.0 251.3,149.0 254.8,160.7 258.3,156.2 261.8,168.0 265.3,166.8 268.8,172.0 272.3,170.0 275.9,167.5 279.4,165.8 282.9,158.4 286.4,160.6 289.9,147.5 293.4,140.2 296.9,142.7 300.4,153.4 303.9,145.7 307.4,157.6 310.9,167.1 314.4,162.1 317.9,146.9 321.4,138.1 324.9,130.5 328.4,133.6 331.9,145.6 335.4,143.5 339.0,154.9 342.5,171.2 346.0,163.1 349.5,154.3 353.0,162.5 356.5,164.0 360.0,149.9 363.5,146.1 367.0,147.2 370.5,142.7 374.0,141.1 377.5,144.1 381.0,150.2 384.5,146.4 388.0,147.1 391.5,146.4 395.0,143.9 398.5,141.4 402.1,136.9 405.6,133.3 409.1,123.3 412.6,122.1 416.1,121.4 419.6,123.1 423.1,118.8 426.6,119.1 430.1,119.7 433.6,117.6 437.1,124.8 440.6,127.6 444.1,129.4 447.6,120.9 451.1,131.3 454.6,116.2 458.1,121.7 461.6,114.9 465.1,127.2 468.7,120.0 472.2,131.5 475.7,126.0 479.2,128.1 482.7,115.0 486.2,116.0 489.7,103.5 493.2,103.6 496.7,111.5" fill="none" stroke="#d9822b" stroke-width="2" stroke-linejoin="round"/><text x="502.7" y="123.5" font-size="11" fill="#d9822b">GRPO</text></svg>


<p class="chart-note">Validation deliveries per game on the same 8 maps, rolling mean of 5 validations. From the local <code>metrics.jsonl</code> of each run; both stopped on 25 Oct.</p>

| Run | Updates | Best validation | Last validation | Mean of last 10 |
| --- | ---: | ---: | ---: | ---: |
| PPO + decaying BC KL | 4,288 | 605.4 (update 3,552) | 457.5 | 504.9 |
| GRPO + fixed KL | 4,108 | 528.1 (update 4,032) | 435.4 | 461.7 |

- PPO fell for the first ~32 updates (283 at update 2, 232 at update 4, 277 at update 32) before climbing.
- Peaks are selected from more than 100 validations each, so they are optimistic. **No fresh-test evaluation of these runs exists.**

### Making an update fast

- One four-game update: 96.8 s → 8.86 s, with byte-identical games (10.9×, short of the 15× goal).
- The C simulator matched Python through game over on 3 seeds (91 / 350 / 389 deliveries). Its coast step costs 0.01 s against Python's 0.130 s for a two-minute game.
- After that the learning step dominated. Changes: Muon on matrix weights plus a cosine learning rate; Cleanba-style overlap, where actors play the next group one update stale while Adam runs; mixed bf16 for new PPO runs.
- User-reported RTX 5070 timings: about 1 s per update with Muon, 0.68 s with PPO.

### From-scratch PPO

`--from-scratch` (Kaiming-uniform init, no BC, C sim, `mm-current-12`) was built on 27 Oct. On 29 Oct the review recorded that **it plateaued well below the expert**, so BC stays the starting point. No score for it is kept on this laptop.

## Era 2 — behaviour cloning (`rl-mini-metro`, November)

New experts: 31 Opus and Fable games averaging 2,345 deliveries (min 1,816, max 3,614). These games include about 200 `move_train` rescues per game, which the era-1 teachers never made.

### `move_train` edits and model size (8 unseen seeds)

| Run | Config | Checkpoint | Mean | Min–max |
| --- | --- | --- | ---: | --- |
| `experts-1800-moves-bc` | h64, 3 layers | best (epoch 10) | 214.8 | 22–568 |
| | | epoch 23 | 412.5 | 165–900 |
| `moves-bc-h128-l3-ep60` | h128, 3 layers | best | 378.5 | 113–668 |
| | | epoch 22 | **581.4** | 386–897 |
| `moves-bc-h128-l4-wd1e3-bs64` | h128, 4 layers, wd 1e-3 | epoch 60 | 384.6 | 237–566 |

- Width helped (412 → 581).
- Validation loss picked the wrong checkpoint every time. It bottoms out around epochs 10–15 while play keeps improving, so we select on game score.

### Recipe on the 128-seed benchmark

| Policy (greedy, C sim, 128 seeds) | Mean deliveries |
| --- | ---: |
| `bc-h128-l3-cos-d01`, EMA weights, epoch 40 | **586.6 ± 25** |
| `bc-h128-l3-cos-d01`, epoch 40 | 554.6 ± 23 |
| `moves-bc-h128-l3-ep60` | 523 |
| `move_train` loss weight 0.35 | 468 |
| Hidden 256 variants | 407–476 |
| LLM experts (their training games) | 2,345 |

- Best recipe: hidden 128, 3 layers, cosine LR, dropout 0.1, weight decay 1e-3, EMA 0.995.
- EMA helped at hidden 128 (+72 ± 25 at epoch 20) and not reliably at 256.
- BC games last about 700 s of game time; expert games 1,400–2,000 s. BC uses `move_train` about 4× less than the experts.

### Lookahead search over BC's own top moves

At each decision: fork the C sim for each of BC's top K candidates, play greedy BC for H seconds, and keep the best.

| Player (seeds 1000–1009) | Cap | Mean | Wall clock per game |
| --- | --- | ---: | ---: |
| Greedy BC | 20 min | 414 | seconds |
| Search K=4, H=60 s | 20 min | 1,356 ± 27 | 330 s |
| Search K=4, H=60 s | 60 min | 1,558 ± 112 | 330 s |
| Search K=8, H=60 s | 60 min | 1,630 ± 156 | 701 s |
| Search K=4, H=120 s | 60 min | 1,691 ± 104 | 647 s |
| Search K=16, H=60 s | 60 min | 1,733 ± 109 | 2,029 s |

Re-ranking only BC's top 4 moves nearly quadruples the score. **The candidate set is good; the ranking is the failure.** Search became the teacher for expert iteration: round 1 produced 128 games averaging 1,417 and 64,944 labelled decisions.

This first search was later found to **leak the future**: forks copied the station schedule. See "Honest search" below.

## Era 2 — PPO (`rl-mini-metro`, late November – December)

### The run that worked: `ppo-d2lr1e4`

- Start from BC. GAE with γ = 1 in game time (5 s unit), λ 0.95, reward scale 0.01.
- Clip 0.2, target KL 0.02, 4 epochs, minibatch 64, Muon + AdamW, cosine LR from 1e-4.
- Each update plays 12 persistent cities for 128 decisions each (a 1,536-decision group); a living city is cut and continues next update.
- Cleanba-style: rollouts overlap the optimiser step, one update stale.

**Result: 614 → 1,417 on 16 validation maps at update 2,500; 1,314.4 on the 128-seed benchmark** (update-3,000 snapshot). After that it drifted down to about 1,040 while the learning rate was still 2–5 × 10⁻⁵.

The run's own logs live on the GPU box, not this laptop. These numbers come from the write-ups `ppo-batch-study.tex` and `overnight-experiments.tex`.

### Why it drifted: batch-size and epoch study

Measured offline on six saved groups (9,216 decisions) from around update 2,500, with `scripts/ppo_batch_study.py`.

| Loss | Gradient noise scale (critical batch) |
| --- | --- |
| Value | about 30 decisions |
| Policy | unresolved: far above 1,536; per-decision noise about 1,700× the signal in squared norm |

| 4 epochs on group 613 | Train KL / clip / gain | Held-out KL / clip / gain |
| --- | --- | --- |
| Epoch 1 | 0.0074 / 0.092 / +0.034 | 0.0154 / 0.156 / +0.0015 |
| Epoch 4 | 0.0178 / 0.249 / +0.112 | 0.0122 / 0.126 / +0.0017 |

- Epochs 2–4 only fit noise in the group they train on.
- Each 64-decision actor step is close to a random step, so late training drifts.
- Conclusion: one epoch, minibatches of 256–512, put the compute into playing more decisions, and use a smaller step or a tether.

### Overnight variants from update 2,500

Scored by the paired per-map difference from the starting checkpoint on 32 validation maps.

| Arm | Change | Approx. KL | Paired vs start |
| --- | --- | ---: | ---: |
| Round 3 | LR 5e-5, 1 epoch, batch 256, tether 0.1 | 0.0006 | −6 ± 22 |
| Round 3 + shaping | + danger potential | 0.0006 | −8 ± 21 |
| `s-lr2e4-e1-b256` | LR 2e-4, 1 epoch, batch 256 | 0.0046 | −94 ± 63 |
| `s-lr1e4-e2-b128` | LR 1e-4, 2 epochs, batch 128 | 0.0102 | −32 ± 76 |
| `s-r1b` | round-1 settings | 0.0121 | −128 ± 64 |
| `a-attn2-r1` | + 2 grafted global-attention blocks | 0.0126 | −197 ± 61 |
| `f-nl25` / `f-nl50` | environment forces New Line 25% / 50% of the time | ~0.011 | −86 ± 56 / −146 ± 71 |

- Arms that barely move the policy stay level.
- Every arm that moves it (KL about 0.01) loses ground. **PPO has converged from this checkpoint.**
- Shaping does nothing once the critic is accurate (explained variance about 0.97).
- Grafted attention ran under losing settings, so it counts as untested.

### Where the ceiling comes from: line design

| Per game | PPO policy (1,088 val games) | LLM experts (31 games) |
| --- | ---: | ---: |
| Mean deliveries | 1,345 | 2,345 |
| Game length | 20.4 min | 26.4 min |
| Lines created | 3.0 | 7.0 |
| Loops closed | 0 | 1.2 |
| Train moves | 212 | 198 |
| Games ≥ 3,000 | 0 | 5 |

The policy declined New Line on all 19 offers in a probe. Forcing better line play at evaluation made it worse:

| Forced rule at evaluation | Score |
| --- | --- |
| Always take New Line | 1,173 (−177 ± 111) |
| Take New Line and fill every free slot with the policy's best create | 1,087 (−263 ± 117) |
| Let expert BC choose offers, creates and loops | 1,038 (−312 ± 140) |

The policy's three-line, train-shuffling style is a local optimum PPO can't leave.

### Honest search and expert iteration

Forks had copied the future station schedule. `csim_native_reseed_schedule` now redraws every unopened station in each fork.

| Player (maps 8, 18, 28, 38) | Mean |
| --- | ---: |
| PPO policy alone | 1,163 |
| Leaky search (4 candidates, 60 s) | 1,660 (not honest) |
| Honest search (4 candidates × 4 futures, 30 s + critic) | **1,495 (+29%)** |
| Honest search, 8 candidates | 1,333 (wider search picks noise) |

| Distil search labels into PPO policy (128 seeds; start 1,314.4) | Labels | Mean | Paired |
| --- | ---: | ---: | ---: |
| `ei1-pilot`, margin 30 | 3,045 | 1,319 | +5 ± 59 |
| `e-m30`, margin 30 | 18,647 | 1,305 | −9 ± 57 |
| `e-m15`, margin 15 | 30,749 | 1,263 | −51 ± 63 |
| `e-m30-mix`, + all 31 expert games | — | 1,296 | −19 ± 73 (creates 3.0 → 3.6) |

Search on the policy's own three-line games teaches better three-line play, not line design.

### In flight (2–3 December): no results on this laptop

- **GAIL** (state-only discriminator reward). The first version used the raw logit as reward; once the discriminator was confident that was about −5 per game second, and **the policy learned to lose fast**. Fixed to softplus(logit) ≥ 0, with label smoothing.
- **Line-count potential shaping** (`--shaping-line-coef 30`, cap 6) as cluster arm C.
- **Line designer**: a pointer decoder that outputs a whole line in one decision, trained on complete expert lines.
- **BC variants**: return-conditioned BC, AWR, Muon BC, and a BC opening followed by an expert takeover.
- **Big-batch cluster PPO** from `ppo-d2lr1e4`: 16 × 16 cities × 128 decisions = 32,768 decisions per update (28× the old batch), batched GPU rollouts. Arm A: LR 1e-4; arm B: 3e-4; arm C: A + line shaping. Each is scored on the 128 seeds.
- **Attention from scratch under BC** (`s-attn2` vs `s-plain`), the first fair test of global attention.
- A rollout-preset bug fixed on 2 Dec: PPO horizon rollouts had been hard-coded to `mm-current-12` (no free train on a new line), while validation used `mini-metro-env`.

## Threads for the writeup

1. **What an action means mattered first.** Single-step edits, the missing `wait` (377 → 781), and learned timing with its label bug.
2. **The teacher beat the correction loop.** Sol vs Sonnet was +151 per game; every DAgger variant was flat or negative.
3. **Offline metrics lied twice.** Recovery weighting had better accuracy and worse play; validation loss picked the wrong BC checkpoint.
4. **RL needed a tether and a warm critic in era 1, and big data and small steps in era 2.** Untethered short PPO lost to BC; PPO with a decaying BC KL climbed to ~505–605; `ppo-d2lr1e4` doubled BC; late drift is noise once the policy gradient is unresolvable inside a group.
5. **The ceiling is line design, not execution.** Three lines vs the experts' seven. Neither PPO nor search distillation contains that signal. This motivates the line designer, GAIL and line shaping.
6. **Search shows the headroom.** The same network scores 414 → 1,558 with leaky lookahead, and +29% with honest lookahead.
7. **Caveats to keep.** Two incomparable eras; many results are one seed and 8–20 maps; long-run peaks are development peaks without a fresh test.

## Sources

- `mini-metro-rl`: `PROGRESS.md`, `docs/training-plan.md`, `docs/ppo-training-handoff.md`, `docs/bc-recovery-comparison.md`, `docs/project-story.md`, `docs/reward-shaping.tex`, and the local `output/edit-policy/{sol-ppo-tether1,sol-grpo-run2}/metrics.jsonl`.
- `rl-mini-metro`: `docs/bc-expert-iteration.tex`, `docs/ppo-batch-study.tex`, `docs/overnight-experiments.tex`, `output/edit-policy/moves-bc-ablations-2026-11-29.md`, and the commits `fc6589e`, `d3c24c7`, `5571e24`, `b84edad`.
- W&B (era 1): [PPO baseline](https://forge.coreweave.com/wandb/brian-muen/mini-metro-rl/runs/tp7u97b4), [critic warm-up 1](https://forge.coreweave.com/wandb/brian-muen/mini-metro-rl/runs/884au828) and [2](https://forge.coreweave.com/wandb/brian-muen/mini-metro-rl/runs/e2pl7z8l), [BC comparison](https://forge.coreweave.com/wandb/brian-muen/mini-metro-rl/runs/h4sub6hj).
