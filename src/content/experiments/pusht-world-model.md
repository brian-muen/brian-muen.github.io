---
title: A Push-T policy that never moved the block
date: 2026-12-07
description: Gradients through a frozen world model raised the imagined return. The block stayed where it was.
repo: https://github.com/brian-muen/dreamirl
---

I ran DreamIRL on Push-T. The idea is to improve a policy by backpropagating through a frozen world model. It did not work. After 119 iterations the block still had not been pushed into place, and success was 0 on every batch of real episodes.

## The task

In Push-T, the arm has to push a T-shaped block onto a matching target. I used ManiSkill's version. The policy sees a 256×256 RGB frame and outputs a 6D end-effector delta. Each of those actions is split across three simulator steps, which is how the world model was trained to read actions.

The world model is a pretrained latent diffusion-forcing transformer. A frozen VAE turns each frame into a 32×32×4 latent. The model was trained on a lot of Push-T, including recoveries, and I left the weights alone. The policy is a small MLP on top of one latent frame.

## The update

Each iteration rolls the current policy for five real episodes, logs the simulator reward, and then takes ten updates of a discriminator, a goal classifier, and the policy. The policy gradient goes through one denoiser pass, over three imagined frames. Three is the whole window. The model was trained on four frames at a time, and one of those is context, so a single pass cannot see a finished push. Expert episodes are about 34 frames long.

The reward on an imagined frame is a goal term plus λ times a discriminator term. I set λ = 1.

<figure class="formula">
  <div data-tex="r = r_{\mathrm{goal}} + \lambda r_{\mathrm{IRL}}"></div>
  <figcaption>λ = 1. The goal term is a probability, at most 1, and only on clean frames. The discriminator term is clipped at 5.</figcaption>
</figure>

The goal term is the classifier's probability that the frame looks like the end of an expert demo. Frames noisier than τ = 0.5 get nothing. The discriminator term is the usual GAIL reward, and it is paid at every noise level. A critic bootstraps past the three steps, with γ = 0.99.

I had 100 expert episodes, 3,284 actions. MPAIL2 uses 10 to 30 demos for simulated block pushing, so I don't think collecting more was going to fix this.

<details class="highlight">
<summary>the run</summary>

- Seed 0. Five real episodes per iteration, then 10 discriminator updates, 10 critic updates, and 10 policy updates.
- Horizon 3, one frame of context. Noise level τ drawn uniformly from 0.05 to 0.8.
- Goal labels: the last 3 frames of a demo are positive, and frames more than 16 steps before the end are negative. The goal loss only supervises frames with τ ≥ 0.5.
- Discriminator reward is clip(softplus(D), 0, 5), with a gradient penalty of 10.
- Critic rollouts use 20 ODE steps inside the same three-frame window. The policy gradient itself is one denoiser pass, not those 20 steps.
- Batch size 16. Policy learning rate 1e-4. Discriminator and goal learning rate 3e-4.

</details>

## What the simulator did

