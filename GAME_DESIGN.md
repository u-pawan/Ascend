# ASCEND — a personal leveling System for real-world training

*Game design document v0.1 · Android-first · built around your 12-month calisthenics plan*

> **The one-line idea:** the System from *Solo Leveling* turns a weak person into a strong one by issuing a non-negotiable Daily Quest, measuring everything, and rewarding growth instantly. ASCEND does the same for you, with one big change: every quest is taken from your real, progressive, injury-safe plan instead of “100 push-ups or die”.

`ASCEND` is a working title. Rename it any time; nothing in the design depends on it.

---

## 0. Decisions at a glance

| Decision | Choice | Why |
|---|---|---|
| Platform | Android first, built as a web app wrapped with **Capacitor** | The prototype you can play today *is* the app's code; Capacitor adds native notifications, haptics, camera and an installable APK without a rewrite. |
| What levels you up | **Consistency** (XP from quests, habits, recovery) | Your plan's success depends on showing up 5 days a week for 12 months. |
| What ranks you up | **Real capability** (Rank Trials with honest max tests) | Like the Hunter re-assessment in the story: a rank is proven, not given. |
| Daily Quest content | Your weekly schedule (Mon Upper A … Sun Rest) + daily habits | The plan is already well designed; the game wraps it, it doesn't replace it. |
| Penalties | Light “Recovery Protocol” + streak loss, never extra hard training | Punishing with volume causes injury and burnout and breaks your plan's rule of keeping ~2 reps in reserve. |
| Rest days | Earn XP and VIT | “Take recovery days seriously” becomes a rewarded quest instead of a guilt day. |
| Weight loss | Never rewarded with XP | Your plan says *don't chase rapid weight loss*. Measuring is rewarded; the number on the scale is not. |

---

## 1. How the Solo Leveling System works (analysis)

In the story, a hunter who is ranked the weakest of the weak survives a deadly dungeon and is “chosen” by a mysterious System — a game-like interface only he can see. It gives him quests, tracks his stats and lets him level up, which no other hunter can do. The whole narrative engine is **visible, measurable, compounding growth**.

### 1.1 Core elements and why each one works

