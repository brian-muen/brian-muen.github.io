---
title: Action-conditioned token grouping in a Push-T world model
date: 2026-12-07
description: Whether a Push-T world model can pool its 256 patches per frame into about 64 action-dependent groups without losing training loss or rollout quality.
repo: https://github.com/brian-muen/dynamically-chunked-world-models
---

<figure class="cover">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Training loss for the full-grid and grouped world models over 100k steps, log scale.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0.03</text>
<line class="grid" x1="56" x2="662" y1="199.5" y2="199.5"/>
<text class="tick" x="48" y="203.5" text-anchor="end">0.1</text>
<line class="grid" x1="56" x2="662" y1="139.0" y2="139.0"/>
<text class="tick" x="48" y="143.0" text-anchor="end">0.3</text>
<line class="grid" x1="56" x2="662" y1="78.5" y2="78.5"/>
<text class="tick" x="48" y="82.5" text-anchor="end">1</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">3</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">0</text>
<text class="tick" x="177.2" y="284" text-anchor="middle">20</text>
<text class="tick" x="298.4" y="284" text-anchor="middle">40</text>
<text class="tick" x="419.6" y="284" text-anchor="middle">60</text>
<text class="tick" x="540.8" y="284" text-anchor="middle">80</text>
<text class="tick" x="662.0" y="284" text-anchor="middle">100</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Training step (thousands)</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Flow-matching loss</text>
<polyline class="series" fill="none" stroke="var(--series-1)" pathLength="1" points="56.3,18.0 60.2,18.0 63.9,18.0 67.8,18.0 71.4,19.1 75.4,40.6 79.0,61.8 83.0,83.1 86.9,103.4 90.5,121.6 94.5,130.1 98.1,146.5 102.0,158.4 105.7,165.7 109.6,174.9 113.3,179.9 117.2,185.1 121.1,187.6 124.8,190.0 128.7,191.5 132.3,194.4 136.3,196.4 139.9,196.7 143.9,197.8 147.8,198.7 151.4,199.7 155.4,199.9 159.0,201.6 163.0,201.9 166.6,202.2 170.5,204.6 174.5,203.4 178.1,205.4 182.0,205.4 185.7,205.6 189.6,206.9 193.3,206.4 197.2,208.0 201.1,208.4 204.8,209.0 208.7,209.6 212.3,210.1 216.3,210.7 219.9,209.6 223.9,210.4 227.5,210.9 231.4,213.2 235.4,213.6 239.0,213.1 242.9,214.0 246.6,214.6 250.5,215.5 254.2,216.7 258.1,214.9 262.0,214.9 265.7,216.2 269.6,215.5 273.2,214.7 277.2,214.9 280.8,215.0 284.8,213.9 288.7,215.3 292.3,216.7 296.3,217.3 299.9,216.9 303.8,217.7 307.5,218.3 311.4,220.6 315.1,220.4 319.0,220.3 322.9,221.2 326.6,220.3 330.5,220.4 334.1,221.2 338.1,220.6 341.7,220.4 345.7,222.2 349.6,222.2 353.2,223.5 357.2,222.8 360.8,221.9 364.8,221.8 368.4,220.9 372.3,222.5 376.3,222.3 379.9,221.9 383.8,222.3 387.5,224.0 391.4,224.0 395.1,224.1 399.0,223.7 402.9,223.7 406.6,224.3 410.5,224.9 414.1,225.0 418.1,226.5 421.7,224.9 425.7,224.4 429.3,225.3 433.2,226.0 437.2,226.4 440.8,226.2 444.7,227.4 448.4,227.3 452.3,226.1 456.0,226.1 459.9,227.0 463.8,227.0 467.5,227.3 471.4,226.7 475.0,226.1 479.0,226.5 482.6,227.4 486.6,227.1 490.5,227.9 494.1,227.1 498.1,225.9 501.7,226.4 505.6,227.5 509.3,227.7 513.2,228.7 516.9,229.1 520.8,230.1 524.7,230.4 528.4,231.1 532.3,232.1 535.9,231.9 539.9,231.9 543.5,232.3 547.5,231.5 551.4,231.2 555.0,231.4 559.0,230.6 562.6,230.8 566.5,231.6 570.2,231.5 574.1,232.0 578.1,231.8 581.7,231.4 585.6,232.8 589.3,231.9 593.2,231.9 596.8,232.1 600.8,231.7 604.7,233.4 608.4,232.8 612.3,231.9 615.9,231.4 619.9,232.3 623.5,233.8 627.5,233.6 631.1,232.9 635.0,233.8 639.0,234.2 642.6,233.1 646.5,233.3 650.2,233.3 654.1,233.0 657.8,234.6 661.7,233.0"/>
<polyline class="series" fill="none" stroke="var(--series-2)" pathLength="1" points="56.3,18.0 60.2,18.0 63.9,18.0 67.8,18.0 71.4,18.0 75.4,24.5 79.0,47.6 83.0,71.0 86.9,91.9 90.5,109.7 94.5,127.3 98.1,142.1 102.0,153.9 105.7,162.9 109.6,170.8 113.3,174.7 117.2,179.4 121.1,181.5 124.8,183.7 128.7,185.5 132.3,188.8 136.3,190.6 139.9,190.6 143.9,191.5 147.8,192.2 151.4,193.0 155.4,193.1 159.0,195.3 163.0,194.6 166.6,163.8 170.5,177.8 174.5,185.3 178.1,191.7 182.0,194.7 185.7,196.3 189.6,198.0 193.3,198.1 197.2,200.0 201.1,200.7 204.8,201.1 208.7,202.2 212.3,202.7 216.3,203.4 219.9,202.4 223.9,203.1 227.5,203.3 231.4,205.3 235.4,206.1 239.0,205.7 242.9,206.7 246.6,207.5 250.5,208.4 254.2,209.4 258.1,207.5 262.0,207.8 265.7,209.2 269.6,208.2 273.2,207.5 277.2,207.8 280.8,208.0 284.8,207.1 288.7,208.6 292.3,209.9 296.3,210.6 299.9,210.5 303.8,211.1 307.5,211.8 311.4,213.6 315.1,213.8 319.0,213.8 322.9,214.5 326.6,213.7 330.5,213.9 334.1,214.9 338.1,214.3 341.7,213.8 345.7,215.6 349.6,215.9 353.2,217.5 357.2,216.7 360.8,215.6 364.8,215.5 368.4,214.5 372.3,216.0 376.3,215.9 379.9,216.0 383.8,216.7 387.5,218.3 391.4,218.5 395.1,218.4 399.0,217.9 402.9,218.2 406.6,218.9 410.5,219.5 414.1,219.6 418.1,221.1 421.7,219.8 425.7,219.0 429.3,220.1 433.2,221.1 437.2,221.5 440.8,221.2 444.7,222.5 448.4,222.3 452.3,221.2 456.0,221.6 459.9,222.3 463.8,222.3 467.5,222.4 471.4,221.7 475.0,221.5 479.0,221.9 482.6,222.7 486.6,222.6 490.5,223.4 494.1,222.8 498.1,221.5 501.7,222.1 505.6,223.4 509.3,223.5 513.2,224.4 516.9,224.6 520.8,225.6 524.7,226.0 528.4,226.6 532.3,227.9 535.9,227.8 539.9,228.1 543.5,228.1 547.5,227.2 551.4,227.0 555.0,227.1 559.0,226.6 562.6,227.0 566.5,227.6 570.2,227.5 574.1,227.9 578.1,227.9 581.7,227.7 585.6,228.9 589.3,227.9 593.2,228.3 596.8,228.1 600.8,227.6 604.7,229.2 608.4,229.0 612.3,228.0 615.9,227.4 619.9,228.5 623.5,230.0 627.5,229.7 631.1,229.2 635.0,230.4 639.0,230.9 642.6,229.5 646.5,230.3 650.2,230.0 654.1,229.7 657.8,231.3 661.7,229.8"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Grouped</text>
</svg>
</figure>

## Setup

The baseline is the <a href="https://github.com/brian-muen/dynamically-chunked-world-models/blob/3eed074/src/open_dreams/models/latent_diffusion_forcing_world_model.py">latent diffusion-forcing world model</a> in this repo, which runs a transformer over all 256 latent patches of every Push-T frame. The grouped model adds a router after the first layers that merges similar patches into groups on the GPU using the frame and the action, runs the middle layers on those groups, and reads the result back onto the patches. An H-Net ratio loss pushes the average toward 64 groups per frame and lets single frames go above or below it. Both models train for 100k steps on the same Push-T dataset of 256×256 frames with continuous actions. The main metric is rollout PSNR: the model imagines 4 frames from real context frames and the logged actions, and each imagined frame is scored against the real one, higher being better. <a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/3eed074">Code</a>

<details class="more">
<summary>Details</summary>

