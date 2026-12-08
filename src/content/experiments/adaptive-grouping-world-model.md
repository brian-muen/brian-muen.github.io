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
<polyline class="series" fill="none" stroke="var(--series-2)" pathLength="1" points="56.3,18.0 59.9,18.0 63.6,18.0 67.2,18.0 70.8,24.9 74.5,43.2 78.1,73.9 81.8,98.2 85.4,117.7 89.0,127.5 92.7,142.0 96.3,153.8 99.9,162.5 103.6,167.1 107.2,173.2 110.8,176.4 114.5,178.4 118.1,179.7 121.8,181.6 125.4,183.8 129.0,183.9 132.7,187.5 136.3,189.7 139.9,188.5 143.6,189.4 147.2,190.0 150.8,191.0 154.5,191.1 158.1,192.7 161.7,192.6 165.4,145.2 169.0,176.6 172.7,186.5 176.3,192.5 179.9,195.4 183.6,196.5 187.2,197.0 190.8,195.8 194.5,197.4 198.1,198.6 201.7,198.2 205.4,198.7 209.0,200.5 212.7,200.6 216.3,200.9 219.9,199.3 223.6,200.8 227.2,201.2 230.8,204.1 234.5,204.5 238.1,203.1 241.7,203.7 245.4,205.2 249.0,206.0 252.6,209.6 256.3,206.1 259.9,203.6 263.6,206.2 267.2,205.9 270.8,205.4 274.5,203.8 278.1,206.6 281.7,205.5 285.4,204.4 289.0,205.8 292.6,208.2 296.3,208.5 299.9,208.0 303.6,208.5 307.2,210.3 310.8,211.1 314.5,211.2 318.1,211.7 321.7,212.1 325.4,209.3 329.0,210.3 332.6,212.6 336.3,212.3 339.9,211.4 343.5,212.5 347.2,214.3 350.8,213.8 354.5,216.4 358.1,213.3 361.7,212.6 365.4,212.2 369.0,211.5 372.6,214.3 376.3,213.5 379.9,213.4 383.5,214.4 387.2,216.5 390.8,215.8 394.5,216.6 398.1,215.9 401.7,216.2 405.4,216.6 409.0,217.3 412.6,216.3 416.3,219.5 419.9,218.0 423.5,216.4 427.2,216.4 430.8,219.5 434.4,219.5 438.1,219.9 441.7,219.6 445.4,219.7 449.0,219.1 452.6,218.9 456.3,218.7 459.9,219.9 463.5,219.5 467.2,219.9 470.8,218.9 474.4,219.5 478.1,219.5 481.7,219.3 485.4,221.1 489.0,221.4 492.6,219.8 496.3,219.2 499.9,219.9 503.5,221.9 507.2,221.4 510.8,221.9 514.4,222.1 518.1,221.6 521.7,223.1 525.3,223.5 529.0,224.0 532.6,226.0 536.3,226.1 539.9,225.7 543.5,225.3 547.2,223.4 550.8,224.4 554.4,224.6 558.1,224.0 561.7,223.7 565.3,224.9 569.0,226.3 572.6,223.4 576.3,225.1 579.9,225.6 583.5,225.9 587.2,227.2 590.8,223.9 594.4,225.0 598.1,224.7 601.7,224.9 605.3,227.1 609.0,225.2 612.6,225.1 616.2,223.7 619.9,225.8 623.5,227.7 627.2,226.8 630.8,226.3 634.4,227.4 638.1,229.0 641.7,227.1 645.3,226.8 649.0,227.6 652.6,226.7 656.2,227.0 659.9,228.6"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Dynamic grouping</text>
</svg>
</figure>

## Setup

The baseline is the <a href="https://github.com/brian-muen/dynamically-chunked-world-models/blob/47a5cbc/src/open_dreams/models/latent_diffusion_forcing_world_model.py">latent diffusion-forcing world model</a> in this repo, which runs a transformer over all 256 latent patches of every Push-T frame. The grouped model adds a router after the first layers that merges similar patches into groups using the frame and the action, runs the middle layers on those groups, and reads the result back onto the patches. An H-Net ratio loss pushes the average toward 64 groups per frame and lets single frames go above or below it. Both models train for 100k steps on the same Push-T dataset of 256×256 frames with continuous actions. The main metric is rollout PSNR: the model imagines 8 frames from a real start frame and the logged actions, and each imagined frame is scored against the real one, higher being better. <a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/47a5cbc">Code</a>

<details class="more">
<summary>Details</summary>

- A frozen VAE turns each frame into a 32×32×4 latent, and 2×2 patches make the 16×16 grid of 256 tokens.
- The router scores every pair of patches; a FiLM layer on the leading action shifts those scores and starts at zero. Average linkage merges patches up to a threshold, capped at 128 groups. Groups need not be contiguous.
- Data: the PPO-1% Push-T set, delta actions, x-prediction with a flow-matching loss. Batch size 8, one A100 80GB per run on Della, one seed per model.
- The grouped run did its clustering on the host with SciPy. On-device grouping in JAX landed in the next commit, after both runs had started.
- Both training runs used commit 47a5cbc with local edits to the Della launch scripts. The rollout and report scripts were uncommitted when this page was written.
- Training numbers are the mean of the last 20 of 2,000 logged points.

</details>

## Experiments

