// Native bridge for Ascend. Every function is safe to call in a plain browser
// (vite dev): it quietly falls back or does nothing.
import { Capacitor, SystemBars, SystemBarsStyle, registerPlugin } from '@capacitor/core';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { App } from '@capacitor/app';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { KeepAwake } from '@capacitor-community/keep-awake';

export const isNative = Capacitor.isNativePlatform();
const Widget = registerPlugin('AscendWidget');
const warn = (...a) => console.warn('[ascend]', ...a);

/* ---------- system bars ---------- */
export function initBars() {
  if (!isNative) return;
  SystemBars.setStyle({ style: SystemBarsStyle.Dark }).catch(warn);
}

/* ---------- storage: one JSON file in the app's private data folder ---------- */
const FILE = 'ascend-state.json';
const TMP = 'ascend-state.tmp.json';

export async function loadState() {
  if (!isNative) return null;
  try {
    const r = await Filesystem.readFile({ path: FILE, directory: Directory.Data, encoding: Encoding.UTF8 });
    return JSON.parse(r.data);
  } catch (e) {
    return null; // first launch, or unreadable
  }
}

let pending = null;
let writing = false;
export function saveState(state) {
  if (!isNative) return;
  pending = JSON.stringify(state);
  if (!writing) drain();
}
async function drain() {
  writing = true;
  while (pending) {
    const data = pending;
    pending = null;
    try {
      // write to a temp file, then swap it in, so a crash mid-write never corrupts the save
      await Filesystem.writeFile({ path: TMP, data, directory: Directory.Data, encoding: Encoding.UTF8 });
      try { await Filesystem.deleteFile({ path: FILE, directory: Directory.Data }); } catch (e) { /* not there yet */ }
      await Filesystem.rename({ from: TMP, to: FILE, directory: Directory.Data, toDirectory: Directory.Data });
    } catch (e) {
      warn('atomic save failed, writing directly', e);
      try { await Filesystem.writeFile({ path: FILE, data, directory: Directory.Data, encoding: Encoding.UTF8 }); } catch (e2) { warn(e2); }
    }
  }
  writing = false;
}

/* ---------- haptics ---------- */
export function vibrate(p) {
  if (!isNative) {
    try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* ignore */ }
    return;
  }
  const arr = Array.isArray(p) ? p : [p];
  let t = 0;
  arr.forEach((d, i) => {
    if (i % 2 === 0) {
      setTimeout(() => {
        const go = d <= 15 ? Haptics.impact({ style: ImpactStyle.Light })
          : d <= 45 ? Haptics.impact({ style: ImpactStyle.Medium })
          : Haptics.vibrate({ duration: d });
        go.catch(() => {});
      }, t);
    }
    t += d;
  });
}

/* ---------- keep the screen on during a workout ---------- */
let awake = false;
export function keepAwake(on) {
  if (!isNative || on === awake) return;
  awake = on;
  (on ? KeepAwake.keepAwake() : KeepAwake.allowSleep()).catch(warn);
}

/* ---------- app lifecycle ---------- */
export function onBack(fn) {
  if (isNative) App.addListener('backButton', () => fn());
}
export function onResume(fn) {
  if (isNative) App.addListener('resume', () => fn());
}
export function minimize() {
  if (isNative) App.minimizeApp().catch(warn);
}

/* ---------- notifications ---------- */
// Channel settings are fixed once Android creates them, so a new sound needs a new id.
const CHANNELS = [
  { id: 'quest_v1', name: 'Daily Quests', description: 'Quest arrivals and assessments', sound: 'system_chime.wav', importance: 4, vibration: true, lights: true, lightColor: '#46D9FF' },
  { id: 'warning_v1', name: 'Warnings', description: 'Penalty warnings when a quest is unfinished', sound: 'warning_pulse.wav', importance: 4, vibration: true, lights: true, lightColor: '#FF3358' },
  { id: 'reminder_v1', name: 'Reminders', description: 'Warm-up, protein and lights-out reminders', sound: 'soft_ping.wav', importance: 3, vibration: true },
];
const CH = { quest: 'quest_v1', warning: 'warning_v1', reminder: 'reminder_v1' };