<figure>
<svg class="score-hist" viewBox="0 0 680 300" role="img" aria-label="Simulator episode reward by iteration. DreamIRL for 119 iterations and behavior cloning for 40. Success is 0 at every point.">
<line class="baseline" x1="56" x2="662" y1="260.0" y2="260.0"/>
<line class="grid" x1="56" x2="662" y1="211.6" y2="211.6"/>
<text class="tick" x="48" y="215.6" text-anchor="end">8</text>
<line class="grid" x1="56" x2="662" y1="163.2" y2="163.2"/>
<text class="tick" x="48" y="167.2" text-anchor="end">12</text>
<line class="grid" x1="56" x2="662" y1="114.8" y2="114.8"/>
<text class="tick" x="48" y="118.8" text-anchor="end">16</text>
<line class="grid" x1="56" x2="662" y1="66.4" y2="66.4"/>
<text class="tick" x="48" y="70.4" text-anchor="end">20</text>
<text class="tick" x="158.7" y="284" text-anchor="middle">21</text>
<text class="tick" x="261.4" y="284" text-anchor="middle">41</text>
<text class="tick" x="364.1" y="284" text-anchor="middle">61</text>
<text class="tick" x="466.8" y="284" text-anchor="middle">81</text>
<text class="tick" x="569.6" y="284" text-anchor="middle">101</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">1</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Iteration</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Reward</text>
<line x1="574.7" x2="574.7" y1="18" y2="260" stroke="var(--muted)" stroke-width="1" stroke-dasharray="3 3"/>
<polyline fill="none" stroke="var(--course-intro)" stroke-width="1.75" points="56.0,179.1 61.1,103.2 66.3,117.5 71.4,65.5 76.5,135.0 81.7,155.1 86.8,205.9 91.9,126.2 97.1,132.6 102.2,216.2 107.4,191.3 112.5,185.7 117.6,215.3 122.8,169.1 127.9,69.2 133.0,103.2 138.2,155.2 143.3,184.2 148.4,216.1 153.6,126.1 158.7,210.3 163.8,170.5 169.0,172.4 174.1,179.2 179.3,134.4 184.4,149.7 189.5,164.2 194.7,130.3 199.8,110.0 204.9,140.7 210.1,214.9 215.2,166.1 220.3,191.3 225.5,176.1 230.6,188.8 235.7,168.2 240.9,197.1 246.0,100.0 251.2,161.6 256.3,139.1 261.4,213.2 266.6,133.6 271.7,235.6 276.8,180.2 282.0,95.4 287.1,176.1 292.2,185.2 297.4,167.1 302.5,228.0 307.6,200.8 312.8,186.1 317.9,103.6 323.1,117.6 328.2,65.4 333.3,134.8 338.5,154.8 343.6,205.7 348.7,126.0 353.9,132.4 359.0,216.2 364.1,191.2 369.3,185.6 374.4,215.6 379.5,169.5 384.7,69.4 389.8,103.3 394.9,155.4 400.1,184.5 405.2,216.4 410.4,126.5 415.5,210.4 420.6,170.7 425.8,172.8 430.9,179.9 436.0,135.2 441.2,150.2 446.3,164.6 451.4,130.4 456.6,109.8 461.7,140.5 466.8,214.8 472.0,166.2 477.1,191.6 482.3,176.0 487.4,188.8 492.5,168.3 497.7,197.1 502.8,100.1 507.9,161.7 513.1,139.0 518.2,213.4 523.3,133.7 528.5,235.4 533.6,180.1 538.7,95.4 543.9,176.1 549.0,185.2 554.2,167.1 559.3,228.3 564.4,201.0 569.6,113.9 574.7,103.8 579.8,65.5 585.0,154.8 590.1,126.0 595.2,216.2 600.4,185.7 605.5,169.3 610.6,103.1 615.8,184.3 620.9,126.5 626.1,170.8 631.2,179.9 636.3,150.3 641.5,130.6 646.6,140.5 651.7,165.9 656.9,176.2 662.0,168.4"/>
<polyline fill="none" stroke="var(--course-mid)" stroke-width="1.75" points="56.0,179.0 61.1,98.2 66.3,111.2 71.4,57.1 76.5,124.5 81.7,142.8 86.8,199.4 91.9,116.6 97.1,124.3 102.2,211.9 107.4,182.7 112.5,170.6 117.6,208.4 122.8,162.7 127.9,61.9 133.0,96.5 138.2,148.0 143.3,178.4 148.4,208.9 153.6,120.1 158.7,202.6 163.8,163.5 169.0,165.9 174.1,172.3 179.3,124.3 184.4,144.3 189.5,158.1 194.7,123.5 199.8,104.4 204.9,136.3 210.1,209.4 215.2,158.6 220.3,182.7 225.5,167.9 230.6,179.9 235.7,162.5 240.9,191.0 246.0,94.6 251.2,154.5 256.3,127.3"/>
<line x1="64" x2="84" y1="28" y2="28" stroke="var(--course-intro)" stroke-width="2.25"/>
<text class="tick" x="90" y="32" text-anchor="start">DreamIRL</text>
<line x1="64" x2="84" y1="44" y2="44" stroke="var(--course-mid)" stroke-width="2.25"/>
<text class="tick" x="90" y="48" text-anchor="start">Behavior cloning</text>
</svg>
<figcaption>Simulator episode reward. Teal is DreamIRL, gold is behavior cloning. The dashed line is iteration 102, where the DreamIRL log switches to a second rollout with the action noise turned off. Success is 0 everywhere on this plot.</figcaption>
</figure>

