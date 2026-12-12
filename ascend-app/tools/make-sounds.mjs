// Synthesises the three notification sounds as 16-bit mono WAV files into
// android/app/src/main/res/raw. All original, made from sine partials. Run: npm run sounds
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(root, 'android/app/src/main/res/raw');
const SR = 44100;

function buffer(sec) { return new Float32Array(Math.ceil(sec * SR)); }

// A bell-like tone: fundamental plus inharmonic partials, fast attack, exponential decay.
function bell(buf, t0, freq, { amp = 0.3, decay = 1.2, partials = [[1, 1], [2.01, 0.35], [3.98, 0.12], [5.4, 0.05]], attack = 0.004 } = {}) {
  const start = Math.floor(t0 * SR);
  const len = Math.min(buf.length - start, Math.floor(decay * 5 * SR));
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const env = Math.min(1, t / attack) * Math.exp(-t / decay);
    let v = 0;
    for (const [m, a] of partials) v += a * Math.sin(2 * Math.PI * freq * m * t) * Math.exp(-t * (m - 1) * 1.5);
    buf[start + i] += amp * env * v;
  }
}

// A pulsing low tone with a slight pitch drop, for warnings.
function pulse(buf, t0, freq, dur, amp = 0.32) {
  const start = Math.floor(t0 * SR);
  const len = Math.min(buf.length - start, Math.floor(dur * SR));
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.01) * Math.min(1, (dur - t) / 0.08);
    const f = freq * (1 - 0.04 * t / dur);
    const v = Math.sin(2 * Math.PI * f * t) + 0.45 * Math.sin(2 * Math.PI * f * 2 * t) + 0.2 * Math.sin(2 * Math.PI * f * 3 * t);
    buf[start + i] += amp * env * v * 0.6;
  }
}

function echo(buf, delay = 0.16, fb = 0.32) {
  const d = Math.floor(delay * SR);
  for (let i = d; i < buf.length; i++) buf[i] += buf[i - d] * fb;
}

function fadeOut(buf, sec = 0.25) {
  const n = Math.floor(sec * SR);
  for (let i = 0; i < n; i++) buf[buf.length - 1 - i] *= i / n;
}

function wav(buf, file) {
  let peak = 0;
  for (const v of buf) peak = Math.max(peak, Math.abs(v));
  const g = peak > 0 ? 0.89 / peak : 1;
  const data = Buffer.alloc(buf.length * 2);
  for (let i = 0; i < buf.length; i++) data.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i] * g)) * 32767), i * 2);
  const h = Buffer.alloc(44);
  h.write('RIFF', 0); h.writeUInt32LE(36 + data.length, 4); h.write('WAVE', 8);
  h.write('fmt ', 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write('data', 36); h.writeUInt32LE(data.length, 40);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, Buffer.concat([h, data]));
  console.log('wrote', file.split('/res/')[1], (buf.length / SR).toFixed(2) + ' s');
}

const N = { A4: 440, C5: 523.25, E5: 659.25, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, E6: 1318.5, D4: 293.66, A3: 220 };

// Quest arrival: a rising four-note glass arpeggio with a shimmer on top.
{
  const b = buffer(2.2);
  [N.E5, N.A5, N.B5, N.E6].forEach((f, i) => bell(b, i * 0.11, f, { amp: 0.26 + i * 0.03, decay: 0.55 + i * 0.12 }));
  bell(b, 0.44, N.E6 * 2, { amp: 0.05, decay: 0.5, partials: [[1, 1]] });
  echo(b, 0.17, 0.3);
  fadeOut(b, 0.3);
  wav(b, join(RAW, 'system_chime.wav'));
}

// Warning: three low two-tone pulses.
{
  const b = buffer(1.6);
  for (let i = 0; i < 3; i++) {
    pulse(b, i * 0.42, N.D4, 0.22, 0.34);
    pulse(b, i * 0.42, N.A3, 0.22, 0.26);
  }
  bell(b, 1.26, N.A4, { amp: 0.12, decay: 0.25 });
  fadeOut(b, 0.12);
  wav(b, join(RAW, 'warning_pulse.wav'));
}

// Reminder: one soft two-note ping.
{
  const b = buffer(1.0);
  bell(b, 0, N.G5, { amp: 0.24, decay: 0.35 });
  bell(b, 0.09, N.C6, { amp: 0.2, decay: 0.45 });
  echo(b, 0.14, 0.22);
  fadeOut(b, 0.2);
  wav(b, join(RAW, 'soft_ping.wav'));
}