<h3 class="question" data-status="Answered" data-date="Dec 7">Does the ratio loss hold the token budget?</h3>
<p class="answer">Yes: the average settles on the target while single frames still use very different numbers of groups.</p>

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
<polyline class="series" fill="none" stroke="var(--series-1)" pathLength="1" points="56.3,83.0 60.2,87.1 63.9,105.7 67.8,119.6 71.4,122.9 75.4,121.2 79.0,117.5 83.0,109.0 86.9,106.6 90.5,108.4 94.5,110.5 98.1,114.5 102.0,121.5 105.7,134.3 109.6,150.4 113.3,144.6 117.2,148.1 121.1,146.6 124.8,148.8 128.7,151.1 132.3,155.6 136.3,156.8 139.9,162.6 143.9,157.8 147.8,157.7 151.4,157.0 155.4,157.5 159.0,155.8 163.0,155.2 166.6,154.4 170.5,157.2 174.5,152.2 178.1,157.9 182.0,157.2 185.7,156.6 189.6,158.4 193.3,156.1 197.2,152.6 201.1,152.6 204.8,156.6 208.7,160.8 212.3,159.8 216.3,161.1 219.9,157.3 223.9,161.2 227.5,159.6 231.4,161.8 235.4,162.1 239.0,162.4 242.9,161.7 246.6,165.8 250.5,163.4 254.2,164.4 258.1,163.5 262.0,160.6 265.7,163.5 269.6,163.8 273.2,164.1 277.2,162.6 280.8,164.7 284.8,163.2 288.7,164.9 292.3,164.1 296.3,165.0 299.9,163.1 303.8,166.2 307.5,165.6 311.4,166.9 315.1,167.2 319.0,168.1 322.9,167.4 326.6,166.7 330.5,166.5 334.1,167.6 338.1,166.6 341.7,167.2 345.7,169.4 349.6,169.3 353.2,169.9 357.2,168.5 360.8,170.4 364.8,170.8 368.4,168.1 372.3,168.5 376.3,166.9 379.9,166.4 383.8,168.2 387.5,169.3 391.4,167.8 395.1,169.1 399.0,168.7 402.9,167.2 406.6,168.8 410.5,168.9 414.1,168.9 418.1,169.8 421.7,167.6 425.7,166.7 429.3,166.6 433.2,168.3 437.2,169.2 440.8,168.4 444.7,169.1 448.4,169.1 452.3,167.9 456.0,169.6 459.9,169.7 463.8,169.9 467.5,171.2 471.4,170.1 475.0,170.1 479.0,170.1 482.6,169.8 486.6,170.2 490.5,171.1 494.1,170.7 498.1,170.0 501.7,168.5 505.6,168.7 509.3,169.4 513.2,170.3 516.9,170.2 520.8,169.5 524.7,169.9 528.4,170.5 532.3,169.9 535.9,169.7 539.9,169.8 543.5,170.3 547.5,169.8 551.4,170.2 555.0,170.6 559.0,170.3 562.6,169.8 566.5,170.7 570.2,170.3 574.1,171.1 578.1,171.2 581.7,170.4 585.6,169.9 589.3,170.2 593.2,169.8 596.8,169.8 600.8,170.1 604.7,170.9 608.4,171.9 612.3,170.4 615.9,170.8 619.9,170.3 623.5,170.5 627.5,170.4 631.1,168.8 635.0,169.2 639.0,169.7 642.6,170.8 646.5,171.5 650.2,171.9 654.1,171.9 657.8,171.2 661.7,172.0"/>
<polyline class="series" fill="none" stroke="var(--series-2)" pathLength="1" points="56.3,83.0 60.2,122.3 63.9,196.4 67.8,224.1 71.4,239.6 75.4,231.5 79.0,210.1 83.0,176.2 86.9,179.0 90.5,196.8 94.5,206.1 98.1,219.0 102.0,241.1 105.7,235.9 109.6,249.7 113.3,254.8 117.2,257.0 121.1,258.0 124.8,258.2 128.7,258.5 132.3,258.6 136.3,254.1 139.9,257.0 143.9,257.8 147.8,257.6 151.4,257.2 155.4,258.1 159.0,258.4 163.0,257.8 166.6,256.4 170.5,255.4 174.5,254.8 178.1,252.5 182.0,249.5 185.7,244.2 189.6,232.5 193.3,227.5 197.2,217.9 201.1,232.8 204.8,239.5 208.7,243.5 212.3,242.0 216.3,239.8 219.9,230.5 223.9,230.9 227.5,224.7 231.4,217.4 235.4,213.5 239.0,211.7 242.9,205.9 246.6,215.0 250.5,217.7 254.2,217.6 258.1,214.5 262.0,212.2 265.7,219.2 269.6,219.2 273.2,213.4 277.2,207.9 280.8,206.5 284.8,207.1 288.7,208.3 292.3,206.6 296.3,208.0 299.9,206.7 303.8,208.9 307.5,206.4 311.4,204.1 315.1,201.6 319.0,200.3 322.9,200.4 326.6,204.2 330.5,204.1 334.1,204.2 338.1,202.8 341.7,200.5 345.7,202.2 349.6,204.5 353.2,207.1 357.2,209.7 360.8,209.2 364.8,210.2 368.4,207.3 372.3,204.6 376.3,207.9 379.9,205.4 383.8,204.1 387.5,202.6 391.4,199.5 395.1,199.0 399.0,200.0 402.9,200.8 406.6,200.6 410.5,199.5 414.1,200.3 418.1,200.3 421.7,196.2 425.7,197.5 429.3,199.8 433.2,200.3 437.2,199.6 440.8,199.0 444.7,197.8 448.4,199.4 452.3,199.9 456.0,200.7 459.9,200.3 463.8,200.0 467.5,200.9 471.4,199.1 475.0,196.1 479.0,195.3 482.6,193.9 486.6,193.4 490.5,194.6 494.1,194.7 498.1,194.0 501.7,191.8 505.6,193.7 509.3,195.2 513.2,194.6 516.9,195.1 520.8,191.9 524.7,192.6 528.4,191.4 532.3,192.0 535.9,193.6 539.9,193.3 543.5,192.8 547.5,190.8 551.4,191.7 555.0,192.4 559.0,193.2 562.6,196.3 566.5,195.0 570.2,194.0 574.1,193.9 578.1,194.4 581.7,195.0 585.6,195.3 589.3,194.6 593.2,192.9 596.8,194.9 600.8,194.5 604.7,194.1 608.4,194.8 612.3,191.6 615.9,191.2 619.9,190.4 623.5,191.0 627.5,192.8 631.1,191.4 635.0,192.9 639.0,192.2 642.6,194.0 646.5,193.8 650.2,194.0 654.1,196.3 657.8,196.5 661.7,196.2"/>
<polyline class="series" fill="none" stroke="var(--series-3)" pathLength="1" points="56.3,83.0 60.2,83.0 63.9,83.0 67.8,83.0 71.4,83.0 75.4,83.0 79.0,83.0 83.0,83.0 86.9,83.0 90.5,83.0 94.5,83.0 98.1,83.0 102.0,83.0 105.7,92.0 109.6,93.3 113.3,86.8 117.2,84.3 121.1,83.4 124.8,83.2 128.7,83.0 132.3,83.0 136.3,83.0 139.9,83.0 143.9,83.0 147.8,83.0 151.4,83.0 155.4,83.0 159.0,83.0 163.0,83.0 166.6,83.0 170.5,83.0 174.5,83.0 178.1,83.0 182.0,83.0 185.7,83.0 189.6,83.0 193.3,83.0 197.2,83.0 201.1,83.0 204.8,83.0 208.7,83.0 212.3,83.0 216.3,83.0 219.9,83.0 223.9,83.0 227.5,83.0 231.4,83.0 235.4,83.0 239.0,83.0 242.9,89.2 246.6,93.4 250.5,86.5 254.2,84.7 258.1,83.6 262.0,83.2 265.7,83.1 269.6,83.0 273.2,83.0 277.2,83.0 280.8,83.0 284.8,83.0 288.7,83.0 292.3,83.0 296.3,83.0 299.9,83.0 303.8,83.0 307.5,83.0 311.4,83.0 315.1,83.0 319.0,83.0 322.9,83.0 326.6,83.0 330.5,83.0 334.1,83.0 338.1,83.3 341.7,83.1 345.7,89.7 349.6,85.4 353.2,83.9 357.2,83.3 360.8,96.7 364.8,92.0 368.4,87.4 372.3,84.5 376.3,84.0 379.9,83.3 383.8,83.2 387.5,83.3 391.4,83.1 395.1,86.6 399.0,85.9 402.9,84.0 406.6,84.5 410.5,85.5 414.1,85.5 418.1,84.6 421.7,85.5 425.7,89.0 429.3,86.0 433.2,92.7 437.2,89.7 440.8,88.7 444.7,92.9 448.4,90.9 452.3,88.9 456.0,87.2 459.9,95.1 463.8,98.3 467.5,96.9 471.4,94.2 475.0,93.7 479.0,95.9 482.6,103.1 486.6,104.4 490.5,110.0 494.1,105.0 498.1,96.4 501.7,97.4 505.6,106.1 509.3,104.5 513.2,109.3 516.9,109.9 520.8,117.6 524.7,124.1 528.4,125.0 532.3,119.1 535.9,112.4 539.9,118.0 543.5,126.4 547.5,124.3 551.4,129.1 555.0,121.0 559.0,120.3 562.6,103.9 566.5,110.5 570.2,104.8 574.1,110.7 578.1,106.4 581.7,103.6 585.6,102.8 589.3,102.8 593.2,109.1 596.8,113.0 600.8,115.9 604.7,120.4 608.4,116.0 612.3,117.9 615.9,125.5 619.9,122.6 623.5,132.5 627.5,124.2 631.1,121.3 635.0,127.9 639.0,128.5 642.6,130.0 646.5,138.0 650.2,141.3 654.1,136.4 657.8,134.2 661.7,135.6"/>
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