| Element in the story | What it does | Psychological hook | How ASCEND adapts it |
|---|---|---|---|
| **Status window** | Name, level, job, title, HP/MP, fatigue and five stats (Strength, Agility, Sense/Perception, Vitality, Intelligence), plus unspent ability points | Makes an invisible thing (your growth) concrete and checkable at any time | Home screen. Five stats mapped to your real habits, plus a *Real Metrics* panel with your actual max push-ups, pull-ups, plank, run, weight and waist. |
| **Levels & XP** | Killing monsters and clearing quests gives XP; levels come fast early, slower later | Immediate feedback; early quick wins | XP from every set, quest, habit and rest day. Early levels come fast (≈ Lv 5 on day 1, Lv 10 by week 1), then a long curve (≈ Lv 60 at 12 months). |
| **Ability points** | Each level-up gives points the hero assigns himself (in the anime he pours everything into Strength) | Autonomy — *you* choose who you become | Each level-up gives 3 free points. Stats also grow automatically from the type of training you actually did. |
| **Daily Quest** (“preparations to become powerful”) | Every day: 100 push-ups, 100 sit-ups, 100 squats, 10 km run. Rewards: full recovery, ability points, a random box | A fixed, non-negotiable ritual; identity (“this is what I do every day”) | Daily Quest generated from your schedule for that weekday. Rewards: XP, gold, stat points, one random box. |
| **Penalty Zone** | Failing the daily quest drops him into a hostile survival zone for hours | Loss aversion — failing has a cost | **Penalty Quest: Recovery Protocol** — a 10-minute walk + 5 minutes of mobility the next day, a temporary XP debuff and a broken streak. A cost you feel, but one that *helps* you. |
| **Fatigue** | A status value that rises with exertion and resets with rest and level-ups | Makes recovery part of the game | Morning check-in (sleep, soreness, energy, pain) → HP, MP and Fatigue. High fatigue automatically offers a **Reduced Quest**. |
| **System notifications** | A chime and a glowing window: “You have received a quest”, “Level up!” | Variable, salient cues that trigger action | Android notifications at 5:30 AM and at key moments, with the same window style and sound. |
| **Quest types** | Daily, urgent/emergency, hidden, and a big **Job Change** quest | Novelty and surprise on top of routine | Daily, Weekly, Monthly Re-Assessment, Prologue (your first 30 days), Emergency (small surprise bonuses), Hidden (secret achievements), Job Change (5 pull-ups + 10 chin-ups). |
| **Skills** | Passive and active abilities unlocked along the way | Visible progression paths | **Skill trees** = your exercise progressions (dead hang → … → full pull-ups; push-ups → diamond → decline → archer; etc.). |
| **Titles** | Earned by deeds, equipped for small bonuses | Identity and status | Titles like *The One Who Showed Up* (7-day streak) or *Bar Breaker* (first pull-up), each with a small XP bonus. |
| **Items, random boxes, shop** | Loot and a System store that sells potions and gear for gold | Variable rewards; something to save for | Gold buys Streak Shields, XP Scrolls and **real-life rewards you define** (movie night, new resistance band, a meal out). |
| **Gates & hunter ranks E → S** | Dungeons and hunters are ranked; a re-assessment can raise a hunter's rank | Clear status ladder; a dramatic “rank-up” moment | Ranks E → S, each with a **Rank Trial** of honest strength standards from your roadmap. Each roadmap phase is a story **Arc**. |
| **The shadow army** | Defeated enemies are raised as loyal soldiers who fight for him | Past victories keep working for you | **Legion of Echoes**: a habit you keep for 66 days is “bound” and becomes a permanent echo that grants passive XP. |
| **Only he can see the System** | Solo progression; nobody else's approval needed | Intrinsic, private motivation | Single-player by design. No feed, no comparison. (A friend “party” is a later, optional idea.) |

### 1.2 What we deliberately do *not* copy

1. **The 100/100/100/10 km quest.** For someone who currently does 15 push-ups and runs 10–15 minutes, that's not a challenge, it's an injury. Your plan uses 3 sets in a rep range with ~2 reps in reserve. ASCEND follows the plan.
2. **Punishment as motivation.** The Penalty Zone is a great story device and a bad training method. Fear-based penalties make people quit the app, not get stronger. Penalties here are mild, restorative and recoverable (“never miss twice”).
3. **Unlimited grinding.** In the story more is always better. In real life, rest days build the muscle. ASCEND blocks extra hard training on rest days and rewards recovery instead.
4. **Fiction stats without ground truth.** Game stats are fun, but ranks are tied to real, testable numbers so the game can't lie to you.
5. **Names, characters, art and sounds from the series.** ASCEND borrows mechanics and the feeling, not the property: original names, original look, synthesized sounds.

---

## 2. Behaviour-science backbone

| Principle | Evidence | Where it shows up |
|---|---|---|
| Gamification increases activity, especially with a social or competitive element, but effects fade when the game stops | STEP UP trial (JAMA Internal Medicine, 2019): 602 adults, 24 weeks; all three gamification arms raised activity, competition most; effects mostly faded in follow-up | The game never “ends”: arcs, ranks, echoes and a long level curve keep it going past 12 months. |
| Loss framing works: starting with points you can lose motivates more than earning them | BE FIT trial (Penn Medicine, 2017): families started with points they lost if goals weren't met | Streaks, Streak Shields and the daily “penalty in X hours” countdown. |
| Habits take time to become automatic — a median of about 66 days, with a wide range | Lally et al., *European Journal of Social Psychology*, 2010 | 66-day threshold for binding a habit into the Legion. |
| Small visible progress is the strongest daily motivator | “Progress principle” (Amabile & Kramer) | XP per set, live bars, stat ticks after every action. |
| Variable rewards keep a routine from going stale | Classic reinforcement research | Random boxes, emergency quests, hidden quests. |
| Planning *when and where* raises follow-through | Implementation intentions (Gollwitzer) | Fixed 6:00 AM quest time, 5:30 AM arrival notification. |

