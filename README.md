# Ascend

A leveling System for real-world training: a 12-month calisthenics plan turned into a game with daily quests, XP, stats, ranks and Rank Trials. Android first.

| Folder | What it is |
|---|---|
| [GAME_DESIGN.md](GAME_DESIGN.md) | The design doc: the System's rules, UI, animations, sound, the overload spec and the build phases. |
| [ascend/](ascend/index.html) | The Phase 0 web prototype: one HTML file. |
| [ascend-app/](ascend-app/README.md) | The Android app (Capacitor 9 + Vite). Its README covers the features, how to build the APK and how to install it on a phone. |

## Status

- **v0.1, Phase 1:** Android MVP. Daily quests from the plan, set logging, XP and levels, penalties and streak shields, notifications with their own sounds, offline storage.
- **v0.2, Phase 2:** overload engine with exercise ladders, Progress log charts, Re-Assessment photos and Rank Trial history.
- **Next, Phase 3:** see section 6.4 of the design doc.

## Build

```bash
cd ascend-app
npm install
npm run apk
```

The APK lands in `ascend-app/android/app/build/outputs/apk/debug/`. You need the Android SDK and JDK 21; see [ascend-app/README.md](ascend-app/README.md).