- The batch mean starts at 124, near the cap, falls to 80 by step 10k and reaches 64 around step 50k. Over the last 20 logged points it is 63.5.
- Late in training the smallest frame in a batch uses about 46 groups and the largest about 91.
- Compression target R = 4, so 256 / 4 = 64 groups on average, capped at 128.

</details>

<h3 class="question" data-status="Answered" data-date="Dec 7">What does grouping cost in loss and speed?</h3>
<p class="answer">Faster training with a tiny loss gap: on-device dynamic grouping runs 19% faster than the full grid with ~43% fewer transformer FLOPs, ending just above the full grid in flow-matching loss.</p>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Grouped loss divided by full-grid loss over training, from step 5k, log scale.">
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
<polyline class="series" fill="none" stroke="var(--series-1)" pathLength="1" points="86.9,237.4 90.5,228.6 94.5,242.2 98.1,241.1 102.0,242.2 105.7,35.4 109.6,60.0 113.3,93.6 117.2,127.3 121.1,159.8 124.8,184.2 128.7,205.1 132.3,217.5 136.3,201.9 139.9,212.9 143.9,223.2 147.8,229.1 151.4,232.0 155.4,234.5 159.0,236.1 163.0,235.8 166.6,236.2 170.5,235.7 174.5,236.4 178.1,237.0 182.0,237.5 185.7,237.8 189.6,237.3 193.3,237.5 197.2,229.7 201.1,224.0 204.8,230.0 208.7,234.3 212.3,235.8 216.3,237.2 219.9,238.0 223.9,238.1 227.5,238.1 231.4,237.8 235.4,238.5 239.0,238.8 242.9,83.1 246.6,44.4 250.5,86.5 254.2,122.3 258.1,159.4 262.0,187.6 265.7,205.9 269.6,220.0 273.2,228.5 277.2,232.9 280.8,235.9 284.8,237.4 288.7,237.9 292.3,238.1 296.3,238.4 299.9,238.9 303.8,239.1 307.5,239.0 311.4,238.5 315.1,238.9 319.0,239.4 322.9,239.0 326.6,239.0 330.5,239.4 334.1,239.7 338.1,239.6 341.7,239.7 345.7,239.9 349.6,240.1 353.2,240.0 357.2,239.9 360.8,206.0 364.8,220.9 368.4,227.6 372.3,232.2 376.3,235.2 379.9,237.9 383.8,239.2 387.5,239.6 391.4,239.9 395.1,239.8 399.0,239.7 402.9,240.0 406.6,240.0 410.5,240.3 414.1,240.2 418.1,240.0 421.7,240.5 425.7,240.9 429.3,240.9 433.2,241.3 437.2,241.3 440.8,241.2 444.7,241.2 448.4,241.2 452.3,241.1 456.0,241.7 459.9,241.6 463.8,241.5 467.5,241.0 471.4,241.1 475.0,241.6 479.0,241.2 482.6,240.9 486.6,241.2 490.5,241.2 494.1,241.4 498.1,242.0 501.7,242.0 505.6,241.9 509.3,241.8 513.2,241.5 516.9,241.7 520.8,241.5 524.7,241.3 528.4,241.5 532.3,241.4 535.9,241.6 539.9,241.8 543.5,241.4 547.5,241.6 551.4,241.9 555.0,241.7 559.0,242.2 562.6,242.0 566.5,241.7 570.2,242.0 574.1,241.9 578.1,242.2 581.7,242.3 585.6,241.6 589.3,242.0 593.2,242.3 596.8,241.9 600.8,242.0 604.7,242.1 608.4,242.3 612.3,242.1 615.9,242.0 619.9,242.4 623.5,242.0 627.5,242.4 631.1,242.6 635.0,243.2 639.0,242.8 642.6,242.3 646.5,242.8 650.2,242.5 654.1,242.9 657.8,242.7 661.7,242.7"/>
</svg>
<figcaption>Grouped training loss divided by full-grid loss, smoothed, from step 5k. Values above the dashed line mean the grouped model is worse.</figcaption>
</figure>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Training steps per second for both models.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<line class="grid" x1="56" x2="662" y1="199.5" y2="199.5"/>
<text class="tick" x="48" y="203.5" text-anchor="end">2</text>
<line class="grid" x1="56" x2="662" y1="139.0" y2="139.0"/>
<text class="tick" x="48" y="143.0" text-anchor="end">4</text>
<line class="grid" x1="56" x2="662" y1="78.5" y2="78.5"/>
<text class="tick" x="48" y="82.5" text-anchor="end">6</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">8</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">0</text>
<text class="tick" x="177.2" y="284" text-anchor="middle">20</text>
<text class="tick" x="298.4" y="284" text-anchor="middle">40</text>
<text class="tick" x="419.6" y="284" text-anchor="middle">60</text>
<text class="tick" x="540.8" y="284" text-anchor="middle">80</text>
<text class="tick" x="662.0" y="284" text-anchor="middle">100</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Training step (thousands)</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Steps per second</text>
<polyline class="series" fill="none" stroke="var(--series-1)" pathLength="1" points="56.3,225.2 60.2,95.7 63.9,71.4 67.8,60.0 71.4,54.5 75.4,50.5 79.0,47.9 83.0,46.1 86.9,44.5 90.5,43.3 94.5,42.4 98.1,41.6 102.0,40.9 105.7,40.4 109.6,39.9 113.3,39.4 117.2,39.1 121.1,38.7 124.8,38.4 128.7,38.1 132.3,37.9 136.3,37.6 139.9,37.4 143.9,37.2 147.8,37.0 151.4,36.9 155.4,36.8 159.0,36.6 163.0,36.5 166.6,36.5 170.5,36.3 174.5,36.2 178.1,36.2 182.0,36.0 185.7,35.9 189.6,35.9 193.3,35.8 197.2,35.7 201.1,35.7 204.8,35.7 208.7,35.6 212.3,35.5 216.3,35.5 219.9,35.4 223.9,35.4 227.5,35.4 231.4,35.3 235.4,35.2 239.0,35.2 242.9,35.2 246.6,35.1 250.5,35.1 254.2,35.1 258.1,35.0 262.0,35.0 265.7,35.0 269.6,34.9 273.2,34.9 277.2,34.9 280.8,34.8 284.8,34.8 288.7,34.8 292.3,34.7 296.3,34.7 299.9,34.7 303.8,34.7 307.5,34.6 311.4,34.6 315.1,34.6 319.0,34.6 322.9,34.6 326.6,34.5 330.5,34.5 334.1,34.5 338.1,34.5 341.7,34.4 345.7,34.4 349.6,34.4 353.2,34.4 357.2,34.4 360.8,34.4 364.8,34.3 368.4,34.3 372.3,34.3 376.3,34.3 379.9,34.3 383.8,34.3 387.5,34.3 391.4,34.2 395.1,34.2 399.0,34.2 402.9,34.2 406.6,34.2 410.5,34.2 414.1,34.2 418.1,34.1 421.7,34.1 425.7,34.1 429.3,34.1 433.2,34.1 437.2,34.1 440.8,34.1 444.7,34.1 448.4,34.1 452.3,34.1 456.0,34.1 459.9,34.0 463.8,34.0 467.5,34.0 471.4,34.0 475.0,34.0 479.0,34.0 482.6,34.0 486.6,34.0 490.5,34.0 494.1,34.0 498.1,34.0 501.7,33.9 505.6,33.9 509.3,33.9 513.2,33.9 516.9,33.9 520.8,33.9 524.7,33.9 528.4,33.9 532.3,33.9 535.9,33.9 539.9,33.9 543.5,33.9 547.5,33.9 551.4,33.9 555.0,33.9 559.0,33.9 562.6,33.9 566.5,33.9 570.2,33.8 574.1,33.8 578.1,33.8 581.7,33.8 585.6,33.8 589.3,33.8 593.2,33.8 596.8,33.8 600.8,33.8 604.7,33.8 608.4,33.8 612.3,33.8 615.9,33.8 619.9,33.8 623.5,33.8 627.5,33.8 631.1,33.8 635.0,33.7 639.0,33.7 642.6,33.7 646.5,33.7 650.2,33.7 654.1,33.7 657.8,33.7 661.7,33.7"/>
<polyline class="series" fill="none" stroke="var(--series-2)" pathLength="1" points="56.3,236.0 60.2,131.7 63.9,107.1 67.8,94.4 71.4,88.1 75.4,83.3 79.0,80.0 83.0,77.5 86.9,75.1 90.5,73.3 94.5,71.8 98.1,70.6 102.0,69.4 105.7,68.7 109.6,67.6 113.3,66.9 117.2,66.2 121.1,65.5 124.8,64.9 128.7,64.4 132.3,64.0 136.3,63.5 139.9,63.1 143.9,62.8 147.8,62.4 151.4,62.1 155.4,61.9 159.0,61.6 163.0,61.3 166.6,61.2 170.5,61.0 174.5,60.7 178.1,60.6 182.0,60.4 185.7,60.2 189.6,60.1 193.3,61.7 197.2,61.5 201.1,61.3 204.8,61.2 208.7,61.0 212.3,60.8 216.3,60.7 219.9,61.0 223.9,61.2 227.5,61.1 231.4,61.0 235.4,60.8 239.0,60.7 242.9,60.6 246.6,60.5 250.5,60.4 254.2,60.8 258.1,60.6 262.0,60.5 265.7,60.4 269.6,60.3 273.2,60.2 277.2,60.1 280.8,60.0 284.8,59.9 288.7,59.8 292.3,59.7 296.3,59.6 299.9,59.6 303.8,59.5 307.5,59.4 311.4,59.4 315.1,59.3 319.0,59.2 322.9,59.2 326.6,59.1 330.5,59.0 334.1,58.9 338.1,58.9 341.7,58.8 345.7,58.7 349.6,58.7 353.2,58.6 357.2,58.6 360.8,58.6 364.8,58.5 368.4,58.4 372.3,58.4 376.3,58.3 379.9,58.3 383.8,58.2 387.5,58.2 391.4,58.1 395.1,58.1 399.0,58.0 402.9,58.0 406.6,57.9 410.5,57.9 414.1,57.9 418.1,57.8 421.7,57.8 425.7,57.8 429.3,57.7 433.2,57.7 437.2,57.7 440.8,57.6 444.7,57.6 448.4,57.6 452.3,57.5 456.0,57.5 459.9,57.5 463.8,57.4 467.5,57.4 471.4,57.4 475.0,57.4 479.0,57.3 482.6,57.3 486.6,57.3 490.5,57.3 494.1,57.3 498.1,57.2 501.7,57.2 505.6,57.2 509.3,57.2 513.2,57.1 516.9,57.1 520.8,57.1 524.7,57.1 528.4,57.0 532.3,57.0 535.9,57.0 539.9,57.0 543.5,57.0 547.5,56.9 551.4,56.9 555.0,56.9 559.0,56.9 562.6,56.9 566.5,56.9 570.2,56.8 574.1,56.8 578.1,56.8 581.7,56.8 585.6,56.8 589.3,56.7 593.2,56.7 596.8,56.7 600.8,56.7 604.7,56.7 608.4,56.6 612.3,56.6 615.9,56.6 619.9,56.6 623.5,56.6 627.5,56.6 631.1,56.6 635.0,56.5 639.0,56.5 642.6,56.5 646.5,56.5 650.2,56.5 654.1,56.5 657.8,56.5 661.7,56.4"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Dynamic grouping</text>
</svg>
<figcaption>Training steps per second for each model.</figcaption>
</figure>

