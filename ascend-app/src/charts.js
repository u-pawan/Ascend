// Small SVG charts for Ascend. Each returns an HTML string; one shared tooltip
// handles tap, hover and keyboard focus for every chart on screen.
//
// Specs: one series per chart, 2px line, >=8px markers with a 2px surface ring,
// columns <=24px with a 4px rounded top and square base, hairline solid grid,
// targets drawn as a thin labelled reference line, values table under each chart.

const SERIES = '#1aa3d1'; // passes the lightness, chroma and contrast checks on the panel surface
const EMPH = '#46d9ff'; // brighter step of the same hue, for the latest mark only
const SURFACE = '#0a1a33';
const GRID = 'rgba(139,167,193,.16)';
const AXIS = 'rgba(139,167,193,.3)';
const INK = '#e4f5ff';
const DIM = '#8ba7c1';
const REF = 'rgba(234,251,255,.55)';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmtN = (v) => (Math.abs(v) >= 100 || Number.isInteger(v) ? Math.round(v) : Math.round(v * 10) / 10).toLocaleString('en-US');

function niceTicks(lo, hi, count = 4) {
  if (hi <= lo) hi = lo + 1;
  const raw = (hi - lo) / count;
  const mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) || 10 * mag;
  const a = Math.floor(lo / step) * step;
  const b = Math.ceil(hi / step) * step;
  const out = [];
  for (let v = a; v <= b + step / 2; v += step) out.push(Math.round(v * 1000) / 1000);
  return out;
}

function table(head, rows) {
  return `<details class="tv"><summary>Values</summary><table><thead><tr>${head.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`)
    .join('')}</tbody></table></details>`;
}

/**
 * Line chart over dates.
 * pts: [{x:'YYYY-MM-DD', y:number, xl:'12 Dec'}] (sorted), unit: 'reps'
 * opts: { zero:true, target:{y, label}, band:[lo,hi], label:'Max push-ups' }
 */
export function lineChart(pts, opts = {}) {
  const W = 340, H = 168, L = 34, R = 46, T = 14, B = 26;
  const pw = W - L - R, ph = H - T - B;
  const ys = pts.map((p) => p.y);
  if (opts.target) ys.push(opts.target.y);
  if (opts.band) ys.push(...opts.band);
  let lo = Math.min(...ys), hi = Math.max(...ys);
  if (opts.zero !== false) lo = 0;
  else { const pad = Math.max(1, (hi - lo) * 0.25); lo -= pad; hi += pad; }
  const ticks = niceTicks(lo, hi, 3);
  const y0 = ticks[0], y1 = ticks[ticks.length - 1];
  const t = (k) => Date.parse(k + 'T00:00:00');
  const x0 = t(pts[0].x), x1 = t(pts[pts.length - 1].x);
  const X = (k) => L + (x1 === x0 ? pw / 2 : ((t(k) - x0) / (x1 - x0)) * pw);
  const Y = (v) => T + ph - ((v - y0) / (y1 - y0)) * ph;
  const unit = opts.unit || '';

  let g = '';
  for (const v of ticks) g += `<line x1="${L}" x2="${W - R + 8}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === y0 ? AXIS : GRID}" stroke-width="1"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" class="tk">${fmtN(v)}</text>`;
  if (opts.band) {
    const [a, b] = opts.band;
    g += `<rect x="${L}" y="${Y(b)}" width="${pw}" height="${Math.max(1, Y(a) - Y(b))}" fill="${SERIES}" opacity=".08"/>`;
    g += `<text x="${W - R + 6}" y="${(Y(a) + Y(b)) / 2 + 4}" class="tk" text-anchor="start">${a === b ? a : a + '–' + b}</text>`;
  }
  if (opts.target) {
    const ty = Y(opts.target.y);
    g += `<line x1="${L}" x2="${W - R + 8}" y1="${ty}" y2="${ty}" stroke="${REF}" stroke-width="1"/><text x="${L + 4}" y="${ty - 5}" class="rl">${esc(opts.target.label)}</text>`;
  }
  const path = pts.map((p, i) => `${i ? 'L' : 'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join('');
  if (opts.zero !== false && pts.length > 1) g += `<path d="${path}L${X(pts[pts.length - 1].x).toFixed(1)},${Y(y0)}L${X(pts[0].x).toFixed(1)},${Y(y0)}Z" fill="${SERIES}" opacity=".1"/>`;
  if (pts.length > 1) g += `<path d="${path}" fill="none" stroke="${SERIES}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  pts.forEach((p, i) => {
    const last = i === pts.length - 1;
    g += `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="${last ? 5 : 4}" fill="${last ? EMPH : SERIES}" stroke="${SURFACE}" stroke-width="2"/>`;
  });
  const lp = pts[pts.length - 1];
  g += `<text x="${X(lp.x) + 9}" y="${Y(lp.y) + 5}" class="vl">${fmtN(lp.y)}</text>`;
  // x labels: first and last date
  g += `<text x="${X(pts[0].x)}" y="${H - 6}" class="tk" text-anchor="${pts.length > 1 ? 'start' : 'middle'}">${esc(pts[0].xl)}</text>`;
  if (pts.length > 1) g += `<text x="${X(lp.x)}" y="${H - 6}" class="tk" text-anchor="end">${esc(lp.xl)}</text>`;
  // crosshair + hit targets (each at least 24px wide)
  g += `<line class="xh" x1="0" x2="0" y1="${T}" y2="${T + ph}" stroke="${AXIS}" stroke-width="1" visibility="hidden"/>`;
  pts.forEach((p, i) => {
    const cx = X(p.x);
    const prev = i ? X(pts[i - 1].x) : L - 12, next = i < pts.length - 1 ? X(pts[i + 1].x) : W - R + 12;
    let a = (prev + cx) / 2, b = (cx + next) / 2;
    if (b - a < 24) { a = cx - 12; b = cx + 12; }
    g += `<rect class="hit" x="${a}" y="${T - 6}" width="${b - a}" height="${ph + 12}" fill="transparent" tabindex="0" role="img" aria-label="${esc(p.xl)}: ${fmtN(p.y)} ${esc(unit)}" data-cx="${cx}" data-tip="${esc(p.xl)}|${fmtN(p.y)} ${esc(unit)}"/>`;
  });
  const svg = `<svg class="ch" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(opts.label || 'Chart')}">${g}</svg>`;
  return `<div class="chart">${svg}${table(['Date', opts.label || 'Value'], pts.map((p) => [p.xl, `${fmtN(p.y)} ${unit}`]))}</div>`;
}