---

## 3. The core loops

```
DAILY   05:30 Quest arrives → morning check-in → train (log sets, rest timer) → habits (protein, water, sleep, walk) → QUEST CLEAR → random box
WEEKLY  5 training sessions + recovery days → Weekly Quest clear → gold + bonus box
MONTHLY Re-Assessment Gate → max tests, weight, waist, 3 photos → stat & rank check
ARC     Prologue (30 days) → Foundation → Strength → Muscle → Aesthetic → Beyond
```

### 3.1 Story arcs (your 12-month roadmap)

| Arc | Months | Theme | Boss (milestone) | Unlocks |
|---|---|---|---|---|
| Prologue: The Awakening | First 30 days | Set up and prove you'll show up | Complete the 9 items of your 30-day challenge | Job: *Awakened* |
| Arc I: Foundation | 1–2 | Technique, pull-up progressions, habits | 20 clean push-ups | D-Rank Trial |
| Arc II: Strength | 3–4 | Pull-ups, harder push-ups, backpack load | 3–5 clean pull-ups | C-Rank Trial, Job Change Quest |
| Arc III: Muscle | 5–8 | Decline & diamond push-ups, 8–10 pull-ups | Visible muscle development (photo review) | B-Rank Trial |
| Arc IV: Aesthetic | 9–12 | Advanced variations, V-taper | Stronger, leaner, more athletic (photo + metrics) | A-Rank Trial |
| Beyond | 12+ | Mastery | S-Rank Trial | Endgame |

Arcs advance by **milestones, not dates** — your plan says the timeline is approximate, so the game does too.

---

## 4. Systems specification

### 4.1 Status: stats, HP, MP, Fatigue

All five stats start at **10**.

| Stat | Real-world meaning | Grows from |
|---|---|---|
| **STR** Strength | Pushing, pulling, legs | Upper/Lower training clears (+2), strength PRs (+1), strength skill nodes (+2) |
| **AGI** Agility | Conditioning, mobility, movement | Conditioning day (+2), lower days (+1), walks (+1), active recovery (+1) |
| **VIT** Vitality | Recovery | Sleep ≥ 7.5 h (+1), rest day honoured (+3), active recovery (+2) |
| **INT** Intelligence | Fuel management | Protein ≥ 105 g (+1), all habits done (+1) |
| **PER** Perception | Self-awareness and technique | Upper days (+1 technique focus), core skill nodes (+1), monthly Re-Assessment (+3) |

Plus **3 free ability points per level-up** to spend on any stat.

**Morning check-in** (10 seconds): hours slept, soreness 1–5, energy 1–5, any pain (yes/no).

```
HP (body)    = sorenessScore × (0.6 + 0.4 × min(1, sleep / 7.5))     sorenessScore: 1→100 2→85 3→70 4→50 5→30
MP (energy)  = energy × 20
Fatigue %    = 100 − (0.6 × HP + 0.4 × MP)
```

- **Fatigue ≥ 50%** → System offers a *Reduced Quest*: one set fewer per exercise and the easier variation. Counts fully for the streak at 80% XP.
- **Pain = yes** → training quest swaps to a *Recovery Quest* (walk + mobility), no penalty, and a note to rest the painful area or see a professional if it persists.

### 4.2 XP and levels

**XP to go from level L to L+1 = round(30 × L^1.25)**

| Action | XP | Gold |
|---|---|---|
| Set completed (or one timed hold / run block) | 10 | — |
| All sets of one exercise | +20 | — |
| Daily Quest clear (training day) | +120 | 50 |
| Rest day honoured (check-in + no hard training) | +60 | 30 |
| Protein ≥ 105 g | 40 | — |
| Sleep ≥ 7.5 h | 30 | — |
| Water target (8 glasses) | 10 | — |
| Walk ≥ 20 min | 20 | — |
| Personal record | 150 | 50 |
| Skill node mastered | 200 | 100 |
| Weekly Quest clear | 300 | 200 |
| Monthly Re-Assessment | 300 | 150 |
| Rank Trial passed | 1000 | 1000 |