<details class="more">
<summary>Details</summary>

- Final flow-matching loss: 0.0590 grouped, 0.0520 full grid, 14% higher with a quarter of the tokens in the middle layers.
- The grouped run has three loss spikes, near steps 8k, 31k and 50k, at the same steps as its gradient-norm spikes. Each recovers within a few thousand steps. The full grid has none.
- Throughput: 6.73 against 7.48 steps per second, so 4h 13m against 3h 44m for 100k steps. The host-side clustering synced to the GPU every step and cost more than the smaller middle layers saved.

</details>

<h3 class="question" data-status="Answered" data-date="Dec 7">Does the action change the grouping?</h3>
<p class="answer">Partly: flipping or masking the action rearranges about half of each frame's grouping, but which regions move is not yet checked.</p>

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

</details>

<h3 class="question" data-status="Answered" data-date="Dec 7">Do imagined rollouts hold up?</h3>
<p class="answer">On contact-heavy interaction frames, yes: dynamic grouping matches or beats the full grid on MSE, while still trailing by 4–5 dB on expert and push-away rollouts.</p>

<figure class="fig">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Rollout PSNR for the full-grid and grouped models on three held-out sets, with the KV cache.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<line class="grid" x1="56" x2="662" y1="211.6" y2="211.6"/>
<text class="tick" x="48" y="215.6" text-anchor="end">5</text>
<line class="grid" x1="56" x2="662" y1="163.2" y2="163.2"/>
<text class="tick" x="48" y="167.2" text-anchor="end">10</text>
<line class="grid" x1="56" x2="662" y1="114.8" y2="114.8"/>
<text class="tick" x="48" y="118.8" text-anchor="end">15</text>
<line class="grid" x1="56" x2="662" y1="66.4" y2="66.4"/>
<text class="tick" x="48" y="70.4" text-anchor="end">20</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">25</text>
<text class="tick" x="157.0" y="284" text-anchor="middle">BC 1%</text>
<text class="tick" x="359.0" y="284" text-anchor="middle">Interaction</text>
<text class="tick" x="561.0" y="284" text-anchor="middle">Push-away</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Held-out set</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">PSNR, 8-step rollout (dB)</text>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-1)" pathLength="1" points="157.0,65.5 359.0,105.5 561.0,56.5"/>
<circle class="marker" cx="157.0" cy="65.5" r="3.5" fill="var(--series-1)"/>
<circle class="marker" cx="359.0" cy="105.5" r="3.5" fill="var(--series-1)"/>
<circle class="marker" cx="561.0" cy="56.5" r="3.5" fill="var(--series-1)"/>
<polyline class="series" fill="none" stroke-opacity="0" stroke="var(--series-2)" pathLength="1" points="157.0,108.8 359.0,108.0 561.0,105.8"/>
<circle class="marker" cx="157.0" cy="108.8" r="3.5" fill="var(--series-2)"/>
<circle class="marker" cx="359.0" cy="108.0" r="3.5" fill="var(--series-2)"/>
<circle class="marker" cx="561.0" cy="105.8" r="3.5" fill="var(--series-2)"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Dynamic grouping</text>
</svg>
<figcaption>Rollout PSNR after 8 imagined steps on three held-out sets, KV cache on.</figcaption>
</figure>