let channelsReady = false;
async function ensureChannels() {
  if (channelsReady) return;
  for (const c of CHANNELS) await LocalNotifications.createChannel(c);
  channelsReady = true;
}

export async function notifStatus() {
  if (!isNative) return 'web';
  try { return (await LocalNotifications.checkPermissions()).display; } catch (e) { return 'denied'; }
}

export async function requestNotif() {
  if (!isNative) return 'web';
  try {
    await ensureChannels();
    return (await LocalNotifications.requestPermissions()).display;
  } catch (e) {
    warn(e);
    return 'denied';
  }
}

// Exact alarms need the "Alarms & reminders" permission (Android 12+). Without it Android may
// deliver a reminder up to an hour late, so we use exact timing whenever it is allowed.
let exact = false;
export async function exactStatus() {
  if (!isNative) return 'web';
  try { return (await LocalNotifications.checkExactNotificationSetting()).exact_alarm; } catch (e) { return 'denied'; }
}
export async function requestExact() {
  if (!isNative) return 'web';
  try { return (await LocalNotifications.changeExactNotificationSetting()).exact_alarm; } catch (e) { warn(e); return exactStatus(); }
}

function toNative(n) {
  return {
    id: n.id,
    title: n.title,
    body: n.body,
    channelId: CH[n.ch] || CH.reminder,
    smallIcon: 'ic_stat_ascend',
    iconColor: n.ch === 'warning' ? '#FF3358' : '#46D9FF',
    extra: { tab: n.tab || 'quests' },
    isExactNotification: exact, // only true when already allowed, so schedule() never opens the settings screen
    schedule: n.on ? { on: n.on, allowWhileIdle: true } : { at: new Date(n.at), allowWhileIdle: true },
  };
}

// Replace every pending notification with `list`. Called after saves (debounced) and on resume.
let busy = false;
let queued = null;
export async function setSchedule(list) {
  if (!isNative) return;
  queued = list;
  if (busy) return;
  busy = true;
  while (queued) {
    const next = queued;
    queued = null;
    try {
      if ((await LocalNotifications.checkPermissions()).display !== 'granted') continue;
      await ensureChannels();
      exact = (await exactStatus()) === 'granted';
      const pend = await LocalNotifications.getPending();
      const old = pend.notifications.filter((n) => n.id < 900000); // leave test notifications alone
      if (old.length) await LocalNotifications.cancel({ notifications: old.map((n) => ({ id: n.id })) });
      if (next.length) await LocalNotifications.schedule({ notifications: next.map(toNative) });
    } catch (e) {
      warn('schedule failed', e);
    }
  }
  busy = false;
}

export async function testNotification() {
  if (!isNative) return false;
  const s = await requestNotif();
  if (s !== 'granted') return false;
  exact = (await exactStatus()) === 'granted';
  const at = Date.now() + 5000;
  await LocalNotifications.schedule({ notifications: [
    toNative({ id: 900001, ch: 'quest', title: 'Daily Quest has arrived', body: 'This is how the System will reach you at 5:30 AM.', at, tab: 'quests' }),
    toNative({ id: 900002, ch: 'warning', title: 'WARNING: Daily Quest incomplete', body: 'This is the 9:00 PM warning sound.', at: at + 4000, tab: 'quests' }),
  ] });
  return true;
}

export function onNotificationTap(fn) {
  if (!isNative) return;
  LocalNotifications.addListener('localNotificationActionPerformed', (e) => fn((e && e.notification && e.notification.extra) || {}));
}

