---
title: Pooling a world model down to 64 tokens a frame
date: 2026-12-07
description: The token budget held and the training loss stayed close. The rollouts fell apart, and I don't trust that number yet.
repo: https://github.com/brian-muen/dynamically-chunked-world-models
---

I trained two Push-T world models that differ in one place. One runs every layer on all 256 patches of a frame. The other groups those patches into about 64 tokens for the middle of the network, and it decides the grouping from the frame and the action. The grouped model hit its token budget and finished training with a loss 14% above the full grid. Over eight imagined steps, though, its frames were much worse: 8 to 9 dB PSNR against 15 to 21 dB for the full grid. A gap that size, next to a training loss that close, makes me suspect the rollout code before the model.

## The idea

Most of a Push-T frame does not change when the arm moves. The pusher moves, the T moves if it is touched, and the background stays put. A world model that spends the same compute on every patch is mostly re-predicting the floor. I wanted to see if the model could learn to keep small groups where the action matters and pool everything else into a few large ones, without being told where the pusher is.

## The model

Both runs use the same latent diffusion-forcing transformer. A frozen VAE turns each frame into a 32×32×4 latent, and 2×2 patches make a 16×16 grid, so 256 tokens per frame. The baseline keeps all 256 through every layer.

The grouped run adds a router after the first layers. It scores how similar every pair of patches is, and the leading action shifts those scores through a FiLM layer that starts at zero. Average linkage then merges the most similar patches until a threshold cut, capped at 128 groups. The middle layers run on the pooled groups, and the result is read back onto the 256 patches for the last layers. Groups do not have to be contiguous. This follows H-Net's dynamic chunking, moved from a 1D byte sequence to a 2D grid.

Nothing fixes the number of groups per frame. An auxiliary ratio loss from H-Net pushes the average toward 256 / 4 = 64 and lets individual frames go above or below it.

<details class="highlight">
<summary>the runs</summary>

- Push-T, the PPO-1% dataset. Delta actions, x-prediction, flow-matching loss.
- 100k steps at batch size 8, on one A100 80GB each, on Della.
- Grouped run: compression target R = 4, so 64 groups on average, capped at 128.
- The grouped run did its clustering on the host with SciPy. On-device grouping in JAX landed after these runs.
- Final numbers are the mean of the last 20 logged points out of 2,000.

</details>

## The budget

