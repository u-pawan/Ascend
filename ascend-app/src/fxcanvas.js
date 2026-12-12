// Hero-moment particle layer for the full-screen System overlays (#fx).
// Each kind has a short timeline whose beats line up with its sound in app.js:
// level hits at 0.65 s, rank slams at 1.05 s, the loot box opens at 0.95 s.
// Callers skip this entirely when the user prefers reduced motion.

const TAU = Math.PI * 2;
const PAL = {
  level: ['#46d9ff', '#a8efff', '#effcff'],
  job: ['#46d9ff', '#a8efff', '#effcff'],
  clear: ['#46d9ff', '#a8efff', '#ffffff', '#7ff0c8'],
  rank: ['#ff3358', '#ffa3b4', '#46d9ff', '#effcff'],
  box: {
    common: ['#a8efff', '#ffffff'],
    rare: ['#46d9ff', '#a8efff', '#ffffff'],
    epic: ['#b48cff', '#e0d0ff', '#46d9ff'],
    legendary: ['#ffc940', '#fff1c2', '#ff8a3d', '#ffffff'],
  },
};

export function heroFx(host, kind, opt = {}) {
  const cv = document.createElement('canvas');
  cv.className = 'fxcv';
  cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);
  const ctx = cv.getContext('2d');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  let W = 0, H = 0;
  const size = () => {
    W = host.clientWidth; H = host.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  size();
  const cx = () => W / 2, cy = () => H * 0.45;
  const P = [], rings = [];

  const burst = (n, spd, cols, o = {}) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, s = spd * (0.35 + Math.random() * 0.9);
      P.push({
        x: o.x ?? cx(), y: o.y ?? cy(), vx: Math.cos(a) * s, vy: Math.sin(a) * s - (o.up || 0),
        life: 0, max: (o.life || 1.2) * (0.6 + Math.random() * 0.6), r: o.r || 1 + Math.random() * 2.2,
        c: cols[i % cols.length], t: o.t || 'spark', rot: Math.random() * TAU, vr: (Math.random() - 0.5) * 12,
        g: o.g ?? 60, drag: o.drag ?? 1.8,
      });
    }
  };
  const motes = (n, cols) => {
    for (let i = 0; i < n; i++) {
      P.push({
        x: Math.random() * W, y: H + Math.random() * H * 0.3, vx: (Math.random() - 0.5) * 12, vy: -(30 + Math.random() * 70),
        life: 0, max: 2.5 + Math.random() * 2, r: 0.8 + Math.random() * 1.8, c: cols[i % cols.length], t: 'mote', g: 0, drag: 0,
      });
    }
  };
  const ring = (o = {}) => rings.push({ r: o.r0 || 10, v: o.v || 900, w: o.w || 3, c: o.c || '#a8efff', life: 0, max: o.max || 0.8, hex: !!o.hex });
  const quake = () => { host.classList.remove('quake'); void host.offsetWidth; host.classList.add('quake'); };

  const T = {
    level: [
      [0, () => motes(40, PAL.level)],
      [650, () => { burst(120, 520, PAL.level, { life: 1.4 }); ring({ hex: true, v: 700, max: 1 }); ring({ v: 1100, w: 2, max: 0.7 }); }],
      [1300, () => motes(30, PAL.level)],
    ],
    rank: [
      [0, () => motes(30, ['#ff3358', '#46d9ff'])],
      [1050, () => {
        quake();
        burst(200, 700, PAL.rank, { life: 1.6 });
        burst(60, 300, PAL.rank, { t: 'shard', life: 1.8, g: 220 });
        ring({ v: 1400, w: 5, c: '#ff3358', max: 0.9 });
        ring({ hex: true, v: 800, c: '#effcff', max: 1.1 });
      }],
      [1700, () => motes(50, PAL.rank)],
    ],
    clear: [
      [150, () => { burst(70, 480, PAL.clear, { t: 'shard', life: 1.6, g: 260, up: 120 }); ring({ v: 900, w: 2, max: 0.6 }); }],
      [600, () => motes(24, PAL.clear)],
    ],
    job: [
      [300, () => { burst(90, 460, PAL.job, { life: 1.3 }); ring({ hex: true, v: 650, max: 1 }); }],
      [800, () => motes(30, PAL.job)],
    ],
    box: [
      [950, () => {
        const c = PAL.box[opt.rar] || PAL.box.common;
        burst(opt.rar === 'legendary' ? 180 : opt.rar === 'epic' ? 130 : 80, 500, c, { life: 1.4, y: cy() + 10 });
        ring({ v: 900, w: 3, c: c[0], max: 0.7 });
      }],
    ],
  }[kind] || [];

  const t0 = performance.now();
  let last = t0, qi = 0;
  const frame = (now) => {
    if (!cv.isConnected) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    while (qi < T.length && now - t0 >= T[qi][0]) T[qi++][1]();
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    for (let i = rings.length - 1; i >= 0; i--) {
      const g = rings[i];
      g.life += dt;
      if (g.life > g.max) { rings.splice(i, 1); continue; }
      g.r += g.v * dt * (1 - (g.life / g.max) * 0.6);
      const a = 1 - g.life / g.max;
      ctx.strokeStyle = g.c; ctx.globalAlpha = a * 0.8; ctx.lineWidth = g.w * a + 0.5;
      ctx.beginPath();
      if (g.hex) {
        for (let k = 0; k <= 6; k++) {
          const an = -Math.PI / 2 + (k * TAU) / 6, x = cx() + Math.cos(an) * g.r, y = cy() + Math.sin(an) * g.r;
          if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
      } else ctx.arc(cx(), cy(), g.r, 0, TAU);
      ctx.stroke();
    }

    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      p.life += dt;
      if (p.life > p.max) { P.splice(i, 1); continue; }
      const k = Math.exp(-p.drag * dt);
      p.vx *= k; p.vy = p.vy * k + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const a = Math.min(1, (1 - p.life / p.max) * 1.6);
      ctx.globalAlpha = a; ctx.fillStyle = ctx.strokeStyle = p.c;
      if (p.t === 'spark') {
        ctx.lineWidth = p.r; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); ctx.stroke();
      } else if (p.t === 'shard') {
        p.rot += p.vr * dt;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r * 2, -p.r * 0.6, p.r * 4, p.r * 1.2); ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
        ctx.globalAlpha = a * 0.25; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3.5, 0, TAU); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    if (qi < T.length || P.length || rings.length) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  window.addEventListener('resize', size, { once: true });
}
