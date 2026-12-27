/* Luxe Notify - Luxe Studios */
'use strict';
const IN_GAME = typeof window.GetParentResourceName === 'function';
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// strip GTA colour codes like ~r~ and turn ~n~ into new lines
const clean = (t) => esc(String(t ?? '').replace(/~n~/g, '\n').replace(/~[a-zA-Z]~/g, '')).replace(/\n/g, '<br>');

const ICONS = {
  success: '<path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4z"/>',
  error: '<path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>',
  info: '<path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/>',
  warning: '<path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>',
  police: '<path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 6l1.5 3.1 3.4.5-2.5 2.4.6 3.4-3-1.6-3 1.6.6-3.4-2.5-2.4 3.4-.5z"/>',
  money: '<path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>',
  phone: '<path d="M17 1H7c-1.1 0-2 .9-2 2v18c0 1.1.9 2 2 2h10c1.1 0 2-.9 2-2V3c0-1.1-.9-2-2-2zm0 18H7V5h10v14z"/>',
  car: '<path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>'
};
const TYPES = {
  success: { c: '#22c55e', t: 'Success', i: 'success' },
  error: { c: '#ff3b5c', t: 'Error', i: 'error' },
  info: { c: null, t: 'Info', i: 'info' },
  primary: { c: null, t: 'Info', i: 'info' },
  inform: { c: null, t: 'Info', i: 'info' },
  warning: { c: '#f5b700', t: 'Warning', i: 'warning' },
  police: { c: '#3b82f6', t: 'Police', i: 'police' },
  money: { c: '#4ade80', t: 'Money', i: 'money' },
  phone: { c: '#a78bfa', t: 'Phone', i: 'phone' },
  car: { c: '#22d3ee', t: 'Vehicle', i: 'car' }
};

let MAX = 5, DEFAULT_MS = 5000;
const notes = $('#notes');
const live = [];

function scale() { document.documentElement.style.setProperty('--k', (window.innerHeight / 1080 * 0.9).toFixed(3)); }
window.addEventListener('resize', scale); scale();

function removeNote(n) {
  if (n.gone) return;
  n.gone = true; clearTimeout(n.timer);
  n.el.classList.add('out');
  setTimeout(() => n.el.remove(), 300);
  const i = live.indexOf(n); if (i >= 0) live.splice(i, 1);
}
function startTimer(n) {
  clearTimeout(n.timer);
  const bar = n.el.querySelector('.time i');
  bar.style.animation = 'none'; void bar.offsetWidth;
  bar.style.animation = `shrink ${n.ms}ms linear forwards`;
  n.timer = setTimeout(() => removeNote(n), n.ms);
}

function notify(d) {
  if (typeof d !== 'object' || d === null) d = { text: d };
  const type = TYPES[d.type] || TYPES.info;
  const color = d.color || type.c || 'var(--accent)';
  const title = d.title === false ? '' : (d.title ?? type.t);
  const text = d.text ?? d.description ?? d.message ?? '';
  const ms = Math.max(1000, +d.duration || +d.length || DEFAULT_MS);
  const key = title + '|' + text + '|' + (d.type || '');
  // same message again: bump a counter instead of stacking copies
  const dup = live.find(n => n.key === key);
  if (dup) {
    dup.count++; dup.el.querySelector('.cnt').textContent = 'x' + dup.count;
    dup.el.classList.remove('bump'); void dup.el.offsetWidth; dup.el.classList.add('bump');
    dup.ms = ms; startTimer(dup); return;
  }
  const icon = ICONS[d.icon] || ICONS[type.i];
  const el = document.createElement('div');
  el.className = 'note';
  el.style.setProperty('--c', color);
  el.innerHTML = `<div class="ico"><svg viewBox="0 0 24 24">${icon}</svg></div>
    <div class="body">${title ? `<div class="ttl">${esc(title)}<span class="cnt"></span></div>` : ''}${text ? `<div class="txt">${clean(text)}</div>` : ''}</div>
    <div class="time"><i></i></div>`;
  if (notes.classList.contains('top-right') || notes.classList.contains('right')) notes.prepend(el); else notes.append(el);
  const n = { el, key, ms, count: 1 };
  live.push(n); startTimer(n);
  while (live.length > MAX) removeNote(live[0]);
}