/* ---------- progress photos (stored only in the app's private folder) ---------- */
// Native: the camera app takes the picture, then we copy it into files/photos/.
// Browser preview: a file picker, kept in memory for the session only.
const mem = new Map();
const srcCache = new Map();

async function pickInBrowser() {
  return new Promise((resolve) => {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = 'image/*';
    inp.setAttribute('capture', 'environment');
    inp.onchange = () => {
      const f = inp.files && inp.files[0];
      if (!f) return resolve(null);
      const key = 'mem:' + Date.now().toString(36);
      mem.set(key, URL.createObjectURL(f));
      resolve(key);
    };
    inp.click();
  });
}

export async function takePhoto(name) {
  if (!isNative) return pickInBrowser();
  const { Camera, CameraDirection, EncodingType } = await import('@capacitor/camera');
  let res;
  try {
    res = await Camera.takePhoto({ quality: 82, targetWidth: 1080, targetHeight: 1440, correctOrientation: true, encodingType: EncodingType.JPEG, saveToGallery: false, cameraDirection: CameraDirection.Rear, editable: 'no' });
  } catch (e) {
    return null; // cancelled
  }
  if (!res || !res.uri) return null;
  const rel = `photos/${name}-${Date.now().toString(36)}.jpg`;
  try {
    await Filesystem.mkdir({ path: 'photos', directory: Directory.Data, recursive: true });
  } catch (e) { /* exists */ }
  try {
    await Filesystem.copy({ from: res.uri, to: rel, toDirectory: Directory.Data });
  } catch (e) {
    warn('copy failed, falling back to read/write', e);
    const r = await Filesystem.readFile({ path: res.uri });
    await Filesystem.writeFile({ path: rel, data: r.data, directory: Directory.Data });
  }
  try { await Filesystem.deleteFile({ path: res.uri }); } catch (e) { /* camera cache, fine */ }
  return rel;
}

// Only files this app saved in its own photos folder (or in-memory browser photos) are ever opened or deleted.
const safePhoto = (rel) => typeof rel === 'string' && (rel.startsWith('mem:') || /^photos\/[\w.-]+$/.test(rel));

export async function photoSrc(rel) {
  if (!safePhoto(rel)) return null;
  if (rel.startsWith('mem:')) return mem.get(rel) || null;
  if (!isNative) return null;
  if (srcCache.has(rel)) return srcCache.get(rel);
  try {
    const { uri } = await Filesystem.getUri({ path: rel, directory: Directory.Data });
    const src = Capacitor.convertFileSrc(uri);
    srcCache.set(rel, src);
    return src;
  } catch (e) {
    return null;
  }
}

export async function deletePhoto(rel) {
  if (!safePhoto(rel)) return;
  srcCache.delete(rel);
  if (rel.startsWith('mem:')) { const u = mem.get(rel); if (u) URL.revokeObjectURL(u); mem.delete(rel); return; }
  if (!isNative) return;
  try { await Filesystem.deleteFile({ path: rel, directory: Directory.Data }); } catch (e) { /* already gone */ }
}

export async function deleteAllPhotos() {
  srcCache.clear();
  for (const u of mem.values()) URL.revokeObjectURL(u);
  mem.clear();
  if (!isNative) return;
  try { await Filesystem.rmdir({ path: 'photos', directory: Directory.Data, recursive: true }); } catch (e) { /* none */ }
}

/* ---------- home-screen widget ---------- */
// The widget is drawn natively from this summary (AscendWidgetProvider.java).
export async function widgetUpdate(summary) {
  if (!isNative) return;
  try { await Widget.update({ json: JSON.stringify(summary) }); } catch (e) { warn('widget', e); }
}
// ascend://<tab> links: from the widget, at cold start or while running.
export function onOpenUrl(fn) {
  if (!isNative) return;
  App.addListener('appUrlOpen', (e) => fn(e.url));
  App.getLaunchUrl().then((r) => { if (r && r.url) fn(r.url); }).catch(warn);
}