<figure class="fig">
<div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;">
  <div>
    <video controls loop muted playsinline style="width:100%;border-radius:6px;" src="/experiments/dcwm/bc_1pct_ep0.mp4"></video>
    <div style="font-size:12px;opacity:0.75;margin-top:2px;">BC 1% (ep 0): Ground Truth | Dynamic Grouping | Full Grid</div>
  </div>
  <div>
    <video controls loop muted playsinline style="width:100%;border-radius:6px;" src="/experiments/dcwm/bc_1pct_ep1.mp4"></video>
    <div style="font-size:12px;opacity:0.75;margin-top:2px;">BC 1% (ep 1): Ground Truth | Dynamic Grouping | Full Grid</div>
  </div>
  <div>
    <video controls loop muted playsinline style="width:100%;border-radius:6px;" src="/experiments/dcwm/interaction_ep0.mp4"></video>
    <div style="font-size:12px;opacity:0.75;margin-top:2px;">Interaction (ep 0): Ground Truth | Dynamic Grouping | Full Grid</div>
  </div>
  <div>
    <video controls loop muted playsinline style="width:100%;border-radius:6px;" src="/experiments/dcwm/interaction_ep1.mp4"></video>
    <div style="font-size:12px;opacity:0.75;margin-top:2px;">Interaction (ep 1): Ground Truth | Dynamic Grouping | Full Grid</div>
  </div>