- A frozen VAE turns each frame into a 32×32×4 latent, and 2×2 patches make the 16×16 grid of 256 tokens.
- The router scores every pair of patches; a FiLM layer on the leading action shifts those scores and starts at zero. Groups need not be contiguous.
- Clustering runs on the GPU: it picks seed patches until every patch is at least 0.5 similar to a seed, capped at 128 groups, then twice moves each patch to the group it is most similar to on average.
- A first grouped run clustered with exact average linkage in SciPy on the CPU, which synced to the GPU every step. It appears as a comparison in the second and third questions.
- Data: the PPO-1% Push-T set, delta actions, x-prediction with a flow-matching loss. Batch size 8, one A100 80GB per run on Della, one seed per model.
- The grouped run used commit 3eed074; the full grid and the CPU-clustering run used 47a5cbc. All three had local edits to the Della launch scripts, and the rollout and report scripts were uncommitted when this page was written.
- Training numbers are the mean of the last 20 of 2,000 logged points.

</details>

## Experiments

<h3 class="question" data-status="Answered" data-date="Dec 7">Does the ratio loss hold the token budget?</h3>
<p class="answer">Roughly: the average settles a little above the target while single frames still use very different numbers of groups.</p>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Groups per frame in the grouped model over training: batch mean, smallest and largest frame.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<line class="grid" x1="56" x2="662" y1="215.7" y2="215.7"/>
<text class="tick" x="48" y="219.7" text-anchor="end">32</text>
<line class="grid" x1="56" x2="662" y1="171.5" y2="171.5"/>
<text class="tick" x="48" y="175.5" text-anchor="end">64</text>
<line class="grid" x1="56" x2="662" y1="127.2" y2="127.2"/>
<text class="tick" x="48" y="131.2" text-anchor="end">96</text>
<line class="grid" x1="56" x2="662" y1="83.0" y2="83.0"/>
<text class="tick" x="48" y="87.0" text-anchor="end">128</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">0</text>
<text class="tick" x="177.2" y="284" text-anchor="middle">20</text>
<text class="tick" x="298.4" y="284" text-anchor="middle">40</text>
<text class="tick" x="419.6" y="284" text-anchor="middle">60</text>
<text class="tick" x="540.8" y="284" text-anchor="middle">80</text>
<text class="tick" x="662.0" y="284" text-anchor="middle">100</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Training step (thousands)</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Groups per frame</text>
<line class="ref" x1="56" x2="662" y1="171.5" y2="171.5"/>
<text class="tick" x="62" y="165.5" text-anchor="start">target 64</text>
<polyline class="series" fill="none" stroke="var(--series-1)" pathLength="1" points="56.3,83.0 60.2,92.6 63.9,114.4 67.8,134.7 71.4,145.2 75.4,151.1 79.0,152.3 83.0,152.2 86.9,150.6 90.5,149.7 94.5,147.6 98.1,148.0 102.0,151.1 105.7,152.6 109.6,155.3 113.3,154.7 117.2,158.0 121.1,159.3 124.8,157.9 128.7,157.0 132.3,160.1 136.3,160.8 139.9,160.0 143.9,161.0 147.8,161.0 151.4,163.0 155.4,164.1 159.0,164.2 163.0,163.5 166.6,163.6 170.5,165.8 174.5,166.6 178.1,166.4 182.0,166.4 185.7,166.0 189.6,165.3 193.3,162.8 197.2,164.1 201.1,164.5 204.8,164.7 208.7,162.9 212.3,164.0 216.3,164.1 219.9,164.3 223.9,165.2 227.5,163.3 231.4,164.3 235.4,165.3 239.0,163.9 242.9,163.9 246.6,163.5 250.5,161.8 254.2,164.1 258.1,163.7 262.0,165.7 265.7,166.4 269.6,162.9 273.2,163.4 277.2,163.9 280.8,160.5 284.8,159.8 288.7,159.5 292.3,163.0 296.3,161.8 299.9,158.4 303.8,161.5 307.5,160.9 311.4,160.6 315.1,161.9 319.0,158.4 322.9,157.5 326.6,155.9 330.5,156.6 334.1,156.2 338.1,154.7 341.7,156.8 345.7,156.9 349.6,155.2 353.2,154.9 357.2,156.1 360.8,155.3 364.8,157.5 368.4,155.9 372.3,158.8 376.3,157.9 379.9,160.3 383.8,161.1 387.5,160.4 391.4,162.3 395.1,161.8 399.0,162.1 402.9,160.6 406.6,159.2 410.5,156.6 414.1,155.7 418.1,156.4 421.7,158.9 425.7,161.4 429.3,161.0 433.2,162.3 437.2,164.0 440.8,163.3 444.7,162.5 448.4,162.5 452.3,161.1 456.0,163.1 459.9,160.9 463.8,163.4 467.5,162.6 471.4,162.9 475.0,161.3 479.0,162.6 482.6,166.2 486.6,165.9 490.5,162.1 494.1,162.8 498.1,159.3 501.7,160.8 505.6,161.9 509.3,162.9 513.2,162.2 516.9,159.7 520.8,161.7 524.7,160.6 528.4,160.0 532.3,161.4 535.9,159.9 539.9,161.8 543.5,164.1 547.5,164.3 551.4,164.8 555.0,163.1 559.0,162.6 562.6,160.3 566.5,162.0 570.2,161.6 574.1,160.7 578.1,159.9 581.7,164.3 585.6,167.1 589.3,164.4 593.2,164.2 596.8,164.1 600.8,160.7 604.7,163.2 608.4,162.6 612.3,164.4 615.9,166.3 619.9,168.4 623.5,167.2 627.5,164.5 631.1,163.2 635.0,166.7 639.0,164.5 642.6,161.5 646.5,161.7 650.2,161.3 654.1,161.5 657.8,161.7 661.7,162.6"/>
<polyline class="series" fill="none" stroke="var(--series-2)" pathLength="1" points="56.3,83.0 60.2,150.2 63.9,189.3 67.8,210.1 71.4,224.1 75.4,221.1 79.0,211.4 83.0,194.4 86.9,182.1 90.5,178.1 94.5,168.5 98.1,170.8 102.0,191.6 105.7,195.0 109.6,205.7 113.3,216.8 117.2,223.9 121.1,219.8 124.8,220.3 128.7,221.8 132.3,227.6 136.3,217.1 139.9,215.6 143.9,215.3 147.8,214.5 151.4,227.4 155.4,226.7 159.0,220.8 163.0,223.8 166.6,231.6 170.5,233.0 174.5,233.7 178.1,223.7 182.0,219.5 185.7,226.6 189.6,220.7 193.3,225.0 197.2,235.4 201.1,228.4 204.8,234.5 208.7,225.0 212.3,227.0 216.3,230.6 219.9,226.6 223.9,226.2 227.5,221.2 231.4,228.2 235.4,226.7 239.0,231.1 242.9,229.0 246.6,229.0 250.5,217.9 254.2,224.2 258.1,222.2 262.0,219.9 265.7,223.9 269.6,214.6 273.2,224.4 277.2,219.9 280.8,208.7 284.8,209.4 288.7,211.7 292.3,222.4 296.3,215.8 299.9,204.1 303.8,207.9 307.5,212.9 311.4,209.1 315.1,208.7 319.0,194.8 322.9,194.3 326.6,194.6 330.5,200.8 334.1,202.8 338.1,201.1 341.7,204.1 345.7,195.6 349.6,196.0 353.2,203.7 357.2,202.4 360.8,202.2 364.8,207.7 368.4,202.8 372.3,206.7 376.3,204.6 379.9,206.8 383.8,212.0 387.5,214.0 391.4,213.4 395.1,215.5 399.0,213.5 402.9,212.5 406.6,209.7 410.5,208.2 414.1,206.5 418.1,203.0 421.7,207.2 425.7,217.6 429.3,215.7 433.2,221.8 437.2,222.1 440.8,219.6 444.7,219.3 448.4,217.1 452.3,214.0 456.0,217.9 459.9,214.2 463.8,221.4 467.5,221.9 471.4,221.5 475.0,218.9 479.0,219.6 482.6,225.6 486.6,226.1 490.5,217.1 494.1,223.8 498.1,222.6 501.7,223.6 505.6,224.1 509.3,225.2 513.2,221.4 516.9,220.0 520.8,222.1 524.7,228.0 528.4,225.3 532.3,224.6 535.9,224.9 539.9,222.1 543.5,224.1 547.5,226.5 551.4,221.7 555.0,224.3 559.0,225.2 562.6,222.0 566.5,225.8 570.2,231.3 574.1,229.2 578.1,227.6 581.7,229.1 585.6,229.6 589.3,227.6 593.2,228.3 596.8,229.4 600.8,226.3 604.7,227.7 608.4,229.4 612.3,234.6 615.9,231.4 619.9,231.4 623.5,231.3 627.5,230.5 631.1,230.3 635.0,229.0 639.0,231.0 642.6,223.2 646.5,225.6 650.2,222.2 654.1,228.2 657.8,229.1 661.7,230.8"/>
<polyline class="series" fill="none" stroke="var(--series-3)" pathLength="1" points="56.3,83.0 60.2,83.0 63.9,83.2 67.8,85.1 71.4,84.5 75.4,84.3 79.0,84.4 83.0,89.4 86.9,88.6 90.5,93.1 94.5,102.9 98.1,113.7 102.0,125.0 105.7,122.1 109.6,125.7 113.3,126.4 117.2,126.7 121.1,131.6 124.8,133.1 128.7,132.4 132.3,128.4 136.3,127.1 139.9,126.6 143.9,113.4 147.8,127.6 151.4,136.6 155.4,121.4 159.0,126.9 163.0,132.2 166.6,121.7 170.5,131.3 174.5,133.9 178.1,137.7 182.0,141.6 185.7,140.1 189.6,125.8 193.3,130.7 197.2,138.5 201.1,125.6 204.8,133.4 208.7,136.6 212.3,139.8 216.3,136.6 219.9,139.5 223.9,133.2 227.5,131.7 231.4,137.7 235.4,136.6 239.0,135.1 242.9,137.2 246.6,132.0 250.5,137.3 254.2,139.3 258.1,139.6 262.0,132.7 265.7,139.7 269.6,139.1 273.2,137.8 277.2,137.9 280.8,127.2 284.8,130.6 288.7,131.6 292.3,137.0 296.3,134.4 299.9,126.5 303.8,132.1 307.5,132.4 311.4,132.6 315.1,135.8 319.0,133.8 322.9,134.4 326.6,133.0 330.5,131.4 334.1,124.3 338.1,118.7 341.7,126.5 345.7,126.1 349.6,115.8 353.2,107.7 357.2,116.3 360.8,112.1 364.8,112.9 368.4,104.2 372.3,117.0 376.3,116.4 379.9,124.3 383.8,119.7 387.5,119.9 391.4,123.6 395.1,120.8 399.0,124.2 402.9,119.8 406.6,121.4 410.5,118.9 414.1,119.6 418.1,122.5 421.7,125.1 425.7,127.6 429.3,123.3 433.2,125.3 437.2,127.6 440.8,126.1 444.7,125.4 448.4,127.9 452.3,124.1 456.0,127.3 459.9,121.2 463.8,124.7 467.5,125.5 471.4,124.8 475.0,123.0 479.0,120.3 482.6,124.6 486.6,121.2 490.5,119.4 494.1,119.0 498.1,117.9 501.7,119.1 505.6,119.7 509.3,116.0 513.2,114.7 516.9,112.4 520.8,115.1 524.7,113.0 528.4,113.1 532.3,111.3 535.9,110.1 539.9,114.0 543.5,119.2 547.5,116.2 551.4,120.1 555.0,116.0 559.0,115.3 562.6,112.8 566.5,117.5 570.2,113.5 574.1,114.8 578.1,117.8 581.7,120.6 585.6,123.2 589.3,117.1 593.2,119.4 596.8,118.1 600.8,118.3 604.7,121.0 608.4,119.0 612.3,115.0 615.9,118.5 619.9,123.2 623.5,126.1 627.5,120.5 631.1,122.4 635.0,125.3 639.0,121.1 642.6,118.8 646.5,118.9 650.2,120.3 654.1,119.8 657.8,118.0 661.7,116.6"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Mean</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Smallest frame</text>
<line x1="492" x2="512" y1="60" y2="60" stroke="var(--series-3)" stroke-width="2.25"/>
<text class="tick" x="518" y="64" text-anchor="start">Largest frame</text>
</svg>
<figcaption>Groups per frame in the grouped model, smoothed over training. The dashed line is the target.</figcaption>
</figure>