Both curves sit on the same wiggles for the 40 iterations they share. Behavior cloning is about 0.6 higher, and the correlation is 0.998. The wiggles are the reset order. Each iteration plays the same five seeds, and neither policy moves the block far enough for the reward to tell them apart. DreamIRL's mean reward over all 119 iterations is 12.2, with a low of 6.0 and a high of 20.1. Past iteration 50 the shape comes back again, because a restarted job starts the simulator seeds over, and the policy is still not pushing.

These scores were logged with action noise of standard deviation 0.05. That is about as large as an expert action, so the noise was as big as the push I was trying to measure. I rolled the behavior-cloning checkpoint out again with the noise off: 20 episodes, fresh seeds, reward 16.4, success still 0. Turning the noise off did not uncover a policy that actually finishes the task. From iteration 102 the DreamIRL points are noise-free too, and they stay in the same band.

## What the optimizer saw

<figure>
<svg class="score-hist" viewBox="0 0 680 300" role="img" aria-label="Imagined return terms by iteration. The terminal value climbs. The goal term stays below 1.">
<line class="baseline" x1="56" x2="662" y1="260.0" y2="260.0"/>
<line class="grid" x1="56" x2="662" y1="260.0" y2="260.0"/>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<line class="grid" x1="56" x2="662" y1="199.5" y2="199.5"/>
<text class="tick" x="48" y="203.5" text-anchor="end">8</text>
<line class="grid" x1="56" x2="662" y1="139.0" y2="139.0"/>
<text class="tick" x="48" y="143.0" text-anchor="end">16</text>
<line class="grid" x1="56" x2="662" y1="78.5" y2="78.5"/>
<text class="tick" x="48" y="82.5" text-anchor="end">24</text>
<line class="grid" x1="56" x2="662" y1="18.0" y2="18.0"/>
<text class="tick" x="48" y="22.0" text-anchor="end">32</text>
<text class="tick" x="158.7" y="284" text-anchor="middle">21</text>
<text class="tick" x="261.4" y="284" text-anchor="middle">41</text>
<text class="tick" x="364.1" y="284" text-anchor="middle">61</text>
<text class="tick" x="466.8" y="284" text-anchor="middle">81</text>
<text class="tick" x="569.6" y="284" text-anchor="middle">101</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">1</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Iteration</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Return</text>
<polyline fill="none" stroke="var(--course-upper)" stroke-width="1.75" points="56.0,234.2 61.1,233.4 66.3,234.8 71.4,228.1 76.5,229.4 81.7,224.9 86.8,221.3 91.9,219.5 97.1,218.8 102.2,218.0 107.4,215.0 112.5,212.7 117.6,207.7 122.8,214.1 127.9,208.4 133.0,201.7 138.2,196.8 143.3,203.2 148.4,197.5 153.6,188.8 158.7,186.8 163.8,179.8 169.0,195.4 174.1,187.3 179.3,188.0 184.4,188.2 189.5,185.4 194.7,185.0 199.8,172.2 204.9,179.4 210.1,172.2 215.2,167.0 220.3,176.5 225.5,166.2 230.6,171.5 235.7,164.4 240.9,158.8 246.0,165.5 251.2,159.7 256.3,162.5 261.4,153.4 266.6,156.0 271.7,155.2 276.8,152.5 282.0,147.3 287.1,143.9 292.2,141.8 297.4,138.2 302.5,145.1 307.6,131.3 312.8,134.9 317.9,141.4 323.1,138.8 328.2,134.0 333.3,131.5 338.5,126.9 343.6,127.7 348.7,116.5 353.9,129.6 359.0,126.6 364.1,124.4 369.3,122.7 374.4,124.5 379.5,131.0 384.7,123.2 389.8,117.0 394.9,117.6 400.1,113.7 405.2,120.2 410.4,117.6 415.5,113.2 420.6,118.3 425.8,117.8 430.9,103.6 436.0,114.8 441.2,103.3 446.3,103.8 451.4,107.6 456.6,113.1 461.7,105.7 466.8,95.3 472.0,104.5 477.1,103.9 482.3,99.3 487.4,89.1 492.5,95.5 497.7,84.6 502.8,80.8 507.9,79.3 513.1,66.6 518.2,77.5 523.3,74.4 528.5,74.5 533.6,66.0 538.7,73.6 543.9,68.4 549.0,74.1 554.2,67.8 559.3,70.5 564.4,61.9 569.6,67.9 574.7,64.8 579.8,55.2 585.0,58.2 590.1,58.5 595.2,60.5 600.4,61.0 605.5,61.3 610.6,56.6 615.8,56.1 620.9,59.3 626.1,61.0 631.2,49.4 636.3,48.0 641.5,44.5 646.6,51.0 651.7,42.5 656.9,42.9 662.0,43.8"/>
<polyline fill="none" stroke="var(--course-mid)" stroke-width="1.75" points="56.0,245.0 61.1,247.0 66.3,248.4 71.4,251.9 76.5,253.9 81.7,249.6 86.8,251.6 91.9,251.1 97.1,249.2 102.2,250.0 107.4,249.2 112.5,246.3 117.6,248.2 122.8,252.5 127.9,247.1 133.0,241.5 138.2,245.3 143.3,244.9 148.4,245.7 153.6,232.8 158.7,240.4 163.8,236.0 169.0,255.0 174.1,252.4 179.3,254.4 184.4,256.1 189.5,253.3 194.7,245.8 199.8,239.4 204.9,240.3 210.1,242.4 215.2,240.4 220.3,246.7 225.5,245.3 230.6,246.2 235.7,239.5 240.9,244.7 246.0,252.0 251.2,247.5 256.3,253.6 261.4,236.9 266.6,252.5 271.7,245.4 276.8,239.5 282.0,242.2 287.1,237.7 292.2,236.4 297.4,238.5 302.5,248.3 307.6,241.8 312.8,257.8 317.9,253.0 323.1,250.4 328.2,252.1 333.3,249.5 338.5,247.1 343.6,247.2 348.7,241.9 353.9,244.2 359.0,246.5 364.1,245.4 369.3,242.8 374.4,250.1 379.5,255.0 384.7,249.7 389.8,243.3 394.9,250.6 400.1,247.1 405.2,249.9 410.4,251.1 415.5,248.0 420.6,251.3 425.8,250.3 430.9,246.7 436.0,248.0 441.2,241.6 446.3,247.2 451.4,249.3 456.6,251.1 461.7,249.6 466.8,240.4 472.0,240.5 477.1,249.9 482.3,247.1 487.4,236.2 492.5,239.6 497.7,237.7 502.8,244.3 507.9,235.1 513.1,237.4 518.2,242.0 523.3,240.4 528.5,240.4 533.6,239.2 538.7,244.9 543.9,237.5 549.0,246.5 554.2,241.9 559.3,242.1 564.4,236.5 569.6,243.3 574.7,245.4 579.8,252.4 585.0,255.5 590.1,251.9 595.2,251.4 600.4,243.7 605.5,250.4 610.6,247.8 615.8,244.2 620.9,250.7 626.1,252.0 631.2,246.3 636.3,242.7 641.5,247.9 646.6,251.2 651.7,247.1 656.9,242.7 662.0,245.7"/>
<polyline fill="none" stroke="var(--course-intro)" stroke-width="1.75" points="56.0,256.4 61.1,256.2 66.3,256.3 71.4,256.8 76.5,257.1 81.7,256.6 86.8,256.6 91.9,257.7 97.1,257.7 102.2,257.8 107.4,253.9 112.5,257.1 117.6,256.9 122.8,257.4 127.9,258.3 133.0,257.8 138.2,259.1 143.3,258.3 148.4,258.6 153.6,258.2 158.7,258.5 163.8,257.4 169.0,257.1 174.1,254.9 179.3,257.8 184.4,257.5 189.5,257.2 194.7,257.5 199.8,257.8 204.9,258.6 210.1,257.8 215.2,257.8 220.3,259.1 225.5,259.4 230.6,259.2 235.7,258.7 240.9,258.2 246.0,256.3 251.2,258.4 256.3,257.0 261.4,258.6 266.6,257.6 271.7,257.5 276.8,258.6 282.0,259.3 287.1,256.8 292.2,258.6 297.4,257.8 302.5,257.2 307.6,258.0 312.8,257.9 317.9,259.2 323.1,258.9 328.2,257.8 333.3,258.7 338.5,257.7 343.6,258.6 348.7,258.8 353.9,258.3 359.0,257.1 364.1,257.9 369.3,258.6 374.4,257.0 379.5,257.5 384.7,258.3 389.8,258.0 394.9,258.8 400.1,258.4 405.2,259.4 410.4,258.6 415.5,258.0 420.6,258.5 425.8,258.4 430.9,253.5 436.0,257.6 441.2,259.0 446.3,256.4 451.4,258.7 456.6,258.1 461.7,257.8 466.8,257.5 472.0,257.1 477.1,259.5 482.3,258.8 487.4,258.1 492.5,259.4 497.7,258.3 502.8,257.0 507.9,258.8 513.1,257.7 518.2,258.4 523.3,258.8 528.5,258.5 533.6,258.7 538.7,259.7 543.9,258.9 549.0,258.2 554.2,259.5 559.3,258.8 564.4,259.1 569.6,259.0 574.7,257.4 579.8,259.0 585.0,258.9 590.1,258.4 595.2,258.7 600.4,258.1 605.5,259.2 610.6,258.1 615.8,259.6 620.9,258.7 626.1,258.5 631.2,258.3 636.3,258.5 641.5,258.9 646.6,257.9 651.7,258.3 656.9,257.7 662.0,257.5"/>
<line x1="64" x2="84" y1="28" y2="28" stroke="var(--course-upper)" stroke-width="2.25"/>
<text class="tick" x="90" y="32" text-anchor="start">Terminal value</text>
<line x1="64" x2="84" y1="44" y2="44" stroke="var(--course-mid)" stroke-width="2.25"/>
<text class="tick" x="90" y="48" text-anchor="start">IRL term</text>
<line x1="64" x2="84" y1="60" y2="60" stroke="var(--course-intro)" stroke-width="2.25"/>
<text class="tick" x="90" y="64" text-anchor="start">Goal term</text>
</svg>
<figcaption>The return the policy gradient actually climbs. The rising line is the critic's terminal value. The small wobble is the discriminator term. The goal term is the flat line on the axis.</figcaption>
</figure>