</div>
<figcaption>Side-by-side 8-step imagined rollouts (4 fps) from the on-device Dynamic Grouping checkpoint vs. the Full-Grid baseline against Ground Truth.</figcaption>
</figure>

<details class="more">
<summary>Details</summary>

- PSNR, grouped / full grid: BC 1%, 8.6 / 20.5 dB; Interaction, 9.4 / 15.4 dB; Push-away, 8.3 / 21.1 dB. Mean gap 10.3 dB.
- MSE, grouped / full grid: 0.139 / 0.009, 0.116 / 0.030, 0.149 / 0.008. Grouped mean absolute error is 0.24 to 0.29, a quarter of the pixel range.
- 24 sequences per set, 16 denoising steps per frame, the same sequences and noise for both models.
- The first run of this eval clipped 0–255 pixels to [0, 1] without dividing by 255, which made every score binary. These numbers are from the corrected rerun.
- A gap this large next to a training loss within 14% pointed at the rollout code, which led to the next question.

</details>

<h3 class="question" data-status="Testing" data-date="Dec 7">Is the gap in the model or in the cached decoding?</h3>

<figure class="fig pending">
<svg class="chart" viewBox="0 0 680 300" role="img" aria-label="Rollout PSNR with and without the KV cache, for both models on three held-out sets.">
<line class="baseline" x1="56" x2="662" y1="260" y2="260"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<line class="grid" x1="56" x2="662" y1="211.6" y2="211.6"/>
<text class="tick" x="48" y="215.6" text-anchor="end">5</text>
<line class="grid" x1="56" x2="662" y1="163.2" y2="163.2"/>
<text class="tick" x="48" y="167.2" text-anchor="end">10</text>
<line class="grid" x1="56" x2="662" y1="114.8" y2="114.8"/>
<text class="tick" x="48" y="118.8" text-anchor="end">15</text>
<line class="grid" x1="56" x2="662" y1="66.4" y2="66.4"/>
<text class="tick" x="48" y="70.4" text-anchor="end">20</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">25</text>
<text class="tick" x="157.0" y="284" text-anchor="middle">BC 1%</text>
<text class="tick" x="359.0" y="284" text-anchor="middle">Interaction</text>
<text class="tick" x="561.0" y="284" text-anchor="middle">Push-away</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Held-out set</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">PSNR, 8-step rollout (dB)</text>
<text class="status" x="359.0" y="139.0" text-anchor="middle">Running</text>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid, cached</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Full grid, no cache</text>
<line x1="492" x2="512" y1="60" y2="60" stroke="var(--series-3)" stroke-width="2.25"/>
<text class="tick" x="518" y="64" text-anchor="start">Grouped, cached</text>
<line x1="492" x2="512" y1="76" y2="76" stroke="var(--series-4)" stroke-width="2.25"/>
<text class="tick" x="518" y="80" text-anchor="start">Grouped, no cache</text>
</svg>
<figcaption>Will show whether rollouts without the KV cache close the gap. The full grid should score the same both ways.</figcaption>
</figure>