Simulated progress (≈ 470 XP on a training day):

| Day | 100% adherence | 80% | 60% |
|---|---|---|---|
| 1 | Lv 5 | Lv 4 | Lv 4 |
| 7 | Lv 10 | Lv 9 | Lv 8 |
| 30 | Lv 20 | Lv 18 | Lv 16 |
| 90 | Lv 33 | Lv 30 | Lv 26 |
| 180 | Lv 45 | Lv 41 | Lv 36 |
| 365 | Lv 61 | Lv 55 | Lv 49 |

### 4.3 Quest types

**Daily Quest** — generated from your schedule:

| Day | Quest | Contents (from your plan) | Stat reward |
|---|---|---|---|
| Mon | Upper Body A | Push-ups 3×6–10 · Band-assisted pull-ups 3×5–8 · Pike push-ups 3×5–8 · Backpack rows 3×10–15 · Plank 3×30–45 s | STR +2, PER +1 |
| Tue | Lower Body A | Squats 3×12–15 · Reverse lunges 3×10/leg · Bulgarian split squats 2×8/leg · Glute bridges 3×15 · Calf raises 3×20 · Reverse crunches 3×12 | STR +2, AGI +1 |
| Wed | Conditioning | Easy run 15–20 min · Brisk walk 10 min · Mobility 10 min · Stretching 5 min | AGI +2, VIT +1 |
| Thu | Upper Body B | Chin-up progression 3×3–6 · Push-ups 3×6–10 · One-arm backpack rows 3×10–15 · Pike push-ups 3×5–8 · Backpack curls 2×10–15 · Side plank 2×30 s/side | STR +2, PER +1 |
| Fri | Lower Body B + Core | Bulgarian split squats 3×10/leg · Backpack RDL 3×12 · Single-leg glute bridges 3×10/leg · Single-leg calf raises 3×15 · Lying leg raises 3×10 · Hollow hold 3×20 s | STR +2, AGI +1 |
| Sat | Active Recovery | Walk or light outdoor activity · Mobility & stretching | AGI +1, VIT +2 |
| Sun | Rest | Check-in + habits. Hard training is blocked. | VIT +3 |

Every day also carries the **daily habits**: protein ≥ 105 g, water 8 glasses, sleep ≥ 7.5 h, walk.
Every training quest starts with a **5–8 minute warm-up** item, because your rules require it.

**Other quests**

| Type | Trigger | Example | Fail cost |
|---|---|---|---|
| Weekly | Every Monday | 5 sessions · protein on ≥ 5 days · avg sleep ≥ 7.5 h | Bonus missed |
| Prologue | First 30 days | Your 30-day challenge: install the bar safely, establish pull-up baseline, measure waist, take photos, 5 sessions/week, protein daily, consistent sleep, follow nutrition, log every rep | — |
| Monthly Re-Assessment | Every 4 weeks | Max push-ups, max pull-ups, plank, weight, waist, 3 photos (front/side/back, same light & distance) | — |
| Emergency | Random, 0–2 per week, 3-hour window | “10-minute walk after dinner”, “accumulate 60 s of dead hang”, “2 glasses of water now” | None (bonus only) |
| Hidden | Secret conditions | *Perfect Week* (all 7 days incl. rest) · *Dawn Walker* (5 sessions started before 6:15) · *Sleep Sage* (7 nights ≥ 7.5 h) · *Never Twice* (clear a penalty) | — |
| Job Change | 5 clean pull-ups + 10 clean chin-ups (your first major milestone) | A special trial screen with a dramatic reveal | — |
| Penalty | Daily Quest not cleared by midnight | Recovery Protocol next day: 10-min brisk walk + 5-min mobility | Streak resets (unless a Streak Shield is consumed), −10% XP until cleared |

### 4.4 Ranks and Rank Trials

Rank = proven capability. Level = consistency. A Rank Trial unlocks at a minimum level and is passed with honest, clean-form max tests.