/**
 * Column chart over ordered categories (days, weeks).
 * bars: [{xl:'Mon', v:number|null, tip:'Mon 12 Dec', em:bool}]
 * opts: { max, target:{y,label}, unit, label, every:n (x label step) }
 */
export function barChart(bars, opts = {}) {
  const W = 340, H = 160, L = 34, R = 10, T = 16, B = 24;
  const pw = W - L - R, ph = H - T - B;
  const vals = bars.map((b) => b.v || 0);
  const top = Math.max(opts.max || 0, ...vals, opts.target ? opts.target.y : 0, 1);
  const ticks = niceTicks(0, top, 3);
  const y1 = ticks[ticks.length - 1];
  const Y = (v) => T + ph - (v / y1) * ph;
  const slot = pw / bars.length;
  const bw = Math.min(24, Math.max(6, slot - 4));
  const unit = opts.unit || '';
  let g = '';
  for (const v of ticks) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v === 0 ? AXIS : GRID}" stroke-width="1"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end" class="tk">${fmtN(v)}</text>`;
  const every = opts.every || (bars.length > 8 ? Math.ceil(bars.length / 4) : 1);
  bars.forEach((b, i) => {
    const cx = L + slot * i + slot / 2, x = cx - bw / 2;
    if (b.v > 0) {
      const y = Y(b.v), hgt = Y(0) - y, r = Math.min(4, hgt, bw / 2);
      g += `<path d="M${x},${Y(0)}V${y + r}Q${x},${y} ${x + r},${y}H${x + bw - r}Q${x + bw},${y} ${x + bw},${y + r}V${Y(0)}Z" fill="${b.em ? EMPH : SERIES}"/>`;
    }
    const show = (bars.length - 1 - i) % every === 0;
    if (show) g += `<text x="${cx}" y="${H - 6}" text-anchor="middle" class="tk">${esc(b.xl)}</text>`;
    if (b.em && b.v != null) g += `<text x="${cx}" y="${Y(b.v || 0) - 5}" text-anchor="middle" class="vl">${fmtN(b.v || 0)}</text>`;
  });
  if (opts.target) {
    const ty = Y(opts.target.y);
    g += `<line x1="${L}" x2="${W - R}" y1="${ty}" y2="${ty}" stroke="${REF}" stroke-width="1"/><text x="${L + 4}" y="${ty - 5}" class="rl">${esc(opts.target.label)}</text>`;
  }
  bars.forEach((b, i) => {
    const x = L + slot * i;
    const val = b.v == null ? 'no log' : `${fmtN(b.v)} ${unit}`;
    g += `<rect class="hit bar" x="${x}" y="${T - 6}" width="${Math.max(slot, 1)}" height="${ph + 12}" fill="transparent" tabindex="0" role="img" aria-label="${esc(b.tip || b.xl)}: ${esc(val)}" data-cx="${x + slot / 2}" data-tip="${esc(b.tip || b.xl)}|${esc(val)}"/>`;
  });
  const svg = `<svg class="ch" viewBox="0 0 ${W} ${H}" role="group" aria-label="${esc(opts.label || 'Chart')}">${g}</svg>`;
  return `<div class="chart">${svg}${table([opts.head || 'Period', opts.label || 'Value'], bars.map((b) => [b.tip || b.xl, b.v == null ? '—' : `${fmtN(b.v)} ${unit}`]))}</div>`;
}

/* ---------- one tooltip for all charts ---------- */
let tip = null;
let activeSvg = null;
function ensureTip() {
  if (tip) return tip;
  tip = document.createElement('div');
  tip.id = 'chtip';
  tip.setAttribute('role', 'status');
  const v = document.createElement('b');
  const l = document.createElement('span');
  tip.append(v, l);
  document.body.append(tip);
  return tip;
}
function show(rect) {
  const el = ensureTip();
  const [label, val] = (rect.getAttribute('data-tip') || '').split('|');
  el.firstChild.textContent = val || '';
  el.lastChild.textContent = label || '';
  const svg = rect.ownerSVGElement;
  if (activeSvg && activeSvg !== svg) hide();
  activeSvg = svg;
  const xh = svg.querySelector('.xh');
  const cx = rect.getAttribute('data-cx');
  if (xh && !rect.classList.contains('bar')) { xh.setAttribute('x1', cx); xh.setAttribute('x2', cx); xh.setAttribute('visibility', 'visible'); }
  svg.querySelectorAll('.hit.on').forEach((r) => r.classList.remove('on'));
  rect.classList.add('on');
  const box = svg.getBoundingClientRect();
  const vb = svg.viewBox.baseVal;
  const px = box.left + (Number(cx) / vb.width) * box.width;
  el.classList.add('on');
  const w = el.offsetWidth;
  el.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, px - w / 2)) + 'px';
  el.style.top = Math.max(8, box.top - el.offsetHeight - 6) + 'px';
}
function hide() {
  if (tip) tip.classList.remove('on');
  if (activeSvg) {
    const xh = activeSvg.querySelector('.xh');
    if (xh) xh.setAttribute('visibility', 'hidden');
    activeSvg.querySelectorAll('.hit.on').forEach((r) => r.classList.remove('on'));
  }
  activeSvg = null;
}
export function initChartTips() {
  const at = (e) => (e.target && e.target.closest ? e.target.closest('.ch .hit') : null);
  document.addEventListener('pointerdown', (e) => { const r = at(e); if (r) show(r); else hide(); });
  document.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const r = at(e); if (r) show(r); else if (activeSvg) hide(); });
  document.addEventListener('focusin', (e) => { const r = at(e); if (r) show(r); });
  document.addEventListener('focusout', (e) => { if (at(e)) hide(); });
  document.addEventListener('scroll', hide, true);
}