<h3 class="question" data-status="Answered" data-date="Dec 7">Does grouping reach a given loss with less compute?</h3>
<p class="answer">Yes, in wall-clock and FLOPs: on-device dynamic grouping finishes 100k steps 36 minutes faster with ~43% fewer transformer FLOPs, while tracking the full grid's loss curve closely.</p>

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
<polyline class="series" fill="none" stroke="var(--series-2)" pathLength="1" points="56.2,18.0 58.6,18.0 60.8,18.0 63.2,18.0 65.5,18.0 67.9,24.1 70.1,47.9 72.5,71.9 75.0,93.1 77.2,104.9 79.6,123.3 81.8,138.8 84.2,151.5 86.5,18.0 88.9,36.0 91.1,65.3 93.5,95.0 96.0,121.0 98.2,141.1 100.6,157.7 102.8,169.6 105.3,160.3 107.5,168.5 109.9,177.1 112.3,182.4 114.5,185.5 117.0,187.5 119.2,190.3 121.6,190.4 123.8,191.0 126.3,193.0 128.7,192.3 130.9,194.8 133.3,195.2 135.6,195.5 138.0,196.5 140.2,196.1 142.6,192.0 145.0,188.4 147.3,193.3 149.7,197.0 151.9,198.6 154.3,200.2 156.6,199.7 159.0,200.6 161.2,201.1 163.6,203.1 166.0,204.1 168.3,203.8 170.7,91.8 172.9,64.3 175.3,95.8 177.6,123.0 180.0,148.0 182.4,168.5 184.6,183.0 187.0,192.6 189.3,197.9 191.7,201.3 193.9,203.6 196.3,203.5 198.7,205.3 201.0,206.9 203.4,207.7 205.6,207.6 208.0,208.6 210.3,209.2 212.7,211.0 214.9,211.2 217.3,211.3 219.8,212.0 222.0,211.2 224.4,211.5 226.6,212.5 229.0,211.9 231.3,211.8 233.7,213.6 236.1,213.8 238.3,215.1 240.8,214.2 243.0,188.8 245.4,199.4 247.6,203.4 250.0,208.3 252.5,210.3 254.7,211.9 257.1,213.2 259.3,215.2 261.8,215.4 264.0,215.5 266.4,215.0 268.8,215.2 271.1,215.9 273.5,216.6 275.7,216.7 278.1,218.1 280.3,216.8 282.8,216.6 285.0,217.5 287.4,218.5 289.8,218.8 292.1,218.6 294.5,219.8 296.7,219.8 299.1,218.4 301.4,218.9 303.8,219.7 306.2,219.6 308.4,219.6 310.8,219.0 313.1,218.8 315.5,218.9 317.7,219.6 320.1,219.5 322.5,220.3 324.8,219.6 327.2,218.9 329.4,219.3 331.8,220.4 334.1,220.6 336.5,221.3 338.7,221.9 341.1,222.8 343.5,222.9 345.8,223.7 348.2,224.7 350.4,224.6 352.8,224.8 355.1,224.9 357.5,224.2 359.9,224.1 362.1,224.1 364.5,223.7 366.8,223.8 369.2,224.4 371.4,224.5 373.8,224.9 376.3,225.0 378.5,224.7 380.9,225.5 383.1,224.9 385.6,225.1 387.8,225.0 390.2,224.7 392.6,226.4 394.8,226.0 397.3,225.0 399.5,224.4 401.9,225.6 404.1,226.8 406.6,226.8 408.8,226.4 411.2,227.7 413.6,227.9 415.8,226.3 418.3,226.9 420.5,226.6 422.9,226.7 425.1,228.2 427.6,226.6"/>
<line x1="492" x2="512" y1="28" y2="28" stroke="var(--series-1)" stroke-width="2.25"/>
<text class="tick" x="518" y="32" text-anchor="start">Full grid</text>
<line x1="492" x2="512" y1="44" y2="44" stroke="var(--series-2)" stroke-width="2.25"/>
<text class="tick" x="518" y="48" text-anchor="start">Dynamic grouping</text>
</svg>
<figcaption>Training loss, smoothed, against cumulative training compute. Curves that overlap mean the same loss for the same FLOPs.</figcaption>
</figure>