<details class="more">
<summary>Details</summary>

- The batch mean starts at 108, falls to 75 by step 2k and stays between 68 and 72 from step 10k on. Over the last 20 logged points it is 70.0, 9% above the target.
- Late in training the smallest frame in a batch uses about 21 groups and the largest about 104.
- The count depends on how noisy the frame is. On 12 held-out frames the mean rises steadily from 40 groups at noise level 0.95 to 70 at 0.45 and 97 at 0.05, so the router spends tokens on detail only once there is detail to see. The viewer in the next question plays this sweep.
- The CPU-clustering run, with exact average linkage, settled at 63.5 groups, with 46 to 91 per frame. GPU clustering cuts at the same threshold but finds slightly more groups.
- Compression target R = 4, so 256 / 4 = 64 groups on average, capped at 128.

</details>

<h3 class="question" data-status="Answered" data-date="Dec 7">What does grouping cost in loss and speed?</h3>
<p class="answer">A little loss and a faster step: the grouped model ends just above the full grid and trains faster, now that its clustering runs on the GPU.</p>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Grouped loss divided by full-grid loss over training for both grouped runs, from step 5k, log scale.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<line class="grid" x1="56" x2="662" y1="251.7" y2="251.7"/>
<text class="tick" x="48" y="255.7" text-anchor="end">1</text>
<line class="grid" x1="56" x2="662" y1="201.4" y2="201.4"/>
<text class="tick" x="48" y="205.4" text-anchor="end">2</text>
<line class="grid" x1="56" x2="662" y1="135.0" y2="135.0"/>
<text class="tick" x="48" y="139.0" text-anchor="end">5</text>
<line class="grid" x1="56" x2="662" y1="84.8" y2="84.8"/>
<text class="tick" x="48" y="88.8" text-anchor="end">10</text>
<line class="grid" x1="56" x2="662" y1="34.5" y2="34.5"/>
<text class="tick" x="48" y="38.5" text-anchor="end">20</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">0</text>
<text class="tick" x="177.2" y="284" text-anchor="middle">20</text>
<text class="tick" x="298.4" y="284" text-anchor="middle">40</text>
<text class="tick" x="419.6" y="284" text-anchor="middle">60</text>
<text class="tick" x="540.8" y="284" text-anchor="middle">80</text>
<text class="tick" x="662.0" y="284" text-anchor="middle">100</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Training step (thousands)</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Loss ratio</text>
<line class="ref" x1="56" x2="662" y1="251.7" y2="251.7"/>
<text class="tick" x="62" y="245.7" text-anchor="start">equal loss</text>
<polyline class="series" fill="none" stroke="var(--series-1)" pathLength="1" points="86.9,235.8 90.5,235.2 94.5,247.8 98.1,245.7 102.0,245.5 105.7,247.7 109.6,245.9 113.3,244.5 117.2,243.8 121.1,243.3 124.8,243.0 128.7,243.4 132.3,243.9 136.3,243.7 139.9,243.4 143.9,243.0 147.8,242.7 151.4,242.3 155.4,242.3 159.0,242.9 163.0,241.6 166.6,198.7 170.5,214.8 174.5,226.7 178.1,232.8 182.0,236.8 185.7,238.9 189.6,239.4 193.3,240.2 197.2,240.7 201.1,241.0 204.8,240.8 208.7,241.5 212.3,241.5 216.3,241.6 219.9,241.7 223.9,241.5 227.5,241.1 231.4,240.8 235.4,241.3 239.0,241.5 242.9,241.5 246.6,242.0 250.5,241.9 254.2,241.6 258.1,241.4 262.0,241.9 265.7,242.0 269.6,241.6 273.2,241.8 277.2,241.9 280.8,242.0 284.8,242.3 288.7,242.5 292.3,242.2 296.3,242.4 299.9,242.9 303.8,242.6 307.5,242.7 311.4,242.0 315.1,242.5 319.0,242.8 322.9,242.5 326.6,242.5 330.5,242.7 334.1,243.0 338.1,242.9 341.7,242.5 345.7,242.6 349.6,243.0 353.2,243.3 357.2,243.2 360.8,243.0 364.8,243.0 368.4,242.9 372.3,242.7 376.3,242.9 379.9,243.6 383.8,243.9 387.5,243.9 391.4,244.0 395.1,243.8 399.0,243.6 402.9,244.0 406.6,244.2 410.5,244.3 414.1,244.1 418.1,244.3 421.7,244.7 425.7,244.2 429.3,244.6 433.2,244.8 437.2,245.0 440.8,244.7 444.7,244.9 448.4,244.7 452.3,245.0 456.0,245.4 459.9,245.2 463.8,245.2 467.5,244.9 471.4,244.8 475.0,245.4 479.0,245.3 482.6,245.1 486.6,245.5 490.5,245.4 494.1,245.8 498.1,245.7 501.7,245.7 505.6,246.1 509.3,245.8 513.2,245.8 516.9,245.5 520.8,245.4 524.7,245.6 528.4,245.6 532.3,245.8 535.9,246.0 539.9,246.4 543.5,245.9 547.5,245.8 551.4,245.9 555.0,245.8 559.0,246.1 562.6,246.3 566.5,246.1 570.2,246.0 574.1,246.0 578.1,246.3 581.7,246.6 585.6,246.2 589.3,246.2 593.2,246.6 596.8,246.2 600.8,246.1 604.7,245.9 608.4,246.5 612.3,246.3 615.9,246.1 619.9,246.3 623.5,246.4 627.5,246.3 631.1,246.5 635.0,247.0 639.0,247.1 642.6,246.7 646.5,247.5 650.2,247.1 654.1,247.1 657.8,247.1 661.7,247.1"/>
<polyline class="series" fill="none" stroke="var(--series-2)" pathLength="1" points="86.9,237.4 90.5,228.6 94.5,242.2 98.1,241.1 102.0,242.2 105.7,35.4 109.6,60.0 113.3,93.6 117.2,127.3 121.1,159.8 124.8,184.2 128.7,205.1 132.3,217.5 136.3,201.9 139.9,212.9 143.9,223.2 147.8,229.1 151.4,232.0 155.4,234.5 159.0,236.1 163.0,235.8 166.6,236.2 170.5,235.7 174.5,236.4 178.1,237.0 182.0,237.5 185.7,237.8 189.6,237.3 193.3,237.5 197.2,229.7 201.1,224.0 204.8,230.0 208.7,234.3 212.3,235.8 216.3,237.2 219.9,238.0 223.9,238.1 227.5,238.1 231.4,237.8 235.4,238.5 239.0,238.8 242.9,83.1 246.6,44.4 250.5,86.5 254.2,122.3 258.1,159.4 262.0,187.6 265.7,205.9 269.6,220.0 273.2,228.5 277.2,232.9 280.8,235.9 284.8,237.4 288.7,237.9 292.3,238.1 296.3,238.4 299.9,238.9 303.8,239.1 307.5,239.0 311.4,238.5 315.1,238.9 319.0,239.4 322.9,239.0 326.6,239.0 330.5,239.4 334.1,239.7 338.1,239.6 341.7,239.7 345.7,239.9 349.6,240.1 353.2,240.0 357.2,239.9 360.8,206.0 364.8,220.9 368.4,227.6 372.3,232.2 376.3,235.2 379.9,237.9 383.8,239.2 387.5,239.6 391.4,239.9 395.1,239.8 399.0,239.7 402.9,240.0 406.6,240.0 410.5,240.3 414.1,240.2 418.1,240.0 421.7,240.5 425.7,240.9 429.3,240.9 433.2,241.3 437.2,241.3 440.8,241.2 444.7,241.2 448.4,241.2 452.3,241.1 456.0,241.7 459.9,241.6 463.8,241.5 467.5,241.0 471.4,241.1 475.0,241.6 479.0,241.2 482.6,240.9 486.6,241.2 490.5,241.2 494.1,241.4 498.1,242.0 501.7,242.0 505.6,241.9 509.3,241.8 513.2,241.5 516.9,241.7 520.8,241.5 524.7,241.3 528.4,241.5 532.3,241.4 535.9,241.6 539.9,241.8 543.5,241.4 547.5,241.6 551.4,241.9 555.0,241.7 559.0,242.2 562.6,242.0 566.5,241.7 570.2,242.0 574.1,241.9 578.1,242.2 581.7,242.3 585.6,241.6 589.3,242.0 593.2,242.3 596.8,241.9 600.8,242.0 604.7,242.1 608.4,242.3 612.3,242.1 615.9,242.0 619.9,242.4 623.5,242.0 627.5,242.4 631.1,242.6 635.0,243.2 639.0,242.8 642.6,242.3 646.5,242.8 650.2,242.5 654.1,242.9 657.8,242.7 661.7,242.7"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Grouped</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Grouped, CPU clustering</text>
</svg>
<figcaption>Training loss of each grouped run divided by full-grid loss, smoothed, from step 5k. Values above the dashed line mean grouping is worse.</figcaption>
</figure>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Training steps per second for the full grid and both grouped runs.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<line class="grid" x1="56" x2="662" y1="219.7" y2="219.7"/>
<text class="tick" x="48" y="223.7" text-anchor="end">2</text>
<line class="grid" x1="56" x2="662" y1="179.3" y2="179.3"/>
<text class="tick" x="48" y="183.3" text-anchor="end">4</text>
<line class="grid" x1="56" x2="662" y1="139.0" y2="139.0"/>
<text class="tick" x="48" y="143.0" text-anchor="end">6</text>
<line class="grid" x1="56" x2="662" y1="98.7" y2="98.7"/>
<text class="tick" x="48" y="102.7" text-anchor="end">8</text>
<line class="grid" x1="56" x2="662" y1="58.3" y2="58.3"/>
<text class="tick" x="48" y="62.3" text-anchor="end">10</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">0</text>
<text class="tick" x="177.2" y="284" text-anchor="middle">20</text>
<text class="tick" x="298.4" y="284" text-anchor="middle">40</text>
<text class="tick" x="419.6" y="284" text-anchor="middle">60</text>
<text class="tick" x="540.8" y="284" text-anchor="middle">80</text>
<text class="tick" x="662.0" y="284" text-anchor="middle">100</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Training step (thousands)</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Steps per second</text>
<polyline class="series" fill="none" stroke="var(--series-1)" pathLength="1" points="56.3,236.8 60.2,150.5 63.9,134.3 67.8,126.7 71.4,123.0 75.4,120.3 79.0,118.6 83.0,117.4 86.9,116.3 90.5,115.5 94.5,114.9 98.1,114.4 102.0,113.9 105.7,113.6 109.6,113.2 113.3,112.9 117.2,112.7 121.1,112.5 124.8,112.3 128.7,112.1 132.3,111.9 136.3,111.8 139.9,111.6 143.9,111.5 147.8,111.4 151.4,111.3 155.4,111.2 159.0,111.1 163.0,111.0 166.6,111.0 170.5,110.9 174.5,110.8 178.1,110.8 182.0,110.7 185.7,110.6 189.6,110.6 193.3,110.6 197.2,110.5 201.1,110.4 204.8,110.4 208.7,110.4 212.3,110.3 216.3,110.3 219.9,110.3 223.9,110.2 227.5,110.2 231.4,110.2 235.4,110.2 239.0,110.2 242.9,110.1 246.6,110.1 250.5,110.1 254.2,110.0 258.1,110.0 262.0,110.0 265.7,110.0 269.6,109.9 273.2,109.9 277.2,109.9 280.8,109.9 284.8,109.9 288.7,109.9 292.3,109.8 296.3,109.8 299.9,109.8 303.8,109.8 307.5,109.8 311.4,109.8 315.1,109.7 319.0,109.7 322.9,109.7 326.6,109.7 330.5,109.7 334.1,109.7 338.1,109.6 341.7,109.6 345.7,109.6 349.6,109.6 353.2,109.6 357.2,109.6 360.8,109.6 364.8,109.6 368.4,109.5 372.3,109.5 376.3,109.5 379.9,109.5 383.8,109.5 387.5,109.5 391.4,109.5 395.1,109.5 399.0,109.5 402.9,109.5 406.6,109.5 410.5,109.5 414.1,109.4 418.1,109.4 421.7,109.4 425.7,109.4 429.3,109.4 433.2,109.4 437.2,109.4 440.8,109.4 444.7,109.4 448.4,109.4 452.3,109.4 456.0,109.4 459.9,109.4 463.8,109.4 467.5,109.3 471.4,109.3 475.0,109.3 479.0,109.3 482.6,109.3 486.6,109.3 490.5,109.3 494.1,109.3 498.1,109.3 501.7,109.3 505.6,109.3 509.3,109.3 513.2,109.3 516.9,109.3 520.8,109.3 524.7,109.3 528.4,109.3 532.3,109.3 535.9,109.3 539.9,109.3 543.5,109.3 547.5,109.2 551.4,109.2 555.0,109.2 559.0,109.2 562.6,109.2 566.5,109.2 570.2,109.2 574.1,109.2 578.1,109.2 581.7,109.2 585.6,109.2 589.3,109.2 593.2,109.2 596.8,109.2 600.8,109.2 604.7,109.2 608.4,109.2 612.3,109.2 615.9,109.2 619.9,109.2 623.5,109.2 627.5,109.2 631.1,109.2 635.0,109.2 639.0,109.2 642.6,109.2 646.5,109.2 650.2,109.2 654.1,109.1 657.8,109.1 661.7,109.1"/>
<polyline class="series" fill="none" stroke="var(--series-2)" pathLength="1" points="56.3,243.3 60.2,153.3 63.9,128.4 67.8,115.1 71.4,108.2 75.4,102.9 79.0,99.4 83.0,96.8 86.9,94.6 90.5,92.9 94.5,91.8 98.1,90.8 102.0,89.9 105.7,89.3 109.6,88.5 113.3,87.9 117.2,87.4 121.1,87.0 124.8,86.6 128.7,86.3 132.3,85.9 136.3,85.5 139.9,85.2 143.9,85.1 147.8,84.8 151.4,84.7 155.4,84.5 159.0,84.2 163.0,84.0 166.6,83.9 170.5,83.8 174.5,83.6 178.1,83.6 182.0,83.4 185.7,83.3 189.6,83.2 193.3,83.0 197.2,82.9 201.1,82.7 204.8,82.7 208.7,82.6 212.3,82.6 216.3,82.5 219.9,82.5 223.9,82.4 227.5,82.4 231.4,82.3 235.4,82.2 239.0,82.2 242.9,82.1 246.6,82.1 250.5,82.0 254.2,82.0 258.1,81.9 262.0,81.8 265.7,81.8 269.6,81.7 273.2,81.6 277.2,81.6 280.8,81.6 284.8,81.5 288.7,81.5 292.3,81.5 296.3,81.4 299.9,81.4 303.8,81.4 307.5,81.3 311.4,81.3 315.1,81.3 319.0,81.2 322.9,81.2 326.6,81.2 330.5,81.1 334.1,81.1 338.1,81.0 341.7,81.0 345.7,81.0 349.6,80.9 353.2,80.9 357.2,80.9 360.8,80.8 364.8,80.8 368.4,80.8 372.3,80.8 376.3,80.8 379.9,80.7 383.8,80.7 387.5,80.7 391.4,80.7 395.1,80.7 399.0,80.7 402.9,80.7 406.6,80.6 410.5,80.7 414.1,80.6 418.1,80.6 421.7,80.6 425.7,80.6 429.3,80.6 433.2,80.6 437.2,80.6 440.8,80.6 444.7,80.6 448.4,80.5 452.3,80.5 456.0,80.5 459.9,80.5 463.8,80.5 467.5,80.4 471.4,80.4 475.0,80.4 479.0,80.4 482.6,80.4 486.6,80.4 490.5,80.4 494.1,80.4 498.1,80.4 501.7,80.4 505.6,80.4 509.3,80.4 513.2,80.3 516.9,80.3 520.8,80.3 524.7,80.3 528.4,80.3 532.3,80.3 535.9,80.2 539.9,80.2 543.5,80.2 547.5,80.2 551.4,80.2 555.0,80.2 559.0,80.2 562.6,80.2 566.5,80.2 570.2,80.2 574.1,80.2 578.1,80.2 581.7,80.2 585.6,80.2 589.3,80.2 593.2,80.2 596.8,80.2 600.8,80.1 604.7,80.1 608.4,80.1 612.3,80.1 615.9,80.1 619.9,80.1 623.5,80.1 627.5,80.1 631.1,80.1 635.0,80.1 639.0,80.1 642.6,80.1 646.5,80.1 650.2,80.1 654.1,80.1 657.8,80.1 661.7,80.1"/>
<polyline class="series" fill="none" stroke="var(--series-3)" pathLength="1" points="56.3,244.0 60.2,174.5 63.9,158.1 67.8,149.6 71.4,145.4 75.4,142.2 79.0,140.0 83.0,138.3 86.9,136.7 90.5,135.5 94.5,134.6 98.1,133.7 102.0,132.9 105.7,132.4 109.6,131.7 113.3,131.2 117.2,130.8 121.1,130.3 124.8,130.0 128.7,129.6 132.3,129.3 136.3,129.0 139.9,128.7 143.9,128.5 147.8,128.3 151.4,128.1 155.4,127.9 159.0,127.7 163.0,127.6 166.6,127.5 170.5,127.3 174.5,127.2 178.1,127.1 182.0,126.9 185.7,126.8 189.6,126.7 193.3,127.8 197.2,127.6 201.1,127.5 204.8,127.5 208.7,127.3 212.3,127.2 216.3,127.1 219.9,127.3 223.9,127.5 227.5,127.4 231.4,127.3 235.4,127.2 239.0,127.2 242.9,127.1 246.6,127.0 250.5,127.0 254.2,127.2 258.1,127.1 262.0,127.0 265.7,127.0 269.6,126.9 273.2,126.8 277.2,126.7 280.8,126.7 284.8,126.6 288.7,126.6 292.3,126.5 296.3,126.4 299.9,126.4 303.8,126.3 307.5,126.3 311.4,126.2 315.1,126.2 319.0,126.1 322.9,126.1 326.6,126.0 330.5,126.0 334.1,125.9 338.1,125.9 341.7,125.9 345.7,125.8 349.6,125.8 353.2,125.8 357.2,125.7 360.8,125.7 364.8,125.7 368.4,125.6 372.3,125.6 376.3,125.5 379.9,125.5 383.8,125.5 387.5,125.5 391.4,125.4 395.1,125.4 399.0,125.4 402.9,125.3 406.6,125.3 410.5,125.3 414.1,125.2 418.1,125.2 421.7,125.2 425.7,125.2 429.3,125.1 433.2,125.1 437.2,125.1 440.8,125.1 444.7,125.1 448.4,125.0 452.3,125.0 456.0,125.0 459.9,125.0 463.8,125.0 467.5,124.9 471.4,124.9 475.0,124.9 479.0,124.9 482.6,124.9 486.6,124.9 490.5,124.8 494.1,124.8 498.1,124.8 501.7,124.8 505.6,124.8 509.3,124.8 513.2,124.8 516.9,124.8 520.8,124.7 524.7,124.7 528.4,124.7 532.3,124.7 535.9,124.7 539.9,124.7 543.5,124.6 547.5,124.6 551.4,124.6 555.0,124.6 559.0,124.6 562.6,124.6 566.5,124.6 570.2,124.6 574.1,124.5 578.1,124.5 581.7,124.5 585.6,124.5 589.3,124.5 593.2,124.5 596.8,124.5 600.8,124.5 604.7,124.4 608.4,124.4 612.3,124.4 615.9,124.4 619.9,124.4 623.5,124.4 627.5,124.4 631.1,124.4 635.0,124.4 639.0,124.4 642.6,124.3 646.5,124.3 650.2,124.3 654.1,124.3 657.8,124.3 661.7,124.3"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Grouped</text>
<line x1="492" x2="512" y1="60" y2="60" stroke="var(--series-3)" stroke-width="2.25"/>
<text class="tick" x="518" y="64" text-anchor="start">Grouped, CPU clustering</text>
</svg>
<figcaption>Training steps per second for the full grid and both grouped runs.</figcaption>
</figure>