| Rank | Arc | Min. level | Trial standards (all required) |
|---|---|---|---|
| **E** | Start | 1 | Your baseline: 15 push-ups, 20 squats, 30–45 s plank, 10–15 min run |
| **D** | Foundation | 12 | 20 push-ups · 30 s dead hang · 60 s plank · 20 min continuous run |
| **C** | Strength | 25 | 25 push-ups · 3 pull-ups · 5 chin-ups · 90 s plank · 30 s hollow hold |
| **B** | Muscle | 38 | 30 push-ups · 8 pull-ups · 10 chin-ups · 12 diamond push-ups · 45 s hollow hold |
| **A** | Aesthetic | 50 | 40 push-ups · 12 pull-ups · 15 pike push-ups · 10 hanging leg raises · 10 s L-sit |
| **S** | Beyond | 65 | 50 push-ups · 15 pull-ups · 5 pistol squats/leg · 20 s L-sit |

D and C follow your plan's milestones directly. B–S are reasonable calisthenics standards for the later arcs; tune them after your first Re-Assessment.

### 4.5 Skill trees (exercise progressions)

| Tree | Nodes (unlock in order) |
|---|---|
| **Pull** (V-taper) | Dead hang 3×15–30 s → Scapular pull-ups 3×5–8 → Band-assisted pull-ups 3×5–8 → Negatives 3×3 → First full pull-up → 5 pull-ups → 8–10 pull-ups |
| **Push** (chest, shoulders) | Push-ups 3×10 → 20 clean push-ups → 25 push-ups → Decline push-ups 3×8 → Diamond push-ups 3×8 → Archer push-ups 3×5/side |
| **Legs** | Squats 3×15 → Reverse lunges 3×10/leg → Bulgarian split squats 3×10/leg → Backpack Bulgarian split squats → Shrimp squats → Pistol squats |
| **Core** | Plank 45 s → Plank 60 s → Hollow hold 20 s → Lying leg raises 3×10 → Hanging knee raises 3×10 → L-sit 10 s |

Each node: *locked → available → mastered*. Mastering gives XP, gold and STR (or AGI for legs).

### 4.6 Progressive overload engine (“the System adapts”)

Uses **double progression**, which matches your rules (“increase reps or resistance gradually”, “keep ~2 reps in reserve”).

1. Each set is logged with reps and a one-tap effort tag: *easy (3+ left)*, *solid (~2 left)*, *hard (1 left)*, *failure*.
2. **Level up the exercise** when every set hits the top of the range with *solid* or *easy* for 2 sessions in a row → System notice: *“Overload available: add backpack load or advance to the next variation.”*
3. **Regress** when every set is below the bottom of the range for 2 sessions → *“Switch to the easier variation for now.”*
4. More than half the sets tagged *failure* in a session → *“Keep about two reps in reserve.”*
5. Rest timer between sets: 90 s default, 120 s for hard sets.

### 4.7 Rewards economy

**Random box** (one per Daily Quest clear):

| Rarity | Chance | Contents |
|---|---|---|
| Common | 70% | 20–60 gold |
| Uncommon | 20% | XP Scroll (+20% XP next quest) or 100 gold |
| Rare | 8% | Streak Shield |
| Epic | 2% | 500 gold + a title fragment |

**Shop**

| Item | Price | Effect |
|---|---|---|
| Streak Shield | 300 G | Auto-protects your streak for one missed day (hold max 2) |
| XP Scroll | 150 G | +20% XP on the next Daily Quest |
| Your real rewards | you set the price | e.g. movie night 400 G, new resistance band 1200 G, favourite meal out 600 G |

Real rewards turn gold into something that matters (and, if you like, into the bands and mat your plan recommends).

**Titles** (equip one; each gives +5% XP in its area): *The One Who Showed Up* (7-day streak) · *Unbroken* (30-day streak) · *Dawn Walker* (20 sessions before 7 AM) · *Bar Breaker* (first pull-up) · *Protein Alchemist* (protein target 30 days) · *Rest Master* (8 honoured Sundays) · *Iron Will* (clear a Reduced Quest while fatigued) · *Gatebreaker* (first rank-up) · *Hundredfold* (100 sessions).