The number that went up is the critic. Terminal value starts at 3.4 and ends at 28.6. The goal term starts at 0.47 and ends at 0.34. The discriminator term stays around 2. Added together, the imagined return goes from 5.9 to 30.8. Discriminator accuracy is already about 1 after the first few iterations.

So the update is doing what it was asked. At λ = 1 a confident discriminator step is worth more than a goal frame, and the goal frame almost never shows up inside three steps of a reset. The critic then carries that discriminator reward out past the horizon. The simulator reward is not in the loss.

## Behavior cloning

I also trained the same MLP to copy the expert actions, with no world model in the loop. That was supposed to be the simple comparison, and a possible warm start.

<figure>
<svg class="score-hist" viewBox="0 0 680 300" role="img" aria-label="Behavior cloning squared error on expert actions, by iteration.">
<line class="baseline" x1="56" x2="662" y1="260.0" y2="260.0"/>
<line class="grid" x1="56" x2="662" y1="196.3" y2="196.3"/>
<text class="tick" x="48" y="200.3" text-anchor="end">0.001</text>
<line class="grid" x1="56" x2="662" y1="132.6" y2="132.6"/>
<text class="tick" x="48" y="136.6" text-anchor="end">0.002</text>
<line class="grid" x1="56" x2="662" y1="68.9" y2="68.9"/>
<text class="tick" x="48" y="72.9" text-anchor="end">0.003</text>
<text class="tick" x="48" y="264.0" text-anchor="end">0</text>
<text class="tick" x="56.0" y="284" text-anchor="middle">1</text>
<text class="tick" x="195.8" y="284" text-anchor="middle">10</text>
<text class="tick" x="351.2" y="284" text-anchor="middle">20</text>
<text class="tick" x="506.6" y="284" text-anchor="middle">30</text>
<text class="tick" x="662.0" y="284" text-anchor="middle">40</text>
<text class="axis-title" x="359.0" y="298" text-anchor="middle">Iteration</text>
<text class="axis-title" x="14" y="139.0" text-anchor="middle" transform="rotate(-90 14 139.0)">Squared error</text>
<polyline fill="none" stroke="var(--course-mid)" stroke-width="1.75" points="56.0,56.1 71.5,129.3 87.1,139.4 102.6,141.5 118.2,146.8 133.7,150.5 149.2,156.4 164.8,162.6 180.3,166.1 195.8,172.1 211.4,174.5 226.9,183.2 242.5,191.0 258.0,198.9 273.5,204.0 289.1,209.5 304.6,214.8 320.2,219.6 335.7,223.7 351.2,228.1 366.8,231.0 382.3,233.9 397.8,236.0 413.4,238.4 428.9,239.7 444.5,242.0 460.0,243.1 475.5,244.7 491.1,245.9 506.6,247.1 522.2,247.8 537.7,248.6 553.2,249.2 568.8,250.3 584.3,250.8 599.8,251.4 615.4,252.0 630.9,252.9 646.5,253.2 662.0,252.7"/>
</svg>
<figcaption>Squared error on expert actions. It fell on every iteration through 39.</figcaption>
</figure>