<figure>
<svg class="score-hist" viewBox="0 0 680 300" role="img" aria-label="Number of groups per frame in the grouped run. The mean falls from about 124 to 64 and stays there. The per-batch minimum and maximum stay apart.">
<line class="baseline" x1="56" x2="662" y1="260.0" y2="260.0"/>
<line class="grid" x1="56" x2="662" y1="204.7" y2="204.7"/>
<text class="tick" x="48" y="208.7" text-anchor="end">32</text>
<line class="grid" x1="56" x2="662" y1="149.4" y2="149.4"/>
<text class="tick" x="48" y="153.4" text-anchor="end">64</text>
<line class="grid" x1="56" x2="662" y1="94.1" y2="94.1"/>
<text class="tick" x="48" y="98.1" text-anchor="end">96</text>
<line class="grid" x1="56" x2="662" y1="38.7" y2="38.7"/>
<text class="tick" x="48" y="42.7" text-anchor="end">128</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">0k</text>
<text class="tick" x="177.2" y="284" text-anchor="middle">20k</text>
<text class="tick" x="298.4" y="284" text-anchor="middle">40k</text>
<text class="tick" x="419.6" y="284" text-anchor="middle">60k</text>
<text class="tick" x="540.8" y="284" text-anchor="middle">80k</text>
<text class="tick" x="662.0" y="284" text-anchor="middle">100k</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Training step</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Groups per frame</text>
<line x1="56" x2="662" y1="149.4" y2="149.4" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3"/>
<polyline fill="none" stroke="var(--course-upper)" stroke-width="1.25" points="56.3,38.7 60.2,38.7 64.2,38.7 68.4,38.7 72.4,38.7 76.6,38.7 80.5,38.7 84.5,38.7 88.7,38.7 92.7,38.7 96.9,38.7 100.8,38.7 104.8,38.7 109.0,54.0 113.0,43.9 117.2,40.3 121.1,39.3 125.1,38.9 129.3,38.8 133.3,38.8 137.5,38.7 141.4,38.7 145.7,38.7 149.6,38.7 153.6,38.7 157.8,38.7 161.7,38.7 166.0,38.7 169.9,38.7 173.9,38.7 178.1,38.7 182.0,38.7 186.3,38.7 190.2,38.7 194.2,38.7 198.4,38.7 202.3,38.7 206.6,38.7 210.5,38.7 214.5,38.7 218.7,38.7 222.6,38.7 226.9,38.7 230.8,38.7 235.1,38.7 239.0,38.7 242.9,46.5 247.2,49.7 251.1,42.5 255.4,40.3 259.3,39.3 263.2,38.9 267.5,38.8 271.4,38.8 275.7,38.7 279.6,38.7 283.5,38.7 287.8,38.7 291.7,38.7 296.0,38.7 299.9,38.7 303.8,38.7 308.1,38.7 312.0,38.7 316.3,38.7 320.2,38.7 324.5,38.7 328.4,38.7 332.3,38.7 336.6,38.7 340.5,38.9 344.8,38.8 348.7,42.6 352.6,40.0 356.9,39.1 360.8,55.9 365.1,49.1 369.0,43.4 372.9,40.3 377.2,39.7 381.1,39.1 385.4,39.5 389.3,39.0 393.2,39.7 397.5,42.7 401.4,40.6 405.7,41.2 409.6,42.8 413.8,42.1 417.8,40.9 421.7,41.9 426.0,45.6 429.9,41.9 434.1,48.2 438.1,45.8 442.0,51.6 446.3,55.0 450.2,45.8 454.4,46.0 458.4,45.2 462.3,54.8 466.6,58.0 470.5,52.2 474.7,53.3 478.7,51.7 482.6,63.9 486.9,63.4 490.8,69.8 495.0,62.3 499.0,59.0 503.2,69.3 507.2,65.6 511.1,73.8 515.3,75.6 519.3,82.8 523.5,92.7 527.5,90.2 531.4,92.7 535.6,76.4 539.6,78.9 543.8,89.9 547.8,91.4 551.7,96.7 555.9,85.6 559.9,79.2 564.1,72.8 568.1,71.5 572.0,71.1 576.2,63.4 580.2,67.8 584.4,61.3 588.4,65.0 592.6,69.7 596.5,78.2 600.5,81.1 604.7,85.5 608.7,81.8 612.9,85.8 616.8,87.0 620.8,88.3 625.0,92.9 629.0,85.9 633.2,90.0 637.1,93.0 641.1,98.7 645.3,104.3 649.3,108.9 653.5,109.6 657.4,101.7 661.7,104.5"/>
<polyline fill="none" stroke="var(--course-upper)" stroke-width="1.25" points="56.3,38.7 60.2,87.9 64.2,186.2 68.4,217.8 72.4,236.2 76.6,210.9 80.5,180.8 84.5,142.8 88.7,169.7 92.7,189.4 96.9,191.3 100.8,228.2 104.8,230.3 109.0,245.1 113.0,253.1 117.2,256.3 121.1,257.5 125.1,257.7 129.3,258.1 133.3,258.2 137.5,254.3 141.4,256.9 145.7,255.9 149.6,257.2 153.6,257.3 157.8,258.0 161.7,257.1 166.0,255.6 169.9,253.5 173.9,253.1 178.1,250.6 182.0,246.9 186.3,241.1 190.2,229.9 194.2,215.8 198.4,212.0 202.3,226.9 206.6,234.0 210.5,240.9 214.5,236.1 218.7,228.5 222.6,223.2 226.9,216.2 230.8,205.8 235.1,202.7 239.0,199.6 242.9,192.4 247.2,209.7 251.1,206.0 255.4,205.7 259.3,205.9 263.2,203.9 267.5,209.6 271.4,208.5 275.7,199.2 279.6,194.5 283.5,194.1 287.8,195.4 291.7,194.3 296.0,194.8 299.9,193.4 303.8,196.2 308.1,191.4 312.0,189.0 316.3,186.5 320.2,184.3 324.5,188.3 328.4,189.1 332.3,191.9 336.6,189.8 340.5,186.5 344.8,187.9 348.7,189.1 352.6,192.6 356.9,197.9 360.8,196.5 365.1,197.1 369.0,193.1 372.9,189.9 377.2,195.1 381.1,192.8 385.4,187.4 389.3,187.1 393.2,184.1 397.5,183.9 401.4,186.1 405.7,185.8 409.6,186.0 413.8,185.7 417.8,185.2 421.7,180.3 426.0,181.2 429.9,184.5 434.1,184.2 438.1,183.9 442.0,185.2 446.3,183.1 450.2,186.7 454.4,185.4 458.4,184.3 462.3,185.7 466.6,184.4 470.5,184.5 474.7,180.1 478.7,179.9 482.6,177.3 486.9,176.8 490.8,177.2 495.0,177.5 499.0,176.4 503.2,176.7 507.2,177.7 511.1,178.5 515.3,178.2 519.3,176.7 523.5,175.9 527.5,173.9 531.4,173.8 535.6,176.9 539.6,176.3 543.8,176.7 547.8,173.4 551.7,174.6 555.9,175.4 559.9,177.0 564.1,180.6 568.1,177.4 572.0,177.9 576.2,178.4 580.2,177.6 584.4,179.2 588.4,179.3 592.6,177.2 596.5,178.5 600.5,178.3 604.7,177.6 608.7,178.2 612.9,174.1 616.8,173.6 620.8,173.1 625.0,174.5 629.0,175.2 633.2,174.1 637.1,176.0 641.1,177.2 645.3,177.9 649.3,177.4 653.5,180.1 657.4,180.8 661.7,180.3"/>
<polyline fill="none" stroke="var(--course-intro)" stroke-width="1.75" points="56.3,38.7 60.2,43.9 64.2,70.2 68.4,86.7 72.4,88.3 76.6,82.7 80.5,77.3 84.5,68.4 88.7,68.9 92.7,70.8 96.9,72.1 100.8,82.9 104.8,91.8 109.0,121.6 113.0,117.5 117.2,120.2 121.1,118.3 125.1,122.5 129.3,125.6 133.3,131.3 137.5,135.4 141.4,136.5 145.7,130.3 149.6,130.7 153.6,134.0 157.8,130.3 161.7,126.4 166.0,129.4 169.9,131.3 173.9,125.6 178.1,132.3 182.0,131.5 186.3,132.2 190.2,133.5 194.2,130.0 198.4,124.1 202.3,125.6 206.6,134.6 210.5,137.4 214.5,137.8 218.7,134.8 222.6,135.3 226.9,136.0 230.8,138.3 235.1,137.4 239.0,138.0 242.9,137.2 247.2,143.9 251.1,139.5 255.4,140.1 259.3,140.2 263.2,136.9 267.5,141.2 271.4,140.5 275.7,138.0 279.6,140.4 283.5,139.7 287.8,140.8 291.7,140.4 296.0,140.4 299.9,138.8 303.8,142.7 308.1,142.4 312.0,143.9 316.3,144.7 320.2,143.9 324.5,142.9 328.4,143.9 332.3,144.1 336.6,145.1 340.5,144.1 344.8,145.8 348.7,146.5 352.6,147.4 356.9,146.3 360.8,148.0 365.1,147.9 369.0,144.9 372.9,145.1 377.2,143.6 381.1,143.8 385.4,145.7 389.3,145.7 393.2,145.6 397.5,145.0 401.4,145.2 405.7,145.1 409.6,146.9 413.8,145.7 417.8,147.1 421.7,144.5 426.0,143.3 429.9,143.3 434.1,144.7 438.1,146.6 442.0,146.9 446.3,146.4 450.2,146.6 454.4,145.8 458.4,146.5 462.3,147.7 466.6,148.1 470.5,147.8 474.7,147.8 478.7,147.8 482.6,147.2 486.9,147.7 490.8,148.6 495.0,147.5 499.0,147.7 503.2,146.9 507.2,146.1 511.1,147.4 515.3,148.0 519.3,147.7 523.5,147.2 527.5,147.8 531.4,147.7 535.6,147.0 539.6,146.9 543.8,148.0 547.8,147.1 551.7,147.7 555.9,148.1 559.9,148.3 564.1,148.1 568.1,149.0 572.0,148.3 576.2,148.7 580.2,148.0 584.4,147.2 588.4,147.8 592.6,147.5 596.5,147.2 600.5,147.6 604.7,148.7 608.7,149.9 612.9,148.1 616.8,148.0 620.8,147.7 625.0,148.0 629.0,147.4 633.2,145.8 637.1,146.8 641.1,148.1 645.3,149.3 649.3,149.7 653.5,150.0 657.4,149.0 661.7,150.0"/>
<line x1="440" x2="460" y1="28" y2="28" stroke="var(--course-intro)" stroke-width="2.25"/>
<text class="tick" x="466" y="32" text-anchor="start">Mean</text>
<line x1="440" x2="460" y1="44" y2="44" stroke="var(--course-upper)" stroke-width="2.25"/>
<text class="tick" x="466" y="48" text-anchor="start">Batch min and max</text>
</svg>
<figcaption>Groups per frame in the grouped run, smoothed. Teal is the batch mean and the thin lines are the smallest and largest frame in each batch. The dashed line is the target of 64.</figcaption>
</figure>