<details class="more">
<summary>Details</summary>

- Final flow-matching loss: 0.0554 grouped, 0.0520 full grid, 6.5% higher with about a quarter of the tokens in the middle layers. The CPU-clustering run ended at 0.0590, 14% higher.
- Throughput: 8.83 against 7.44 steps per second, so 3h 07m against 3h 44m for 100k steps. The CPU-clustering run managed 6.63 steps per second and took 4h 13m, because syncing to the host cost more than the smaller middle layers saved.
- Loss spikes: the grouped run has one, a single logged point at step 17.75k at 25 times the loss around it, gone 100 steps later. The CPU-clustering run had three, near steps 8k, 31k and 50k, each taking a few thousand steps to recover. The full grid has one, at step 6.2k, six times the loss around it.

</details>

<h3 class="question" data-status="Answered" data-date="Dec 7">Does the action change the grouping?</h3>
<p class="answer">Partly: flipping or masking the action rearranges about half of each frame's grouping, but which regions move is not yet checked.</p>

<figure class="fig">
<div class="gv" data-src="/experiments/dcwm/groups/"></div>
<noscript><p class="muted">The group viewer needs JavaScript.</p></noscript>
<figcaption>Groups the grouped model forms as a held-out frame goes from pure noise to clean, or over 24 steps of an episode. Hover or tap a patch to follow its group; white lines are group boundaries.</figcaption>
</figure>
<script src="/experiments/dcwm/group-viewer.js" defer></script>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Agreement between the grouping under the real action and under a flipped or masked action, for four held-out frames.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<line class="grid" x1="56" x2="662" y1="199.5" y2="199.5"/>
<text class="tick" x="48" y="203.5" text-anchor="end">0.25</text>
<line class="grid" x1="56" x2="662" y1="139.0" y2="139.0"/>
<text class="tick" x="48" y="143.0" text-anchor="end">0.5</text>
<line class="grid" x1="56" x2="662" y1="78.5" y2="78.5"/>
<text class="tick" x="48" y="82.5" text-anchor="end">0.75</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">1</text>
<text class="tick" x="131.8" y="284" text-anchor="middle">0</text>
<text class="tick" x="283.2" y="284" text-anchor="middle">1</text>
<text class="tick" x="434.8" y="284" text-anchor="middle">2</text>
<text class="tick" x="586.2" y="284" text-anchor="middle">3</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Held-out frame</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Adjusted Rand index</text>
<line class="ref" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="62" y="12.0" text-anchor="start">same grouping</text>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-1)" pathLength="1" points="131.8,126.7 283.2,159.6 434.8,179.2 586.2,93.6"/>
<circle class="marker" cx="131.8" cy="126.7" r="3.5" fill="var(--series-1)"/>
<circle class="marker" cx="283.2" cy="159.6" r="3.5" fill="var(--series-1)"/>
<circle class="marker" cx="434.8" cy="179.2" r="3.5" fill="var(--series-1)"/>
<circle class="marker" cx="586.2" cy="93.6" r="3.5" fill="var(--series-1)"/>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-2)" pathLength="1" points="131.8,156.5 283.2,126.7 434.8,126.5 586.2,120.4"/>
<circle class="marker" cx="131.8" cy="156.5" r="3.5" fill="var(--series-2)"/>
<circle class="marker" cx="283.2" cy="126.7" r="3.5" fill="var(--series-2)"/>
<circle class="marker" cx="434.8" cy="126.5" r="3.5" fill="var(--series-2)"/>
<circle class="marker" cx="586.2" cy="120.4" r="3.5" fill="var(--series-2)"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Action flipped</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Action masked</text>
</svg>
<figcaption>Agreement between the grouping under the real action and under a changed action, for four held-out frames. 1 means the same grouping.</figcaption>
</figure>