### 4.8 Legion of Echoes

When a habit is kept for **66 days** (not necessarily consecutive, ≥ 85% of days), the System offers to **bind** it. It becomes an Echo — *Echo of Dawn* (6 AM training), *Echo of Iron* (protein), *Echo of Night* (sleep), *Echo of the Road* (walking) — and earns +5 XP per day passively while kept up. Your past consistency keeps fighting for you.

### 4.9 Safety rules the System enforces

- Warm-up is the first item of every training quest.
- No hard training on Sunday; extra sessions on rest days earn nothing.
- Reduced Quest when fatigued; Recovery Quest when in pain.
- Never more than the plan's prescribed sets; no XP for extra sets beyond them.
- Penalties are always light movement, never extra strength volume.
- No XP for weight loss or calorie cuts; no fat-burner or crash-diet content anywhere.
- Rank Trials say: “clean form only; stop at technical failure”.
- Negative pull-ups: “use a stable platform; never jump onto an unstable bar” — shown on the node.

---

## 5. UX and UI

### 5.1 Screens (bottom navigation)

| Tab | Contents |
|---|---|
| **Status** | Hunter card (name, level, rank badge, job, title), XP bar, HP / MP / Fatigue, five-stat radar + values, ability points to spend, streak, gold, Real Metrics panel, morning check-in button |
| **Quests** | Today's Daily Quest window with live checklist and penalty countdown, daily habits, Weekly Quest, Prologue chain, emergency quests |
| **Skills** | Four progression trees as vertical node paths |
| **Gates** | Rank ladder E→S, current arc, Rank Trial entry, Monthly Re-Assessment log and history |
| **Shop** | Gold, inventory (boxes, shields, scrolls), shop items, your real rewards |

Overlays: System notification, workout logger sheet with rest timer, Level Up, Quest Clear, Rank Up, box opening, penalty warning, first-launch awakening.

### 5.2 Visual language

- **Ground:** near-black blue `#04070F`, with a faint hex grid and slow-drifting particles.
- **System colour:** electric cyan `#46D9FF` for window borders, bars and highlights.
- **Danger accent:** crimson `#FF3358` for penalty, warnings and bosses.
- **Reward:** white-hot `#EAFBFF` glow for level-up and loot.
- **Windows:** translucent dark glass panels with a 1 px cyan border, cut corners and corner brackets, title bar in caps (“DAILY QUEST”). Original shape, not a copy of the show's windows.
- **Type:** *Rajdhani* (display, numbers) + *Barlow* (body), both free Google Fonts.
- **Voice:** terse, second person, System-style: *“Daily Quest has arrived.”* *“Rest is part of the quest.”*
- **Layout:** one-thumb reach; primary actions in the lower half; 44 px minimum targets; works at 360 px wide.

### 5.3 Animation spec

| Event | Animation | Duration |
|---|---|---|
| Any System window opens | A bright horizontal line appears, expands vertically into the panel, content fades in, text types on | 450 ms |
| Notification | Drops from the top with a small glitch, holds, slides away | 300 + 2500 + 250 ms |
| Set logged | Counter pops, a burst of 6–8 particles toward the XP bar, XP bar fills | 500 ms |
| Exercise complete | Row glows, check draws in, strike-through | 400 ms |
| Quest Clear | Screen dims, “QUEST CLEAR” stamp scales from 1.4→1 with shockwave ring, rewards count up one by one | 2.2 s |
| Level Up | White flash, two expanding rings, “LEVEL UP” letters fly in, level number rolls, light rays rotate behind | 2.8 s |
| Rank Up | Dark-out, the new rank letter forms from particles, crimson then cyan burst, title reveal | 4 s |
| Random box | Box shakes (3 beats), lid bursts open, rarity-coloured light, item rises | 1.8 s |
| Penalty warning | Red vignette pulse, warning stripes slide across the window | loop until dismissed |
| Rest timer | Circular ring drains; last 5 s pulse with ticks | 90–120 s |