The mean group count started near the cap, at 124, and fell to 80 by step 10k. It reached 64 around step 50k and stayed there. Over the last 20 logged points the mean is 63.5. The per-batch spread did not collapse with it: late in training the smallest frame in a batch used about 46 groups and the largest about 91. So the ratio loss set the average without making every frame the same size, which was the point of not using a fixed count.

## Training loss

<figure>
<svg class="score-hist" viewBox="0 0 680 300" role="img" aria-label="Flow-matching training loss for both runs on a log scale. The two curves overlap for most of training and end close together.">
<line class="baseline" x1="56" x2="662" y1="260.0" y2="260.0"/>
<line class="grid" x1="56" x2="662" y1="260.0" y2="260.0"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0.03</text>
<line class="grid" x1="56" x2="662" y1="196.7" y2="196.7"/>
<text class="tick" x="48" y="200.7" text-anchor="end">0.1</text>
<line class="grid" x1="56" x2="662" y1="139.0" y2="139.0"/>
<text class="tick" x="48" y="143.0" text-anchor="end">0.3</text>
<line class="grid" x1="56" x2="662" y1="75.7" y2="75.7"/>
<text class="tick" x="48" y="79.7" text-anchor="end">1</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">3</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">0k</text>
<text class="tick" x="177.2" y="284" text-anchor="middle">20k</text>
<text class="tick" x="298.4" y="284" text-anchor="middle">40k</text>
<text class="tick" x="419.6" y="284" text-anchor="middle">60k</text>
<text class="tick" x="540.8" y="284" text-anchor="middle">80k</text>
<text class="tick" x="662.0" y="284" text-anchor="middle">100k</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Training step</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Loss</text>
<polyline fill="none" stroke="var(--course-mid)" stroke-width="1.75" points="56.3,18.0 60.2,18.0 64.2,18.0 68.4,18.0 72.4,20.5 76.6,44.4 80.5,67.8 84.5,89.0 88.7,110.0 92.7,128.6 96.9,138.7 100.8,152.3 104.8,160.4 109.0,170.5 113.0,176.6 117.2,182.3 121.1,184.8 125.1,187.6 129.3,188.6 133.3,191.8 137.5,193.5 141.4,193.8 145.7,194.7 149.6,196.2 153.6,197.2 157.8,197.6 161.7,199.2 166.0,199.4 169.9,201.8 173.9,200.2 178.1,202.6 182.0,202.6 186.3,203.8 190.2,203.6 194.2,204.8 198.4,205.6 202.3,206.3 206.6,206.5 210.5,207.6 214.5,208.3 218.7,206.5 222.6,207.3 226.9,208.6 230.8,210.6 235.1,210.8 239.0,210.3 242.9,211.2 247.2,211.5 251.1,213.0 255.4,213.8 259.3,211.6 263.2,212.7 267.5,213.4 271.4,213.4 275.7,211.5 279.6,212.7 283.5,212.2 287.8,212.6 291.7,213.8 296.0,214.1 299.9,214.1 303.8,214.9 308.1,216.2 312.0,218.2 316.3,217.7 320.2,217.2 324.5,217.3 328.4,217.7 332.3,218.2 336.6,218.7 340.5,217.8 344.8,218.4 348.7,218.7 352.6,220.8 356.9,220.0 360.8,219.1 365.1,218.9 369.0,218.5 372.9,219.9 377.2,219.4 381.1,219.2 385.4,220.0 389.3,220.8 393.2,220.4 397.5,221.4 401.4,221.3 405.7,221.4 409.6,221.7 413.8,222.0 417.8,223.9 421.7,222.1 426.0,221.4 429.9,222.8 434.1,223.5 438.1,224.0 442.0,224.1 446.3,224.9 450.2,224.3 454.4,222.5 458.4,224.0 462.3,223.9 466.6,225.1 470.5,224.3 474.7,223.5 478.7,224.2 482.6,224.6 486.9,224.2 490.8,225.1 495.0,224.2 499.0,224.4 503.2,225.1 507.2,225.2 511.1,225.6 515.3,226.5 519.3,227.2 523.5,227.3 527.5,227.9 531.4,228.7 535.6,228.9 539.6,228.9 543.8,229.4 547.8,229.2 551.7,228.5 555.9,229.0 559.9,228.5 564.1,228.9 568.1,229.6 572.0,228.6 576.2,229.0 580.2,228.8 584.4,229.0 588.4,229.5 592.6,229.1 596.5,228.9 600.5,228.8 604.7,230.6 608.7,229.9 612.9,228.8 616.8,228.8 620.8,229.9 625.0,231.3 629.0,230.7 633.2,231.0 637.1,231.3 641.1,230.5 645.3,230.3 649.3,230.7 653.5,230.0 657.4,231.9 661.7,230.3"/>
<polyline fill="none" stroke="var(--course-intro)" stroke-width="1.75" points="56.3,18.0 60.2,18.0 64.2,18.0 68.4,18.0 72.4,18.0 76.6,28.9 80.5,54.6 84.5,77.7 88.7,92.4 92.7,112.5 96.9,130.9 100.8,145.5 104.8,23.4 109.0,28.1 113.0,60.1 117.2,92.2 121.1,118.2 125.1,139.8 129.3,156.8 133.3,169.0 137.5,158.7 141.4,169.1 145.7,176.1 149.6,181.3 153.6,184.1 157.8,186.2 161.7,187.8 166.0,188.1 169.9,190.1 173.9,189.3 178.1,192.0 182.0,192.4 186.3,193.7 190.2,193.5 194.2,194.6 198.4,180.2 202.3,187.8 206.6,192.5 210.5,195.5 214.5,197.3 218.7,196.7 222.6,197.6 226.9,198.7 230.8,200.6 235.1,201.2 239.0,201.0 242.9,89.0 247.2,66.4 251.1,97.7 255.4,128.5 259.3,152.0 263.2,171.2 267.5,185.4 271.4,193.3 275.7,196.7 279.6,200.3 283.5,201.3 287.8,202.7 291.7,203.9 296.0,204.4 299.9,204.9 303.8,205.8 308.1,207.0 312.0,208.7 316.3,208.7 320.2,208.2 324.5,208.4 328.4,208.5 332.3,209.3 336.6,209.8 340.5,209.1 344.8,209.7 348.7,210.3 352.6,212.4 356.9,211.4 360.8,186.0 365.1,197.2 369.0,201.6 372.9,206.2 377.2,207.9 381.1,209.6 385.4,211.0 389.3,212.1 393.2,211.8 397.5,212.8 401.4,212.7 405.7,213.0 409.6,213.4 413.8,213.7 417.8,215.5 421.7,214.0 426.0,213.6 429.9,215.2 434.1,216.1 438.1,216.5 442.0,216.6 446.3,217.2 450.2,216.5 454.4,215.3 458.4,216.6 462.3,216.5 466.6,217.4 470.5,216.6 474.7,216.2 478.7,216.6 482.6,216.8 486.9,216.6 490.8,217.5 495.0,216.9 499.0,217.4 503.2,218.0 507.2,217.9 511.1,218.4 515.3,219.3 519.3,219.9 523.5,219.8 527.5,220.5 531.4,221.3 535.6,221.7 539.6,221.9 543.8,222.0 547.8,221.8 551.7,221.4 555.9,221.8 559.9,221.5 564.1,221.7 568.1,222.6 572.0,221.6 576.2,222.0 580.2,222.1 584.4,221.7 588.4,222.4 592.6,222.3 596.5,222.0 600.5,221.8 604.7,223.7 608.7,223.0 612.9,222.0 616.8,221.9 620.8,223.4 625.0,224.4 629.0,224.0 633.2,224.7 637.1,225.2 641.1,223.9 645.3,223.7 649.3,224.2 653.5,223.6 657.4,225.5 661.7,223.8"/>
<line x1="440" x2="460" y1="28" y2="28" stroke="var(--course-mid)" stroke-width="2.25"/>
<text class="tick" x="466" y="32" text-anchor="start">Full grid, 256 tokens</text>
<line x1="440" x2="460" y1="44" y2="44" stroke="var(--course-intro)" stroke-width="2.25"/>
<text class="tick" x="466" y="48" text-anchor="start">Grouped</text>
</svg>
<figcaption>Flow-matching loss, smoothed, log scale. Gold is the full grid and teal is the grouped model. The teal spikes near 8k, 31k and 50k are real; the run recovered from each one.</figcaption>
</figure>

