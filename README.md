# Ascend

**A leveling System for real-world training.** Ascend turns a 12-month calisthenics plan into a game: a Daily Quest every morning, XP and levels for showing up, five stats earned by what you actually train, and ranks from E to S that you can only reach by passing a real fitness test.

Android first. Works fully offline. Your data never leaves your phone.

<p align="center">
  <img src="docs/screenshots/02-status.png" width="240" alt="Status screen: level 16, D-Rank, HP, MP and Fatigue bars, and the five stats on a radar chart">
  <img src="docs/screenshots/03-daily-quest.png" width="240" alt="Daily Quest screen: Upper Body A with six exercises, two tagged OVERLOAD, and a penalty countdown">
  <img src="docs/screenshots/04-overload.png" width="240" alt="Exercise sheet for standard push-ups showing OVERLOAD AVAILABLE with an option to advance to decline push-ups">
</p>

---

## Contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Install on your phone](#install-on-your-phone)
- [How to play](#how-to-play)
- [Permissions and privacy](#permissions-and-privacy)
- [Build from source](#build-from-source)
- [Project layout](#project-layout)
- [Roadmap](#roadmap)

---

## Screenshots

| | | |
|:---:|:---:|:---:|
| <img src="docs/screenshots/01-awakening.png" width="240" alt="First launch: the System asks if you will bind to it"> | <img src="docs/screenshots/02-status.png" width="240" alt="Status screen with level, rank, HP, MP, Fatigue and stats"> | <img src="docs/screenshots/03-daily-quest.png" width="240" alt="Daily Quest list for Upper Body A"> |
| **Awakening.** The System's first message. | **Status.** Level, rank, today's HP, MP and Fatigue, and your stats. | **Daily Quest.** Today's workout from the plan, with a countdown to the penalty. |
| <img src="docs/screenshots/04-overload.png" width="240" alt="Overload offer on standard push-ups"> | <img src="docs/screenshots/05-logging-sets.png" width="240" alt="Logging a set of 10 reps at Solid effort with the rest timer running"> | <img src="docs/screenshots/06-progress-log.png" width="240" alt="Progress log: push-ups over time with the C-Rank target line, and sessions per week"> |
| **Overload.** Top of the range twice in a row unlocks a harder level. | **Logging sets.** Reps, effort, and an automatic rest timer. | **Progress log.** Real metrics against your next Rank Trial, sessions per week. |
| <img src="docs/screenshots/07-habits-charts.png" width="240" alt="Protein per day against 105 g and sleep per night against 7.5 hours"> | <img src="docs/screenshots/08-rank-trials.png" width="240" alt="Hunter Rank D with the C-Rank Trial requirements and progress bars"> | <img src="docs/screenshots/09-skill-trees.png" width="240" alt="Pull skill tree from dead hang to ten pull-ups"> |
| **Habits.** Protein and sleep against their targets. | **Rank Trials.** Rank is earned by passing a real test, not by grinding XP. | **Skill trees.** Pull, Push, Legs and Core progressions to master. |
| <img src="docs/screenshots/11-workout-mode.png" width="240" alt="Workout mode on exercise 2 of 6, standard push-ups, with progress dots and an elapsed timer"> | <img src="docs/screenshots/10-widget.png" width="300" alt="Home-screen widget: Daily Quest, Upper Body A, 1 of 6 done, penalty in 9 h 25 m, level 16 D-Rank, streak 5"> | |
| **Workout mode.** One button walks you through every exercise and set. | **Home-screen widget.** Today's quest, progress and penalty countdown without opening the app. | |

*Screenshots use a demo profile with made-up numbers.*

---

## Features

**The game**
- **Daily Quests** from a weekly plan: Upper A (Mon), Lower A (Tue), Conditioning (Wed), Upper B (Thu), Lower B + Core (Fri), Active Recovery (Sat), Rest (Sun).
- **XP and levels** for every set, cleared quest and habit. The XP curve gets steeper as you level, so consistency beats binges.
- **Five stats**: Strength, Agility, Vitality, Intelligence, Perception. Each one grows from the kind of work that builds it (push and pull work, running and mobility, sleep and rest days, protein, technique and assessments), plus ability points you assign.
- **Ranks E → D → C → B → A → S.** Each rank opens at a level (12, 25, 38, 50, 65) and is unlocked only by passing its **Rank Trial**: a real test such as 25 push-ups, 3 pull-ups and a 90 s plank for C-Rank.
- **Penalties.** Miss the Daily Quest by midnight and you get a Penalty Quest. A **Streak Shield** can save your streak once. On a bad day you can take the **Reduced Quest** instead.
- **Skill trees** for Pull, Push, Legs and Core, from a dead hang up to ten pull-ups.
- **Titles, hidden achievements and a Shop** where gold buys real rewards you choose (a movie night, a new resistance band).

**The training**
- **Progressive overload engine.** Each exercise has a level: a variation on its ladder (incline → standard → decline → diamond → archer push-ups), extra backpack load, or a longer hold. Hit the top of the rep range with reps in reserve two sessions in a row and the System offers the next level. Fall below the range twice and it offers an easier one.
- **Daily aim.** Every set is pre-filled with what to beat: one more rep than last time.
- **Morning check-in.** Sleep, soreness and energy set today's HP, MP and Fatigue. High fatigue suggests the Reduced Quest.
- **Guided workout mode.** Tap **Start workout** and the app walks you through every exercise in order: log a set, rest, and the next exercise is already on screen. The screen stays on until you finish, then you get a summary of time, sets, reps and XP.
- **Re-Assessment every 4 weeks.** Max push-ups and pull-ups, plank, run, weight, waist, and front, side and back photos.
- **Progress log.** Charts for every metric, sessions per week, protein and sleep, plus a before-and-after photo comparison.

**The phone**
- **Notifications** at 5:30 (quest arrives), 5:55 (warm-up, training days), 19:00 (protein check if under 105 g), 21:00 (penalty warning if the quest is unfinished) and 21:45 (lights out). Each type has its own sound.
- **Home-screen widget** with today's quest, progress, level, rank, streak and the time left before the penalty. It rolls over to the next day's quest at midnight. Tap it to open Quests.
- **Hero animations** for level-ups, rank-ups, quest clears and loot boxes: particle bursts, shockwaves and a screen quake, timed to the sound. They switch off if your phone is set to reduce motion.
- **Sound** is synthesised in the app and level-matched, so taps stay subtle and rewards land big. Volume is in Settings.
- **Haptics** for logged sets, cleared quests and level-ups. The **screen stays on** while you work out.
- **Offline.** Everything is bundled in the app; no account, no server.

---

## Install on your phone

There is no Play Store listing. Download the APK from **[Releases](https://github.com/u-pawan/Ascend/releases/latest)**, or build it yourself (see [Build from source](#build-from-source)).

### Option A: download on the phone (easiest)

1. On the phone, open the [latest release](https://github.com/u-pawan/Ascend/releases/latest) in your browser.
2. Under **Assets**, download the `.apk` file (about 11 MB) and open it.
3. When Android asks, allow your browser to **install unknown apps**, then tap **Install**.

Installing a newer version over an older one keeps your progress.

### Option B: over USB with `adb`

1. On the phone, turn on **Developer options**: *Settings → About phone →* tap **Build number** 7 times.
2. Turn on **USB debugging**: *Settings → System → Developer options → USB debugging*.
3. Plug the phone into your computer and tap **Allow** on the "Allow USB debugging?" prompt.
4. Install:

   ```bash
   adb install -r Ascend-v0.3.2-debug.apk
   ```

   Use the APK from Releases, or the one you built at `ascend-app/android/app/build/outputs/apk/debug/app-debug.apk`.

   `-r` installs over an older version and **keeps your progress**.

### Option C: copy the APK to the phone

1. Copy the APK to the phone (USB, Google Drive, or email to yourself).
2. Open it from the Files app.
3. When Android asks, allow your Files app to **install unknown apps**, then tap **Install**.

### First launch

1. Accept the System's offer, enter your name, and record your starting numbers (push-ups, plank, run time, weight and so on). This is your baseline.
2. Allow **notifications** when asked, so the 5:30 quest reaches you.
3. Allow **Alarms & reminders** when asked. Without it, Android can deliver reminders up to an hour late. You can turn it on later in *Settings (top-right icon) → Turn on on-time alerts*.
4. Add the widget: long-press an empty spot on your home screen, tap **Widgets**, search for **Ascend**, then add **Daily Quest**.

---

## How to play

**Every morning**
1. **Morning check-in** on the Status tab: hours slept, soreness, energy. This sets HP, MP and Fatigue.
2. Open **Quests** and tap **Start workout**. (You can also tap exercises one at a time.)
3. For each set, adjust the reps with **−** and **+**, pick the effort (**Easy**, **Solid**, **Hard**, **Failure**) and tap **Log set**. The rest timer starts on its own. Aim for **Solid**: about two reps left in the tank.
4. After an exercise's last set, the next exercise opens while the rest timer runs. Use **Skip exercise** to come back to one later, or **End workout** to stop.
5. When every exercise is done, the quest clears: XP, gold and stat points.

**During the day**
- Log **protein, water, walking and sleep** under Daily Habits. The protein target is 105–125 g.
- Clear the quest before midnight, or take the **Reduced Quest** if you're run down. An unfinished quest becomes a Penalty Quest.

**When an exercise says OVERLOAD**
- Open it. You can **advance** to the harder variation (or add load), or tap **Not yet** to stay one more session. If the System's level doesn't fit you, use **Adjust level** to pick your own.

**Every 4 weeks**
- The **Re-Assessment** gate opens (Gates tab). Test your max numbers and take three photos in the same light and pose. The Progress log puts them side by side.

**When you reach a rank's level**
- The **Rank Trial** opens on the Gates tab. Pass every requirement with clean form to rank up. Failed attempts are saved, so you can see how close you got.

**Spending**
- Use **ability points** on Status to raise stats, and **gold** in the Shop for rewards you set yourself.

---

## Permissions and privacy

| Permission | Why |
|---|---|
| Notifications | Quest, warm-up, protein, penalty and lights-out reminders. |
| Alarms & reminders | So reminders arrive on time instead of up to an hour late. Optional. |
| Vibration, keep screen on, run at startup | Haptics, screen on during workouts, and restoring reminders after a reboot. |

Re-Assessment photos are taken with your phone's own camera app, so Ascend doesn't ask for camera access. Ascend has **no Internet permission**, so nothing can leave your phone over the network.

- All progress is saved in **one file in the app's private storage**. There is no account and no server.
- **Progress photos stay inside the app.** They are not saved to your gallery and are **excluded from Android backups**.
- Android's Auto Backup can copy your progress (not photos) to your Google account, so it survives a new phone.
- **Settings → Reset** deletes everything, photos included.

### Security

- **Restoring a backup is checked.** Only plain numbers, dates and the app's own IDs are accepted; text is limited to your name, reward names and food-log entries, with markup stripped. Anything else in the backup is dropped.
- **A Content Security Policy** stops the app's screen from running any script that isn't part of the app, or contacting any server.
- **Only restore backups you made yourself.** A backup is your whole save file.
- This is a **debug build**. Anyone with your unlocked phone and a computer it trusts for USB debugging could read the app's data. Turn **USB debugging** off when you aren't installing builds.

---

## Build from source

### What you need

| Tool | Version |
|---|---|
| Node.js | 20.19+ or 22.12+ (built with 24) |
| JDK | 21 |
| Android SDK | Platform 37 and Build-Tools 37 (install them with Android Studio's SDK Manager) |

### Build the APK

```bash
cd ascend-app
npm install
npm run apk
```

The APK is written to `ascend-app/android/app/build/outputs/apk/debug/app-debug.apk`.

If Gradle can't find the SDK, create `ascend-app/android/local.properties` with:

```properties
sdk.dir=/path/to/Android/sdk
```

### Other commands

```bash
npm run dev          # run the web version in a browser at http://localhost:5173
npm run sync         # build the web code and copy it into the Android project
npx cap open android # open the project in Android Studio
npm run sounds       # regenerate the notification sounds
npm run icons        # regenerate the launcher icons and splash screen
```

More detail on the Android project (notification channels, exact alarms, how the assets are generated) is in [ascend-app/README.md](ascend-app/README.md).

---

## Project layout

```
.
├── GAME_DESIGN.md        The design doc: rules, UI, animation, sound, overload spec, phases
├── ascend/index.html     Phase 0 web prototype (one file)
├── ascend-app/           The Android app (Capacitor 9 + Vite, plain JavaScript)
│   ├── src/app.js        Game logic and screens
│   ├── src/charts.js     Progress log charts (SVG)
│   ├── src/fxcanvas.js   Particle layer for level-up, rank-up and quest-clear moments
│   ├── src/native.js     Phone features: storage, notifications, camera, haptics
│   ├── src/styles.css    The System's look
│   ├── tools/            Scripts that generate the sounds and icons
│   └── android/          The native Android project, including the home-screen widget
│                         (AscendWidgetProvider.java, WidgetPlugin.java)
└── docs/screenshots/     The images in this README
```

---

## Roadmap

| Phase | Status | What |
|---|---|---|
| 0 | Done | Design doc and web prototype |
| 1 | Done (v0.1) | Android MVP: quests, logging, XP, penalties, notifications, offline storage |
| 2 | Done (v0.2) | Overload engine, Progress log charts, Re-Assessment photos, Rank Trial history |
| 3 | Done (v0.3) | Home-screen widget, guided workout mode, level-matched sound set with volume control, particle hero animations |
| 4 | Next | Health Connect sleep and steps, Wear OS tile, encrypted cloud backup |