All motion uses `transform` and `opacity` only (60 fps on mid-range Android) and is disabled under the system's *reduce motion* setting.

### 5.4 Sound and haptics spec

Every sound is **original and synthesized** (Web Audio in the prototype; exported to OGG for the app). No audio is taken from the anime or games.

| Event | Sound design | Haptic |
|---|---|---|
| Notification | Two bright sine pings rising a fifth, with a short echo tail | 1 short tick |
| Window open | Filtered noise swoosh + soft glass tick | — |
| Button / tap | 30 ms high blip | 10 ms |
| Set logged | Rising two-note blip | 20 ms |
| Quest Clear | Four-note ascending arpeggio with shimmer | 40-60-40 pattern |
| Level Up | Low-to-high sweep, major chord swell, sub-bass hit | long 120 ms + 2 short |
| Rank Up | Bigger sweep, deep impact, sustained chord | heartbeat pattern |
| Warning / penalty | Low square-wave double pulse | 3 strong pulses |
| Rest timer done | Triple chime | 2 medium pulses |
| Box open | Shaking rattle ticks, rising shimmer, pop | tick-tick-tick-burst |

Optional: a low ambient drone while a workout is active (off by default). Sound and haptics can each be turned off.

### 5.5 Android notifications

| Time | Notification | Condition |
|---|---|---|
| 05:30 | “[SYSTEM] Daily Quest has arrived: Upper Body A.” | Every day (Sunday: “Rest day. Recovery is the quest.”) |
| 05:55 | “Warm-up begins in 5 minutes.” | Training days |
| 10:30 / 16:30 | “Protein check: 42 / 105 g.” | If behind pace |
| 19:00 | “Protein deficit: 38 g remaining.” | If under 80 g |
| 21:00 | “[WARNING] Daily Quest incomplete. Penalty in 3 hours.” | Only if incomplete |
| 21:45 | “Lights out by 22:00 to reach 7.5 h before 05:30.” | Every day |
| 1st Sunday of each 4 weeks | “The Re-Assessment Gate has opened.” | Monthly |

---

## 6. Android technical plan

### 6.1 Stack

| Layer | Choice |
|---|---|
| UI | TypeScript + Vite, plain components (or Preact if it grows), CSS animations + Web Animations API |
| Hero animations (later) | Rive or Lottie for Level Up / Rank Up |
| Audio | Web Audio API with preloaded OGG files |
| Native shell | Capacitor → Android Studio project → APK / AAB |
| Storage | SQLite via the Capacitor community SQLite plugin (or IndexedDB with Dexie); JSON export/import for backups |
| Notifications | `@capacitor/local-notifications` with channels: System, Warnings, Reminders |
| Haptics | `@capacitor/haptics` |
| Camera / photos | `@capacitor/camera` + `@capacitor/filesystem` for monthly progress photos (kept on-device only) |
| Screen on during workout | Keep-awake plugin |
| Later | Health Connect (auto-import sleep and steps), Jetpack Glance home-screen widget showing today's quest, Wear OS tile |

**Alternatives considered:** Flutter (excellent animation, but a full rewrite of the prototype), Kotlin + Jetpack Compose (best native feel, Android-only, slowest to build solo), React Native/Expo (good, but more moving parts than this app needs). Capacitor wins because today's prototype carries straight over.

### 6.2 Android specifics to handle

- Android 13+: ask for the notification permission at the end of the awakening sequence (“Allow the System to reach you?”).
- Exact-time alarms are restricted on Android 14+; use inexact scheduling with a small window, which is fine for 5:30 AM.
- Ask to be excluded from battery optimisation only if notifications arrive late on your phone.
- Edge-to-edge layout with safe-area insets; dark status and navigation bars.
- Back button closes sheets and overlays before leaving a tab.

### 6.3 Data model