The squared error went from 0.00320 at iteration 1 to 0.000106 at iteration 39. Absolute error went from 0.035 to 0.0075. Iteration 40 ticked up slightly, to 0.000115 and 0.0078. The fit was still getting tighter when the run hit its planned length.

That checkpoint still does not solve the task. The noise-free rollout is the 16.4 above, and success is 0. A closer match to the demos only matches them on the states the demos visited. Once the block is somewhere a demo did not start, the policy has no correction to make.

## Conclusion

Success stayed at 0, and the simulator reward wandered around 12. The curve that actually rose was the critic. By the end the discriminator had already separated expert frames from the policy's frames, and that is what the value function learned.

There are some limits to what this run can say:

- λ was 1 the whole time. I never tried a smaller weight on the discriminator.
- The imagination is three frames because that is the model's window. I don't know what a longer gradient would do, and this model cannot take one in a single pass.
- One task, one seed. The two reward curves share their reset schedule, so the matching wiggles are not two independent measurements.

I don't think more iterations of this same objective are going to move the block. The gradient never sees a finished push.

## References

<ol class="refs">
<li>Florence et al. <a href="https://arxiv.org/abs/2109.00137">Implicit Behavioral Cloning</a>. CoRL 2021. Push-T comes from this paper.</li>
<li>Ho and Ermon. <a href="https://arxiv.org/abs/1606.03476">Generative Adversarial Imitation Learning</a>. NeurIPS 2016.</li>
<li>Han et al. <a href="https://arxiv.org/abs/2602.24121">MPAIL2</a>. 2026. The demo counts I compared against are theirs.</li>
</ol>
