# Ascend: Android app

The leveling System from the prototype, packaged as a real Android app with Capacitor 9.

## What the Android build adds

| Feature | How |
|---|---|
| Works offline | Fonts and code are bundled in the APK. No network needed. |
| Saves on the phone | One JSON file in the app's private storage, written atomically (temp file, then swap). Android Auto Backup can copy it to your Google account. |
| Notifications | 5:30 AM quest arrival, 5:55 warm-up (training days), 7 PM protein check (if under 105 g), 9 PM penalty warning (if unfinished), 9:45 PM lights-out, Re-Assessment gate after 28 days. Three channels with their own sounds: Daily Quests, Warnings, Reminders. |
| Haptics | Real vibration motor patterns for set logged, quest clear, level up and warnings. |
| Screen stays on | While an exercise sheet or rest timer is open. |
| Back button | Closes the dialog, then the sheet, then returns to Status, then minimises the app. |
| Tap a notification | Opens the right tab (Quests, Status or Gates). |

## What v0.2 (Phase 2) adds

| Feature | How |
|---|---|
| Overload engine | Each exercise has a level: a variation on its ladder (for example incline → standard → decline → diamond → archer push-ups), extra backpack load, and a range shift. Every logged set stores that level, so progress is only compared at the same level. |
| Overload offers | Top of the range with Easy or Solid effort in two full sessions in a row → **OVERLOAD AVAILABLE** on the exercise (+50 XP, PER +1 when you accept). Below the range twice → an offer to drop a level. More than half the sets to failure → a reps-in-reserve warning. **Not yet** holds the offer until your next strong session. |
| Daily aim | The exercise sheet pre-fills each set: one more rep (or 5 s on holds) than last time on the first set below the top. |
| Adjust level | Pick any variation, load or range yourself if the System's level doesn't fit. A change applies today if you haven't started that exercise, otherwise from the next session. |
| Progress log | Status → **Progress log**, or Gates → **Charts and photos**: each real metric over time with the next Rank Trial target, training sessions per week (plan: 5), protein per day (105 g), sleep per night (7.5 h), and photo comparison. Tap a bar or point for its value; every chart has a values table. |
| Re-Assessment photos | Front, side and back slots open the camera. Photos are saved in the app's private storage, never in the gallery, and are left out of Android backups (`res/xml/backup_rules.xml`, `data_extraction_rules.xml`). Cancelling the assessment deletes photos you took in it; **Reset** deletes them all. |
| Trial history | Every Rank Trial attempt is saved; the Gates tab shows your last attempt against the requirement. |
| Progress since start | REAL METRICS on Status shows the change since your Awakening baseline. |

Android can hold ordinary reminders back by up to an hour to save battery. After you allow notifications, Ascend asks once for **Alarms & reminders** so the 5:30 quest arrives on time. You can turn it on later in Settings, **Turn on on-time alerts**.

## Project layout

```
index.html            app shell (from the prototype)
src/app.js            game logic, UI, sounds (from the prototype)
src/native.js         Android bridge: storage, notifications, haptics, keep-awake, back button
src/styles.css        all styles
tools/make-icons.mjs  draws the launcher icon, splash and notification icon
tools/make-sounds.mjs synthesises the three notification sounds into res/raw
android/              the native Android Studio project (generated, then customised)
```

## Build it

You need Node 24+, Android Studio (it includes the JDK) and the Android SDK (platform 37).

```bash
npm install
npm run apk
```

The debug APK lands at `android/app/build/outputs/apk/debug/app-debug.apk`.

To change the web code and push it into the Android project without a full build:

```bash
npm run sync
```

To open the native project in Android Studio:

```bash
npx cap open android
```

## Put it on your phone

1. On the phone: Settings, About phone, tap **Build number** 7 times to unlock Developer options.
2. Settings, System, Developer options: turn on **USB debugging**.
3. Plug the phone into the Mac and allow the prompt on the phone.
4. Install:

```bash
~/Library/Android/sdk/platform-tools/adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

Or copy the APK to the phone (Drive, cable, Nearby Share) and open it. Android will ask you to allow installs from that app once.

5. Open Ascend, finish the awakening, and tap **Allow** when it asks about notifications. Then in Settings tap **Test in 5 s** and lock the phone to hear both sounds.

## Regenerating assets

```bash
npm run icons
npm run sounds
```

Notification channel sounds are fixed by Android once a channel exists. If you change a sound, bump the channel id in `src/native.js` (for example `quest_v1` to `quest_v2`).
