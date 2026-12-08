---
title: Training an agent to play Mini Metro
date: 2026-12-05
description: Representing Mini Metro as a graph, cloning LLM experts, and fine-tuning with RL.
draft: false
authors: [Brian Wang, Conan Chen, Caleb Kha-Uong]
repo: https://github.com/brian-muen/mini-metro-bench
x: https://x.com/brianmuen/status/2129239154215329857
---

<!-- Draft skeleton from the outline doc. Bullets are notes to turn into prose. -->

<video src="/writing/mini-metro-rl/title.mp4" width="1920" height="980" autoplay muted loop playsinline></video>

We trained a 1M parameter GNN policy ([HuggingFace](https://huggingface.co/brownian-m/mini-metro-rl)) that can play Mini Metro. It is able to achieve an average score of 2,165 deliveries (n=128), and reaches a maximum score of 3,808. Along the way, we made a replication of the Mini Metro game environment, benchmarked frontier models, and made a meta-harness for better model gameplay.

## Introduction

In Mini Metro, the player manages a rail transit network. We specifically did our experiments on the London map, which is characterized by the River Thames that flows through it. Periodically, stations of different shapes randomly spawn on the map, and shaped passengers arrive at these stations. The objective is to deliver passengers to a station of their respective shape before a single station overcrowds.

At the start of the game, you are given three lines along with three tunnels (which are needed if the line crosses the river). At the end of each in-game week, you are given an additional train and an item shop which features (1) a new line, (2) a carriage to increase train capacity, (3) two tunnels, or (4) an interchange that increases the capacity of a station before it overcrowds.

<details class="highlight">
<summary>details</summary>

- each line can have at most four trains at one time
- maximum of 7 lines
- each train (and each additional carriage) holds up to six passengers
- when a station reaches six waiting passengers (18 for interchanges), the countdown timer for overcrowding begins to tick and you have 45 seconds to relieve the crowding before the game is terminated

</details>

We think this game is interesting to explore for a few reasons. First of all, in the original game, players are able to pause the game at any time to make their moves. This means that we do not need to change the game to accommodate model inference time, which is done for some real-time games. Additionally, we believe that the graph-based nature of the game makes it difficult in a unique way. Many moves made early on in a game can have downstream consequences that are not realized until much later, and different playthroughs of the same map can result in wildly different station layouts (since they spawn randomly). This means that it is not easy to infer simple rules to follow, but instead the player must be able to adaptively reason given the current state of the map. Also, the action space is large and evolving, as at any point the player can choose to extend a line, delete a connection between stations, move a train from one line to another, etc., with the action space compounding as the game goes on and the number of stations increases.

Beyond that, it is a fun game that we were hooked by during the summer, and we wanted to see what we could learn by doing a project around it.

## Benchmarking

We first began by benchmarking current frontier models on the game. The evaluation setup is pretty bare-bones. The model is exposed to three tools. `observe` returns a text description of the current game state, `act` allows it to attempt an action in the game, and `advance` allows it to move the game forward by up to 30 seconds. The model is able to act any number of times it wants (illegal actions are rejected with an explanation) before it chooses to advance, and the game pauses automatically whenever a new station spawns or the item shop appears at the end of the week.

Each model was evaluated on its native harness, with tool-use disabled so that it only has access to our game-play tools. We ran each model on the same five seeds, with reasoning effort set to "high."

<details class="highlight">
<summary>some notes on the eval</summary>

We also considered using a single unified harness, but ended up deciding to use the native harness for each model. Also, as can be seen in the prompt below, we gave the models a thorough description of the game and some hints, beyond just listing the objective and tools. We ran some ablations using GPT-6.1 Terra with no hints and no description, and the score dropped (1,057 vs 779 and 721).

If we were to run it again, we would consider trying a unified harness with a more minimal prompt. This could probably more clearly draw out the raw model capability. It would also be cool to persist between runs and see if a model given a minimal prompt can use its past game experience to improve.

You might notice that we are missing GPT-6.2 Astra and Fable 5.2; we simply did not have enough tokens to run evals on them unfortunately. :(

</details>

<details class="highlight">
<summary>prompt</summary>

<div class="prompt-file">
<p class="src">harness/run.py</p>
<p>Play the Mini Metro game using ONLY the mini_metro MCP tools. This is one continuous game: maintain your plan and learn from outcomes in this conversation. Start with observe(image=true). The MCP server instructions contain the rules and strategy. Apply actions using act; run game time using advance. You may advance up to 30 seconds per call, but check congestion and remember advance stops early at new stations and weekly offers. Use your available lines and trains. Choose weekly offers promptly. Continue until a tool returns STOP (game over or tool budget). Do not voluntarily finish a playable game. After STOP, return a short final report. Do not use shell, files, browsing, or unrelated tools. Do not return action JSON as your final answer: actually play through the MCP tools.</p>
</div>

<div class="prompt-file">
<p class="src">harness/briefing/mini-metro-env.md</p>
<div class="prompt-doc">
<h3>Mini Metro agent briefing</h3>
<p>Goal: deliver as many passengers as possible before the game ends. Score is passengers delivered; there is no currency. Play proactively: keep improving the network instead of only reacting to overcrowding.</p>
<h3>How the game works</h3>
<ul>
<li>Every station has a shape. A passenger shows the shape it wants and is happy at ANY station of that shape. Passengers transfer between lines at shared stations, and they take the fastest route by time: they board only a train that gets them to their shape sooner than waiting would, skip a full train, and on a loop with trains both ways they ride the short way round. Changing trains costs them time.</li>
<li>Shapes: one of the three opening stations is a square. After that circles are most common, then triangles, with only the odd square and one-off special shapes later. A special shape draws passengers from all over the map.</li>
<li>Overcrowding ends the game. A station with more than 6 waiting passengers is overcrowded and its ring fills; once it has 6 or fewer, the ring empties again at the same speed. The ring fills in 45 s, and the game ends 2 s after it is full. The timer pauses while a train is stopped at the station. An Interchange holds 18 before it overcrowds. After each weekly choice every overcrowded station has at least 5 s left. Passengers riding a train never count.</li>
<li>Clock: a day is 20 s and a week is 7 days (140 s of game time). About 5 stations open in the first week, then roughly one every day and a half, up to 128 stations (the 20th around day 25). Stations open whatever you deliver.</li>
<li>Map: London. The Thames runs west to east across the south. Stations never open in the water. Every time a line crosses the river it uses a tunnel; a line that needs more tunnels than you have is refused.</li>
<li>Resources at the start: 3 lines (up to 7 in total), 3 locomotives, 3 tunnels, no carriages. A train holds 6 passengers and each carriage adds 6. You can run at most 4 locomotives per line.</li>
<li>Every week you get +1 locomotive automatically, then the game FREEZES on two offers and does not run until you take one with choose_offer. The offers are drawn from: New Line (another line, up to 7), +1 Carriage, +2 Tunnels (offered more often when you are low on tunnels), and from week 3 an Interchange (at most 2 per game), which goes into your inventory until you place it on a station. An Interchange station loads and unloads trains 4x faster.</li>
</ul>
<h3>How trains behave</h3>
<ul>
<li>Creating a line gets a free locomotive automatically if you have one, starting at the line&#x27;s first station. assign_locomotive adds another train to a line.</li>
<li>A train always stops at both ends of a line and at a sharp turn: a station where the line leaves back within 45 degrees of where it came in. Elsewhere it stops only when someone boards or gets off.</li>
<li>Where two lines cross away from a station, trains on both slow to 0.4 of their speed through the crossing.</li>
<li>With two or more trains on a line, a train waits at a station until the train ahead is at least 0.8 x line length / train count away, so extra trains spread themselves out.</li>
<li>Nothing goes back to the toolbar: unassigning a locomotive or detaching a carriage is refused. Move them between lines instead.</li>
<li>move_locomotive picks up a running train (even one stopped at a station). It boards no one, lets every rider off at its next station (at once if it is stopped), then reappears on the target hop from rest. Hop h of a line runs from its h-th to its (h+1)-th station (on a loop the last hop closes it), and &quot;at&quot; (0 to 1) is how far along the hop. The train heads to the nearer end of the hop.</li>
<li>The state lists every train in the same terms: a running train is <code>on hop H (Sa-Sb) at X, heading to Sc</code>, so dropping a train at hop H and &quot;at&quot; X puts it where that one is; a stopped train is <code>stopped at Sa, N riders, next Sc</code>. Use them to see which train reaches a crowded station first and which way it is going.</li>
<li>move_carriage takes the last carriage of a train. That train stops at its next station, the riders who no longer fit get off, and then the carriage joins the target line&#x27;s train nearest the drop point.</li>
<li>Removing a line frees its slot at once, but each running train first carries its riders to its next station and lets them off, then returns its locomotive and carriages.</li>
<li>replace_path redraws a line and keeps its trains. Adding stations at either end always works; redrawing the middle is refused while a train is on the stretch you remove.</li>
</ul>
<h3>Actions</h3>
<p>Pass these to act, up to 8 at a time, applied in order. Station and line indices are the S and L numbers in the state.</p>
<ul>
<li><code>{&quot;type&quot;: &quot;create_path&quot;, &quot;stations&quot;: [0, 3, 1], &quot;loop&quot;: false}</code> builds a new line through those stations in order (needs a free line).</li>
<li><code>{&quot;type&quot;: &quot;replace_path&quot;, &quot;path_index&quot;: 0, &quot;stations&quot;: [0, 3, 1, 2], &quot;loop&quot;: true}</code> redraws line L0.</li>
<li><code>{&quot;type&quot;: &quot;remove_path&quot;, &quot;path_index&quot;: 0}</code> removes line L0.</li>
<li><code>{&quot;type&quot;: &quot;assign_locomotive&quot;, &quot;path_index&quot;: 0}</code> puts a spare locomotive on L0.</li>
<li><code>{&quot;type&quot;: &quot;attach_carriage&quot;, &quot;path_index&quot;: 0}</code> adds a spare carriage to L0&#x27;s train.</li>
<li><code>{&quot;type&quot;: &quot;move_locomotive&quot;, &quot;path_index&quot;: 0, &quot;train_index&quot;: 1, &quot;to_path_index&quot;: 2, &quot;to_hop_index&quot;: 3, &quot;at&quot;: 0.7}</code> moves train 1 of L0 to hop 3 of L2, 70% along.</li>
<li><code>{&quot;type&quot;: &quot;move_carriage&quot;, &quot;path_index&quot;: 0, &quot;train_index&quot;: 0, &quot;to_path_index&quot;: 2, &quot;to_hop_index&quot;: 1, &quot;at&quot;: 0.5}</code> moves the last carriage of train 0 of L0 to L2&#x27;s train nearest the middle of hop 1.</li>
<li><code>{&quot;type&quot;: &quot;choose_offer&quot;, &quot;offer_index&quot;: 0}</code> takes a pending weekly offer.</li>
<li><code>{&quot;type&quot;: &quot;place_interchange&quot;, &quot;station_index&quot;: 2}</code> turns S2 into an Interchange.</li>
</ul>
<h3>Building the network</h3>
<h4>Opening</h4>
<ul>
<li>Build all three lines at once, each with its own locomotive, rather than one line through every station. An unbuilt line and an idle locomotive carry nobody.</li>
<li>Keep every station on a line. Connect a new station within a call or two: an unconnected station fills up, and its timer is what ends games.</li>
<li>Keep the network in one piece: every line must share at least one station with another line, so a passenger can reach every shape from anywhere. Never build a line between stations that are on no other line, never redraw or remove a line so that it, or a group of lines, is cut off from the rest, and when you split a line keep a shared station between the two halves. A disjoint line strands its passengers: they wait for shapes it cannot reach.</li>
<li>Plan lines as loops from the start. Once a line has four or more stations around a region, close it into a loop (<code>&quot;loop&quot;: true</code> in create_path or replace_path) instead of leaving two dead ends.</li>
</ul>
<h4>Shape mix</h4>
<ul>
<li>Give every line a mix of shapes, and let lines share stations so every passenger reaches its shape directly or with one transfer.</li>
<li>Never put three or more stations of the same shape in a row on one line. A train fills up along the run and has nowhere to unload, so it passes the later stations full. Circle, circle, triangle, circle, square is fine; four circles then a square is not. Break the run with another shape, split the cluster between lines, or add a short line from the cluster to other shapes.</li>
<li>Squares and special shapes should be reachable from every line, through a shared station if not directly. Do not make a long detour just to put a special station on every line.</li>
</ul>
<h4>Line shape and length</h4>
<ul>
<li>Prefer compact lines that keep heading the same general way. Long lines visit each station less often and arrive full.</li>
<li>Never let a line double back on itself. A line that goes out and turns back, or whose tracks at a station leave within 45 degrees of each other, makes every train stop there and runs the same track twice. To reach a station off to the side, extend the nearer end or give it its own line.</li>
<li>If a sharp turn cannot be avoided, put it at a busy station where trains stop anyway.</li>
<li>Avoid crossings away from stations on busy lines (the 0.4 slowdown), and do not cross the river without need.</li>
<li>As the city grows, add short regional lines instead of growing one giant line, and link regions at transfer stations without forcing everyone through one hub.</li>
</ul>
<h4>Loops</h4>
<p>Loops are the strongest line shape you have; use them. Open lines are the exception, kept for corridors and isolated stations.</p>
<ul>
<li>A loop has no ends, so its trains never make the forced stop and turnaround at a line end. On an open line every train spends part of each trip reversing, and the stations near the ends get half the service of the middle; on a loop every station gets the same, steady service.</li>
<li>Every station on a loop is served in both directions, and passengers ride the short way round, so trips are shorter and trains unload sooner.</li>
<li>Run at least two trains on a loop, travelling opposite ways. That halves the wait at every station and gives each passenger the short way round. A new train on a loop runs the same way as the first, so turn one around with move_locomotive: a drop at &quot;at&quot; below 0.5 heads back to the hop&#x27;s first station, above 0.5 on to its second.</li>
<li>Close a line into a loop whenever its stations roughly form a ring, its two ends are near each other, or it wraps around a cluster. Check every open line for this at each new station and each weekly offer; a line left open out of habit is lost capacity.</li>
<li>To close one, redraw it with the same stations and <code>&quot;loop&quot;: true</code>, for example <code>{&quot;type&quot;: &quot;replace_path&quot;, &quot;path_index&quot;: 0, &quot;stations&quot;: [0, 3, 1, 2], &quot;loop&quot;: true}</code>. Do it when no train is on the stretch you change.</li>
<li>Keep loops compact: a loop that stretches far to pick up one station is slower than an open line plus a short support line. A loop across the river uses two tunnels, so prefer loops that stay on one bank, or close a loop across the river only when you have the tunnels to spare and it serves both banks well.</li>
<li>Stay open only for an isolated station, a narrow corridor, or a line whose ends are far apart with nothing between them to ring.</li>
</ul>
<h4>Support lines</h4>
<ul>
<li>A short line linking a congested cluster to nearby triangles, squares or a special station is one of the strongest fixes. It needs only one or two trains, relieves the long lines and breaks up same-shape runs.</li>
</ul>
<h4>Emergency line</h4>
<ul>
<li>Keep one line and one locomotive spare once the network is built, when you can afford to.</li>
<li>When a station is close to failing and no train is near, create a short line STARTING at that station (the free locomotive starts there) to a nearby station of the shape most of its passengers want, not just the closest one. Once the train has boarded and left, you can remove the line: the train still carries its riders to the next station.</li>
<li>This is a rescue, not a fix. If the same station keeps failing, change the network.</li>
</ul>
<h3>Trains and carriages</h3>
<ul>
<li>First decide whether a line lacks frequency or capacity. Trains that arrive half-empty but too rarely need another locomotive or a shorter line. Trains that arrive full need a carriage. A carriage does not fix a line that is visited too rarely.</li>
<li>Add a locomotive when a line has grown, waits between trains are long, or several of its stations are filling. Add a carriage when frequency is fine but trains leave people behind.</li>
<li>Move trains and carriages from quiet lines to busy ones. Having no spare is never a reason to wait. To rescue a crowded station, move the train that will reach it soonest: one nearby with few riders, since it drops them all first. Do not drop it right behind another train going the same way.</li>
</ul>
<h3>Weekly offers</h3>
<ul>
<li>New Line: while stations outnumber what your lines cover well, a line has grown too long, a cluster needs a support line, or you have no spare line for emergencies.</li>
<li>+1 Carriage: when trains on busy lines run full and frequency is adequate.</li>
<li>+2 Tunnels: when you need to reach across the river soon and are low on tunnels.</li>
<li>Interchange: when one transfer station keeps overcrowding or serves several busy lines. Place it on that station.</li>
</ul>
<h3>Every decision</h3>
<ol>
<li>Emergencies: find overcrowded stations and the one that will fail first.</li>
<li>Queues: which shapes are waiting there?</li>
<li>Trains: where are they, which way are they going, how full are they?</li>
<li>Diagnose: too few visits, too little capacity, a missing destination shape, too many transfers, or bad station order?</li>
<li>Options: close a line into a loop, reroute, add or move a train, add or move a carriage, add a support line, or an emergency line.</li>
<li>Choose the action that cuts the most immediate risk while creating the smallest new bottleneck elsewhere, and check it does not cripple a neighbouring line.</li>
<li>Run time in short steps while any station is overcrowded, check that its queue falls, and never let time run while a timer is climbing and you have not acted on it.</li>
</ol>
<p>Reassess after every new station, every overcrowding, and every weekly offer.</p>
<h3>Priorities</h3>
<ol>
<li>Prevent imminent game over.</li>
<li>Remove persistent congestion.</li>
<li>Run lines as loops wherever their stations allow, with trains both ways.</li>
<li>Give every station a working route to every shape.</li>
<li>Keep visits frequent and capacity adequate.</li>
<li>Cut needless transfers and travel distance.</li>
<li>Keep shapes mixed along every line.</li>
<li>Conserve tunnels and keep a spare line and train for emergencies.</li>
</ol>
<h3>Common failures</h3>
<ul>
<li>Same-shape runs fill trains before they can unload.</li>
<li>Giant lines visit each station too rarely.</li>
<li>One hub carries every transfer and overcrowds.</li>
<li>A line, or a group of lines, cut off from the rest of the network.</li>
<li>Trains piled on some lines while others fail.</li>
<li>Lines left open whose ends are close enough to join into a loop.</li>
<li>A loop with one train, or with its trains bunched going the same way.</li>
<li>Loops stretched far, or across the river twice without need.</li>
<li>Detours that make a whole line slow to reach one special station.</li>
<li>New stations added to an already overloaded line instead of a new one.</li>
<li>A layout kept because it worked earlier, not because it works now.</li>
</ul>
</div>
</div>

</details>

<iframe class="harness-embed" src="/mini-metro-bench?embed" title="Mini Metro Bench: passengers, time and cost per game for ten models" loading="lazy" scrolling="no" onload="const f=this,d=f.contentWindow.document;const fit=()=>{f.style.height=Math.ceil(d.body.getBoundingClientRect().height)+'px'};fit();new ResizeObserver(fit).observe(d.body)" style="width: 100%; height: 640px; border: 0; display: block; margin: 1.5rem 0; background: transparent;"></iframe>

Gemini models performed the best, and Neon performed exceptionally well, averaging above 4,000 passengers when no other model even broke 3,000. However, compared to Sol, the next best model from another family, its 1.7x score increase also came with a 12x increase in cost (at around $60 / game). Part of the reason for this is because Neon micromanages the games aggressively, especially towards the end, averaging 10 `move_train` actions per minute of game time, compared to Sol and Hydrogen at 5.2 and 5.4, respectively. This is especially pronounced towards the end of the game, when station overcrowding becomes inevitable. Even between different runs of Neon, the runs that scored better averaged 28-43 `move_train` actions per minute in the late-game compared to only 2-8 for the runs that were shorter. The increase in `move_train` actions in late-game was also paired with more conservative `advance` calls of 2-4 seconds.

Weaker models such as Haiku and GLM perform poorly for pretty trivial reasons, often failing to connect some stations to a line at all. Models around the 500-1,000 range successfully perform basic tasks like this, but cannot surpass this regime. The jump from Terra to Opus (1,057 -> 1,526) seems to involve a marked change in gameplay behavior, where the rate of `move_train` actions sees a sharp increase. Additionally, with the exception of Opus, the models in this higher scoring band tend to form loops in the lines. From experience, these loops are helpful because they ensure that all stations in the loop are visited equally as often. Without a loop, there is often a risk that stations at either end of the line will overcrowd because any train must traverse the line twice for each revisit.

Compared to human players on the leaderboard for the London map, many of these models do quite well. With a sample size of 1.2 million players, a score of 1,057 is about the top 50%, 1,526 is about the top 20%, 2,628 is about the top 2%, 2,934 is about the top 1%, and 4,439 is about the top 0.05%. Also, note that the leaderboard only tracks the best score of each player, whereas we averaged the model scores over 5 random seeds. However, one caveat is that we evaluated the models on our own implementation of Mini Metro, instead of having them play the game directly. Although we believe that it is quite accurate to the real game, there still may be some differences that are unaccounted for.

<div class="table-scroll">
<table class="clean">
<thead>
<tr>
<th>Model</th>
<th>Length</th>
<th>Train moves / min</th>
<th>Clock step</th>
<th>Lines</th>
<th>Loops</th>
<th>Orphan stations</th>
</tr>
</thead>
<tbody>
<tr><td>Haiku</td><td>6&nbsp;min</td><td>0.8</td><td>15&nbsp;s</td><td>3</td><td>0</td><td>8</td></tr>
<tr><td>GLM</td><td>10&nbsp;min</td><td>0.3</td><td>19&nbsp;s</td><td>4</td><td>0.8</td><td>5</td></tr>
<tr><td>Luna</td><td>11&nbsp;min</td><td>0.7</td><td>19&nbsp;s</td><td>5</td><td>0.2</td><td>3</td></tr>
<tr><td>Sonnet</td><td>14&nbsp;min</td><td>0.6</td><td>12&nbsp;s</td><td>4</td><td>0</td><td>1</td></tr>
<tr><td>DeepSeek</td><td>17&nbsp;min</td><td>1.6</td><td>11&nbsp;s</td><td>6</td><td>1.2</td><td>2</td></tr>
<tr><td>Terra</td><td>17&nbsp;min</td><td>0.9</td><td>22&nbsp;s</td><td>6</td><td>1.8</td><td>0</td></tr>
<tr><td>Opus</td><td>27&nbsp;min</td><td>4.6</td><td>7&nbsp;s</td><td>7</td><td>0</td><td>1</td></tr>
<tr><td>Sol</td><td>28&nbsp;min</td><td>5.2</td><td>14&nbsp;s</td><td>7</td><td>5.8</td><td>0</td></tr>
<tr><td>Hydrogen</td><td>29&nbsp;min</td><td>5.4</td><td>9&nbsp;s</td><td>7</td><td>1.2</td><td>0</td></tr>
<tr><td>Neon</td><td>35&nbsp;min</td><td>10</td><td>11&nbsp;s</td><td>7</td><td>3.8</td><td>0</td></tr>
</tbody>
</table>
</div>

## In Search of a Meta-Harness

Having benchmarked these frontier models, we wanted to see if we could train our own policy from scratch using our environment implemented in C. However, given the large action space of the game, our intuition was that it would not be effective to run an RL algorithm such as PPO from scratch, as it would take a while to find useful actions and could easily plateau. Instead, we decided to bootstrap from LLM agents, where we already saw some decent performance. We aimed to collect around 35-50 expert episodes in total, and use behavioral cloning (BC) to bootstrap our policy before doing PPO.

However, running Neon 50 times to get the expert episodes was way beyond our budget (would have cost around ~$3k!), so we needed a way to get good performance for cheap. We were inspired by the Meta-Harness paper<sup><a href="#ref-meta-harness">1</a></sup>, which involves an outer loop over agent harnesses that iteratively searches for better harness setups.

Initially, a set of seed harnesses are evaluated on a fixed set of tasks. A proposer agent then reviews the trajectories of each harness and assembles new harnesses based on the existing setups and scores. The proposed harnesses can then be evaluated on the same tasks and the loop is run again however many times is desired.

Intuitively, this kind of language-based RL on harnesses performs well because the proposer receives a score and can also reason over entire trajectories, allowing more precise credit assignment. This results in proposals that are more likely to be well-grounded based on rich feedback. (Contrast this with methods like GRPO, where feedback for a trajectory is condensed into a single scalar reward.)

In our implementation, we began with five seed harnesses, which were simply variations of the prompt: (1) **zero-shot**, (2) **one-shot** with example from expert, (3) **few-shot** with examples from a few experts, (4) **plan-first** where the model was encouraged to describe its plan before acting, and (5) **tips** where it was given hints for good gameplay. We then ran the Meta-Harness loop for three iterations.

<details class="highlight">
<summary>details of our meta-harness implementation</summary>

1. We run every game in [pi](https://pi.dev/), with the harness loaded as its prompt and extensions.
2. The proposer is given a folder holding past games, scores and earlier harnesses, and nothing else. It cannot see the game's code or the held-out seeds.
3. It writes two new harnesses: a prompt and, if it wants, TypeScript extensions that add tools or rewrite calls. It starts from whichever earlier harness it chooses.
4. Every file is read for file, network or process access before anything is scored.
5. Each new harness plays tuning seeds 1 to 3 to game over. Scores and the proposal's diff are logged.
6. After round 3 the best tuning mean is declared the final harness, and only then are the held-out seeds played.

</details>

<iframe class="harness-embed" src="/writing/mini-metro-rl/harness-search/index.html?only=flow" title="Interactive graph of how each harness was proposed from an earlier one" loading="lazy" scrolling="no" onload="const f=this,d=f.contentWindow.document;const fit=()=>{f.style.height=Math.ceil(d.body.getBoundingClientRect().height)+'px'};fit();new ResizeObserver(fit).observe(d.body)" style="width: 100%; height: 520px; border: 0; display: block; margin: 1.5rem 0; background: transparent;"></iframe>

The best harness kept the **plan-first** prompt and wrote two tools, `step` and `send_train`. `step` runs time in 5 second chunks. Between chunks an autopilot code loop connects new stations, assigns idle trains, and sends spare trains to crowded stations. The harness also rejects moves that take the last train off a line when no other train serves that line's stations. On the held-out seeds, our best harness improved on the base zero-shot harness by 3x from 292 to 867. It also delivered 2x more passengers per dollar spent. Although the Meta-Harness iterations were run exclusively with Luna as the model, the improvements were also generalized to GPT-6.1 Sol, where its score improved from 520 to 1,309 (2.5×).

<iframe class="harness-embed" src="/writing/mini-metro-rl/harness-search/index.html?only=watch" title="Original harness and final harness playing the same seed" loading="lazy" scrolling="no" onload="const f=this,d=f.contentWindow.document;const fit=()=>{f.style.height=Math.ceil(d.body.getBoundingClientRect().height)+'px'};fit();new ResizeObserver(fit).observe(d.body)" style="width: 100%; height: 420px; border: 0; display: block; margin: 1.5rem 0; background: transparent;"></iframe>

In the end, our expert data was comprised of 31 collected meta-harness trajectories as well as 36 benchmark runs. (Maybe this is not ideal, but even with the meta-harness collecting episodes was still somewhat expensive. Additionally, we evaluated our policy on 128 unseen seeds, so this is not really an issue.) Specifically, we filtered for episodes that score above 1.8k deliveries, as this represents around the top 10% of runs attained by human players.

## Training our Agent

<img src="/writing/mini-metro-rl/edit-policy.jpg" alt="The policy reads the game as a graph, runs it through a 3-layer encoder, scores candidate edits, and picks one. A separate head estimates value.">

<details class="highlight">
<summary>GNN architecture details</summary>

For more details about graph neural networks in general, [this article from Distill](https://distill.pub/2021/gnn-intro/) is quite helpful.

**Embeddings.** Stations, lines, and one global vector are embedded to 128 dimensions. Station features are position, shape, waiting passengers, and crowding. Line features are whether the line loops, the trains on it, and how full they are. Global features are the clock, trains and carriages still left to place, and the weekly offers. An edge runs in both directions between stations that sit next to each other on a line, and every station is also connected to the 6 stations closest to it.

**Encoder.** Three layers. A small network on each edge reads the two stations and passes the result to one of them. Each station averages what its neighbors sent. The station is then rewritten from that average, the lines that stop there, and the global vector. A line is rewritten from the stations on it and the global vector. The global vector is rewritten from all the stations and all the lines. The rewrite adds a small network on top of the old value, then normalizes it.

**Candidates.** Each edit is scored from one concatenated vector: an edit type embedding, the line, the two anchor stations, the target station, and the global vector. An unused position is a zero vector of the same length. For example, extending line 2 to station 7 is `[e_extend, h_line2, h_end, 0, h_station7, h_global, d]`. Each embedding is 128 dimensions. `d` is the distance from each anchor to the target, the distance between the two anchors, and the extra length of the path that goes through the target. The MLP scores the vector by taking the softmax over candidate edits. Shop offers use their own MLP. The clock head then picks how long to run the clock. The value head reads only the global vector.

</details>

We ended up training a 1M param GNN, with each station and line represented as nodes, as well as a global variable which stores general facts about the game state (day of the week, number of lines unused, etc.). From an encoder backbone, we have a value head for PPO, candidate head for scoring actions, shop head for choosing items, and a clock head for choosing how much time to advance. Using our expert dataset, we trained it with the BC loss, ending with a policy that scores ~570 on validation seeds.

<figure class="formula">
  <div data-tex="\mathcal{L}_{\mathrm{BC}}=-\log\pi(a^{\star}\mid s)"></div>
  <figcaption><span class="sym">π</span> policy, <span class="sym">a</span><sup>★</sup> expert edit, <span class="sym">s</span> state.</figcaption>
</figure>

Since the expert average was around 2.3k, we initially thought we could do better, and tried some tricks such as Advantage-Weighted Regression and return conditioning (these were inspired by [Eric Gu](https://ericyuegu.com/)’s great blog about BC for Melee). However, no single method seemed to be able to improve our BC policy, which we suspect is because of our modest dataset size and the complexity of the game. It is already well-known that BC can be problematic because errors can accumulate quickly and the policy can end in an out-of-distribution state. Moreover, as we noted in the benchmark section, these high-scoring experts often evolve their gameplay throughout the game, which may be hard for the policy to follow phase by phase.

We did consider collecting episodes where we let our BC policy play for a while, then get an expert to takeover in an approach similar to [DAgger](https://arxiv.org/abs/1011.0686), but we abandoned this line of approach due to its costliness.

We instead proceeded straight to PPO using our plain BC policy as our bootstrap. With PPO, the policy was able to improve quite quickly, although it eventually plateaued at around a score of 1300. We did try PPO from scratch, and it was not able to perform as well, even when given much more compute. The bootstrap worked as we had hoped to embed a reasonable action prior into the policy instead of starting from random.

<figure class="formula">
  <div data-tex="\begin{aligned} \mathcal{L}_{\mathrm{PPO}} &= \mathbb{E}\!\left[\min\!\left(\rho\hat{A},\,\operatorname{clip}(\rho,\,1-\epsilon,\,1+\epsilon)\hat{A}\right)\right] \\[1.15em] \rho &= \dfrac{\pi(a\mid s)}{\pi_{\mathrm{old}}(a\mid s)} \\[1.35em] \delta_t &= R_t+\gamma V(s_{t+1})-V(s_t) \\[1.15em] \hat{A}_t &= \delta_t+\gamma\lambda\hat{A}_{t+1} \end{aligned}"></div>
  <figcaption>ρ probability ratio, Â advantage, ε = 0.2, δ temporal difference, R reward, V value, γ = 1, λ = 0.95.</figcaption>
</figure>

One thing to note is that while it is typical to set a γ < 1 for future RL rewards, this is not a good idea for Mini Metro. This is because most actions in this game are paid off far into the future, and since there is no explicit score cap or game termination state, future rewards are always as valuable as current ones. In fact, we did try some runs with γ = 0.995 and immediately observed worse performances with each PPO update.

Another main thing we focused on was making our PPO updates fast. Given the graph-based nature of the game, it cannot be easily vectorized because each game unrolls differently and you cannot predetermine the shape of the game state vectors. One of the most impactful optimization tricks we were able to use was borrowed from Cleanba<sup><a href="#ref-cleanba">11</a></sup>, where we let the policy rollouts and learner updates proceed in parallel. Although this means the policy collecting the rollouts for each batch is stale by one update, it is a reasonable trade off for the ~2x speed increase it allows.

After plateauing at around 1.3k deliveries with no clear path forward, we used Neon to make the final push towards our final best score of 2,100. We gave it access to some L40s and had it try out different small experiments before deciding on the best way to make a breakthrough. It ended up using around 251 GPU-hours to get the final policy.

The main thing that allowed the policy to escape the 1.3k plateau was using larger batch sizes. Initially, each batch was 12 parallel environments rolled out for 128 steps (1,536 samples / update). The weights were then updated using minibatches of 64 over 4 epochs. The later updates used 256 parallel environments rolled out for 128 steps (32,768 samples / update, and minibatches of 4,096 over 1 epoch). This bigger batch size resulted in richer gradients and allowed the policy to quickly climb to ~1.7k deliveries.

<img src="/writing/mini-metro-rl/ppo-validation-places.png" alt="Mean validation deliveries against PPO decisions since behaviour cloning. Dashed lines mark where a score sits on the London leaderboard. The red run ends at the champion.">

Another strategy it ended up using was a MCTS-like idea where it uses the policy to roll-out the top-k most likely candidate actions for 30 seconds and keep the best one. This results in episodes that reach 2.4k+ deliveries, which it then distilled back into the policy through BC.

Even though our policy began to consistently score 2k+ on validation games, its gameplay did not really converge to all the behaviors characteristic of experts. One thing that is similar is its frequent use of the `move_train` action at ~10 / min. However, it still barely makes loops. When we tried using shaped rewards, the score worsened, and potential-based shaping had no observable effect.

The final champion was actually a 70/30 model soup of the two best checkpoints that failed on different maps. One of the checkpoints was derived from a MCTS teacher distillation run while the other was from plain PPO. The champion averages 2,165 deliveries on 128 unseen maps, reaching a peak of 3,808 deliveries (which would place it in the top 0.25% of human players).

<figure>
<video src="/writing/mini-metro-rl/policy-seed1007.mp4" width="1920" height="1080" autoplay muted onloadedmetadata="this.playbackRate=4" onplay="this.playbackRate=4" loop playsinline style="cursor: pointer; width: 100%; height: auto;" onclick="this.paused ? this.play() : this.pause()" title="Click to pause or play"></video>
<figcaption>a 2,323 delivery run</figcaption>
</figure>

<figure>
<svg class="score-hist" viewBox="0 0 680 272" role="img" aria-label="Histogram of deliveries on 128 held-out games. Mean 2,165, from 946 to 3,808.">
<line class="grid" x1="48.0" x2="652.0" y1="179.5" y2="179.5"/>
<text class="tick" x="40" y="183.5" text-anchor="end">5</text>
<line class="grid" x1="48.0" x2="652.0" y1="141.1" y2="141.1"/>
<text class="tick" x="40" y="145.1" text-anchor="end">10</text>
<line class="grid" x1="48.0" x2="652.0" y1="102.6" y2="102.6"/>
<text class="tick" x="40" y="106.6" text-anchor="end">15</text>
<line class="grid" x1="48.0" x2="652.0" y1="64.2" y2="64.2"/>
<text class="tick" x="40" y="68.2" text-anchor="end">20</text>
<text class="tick" x="40" y="222.0" text-anchor="end">0</text>
<line class="baseline" x1="48.0" x2="652.0" y1="218.0" y2="218.0"/>
<text class="tick" x="94.5" y="236.0" text-anchor="middle">1,000</text>
<text class="tick" x="187.4" y="236.0" text-anchor="middle">1,500</text>
<text class="tick" x="280.3" y="236.0" text-anchor="middle">2,000</text>
<text class="tick" x="373.2" y="236.0" text-anchor="middle">2,500</text>
<text class="tick" x="466.2" y="236.0" text-anchor="middle">3,000</text>
<text class="tick" x="559.1" y="236.0" text-anchor="middle">3,500</text>
<text class="tick" x="652.0" y="236.0" text-anchor="middle">4,000</text>
<g class="bin" data-band="750–1,000" data-n="2 games"><rect class="hit" x="48.00" y="16" width="46.46" height="202"/><rect class="bar" x="48.80" y="202.62" width="44.86" height="15.38"/></g>
<g class="bin" data-band="1,000–1,250" data-n="4 games"><rect class="hit" x="94.46" y="16" width="46.46" height="202"/><rect class="bar" x="95.26" y="187.23" width="44.86" height="30.77"/></g>
<g class="bin" data-band="1,250–1,500" data-n="7 games"><rect class="hit" x="140.92" y="16" width="46.46" height="202"/><rect class="bar" x="141.72" y="164.15" width="44.86" height="53.85"/></g>
<g class="bin" data-band="1,500–1,750" data-n="18 games"><rect class="hit" x="187.38" y="16" width="46.46" height="202"/><rect class="bar" x="188.18" y="79.54" width="44.86" height="138.46"/></g>
<g class="bin" data-band="1,750–2,000" data-n="23 games"><rect class="hit" x="233.85" y="16" width="46.46" height="202"/><rect class="bar" x="234.65" y="41.08" width="44.86" height="176.92"/></g>
<g class="bin" data-band="2,000–2,250" data-n="19 games"><rect class="hit" x="280.31" y="16" width="46.46" height="202"/><rect class="bar" x="281.11" y="71.85" width="44.86" height="146.15"/></g>
<g class="bin" data-band="2,250–2,500" data-n="21 games"><rect class="hit" x="326.77" y="16" width="46.46" height="202"/><rect class="bar" x="327.57" y="56.46" width="44.86" height="161.54"/></g>
<g class="bin" data-band="2,500–2,750" data-n="17 games"><rect class="hit" x="373.23" y="16" width="46.46" height="202"/><rect class="bar" x="374.03" y="87.23" width="44.86" height="130.77"/></g>
<g class="bin" data-band="2,750–3,000" data-n="5 games"><rect class="hit" x="419.69" y="16" width="46.46" height="202"/><rect class="bar" x="420.49" y="179.54" width="44.86" height="38.46"/></g>
<g class="bin" data-band="3,000–3,250" data-n="6 games"><rect class="hit" x="466.15" y="16" width="46.46" height="202"/><rect class="bar" x="466.95" y="171.85" width="44.86" height="46.15"/></g>
<g class="bin" data-band="3,250–3,500" data-n="3 games"><rect class="hit" x="512.62" y="16" width="46.46" height="202"/><rect class="bar" x="513.42" y="194.92" width="44.86" height="23.08"/></g>
<g class="bin" data-band="3,500–3,750" data-n="1 game"><rect class="hit" x="559.08" y="16" width="46.46" height="202"/><rect class="bar" x="559.88" y="210.31" width="44.86" height="7.69"/></g>
<g class="bin" data-band="3,750–4,000" data-n="2 games"><rect class="hit" x="605.54" y="16" width="46.46" height="202"/><rect class="bar" x="606.34" y="202.62" width="44.86" height="15.38"/></g>
<line class="mean" x1="310.87" x2="310.87" y1="36" y2="218.0"/>
<text class="mean-label" x="318" y="28">μ = 2165</text>
<text class="axis-title" x="350.0" y="264" text-anchor="middle">Deliveries</text>
<text class="axis-title" x="14" y="118.0" text-anchor="middle" transform="rotate(-90 14 118.0)">Games</text>
</svg>
<figcaption>n=128</figcaption>
</figure>

## Conclusion

There are some limitations to our setup, such as:

- We do all our experiments on the London map; we suspect the policy may not generalize to other cities in Mini Metro
- Because of budget concerns, the models were evaluated on n=5 seeds for the benchmark. This can be noisy, as even on the same seed performance with the same model can vary wildly. There is no strong correlation between models in which seeds are hard.
- Our benchmarks and RL policy are never tested on the actual game. Although we believe our environment replicates the original game quite well, there is bound to be some degree of sim-to-real gap that may or may not be easy to amend.

All in all, this project was a fun way to get more experience doing evals and training an RL policy from scratch. We hope to report more exciting projects in the near future.

## Acknowledgements

We thank Yanfeng Liu for his open-source implementation of Mini Metro in Python (https://github.com/yanfengliu/python_mini_metro). We used this as a starting point when we were first developing the project.

We would also like to acknowledge Kevin Zhang ([@kzdagoof](https://x.com/kzdagoof)). We referenced his [Game Autoresearch skill](https://github.com/gameautoresearch/gameautoresearch.github.io) to hillclimb the latter half of our RL runs when our best policy plateaued around 1.3k.

## References

These are papers we found interesting / useful while completing this project.

<ol class="refs">
<li id="ref-meta-harness">Lee, Nair, Zhang, Lee, Khattab and Finn. <a href="https://arxiv.org/abs/2603.28052">Meta-Harness: End-to-End Optimization of Model Harnesses</a>. 2026.</li>
<li>Ross, Gordon and Bagnell. <a href="https://arxiv.org/abs/1011.0686">A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning (DAgger)</a>. AISTATS 2011.</li>
<li>Baker et al. <a href="https://arxiv.org/abs/2206.11795">Video PreTraining (VPT)</a>. 2022.</li>
<li>Schulman et al. <a href="https://arxiv.org/abs/1707.06347">Proximal Policy Optimization Algorithms</a>. 2017.</li>
<li>Shao et al. <a href="https://arxiv.org/abs/2402.03300">DeepSeekMath (GRPO)</a>. 2024.</li>
<li>Cobbe et al. <a href="https://arxiv.org/abs/2009.04416">Phasic Policy Gradient</a>. ICML 2021.</li>
<li>Zheng et al. <a href="https://arxiv.org/abs/2307.04964">Secrets of RLHF in Large Language Models, Part I</a>. 2023.</li>
<li>Engstrom et al. <a href="https://arxiv.org/abs/2005.12729">Implementation Matters in Deep Policy Gradients</a>. ICLR 2020.</li>
<li>Andrychowicz et al. <a href="https://arxiv.org/abs/2006.05990">What Matters In On-Policy Reinforcement Learning?</a>. 2020.</li>
<li>Huang et al. <a href="https://iclr-blog-track.github.io/2022/03/25/ppo-implementation-details/">The 37 Implementation Details of PPO</a>. ICLR Blog Track 2022.</li>
<li id="ref-cleanba">Huang et al. <a href="https://arxiv.org/abs/2310.00036">Cleanba: A Reproducible and Efficient Distributed Reinforcement Learning Platform</a>. 2023.</li>
<li>Jordan. <a href="https://kellerjordan.github.io/posts/muon/">Muon: An optimizer for hidden layers in neural networks</a>. 2024.</li>
<li>PufferAI. <a href="https://puffer.ai/blog/2.0/">PufferLib 2.0</a> and <a href="https://puffer.ai/blog/ppo/">Puffing Up PPO</a>.</li>
<li><a href="https://arxiv.org/abs/2610.31642">A Fix for Softmax and Cross-Entropy</a>. 2026.</li>
<li>Sutton, Precup and Singh. <a href="https://people.cs.umass.edu/~barto/courses/cs687/Sutton-Precup-Singh-AIJ99.pdf">Between MDPs and semi-MDPs</a>. Artificial Intelligence, 1999.</li>
<li>Muppidi et al. <a href="https://arxiv.org/abs/2606.26463">Finding the Time to Think</a>. 2026.</li>
<li>Tang et al. <a href="https://arxiv.org/abs/2605.03842">SOAR</a>. 2026.</li>
<li>Chen et al. <a href="https://arxiv.org/abs/2108.06161">Adaptive Forward Simulation Time in a Semi-Markov Model</a>. 2021.</li>
<li>Schrittwieser et al. <a href="https://arxiv.org/abs/1911.08265">MuZero</a>. Nature 2020.</li>
<li>Antonoglou et al. <a href="https://openreview.net/forum?id=X6D9bAHhBQ1">Planning in Stochastic Environments with a Learned Model (Stochastic MuZero)</a>. ICLR 2022.</li>
</ol>