The final flow-matching loss is 0.0590 for the grouped model and 0.0520 for the full grid. That is 14% higher with a quarter of the tokens in the middle layers. The grouped run also has three loss spikes, near steps 8k, 31k and 50k, and the gradient norm spikes at the same steps. The full grid has none of these. Each time the loss came back down within a few thousand steps.

It was not faster. The grouped run trained at 6.73 steps per second against 7.48, so 4h 13m against 3h 44m for 100k steps. The clustering ran on the CPU and synced back to the GPU every step, and that cost more than the smaller middle layers saved.

## Does the action change the groups?

I took four held-out frames and ran the router three times on each: with the real action, with the action sign-flipped, and with the action masked out. Then I compared each partition to the real-action one with the adjusted Rand index. An ARI of 1 means the same grouping.

<div class="table-scroll">
<table class="clean">
<thead>
<tr><th>Frame</th><th>Groups, real action</th><th>Groups, flipped</th><th>ARI, flipped</th><th>Groups, masked</th><th>ARI, masked</th></tr>
</thead>
<tbody>
<tr><td>0</td><td>90</td><td>93</td><td>0.55</td><td>89</td><td>0.43</td></tr>
<tr><td>1</td><td>63</td><td>91</td><td>0.41</td><td>72</td><td>0.55</td></tr>
<tr><td>2</td><td>60</td><td>85</td><td>0.33</td><td>73</td><td>0.55</td></tr>
<tr><td>3</td><td>71</td><td>70</td><td>0.69</td><td>71</td><td>0.58</td></tr>
</tbody>
</table>
</div>