<details class="more">
<summary>Details</summary>

- Agreement is the adjusted Rand index. Mean 0.50 with the action sign-flipped and 0.53 with it masked.
- Groups per frame, real / flipped / masked: frame 0, 90 / 93 / 89; frame 1, 63 / 91 / 72; frame 2, 60 / 85 / 73; frame 3, 71 / 70 / 71. The flipped action asks for more groups in three of four frames.
- Frames come from the held-out interaction set at noise level 0.1, using the step-100k EMA weights.
- There is no reference for two noise draws under the same action, so how much of the change the action alone explains is open.
- The agreement chart comes from the CPU-clustering run. The viewer uses the GPU-clustering model; over its 12 frames at noise level 0.05, agreement with the real-action grouping is 0.58 with the action flipped and 0.46 with it masked, and it falls to about 0.35 at middle noise levels.
- In the viewer, only the newest frame is noised; the three context frames stay clean, as during a rollout. "Router input" shows the VAE decode of the noised latent the router saw. Episodes use noise level 0.1 and a window that slides one frame at a time.
- Shading runs from warm for single patches to cool for groups of 64 or more.

</details>

<h3 class="question" data-status="Answered" data-date="Dec 8">Do imagined rollouts hold up?</h3>
<p class="answer">Yes: with the sampler settings the models were trained with, grouped rollouts score within a decibel of the full grid on every held-out set.</p>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Rollout PSNR for the full-grid and grouped models on three held-out sets, 128 sampler steps.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<line class="grid" x1="56" x2="662" y1="199.5" y2="199.5"/>
<text class="tick" x="48" y="203.5" text-anchor="end">10</text>
<line class="grid" x1="56" x2="662" y1="139.0" y2="139.0"/>
<text class="tick" x="48" y="143.0" text-anchor="end">20</text>
<line class="grid" x1="56" x2="662" y1="78.5" y2="78.5"/>
<text class="tick" x="48" y="82.5" text-anchor="end">30</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">40</text>
<text class="tick" x="157.0" y="284" text-anchor="middle">BC 1%</text>
<text class="tick" x="359.0" y="284" text-anchor="middle">Interaction</text>
<text class="tick" x="561.0" y="284" text-anchor="middle">Push-away</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Held-out set</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">PSNR, 4-step rollout (dB)</text>
<line class="ref" x1="56" x2="662" y1="41.0" y2="41.0"/>
<text class="tick" x="62" y="35.0" text-anchor="start">VAE reconstruction</text>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-1)" pathLength="1" points="157.0,108.1 359.0,120.4 561.0,101.3"/>
<circle class="marker" cx="157.0" cy="108.1" r="3.5" fill="var(--series-1)"/>
<circle class="marker" cx="359.0" cy="120.4" r="3.5" fill="var(--series-1)"/>
<circle class="marker" cx="561.0" cy="101.3" r="3.5" fill="var(--series-1)"/>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-2)" pathLength="1" points="157.0,108.2 359.0,122.2 561.0,106.3"/>
<circle class="marker" cx="157.0" cy="108.2" r="3.5" fill="var(--series-2)"/>
<circle class="marker" cx="359.0" cy="122.2" r="3.5" fill="var(--series-2)"/>
<circle class="marker" cx="561.0" cy="106.3" r="3.5" fill="var(--series-2)"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Grouped</text>
</svg>
<figcaption>Rollout PSNR after 4 imagined steps on three held-out sets. The dashed line is the VAE's own reconstruction PSNR, a ceiling for both models.</figcaption>
</figure>