/* ---------- progress ---------- */
const prog = $('#prog');
let pr = null;
function progStart(d) {
  cancelAnimationFrame(pr && pr.raf);
  prog.className = '';
  prog.innerHTML = `<div class="head"><div class="lbl"><i></i>${esc(d.label || 'Working')}</div><div class="pct">0%</div></div>
    <div class="bar"><div class="fill"></div></div>
    ${d.canCancel ? `<div class="foot">Press <b>${esc(d.cancelKey || 'X')}</b> to cancel</div>` : '<div class="foot"></div>'}`;
  const fill = prog.querySelector('.fill'), pct = prog.querySelector('.pct');
  const start = performance.now(), dur = Math.max(100, +d.duration || 5000);
  pr = { raf: 0 };
  const step = (now) => {
    const p = Math.min(1, (now - start) / dur);
    fill.style.width = (p * 100).toFixed(2) + '%';
    pct.textContent = Math.floor(p * 100) + '%';
    if (p < 1) pr.raf = requestAnimationFrame(step);
  };
  pr.raf = requestAnimationFrame(step);
}
function progEnd(ok) {
  if (!pr) return;
  cancelAnimationFrame(pr.raf); pr = null;
  const fill = prog.querySelector('.fill'), pct = prog.querySelector('.pct'), lbl = prog.querySelector('.lbl');
  if (ok) { fill.style.width = '100%'; pct.textContent = '100%'; prog.classList.add('done'); }
  else { prog.classList.add('cancel'); if (lbl) lbl.innerHTML = '<i></i>Cancelled'; }
  setTimeout(() => prog.classList.add('leave'), ok ? 250 : 600);
  setTimeout(() => { if (!pr) prog.className = 'hidden'; }, ok ? 600 : 950);
}

/* ---------- interaction prompt ---------- */
const tu = $('#textui');
let tuPos = 'left';
function textShow(text, opts = {}) {
  let key = opts.key || '', t = String(text ?? '');
  const m = t.match(/^\s*\[([^\]]{1,8})\]\s*-?\s*(.*)$/);
  if (m && !key) { key = m[1]; t = m[2]; }
  tu.className = opts.position || tuPos;
  tu.innerHTML = `<div class="key">${esc(key)}</div><div class="t">${clean(t)}</div>`;
}
function textHide() { tu.className = 'hidden ' + tuPos; }

/* ---------- messages from game ---------- */
window.addEventListener('message', (e) => {
  const m = e.data || {};
  switch (m.t) {
    case 'config':
      if (m.accent) document.documentElement.style.setProperty('--accent', m.accent);
      if (m.position) notes.className = m.position;
      if (m.max) MAX = m.max;
      if (m.duration) DEFAULT_MS = m.duration;
      if (m.textPos) { tuPos = m.textPos; if (tu.classList.contains('hidden')) tu.className = 'hidden ' + tuPos; }
      break;
    case 'notify': notify(m.d); break;
    case 'prog': progStart(m.d || {}); break;
    case 'progEnd': progEnd(!!m.ok); break;
    case 'text': textShow(m.text, m.opts || {}); break;
    case 'textHide': textHide(); break;
  }
});

if (IN_GAME) fetch(`https://${GetParentResourceName()}/ready`, { method: 'POST', body: '{}' }).catch(() => {});
else {
  document.body.classList.add('preview');
  const q = new URLSearchParams(location.search);
  if (q.get('pos')) notes.className = q.get('pos');
  notify({ type: 'success', text: 'You bought a Sultan RS for $48,000' });
  notify({ type: 'error', text: 'You don\'t have enough money' });
  notify({ type: 'police', title: '10-90 Bank robbery', text: 'Fleeca Bank, Hawick Ave' });
  notify({ type: 'warning', text: 'Your vehicle is low on fuel' });
  notify({ type: 'info', text: 'Press ~g~F1~s~ to open the menu' });
  notify({ type: 'error', text: 'You don\'t have enough money' });
  progStart({ label: 'Lockpicking...', duration: 8000, canCancel: true, cancelKey: 'X' });
  textShow('[E] Open garage');
}