The mean ARI is 0.50 with the action flipped and 0.53 with it masked. So the action moves about half the grouping. In three of the four frames the flipped action also asks for more groups, up to 91 from 63. I have not checked that the groups that change are the ones on the pusher and the T. That is the claim I actually care about, and these numbers do not show it.

## Rollouts

Each model starts from a real frame and imagines 8 frames ahead from the logged actions, with 16 denoising steps per frame. Every imagined frame goes back into the cache as context for the next. I scored 24 sequences from each of three held-out Push-T sets. Both models see the same sequences.

<div class="table-scroll">
<table class="clean">
<thead>
<tr><th>Held-out set</th><th>Grouped PSNR</th><th>Full grid PSNR</th><th>Grouped MSE</th><th>Full grid MSE</th></tr>
</thead>
<tbody>
<tr><td>BC 1%</td><td>8.6&nbsp;dB</td><td>20.5&nbsp;dB</td><td>0.139</td><td>0.009</td></tr>
<tr><td>Interaction</td><td>9.4&nbsp;dB</td><td>15.4&nbsp;dB</td><td>0.116</td><td>0.030</td></tr>
<tr><td>Push-away</td><td>8.3&nbsp;dB</td><td>21.1&nbsp;dB</td><td>0.149</td><td>0.008</td></tr>
</tbody>
</table>
</div>