<details class="more">
<summary>Details</summary>

- FLOPs are counted from the architecture, not measured: the transformer's matmuls, the router and its pooling, times 3 for forward and backward. Gradient-checkpointing recompute and the frozen VAE encoder are the same per step for both models and are left out.
- Per training step: 4.62 TFLOPs for the full grid, 3.07 for the grouped model, 34% fewer. Static shapes pad the middle layers to the 128-group cap; at the mean of 64 groups it would be 2.31 TFLOPs, half the full grid.
- PFLOPs to first reach a smoothed loss of 0.1 / 0.08 / 0.07 / 0.06: full grid 72 / 130 / 191 / 274, grouped 80 / 129 / 189 / 277.
- Wall-clock hours to the same losses: full grid 0.6 / 1.1 / 1.6 / 2.2, grouped 1.2 / 1.9 / 2.7 / 3.8. The CPU clustering makes the grouped run slower in time even though it does less GPU arithmetic.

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
<details class="rq"><summary><span class="no">1</span>Does the ratio loss hold the token budget?<span class="rq-meta">1 run · 4.2 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>Grouped world model, groups chosen per frame</b> <span>Push-T, 100k steps, batch 8, target 64 groups, cap 128</span></td></tr>
<tr><td>training</td><td class="n">1</td><td class="n">4.2</td><td>12-07 05:23 → 12-07 09:36</td><td><a href="#fig-1">1</a>, <a href="#fig-2">2</a>, <a href="#fig-3">3</a>, <a href="#fig-7">7</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/47a5cbc" target="_blank" rel="noopener">code</a></td></tr>
</tbody></table></div></details>
<details class="rq"><summary><span class="no">2</span>What does grouping cost in loss and speed?<span class="rq-meta">1 run · 3.7 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>Full-grid world model, 256 tokens per frame</b> <span>Push-T, 100k steps, batch 8</span></td></tr>
<tr><td>training</td><td class="n">1</td><td class="n">3.7</td><td>12-07 07:27 → 12-07 11:11</td><td><a href="#fig-2">2</a>, <a href="#fig-3">3</a>, <a href="#fig-7">7</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/47a5cbc" target="_blank" rel="noopener">code</a></td></tr>
</tbody></table></div></details>
<details class="rq"><summary><span class="no">3</span>Does the action change the grouping?<span class="rq-meta">1 run · 0.0 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>Export both checkpoints and draw grouping maps</b> <span>four held-out frames, noise level 0.1</span></td></tr>
<tr><td>group maps</td><td class="n">1</td><td class="n">0.0</td><td>12-07 11:27 → 12-07 11:29</td><td><a href="#fig-4">4</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/47a5cbc" target="_blank" rel="noopener">code</a></td></tr>
</tbody></table></div></details>
<details class="rq"><summary><span class="no">4</span>Do imagined rollouts hold up?<span class="rq-meta">1 run · 0.4 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>8-step rollouts with the KV cache</b> <span>3 held-out sets, 24 sequences each</span></td></tr>
<tr><td>both models</td><td class="n">1</td><td class="n">0.4</td><td>12-07 13:01 → 12-07 13:25</td><td><a href="#fig-5">5</a></td><td><a href="https://github.com/brian-muen/dynamically-chunked-world-models/tree/47a5cbc" target="_blank" rel="noopener">code</a></td></tr>
</tbody></table></div></details>
<details class="rq"><summary><span class="no">5</span>Is the gap in the model or in the cached decoding?<span class="rq-meta">1 run · 0.0 A100 80GB-hours</span></summary>
<div class="table-scroll"><table class="clean"><thead><tr><th>Run</th><th class="n">A100 80GBs</th><th class="n">Hours</th><th>Time</th><th>Figures</th><th>Code</th></tr></thead><tbody>
<tr class="group"><td colspan="5"><b>8-step rollouts with and without the KV cache</b> <span>same sequences and noise as question 4</span></td></tr>
<tr><td>both models, both modes</td><td class="n">1</td><td class="n">0.0</td><td>12-07 13:44 → now</td><td><a href="#fig-6">6</a></td><td><span class="state">running</span></td></tr>
</tbody></table></div></details>
<p class="cost">Main runs: 8.4 A100 80GB-hours, 5 jobs<br>Other compute: 0.9 A100 80GB-hours, 21 jobs</p>
</div>