<figure class="fig rollouts">
<div class="rollout-clip">
  <div class="rollout-labels"><span>Ground truth</span><span>Grouped</span><span>Full grid</span></div>
  <video autoplay loop muted playsinline preload="auto" src="/experiments/dcwm/128steps/bc_1pct_ep0.mp4" aria-label="BC 1%, sequence 1: ground truth, grouped model and full grid, left to right"></video>
  <div class="rollout-name">BC 1%, sequence 1</div>
</div>
<div class="rollout-clip">
  <div class="rollout-labels"><span>Ground truth</span><span>Grouped</span><span>Full grid</span></div>
  <video autoplay loop muted playsinline preload="auto" src="/experiments/dcwm/128steps/bc_1pct_ep1.mp4" aria-label="BC 1%, sequence 2: ground truth, grouped model and full grid, left to right"></video>
  <div class="rollout-name">BC 1%, sequence 2</div>
</div>
<div class="rollout-clip">
  <div class="rollout-labels"><span>Ground truth</span><span>Grouped</span><span>Full grid</span></div>
  <video autoplay loop muted playsinline preload="auto" src="/experiments/dcwm/128steps/interaction_ep0.mp4" aria-label="Interaction, sequence 1: ground truth, grouped model and full grid, left to right"></video>
  <div class="rollout-name">Interaction, sequence 1</div>
</div>
<div class="rollout-clip">
  <div class="rollout-labels"><span>Ground truth</span><span>Grouped</span><span>Full grid</span></div>
  <video autoplay loop muted playsinline preload="auto" src="/experiments/dcwm/128steps/interaction_ep1.mp4" aria-label="Interaction, sequence 2: ground truth, grouped model and full grid, left to right"></video>
  <div class="rollout-name">Interaction, sequence 2</div>
</div>
<figcaption>Imagined 4-step rollouts at 4 frames per second. Each clip shows the real frames, the grouped model and the full grid, left to right.</figcaption>
</figure>

<details class="more">
<summary>Details</summary>

- PSNR, grouped / full grid: BC 1%, 25.1 / 25.1 dB; Interaction, 22.8 / 23.1 dB; Push-away, 25.4 / 26.2 dB. Mean gap 0.4 dB.
- Both models lose about 1.5 dB between the first and fourth imagined step on BC 1% and Interaction, and hold steady on Push-away.
- 128 sampler steps per frame with the step size used in training, KV cache on, the same sequences and noise for both models.
- 4 sequences per set, so gaps under a decibel are not resolved. A 24-sequence run over 8 steps would take about 3 GPU-hours.
- The VAE reconstructs these frames at 35.9 to 36.5 dB, so both models sit about 11 dB below what the latent space allows.
- The first rollout eval put the grouped model 5 to 10 dB behind the full grid, which led to the next question.

</details>

<h3 class="question" data-status="Answered" data-date="Dec 8">Is the gap in the model or in the eval?</h3>
<p class="answer">In the eval: the grouped model breaks down under a short sampler with a step size it never trained on, and the gap closes with the sampler it was trained for. The KV cache plays no part.</p>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Rollout PSNR over the first four imagined steps with 16 and 128 sampler steps, for both models.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<line class="grid" x1="56" x2="662" y1="211.6" y2="211.6"/>
<text class="tick" x="48" y="215.6" text-anchor="end">10</text>
<line class="grid" x1="56" x2="662" y1="163.2" y2="163.2"/>
<text class="tick" x="48" y="167.2" text-anchor="end">20</text>
<line class="grid" x1="56" x2="662" y1="114.8" y2="114.8"/>
<text class="tick" x="48" y="118.8" text-anchor="end">30</text>
<line class="grid" x1="56" x2="662" y1="66.4" y2="66.4"/>
<text class="tick" x="48" y="70.4" text-anchor="end">40</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">50</text>
<text class="tick" x="157.0" y="284" text-anchor="middle">BC 1%</text>
<text class="tick" x="359.0" y="284" text-anchor="middle">Interaction</text>
<text class="tick" x="561.0" y="284" text-anchor="middle">Push-away</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Held-out set</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">PSNR, 4-step rollout (dB)</text>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-1)" pathLength="1" points="157.0,157.5 359.0,176.7 561.0,150.9"/>
<circle class="marker" cx="157.0" cy="157.5" r="3.5" fill="var(--series-1)"/>
<circle class="marker" cx="359.0" cy="176.7" r="3.5" fill="var(--series-1)"/>
<circle class="marker" cx="561.0" cy="150.9" r="3.5" fill="var(--series-1)"/>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-2)" pathLength="1" points="157.0,183.4 359.0,184.3 561.0,183.4"/>
<circle class="marker" cx="157.0" cy="183.4" r="3.5" fill="var(--series-2)"/>
<circle class="marker" cx="359.0" cy="184.3" r="3.5" fill="var(--series-2)"/>
<circle class="marker" cx="561.0" cy="183.4" r="3.5" fill="var(--series-2)"/>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-3)" pathLength="1" points="157.0,138.2 359.0,147.9 561.0,133.0"/>
<circle class="marker" cx="157.0" cy="138.2" r="3.5" fill="var(--series-3)"/>
<circle class="marker" cx="359.0" cy="147.9" r="3.5" fill="var(--series-3)"/>
<circle class="marker" cx="561.0" cy="133.0" r="3.5" fill="var(--series-3)"/>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-4)" pathLength="1" points="157.0,138.4 359.0,149.4 561.0,137.0"/>
<circle class="marker" cx="157.0" cy="138.4" r="3.5" fill="var(--series-4)"/>
<circle class="marker" cx="359.0" cy="149.4" r="3.5" fill="var(--series-4)"/>
<circle class="marker" cx="561.0" cy="137.0" r="3.5" fill="var(--series-4)"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid, 16 steps</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Grouped, 16 steps</text>
<line x1="492" x2="512" y1="60" y2="60" stroke="var(--series-3)" stroke-width="2.25"/>
<text class="tick" x="518" y="64" text-anchor="start">Full grid, 128 steps</text>
<line x1="492" x2="512" y1="76" y2="76" stroke="var(--series-4)" stroke-width="2.25"/>
<text class="tick" x="518" y="80" text-anchor="start">Grouped, 128 steps</text>
</svg>
<figcaption>Rollout PSNR over the first four imagined steps with 16 and 128 sampler steps. Only the grouped model depends this strongly on the sampler.</figcaption>
</figure>