The grouped model is 10.3 dB behind on average. Its mean absolute error is 0.24 to 0.29, so the average pixel is off by about a quarter of its full range. That does not fit a model whose training loss is 14% from the baseline. The most likely culprit is the KV-cached decode path for grouped models. I have not yet compared it with a rollout that recomputes everything without the cache, so I am reporting this table as measured and not drawing a conclusion from it.

The first version of this table was wrong in a different way. The decoder returns pixels from 0 to 255, and the eval clipped them to [0, 1] without dividing by 255. Every pixel that was not pure black became 1, so the score only measured which pixels were black, and MSE came out exactly equal to MAE. The numbers above are from a rerun with that fixed.

## Conclusion

The grouping does what the loss asks. The average lands on 64 tokens, frames still vary between about 46 and 91, and training loss costs 14%. The router responds to the action. The rollouts are the open question, and I think they are telling me about a bug before they tell me about the model.

What this run can't say yet:

- One seed per model, and one compression target. I don't know how the 14% moves at R = 2 or R = 8.
- The counterfactual check covers four frames, and I have not looked at whether the changed groups sit on the pusher and the T.
- There is no ARI baseline for two noise draws with the same action, so I don't know how much of the 0.5 the action itself explains.
- The rollout gap needs an uncached rollout before it means anything about the grouped model.

Next, I'm running that uncached rollout and retraining with on-device grouping, which should also close the speed gap.

## References

<ol class="refs">
<li>Hwang, Wang and Gu. <a href="https://arxiv.org/abs/2507.07955">Dynamic Chunking for End-to-End Hierarchical Sequence Modeling</a>. 2025. H-Net, the ratio loss, and the chunking this adapts to 2D.</li>
<li>Florence et al. <a href="https://arxiv.org/abs/2109.00137">Implicit Behavioral Cloning</a>. CoRL 2021. Push-T comes from this paper.</li>
</ol>