```ts
interface Player {
  name: string; level: number; xp: number; gold: number;
  rank: 'E'|'D'|'C'|'B'|'A'|'S'; job: string; title?: string;
  stats: { STR: number; AGI: number; VIT: number; INT: number; PER: number };
  freePoints: number; streak: number; bestStreak: number; shields: number;
  startDate: string; titles: string[]; echoes: string[];
}
interface DayLog {
  date: string;                       // local YYYY-MM-DD
  checkin?: { sleep: number; soreness: 1|2|3|4|5; energy: 1|2|3|4|5; pain: boolean };
  questType: 'upperA'|'lowerA'|'cond'|'upperB'|'lowerB'|'active'|'rest';
  reduced: boolean;
  sets: { exId: string; set: number; reps: number; effort: 'easy'|'solid'|'hard'|'fail'; at: string }[];
  habits: { protein: number; water: number; walkMin: number };
  cleared: boolean; penalty?: 'pending'|'cleared';
}
interface Assessment { date: string; pushups: number; pullups: number; chinups: number;
  plankSec: number; runMin: number; weightKg: number; waistCm: number; photos: string[] }
interface SkillNode { id: string; tree: 'pull'|'push'|'legs'|'core'; state: 'locked'|'available'|'mastered' }
interface Reward { id: string; name: string; price: number; redeemed: string[] }
```

### 6.4 Build phases

| Phase | Scope | Effort (solo, with Claude) |
|---|---|---|
| **0 · Prototype** (done) | Playable web prototype: status, daily quests from your schedule, set logging, rest timer, XP/levels, ranks, skills, shop, sound, haptics, animations | — |
| **1 · Android MVP** | Vite + TS project from the prototype, Capacitor Android, local notifications, haptics, SQLite, backup export, sideload the APK | 1–2 weeks |
| **2 · Progression depth** | Overload engine, Rank Trials, Re-Assessment with camera photos, progress charts | 1–2 weeks |
| **3 · Juice** | Rive hero animations, final SFX set, home-screen widget, keep-awake workout mode | 1–2 weeks |
| **4 · Integrations** | Health Connect sleep/steps verification, Wear OS tile, encrypted cloud backup | later |

To install your own build: enable *Developer options → USB debugging*, then `npx cap run android` from the project, or copy the APK to the phone and allow installs from that source. No Play Store account needed for personal use.

---

## 7. How we'll know it's working

- Sessions per week (target 5) and % of Daily Quests cleared.
- Days with protein ≥ 105 g; average sleep.
- Real metrics every 4 weeks: push-ups 15 → 25, pull-ups 0 → 5, plank, waist trend, weight stable or slightly up while waist goes down.
- No gap longer than 2 days (“never miss twice”).

## 8. Open decisions for you

1. App name (ASCEND is a placeholder) and your hunter name.
2. Your real-world shop rewards and their prices.
3. Wake/train time if it differs from 5:30 / 6:00.
4. Whether level-up points should be free to allocate (current design) or fully automatic.
5. Whether you'll want a friend “party” mode later (research says competition boosts adherence).

---

### Sources

- STEP UP trial, JAMA Internal Medicine 2019 — https://pubmed.ncbi.nlm.nih.gov/31498375/ and https://chibe.upenn.edu/publications/effectiveness-of-behaviorally-designed-gamification-interventions-with-social-incentives-for-increasing-physical-activity-among-overweight-and-obese-adults-across-the-united-states
- BE FIT trial, loss-framed points — https://pennmedicine.org/news/news-releases/2017/october/to-increase-exercise-study-shows-gaming-strategies-and-a-buddy-are-key and https://www.ama-assn.org/delivering-care/boost-physical-activity-patients-make-game-it
- Daily Quest and Penalty Zone in the series — https://epicstream.com/article/what-is-solo-leveling-daily-quest-sung-jin-woo-workout and https://fictionhorizon.com/solo-leveling-the-penalty-zone-explained-heres-how-sung-jinwoo-ended-up-in-the-desert/
- Stat points per level in the official game adaptation — https://sportskeeda.com/esports/solo-leveling-arise-stat-points-guide-where-use-best-investments
- Habit formation: Lally, van Jaarsveld, Potts & Wardle (2010), “How are habits formed”, *European Journal of Social Psychology* 40(6).