<details class="more">
<summary>Details</summary>

- Mean PSNR of the first four steps, 16 / 128 sampler steps: grouped 15.8 / 25.1, 15.6 / 22.9, 15.8 / 25.4 dB; full grid 21.2 / 25.2, 17.2 / 23.2, 22.5 / 26.2 dB, on BC 1%, Interaction and Push-away.
- The 16-step eval passes a step-size input of 1/16; training only used the step size of the 128-step sampler. The full grid tolerates the mismatch, the grouped model does not.
- 16-step numbers come from 24 sequences per set and 8-step rollouts, and over all 8 steps the grouped model scores 15.6 to 15.9 dB. 128-step numbers come from 4 sequences per set.
- KV cache: with the cache off, the grouped model scores the same 15.6 to 15.9 dB under the 16-step sampler. The CPU-clustering run also matched within 0.3 dB with and without the cache.
- Errors do not compound: under the 16-step sampler, the CPU-clustering run scored 8 to 11 dB even with real frames as context at every step, so the loss was in each single prediction.
- The CPU-clustering run recovers too. With 128 sampler steps, hedge noise 0.05, 8-step rollouts and 8 sequences per set it scored 22.5 / 20.6 / 25.0 dB against 23.1 / 20.8 / 26.2 dB for the full grid; under the 16-step sampler it had scored 8.6 / 9.4 / 8.3 dB.
- The very first run of this eval clipped 0–255 pixels to [0, 1] without dividing by 255, which made every score binary. All numbers here are from corrected reruns.

</details>

<h3 class="question" data-status="Answered" data-date="Dec 7">Does grouping reach a given loss with less compute?</h3>
<p class="answer">A little: the grouped model reaches each loss level with somewhat less compute, though not sooner on the clock.</p>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Training loss against cumulative training FLOPs for both models, log loss scale.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0.03</text>
<line class="grid" x1="56" x2="662" y1="199.5" y2="199.5"/>
<text class="tick" x="48" y="203.5" text-anchor="end">0.1</text>
<line class="grid" x1="56" x2="662" y1="139.0" y2="139.0"/>
<text class="tick" x="48" y="143.0" text-anchor="end">0.3</text>
<line class="grid" x1="56" x2="662" y1="78.5" y2="78.5"/>
<text class="tick" x="48" y="82.5" text-anchor="end">1</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">3</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">0</text>
<text class="tick" x="177.2" y="284" text-anchor="middle">100</text>
<text class="tick" x="298.4" y="284" text-anchor="middle">200</text>
<text class="tick" x="419.6" y="284" text-anchor="middle">300</text>
<text class="tick" x="540.8" y="284" text-anchor="middle">400</text>
<text class="tick" x="662.0" y="284" text-anchor="middle">500</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Training compute (PFLOPs)</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Flow-matching loss</text>
<polyline class="series" fill="none" stroke="var(--series-1)" pathLength="1" points="56.3,18.0 59.9,18.0 63.3,18.0 66.9,18.0 70.3,19.1 73.9,40.6 77.3,61.8 80.9,83.1 84.5,103.4 87.9,121.6 91.5,130.1 94.9,146.5 98.5,158.4 101.9,165.7 105.5,174.9 108.9,179.9 112.5,185.1 116.2,187.6 119.5,190.0 123.2,191.5 126.5,194.4 130.2,196.4 133.5,196.7 137.2,197.8 140.8,198.7 144.2,199.7 147.8,199.9 151.2,201.6 154.8,201.9 158.2,202.2 161.8,204.6 165.5,203.4 168.8,205.4 172.5,205.4 175.8,205.6 179.5,206.9 182.8,206.4 186.4,208.0 190.1,208.4 193.4,209.0 197.1,209.6 200.4,210.1 204.1,210.7 207.4,209.6 211.1,210.4 214.4,210.9 218.1,213.2 221.7,213.6 225.1,213.1 228.7,214.0 232.1,214.6 235.7,215.5 239.1,216.7 242.7,214.9 246.4,214.9 249.7,216.2 253.4,215.5 256.7,214.7 260.4,214.9 263.7,215.0 267.4,213.9 271.0,215.3 274.4,216.7 278.0,217.3 281.4,216.9 285.0,217.7 288.3,218.3 292.0,220.6 295.3,220.4 299.0,220.3 302.6,221.2 306.0,220.3 309.6,220.4 313.0,221.2 316.6,220.6 320.0,220.4 323.6,222.2 327.3,222.2 330.6,223.5 334.3,222.8 337.6,221.9 341.3,221.8 344.6,220.9 348.3,222.5 351.9,222.3 355.3,221.9 358.9,222.3 362.3,224.0 365.9,224.0 369.3,224.1 372.9,223.7 376.5,223.7 379.9,224.3 383.5,224.9 386.9,225.0 390.5,226.5 393.9,224.9 397.5,224.4 400.9,225.3 404.5,226.0 408.2,226.4 411.5,226.2 415.2,227.4 418.5,227.3 422.2,226.1 425.5,226.1 429.2,227.0 432.8,227.0 436.2,227.3 439.8,226.7 443.2,226.1 446.8,226.5 450.2,227.4 453.8,227.1 457.4,227.9 460.8,227.1 464.4,225.9 467.8,226.4 471.4,227.5 474.8,227.7 478.4,228.7 481.8,229.1 485.4,230.1 489.1,230.4 492.4,231.1 496.1,232.1 499.4,231.9 503.1,231.9 506.4,232.3 510.1,231.5 513.7,231.2 517.1,231.4 520.7,230.6 524.1,230.8 527.7,231.6 531.1,231.5 534.7,232.0 538.3,231.8 541.7,231.4 545.3,232.8 548.7,231.9 552.3,231.9 555.7,232.1 559.3,231.7 563.0,233.4 566.3,232.8 570.0,231.9 573.3,231.4 577.0,232.3 580.3,233.8 584.0,233.6 587.3,232.9 591.0,233.8 594.6,234.2 598.0,233.1 601.6,233.3 605.0,233.3 608.6,233.0 612.0,234.6 615.6,233.0"/>
<polyline class="series" fill="none" stroke="var(--series-2)" pathLength="1" points="56.2,18.0 58.6,18.0 60.8,18.0 63.2,18.0 65.5,18.0 67.9,24.5 70.1,47.6 72.5,71.0 75.0,91.9 77.2,109.7 79.6,127.3 81.8,142.1 84.2,153.9 86.5,162.9 88.9,170.8 91.1,174.7 93.5,179.4 96.0,181.5 98.2,183.7 100.6,185.5 102.8,188.8 105.3,190.6 107.5,190.6 109.9,191.5 112.3,192.2 114.5,193.0 117.0,193.1 119.2,195.3 121.6,194.6 123.8,163.8 126.3,177.8 128.7,185.3 130.9,191.7 133.3,194.7 135.6,196.3 138.0,198.0 140.2,198.1 142.6,200.0 145.0,200.7 147.3,201.1 149.7,202.2 151.9,202.7 154.3,203.4 156.6,202.4 159.0,203.1 161.2,203.3 163.6,205.3 166.0,206.1 168.3,205.7 170.7,206.7 172.9,207.5 175.3,208.4 177.6,209.4 180.0,207.5 182.4,207.8 184.6,209.2 187.0,208.2 189.3,207.5 191.7,207.8 193.9,208.0 196.3,207.1 198.7,208.6 201.0,209.9 203.4,210.6 205.6,210.5 208.0,211.1 210.3,211.8 212.7,213.6 214.9,213.8 217.3,213.8 219.8,214.5 222.0,213.7 224.4,213.9 226.6,214.9 229.0,214.3 231.3,213.8 233.7,215.6 236.1,215.9 238.3,217.5 240.8,216.7 243.0,215.6 245.4,215.5 247.6,214.5 250.0,216.0 252.5,215.9 254.7,216.0 257.1,216.7 259.3,218.3 261.8,218.5 264.0,218.4 266.4,217.9 268.8,218.2 271.1,218.9 273.5,219.5 275.7,219.6 278.1,221.1 280.3,219.8 282.8,219.0 285.0,220.1 287.4,221.1 289.8,221.5 292.1,221.2 294.5,222.5 296.7,222.3 299.1,221.2 301.4,221.6 303.8,222.3 306.2,222.3 308.4,222.4 310.8,221.7 313.1,221.5 315.5,221.9 317.7,222.7 320.1,222.6 322.5,223.4 324.8,222.8 327.2,221.5 329.4,222.1 331.8,223.4 334.1,223.5 336.5,224.4 338.7,224.6 341.1,225.6 343.5,226.0 345.8,226.6 348.2,227.9 350.4,227.8 352.8,228.1 355.1,228.1 357.5,227.2 359.9,227.0 362.1,227.1 364.5,226.6 366.8,227.0 369.2,227.6 371.4,227.5 373.8,227.9 376.3,227.9 378.5,227.7 380.9,228.9 383.1,227.9 385.6,228.3 387.8,228.1 390.2,227.6 392.6,229.2 394.8,229.0 397.3,228.0 399.5,227.4 401.9,228.5 404.1,230.0 406.6,229.7 408.8,229.2 411.2,230.4 413.6,230.9 415.8,229.5 418.3,230.3 420.5,230.0 422.9,229.7 425.1,231.3 427.6,229.8"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Grouped</text>
</svg>
<figcaption>Training loss, smoothed, against cumulative training compute. Curves that overlap mean the same loss for the same FLOPs.</figcaption>
</figure>

<details class="more">
<summary>Details</summary>

- FLOPs are counted from the architecture, not measured: the transformer's matmuls, the router and its pooling, times 3 for forward and backward. Gradient-checkpointing recompute and the frozen VAE encoder are the same per step for both models and are left out.
- Per training step: 4.62 TFLOPs for the full grid, 3.07 for the grouped model, 34% fewer. Static shapes pad the middle layers to the 128-group cap; at the mean of 70 groups it would be 2.38 TFLOPs, about half the full grid.
- PFLOPs to first reach a smoothed loss of 0.1 / 0.08 / 0.07 / 0.06: full grid 72 / 130 / 191 / 274, grouped 71 / 124 / 168 / 239. At 0.06 the grouped model needs 13% less compute.
- Wall-clock hours to the same losses: full grid 0.6 / 1.1 / 1.6 / 2.2, grouped 0.7 / 1.3 / 1.7 / 2.4. The grouped model needs more steps to each loss, which uses up the time its faster steps save.
- The CPU-clustering run needed about the same compute as the full grid, 129 and 277 PFLOPs to 0.08 and 0.06, and 1.9 and 3.8 hours.

</details>

## Takeaways

<p class="muted">Written when the project finishes.</p>

## Related work

- <a href="https://arxiv.org/abs/2507.07955">H-Net, Hwang, Wang and Gu 2025</a>: learns where to split a byte sequence into chunks end to end, with a ratio loss on how many chunks it makes. This page uses that ratio loss and moves chunking from 1D sequences to 2D frames, merging patches into groups instead of placing boundaries.
- <a href="https://arxiv.org/abs/2210.09461">Token Merging, Bolya et al. 2022</a>: merges similar tokens inside a pretrained ViT with no training. The grouping here also merges by similarity, but it is learned, depends on the action, and varies in count per frame.
- <a href="https://arxiv.org/abs/2407.01392">Diffusion Forcing, Chen et al. 2024</a>: trains a sequence model with an independent noise level per frame. The base world model trains this way.
- <a href="https://arxiv.org/abs/2411.04983">DINO-WM, Zhou et al. 2024</a>: plans on Push-T with a world model over pretrained patch features. It keeps every patch, which is the cost the grouping tries to cut.
- <a href="https://arxiv.org/abs/2411.05222">Run-Length Tokenization, Choudhury et al. 2024</a>: drops video patches that repeat across frames before the transformer. It removes repetition over time by rule; this page tries to remove repetition within a frame by learning.

## Acknowledgements

Compute on Princeton Research Computing's Della cluster.

## Experiment record

<div class="record">
<details class="rq"><summary><span class="no">1</span>Does the ratio loss hold the token budget?<span class="rq-meta">1 run · 3.1 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>Grouped world model, clustering on the GPU</b> <span>Push-T, 100k steps, batch 8, target 64 groups, cap 128</span></td></tr>
<tr><td>training</td><td class="n">1</td><td class="n">3.1</td><td>12-07 14:49 → 12-07 17:56</td><td><a href="#fig-1">1</a>, <a href="#fig-2">2</a>, <a href="#fig-3">3</a>, <a href="#fig-9">9</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/3eed074" target="_blank" rel="noopener">code</a></td></tr>
</tbody></table></div></details>
<details class="rq"><summary><span class="no">2</span>What does grouping cost in loss and speed?<span class="rq-meta">2 runs · 7.9 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>Full-grid world model, 256 tokens per frame</b> <span>Push-T, 100k steps, batch 8</span></td></tr>
<tr><td>training</td><td class="n">1</td><td class="n">3.7</td><td>12-07 07:27 → 12-07 11:11</td><td><a href="#fig-2">2</a>, <a href="#fig-3">3</a>, <a href="#fig-9">9</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/47a5cbc" target="_blank" rel="noopener">code</a></td></tr>
<tr class="group"><td colspan="5"><b>Grouped world model, clustering on the CPU</b> <span>Push-T, 100k steps, batch 8, target 64 groups, cap 128</span></td></tr>
<tr><td>training</td><td class="n">1</td><td class="n">4.2</td><td>12-07 05:23 → 12-07 09:36</td><td><a href="#fig-2">2</a>, <a href="#fig-3">3</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/47a5cbc" target="_blank" rel="noopener">code</a></td></tr>
</tbody></table></div></details>
<details class="rq"><summary><span class="no">3</span>Does the action change the grouping?<span class="rq-meta">2 runs · 0.1 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>Export the GPU-clustering checkpoint&#x27;s groups for the viewer</b> <span>12 held-out frames at 10 noise levels, 3 episodes of 24 steps, 3 actions</span></td></tr>
<tr><td>group viewer</td><td class="n">1</td><td class="n">0.1</td><td>12-08 01:02 → 12-08 01:05</td><td><a href="#fig-4">4</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/3eed074" target="_blank" rel="noopener">code</a></td></tr>
<tr class="group"><td colspan="5"><b>Export the CPU-clustering checkpoint and draw grouping maps</b> <span>four held-out frames, noise level 0.1</span></td></tr>
<tr><td>group maps</td><td class="n">1</td><td class="n">0.0</td><td>12-07 11:27 → 12-07 11:29</td><td><a href="#fig-5">5</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/47a5cbc" target="_blank" rel="noopener">code</a></td></tr>
</tbody></table></div></details>
<details class="rq"><summary><span class="no">4</span>Do imagined rollouts hold up?<span class="rq-meta">1 run · 0.6 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>4-step rollouts, 128 sampler steps, KV cache on</b> <span>3 held-out sets, 4 sequences each</span></td></tr>
<tr><td>both models</td><td class="n">1</td><td class="n">0.6</td><td>12-07 23:44 → 12-08 00:18</td><td><a href="#fig-6">6</a>, <a href="#fig-7">7</a>, <a href="#fig-8">8</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/3eed074" target="_blank" rel="noopener">code</a></td></tr>
</tbody></table></div></details>
<details class="rq"><summary><span class="no">5</span>Is the gap in the model or in the eval?<span class="rq-meta">1 run · 0.5 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>8-step rollouts, 16 sampler steps, KV cache on</b> <span>3 held-out sets, 24 sequences each</span></td></tr>
<tr><td>both models</td><td class="n">1</td><td class="n">0.5</td><td>12-07 20:24 → 12-07 20:52</td><td><a href="#fig-8">8</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/3eed074" target="_blank" rel="noopener">code</a></td></tr>
</tbody></table></div></details>
<p class="cost">Main runs: 12.2 A100 80GB-hours, 7 jobs<br>Other compute: 5.4 A100 80GB-hours, 38 jobs</p>
</div>
