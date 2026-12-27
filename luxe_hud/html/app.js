/* Luxe HUD - Luxe Studios */
'use strict';
const IN_GAME = typeof window.GetParentResourceName === 'function';
const RES = IN_GAME ? window.GetParentResourceName() : 'luxe_hud';
const post = (name, data = {}) => IN_GAME
  ? fetch(`https://${RES}/${name}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()).catch(() => ({}))
  : Promise.resolve({});
const $ = (s, el = document) => el.querySelector(s);
const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const clone = (o) => JSON.parse(JSON.stringify(o));

/* ---------- icons (24x24) ---------- */
const I = {
  health: '<path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>',
  armour: '<path d="M12 2L4 5v6c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V5l-8-3z"/>',
  hunger: '<path d="M11 9H9V2H7v7H5V2H3v7c0 2.12 1.66 3.84 3.75 3.97V22h2.5v-9.03C11.34 12.84 13 11.12 13 9V2h-2v7zm5-3v8h2.5v8H21V2c-2.76 0-5 2.24-5 4z"/>',
  thirst: '<path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8z"/>',
  stress: '<path d="M7 2v11h3v9l7-12h-4l4-8z"/>',
  stamina: '<path d="M13.49 5.48c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm-3.6 13.9l1-4.4 2.1 2v6h2v-7.5l-2.1-2 .6-3c1.3 1.5 3.3 2.5 5.5 2.5v-2c-1.9 0-3.5-1-4.3-2.4l-1-1.6c-.4-.6-1-1-1.7-1-.3 0-.5.1-.8.1l-5.2 2.2v4.7h2v-3.4l1.8-.7-1.6 8.1-4.9-1-.4 2 7 1.4z"/>',
  oxygen: '<circle cx="8" cy="15" r="4.5"/><circle cx="16.5" cy="7" r="3"/><circle cx="17" cy="16.5" r="2"/>',
  voice: '<path d="M12 14c1.66 0 2.99-1.34 2.99-3L15 5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm5.3-3c0 3-2.54 5.1-5.3 5.1S6.7 14 6.7 11H5c0 3.41 2.72 6.23 6 6.72V21h2v-3.28c3.28-.48 6-3.3 6-6.72h-1.7z"/>',
  radio: '<path d="M3.24 6.15C2.51 6.43 2 7.17 2 8v12a2 2 0 0 0 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2H8.3l8.26-3.34L15.88 1 3.24 6.15zM7 20c-1.66 0-3-1.34-3-3s1.34-3 3-3 3 1.34 3 3-1.34 3-3 3zm13-8h-2v-2h-2v2H4V8h16v4z"/>',
  fuel: '<path d="M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33 0 1.38 1.12 2.5 2.5 2.5.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V9c0-.69-.28-1.32-.73-1.77zM12 10H6V5h6v5z"/>',
  engine: '<path d="M7 4v2h3v2H7l-2 2v3H3v-3H1v8h2v-3h2v3h3l2 2h8v-4h2v3h3V9h-3v3h-2V8h-6V6h3V4H7z"/>',
  left: '<path d="M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z"/>',
  right: '<path d="M4 11h12.17l-5.59-5.59L12 4l8 8-8 8-1.41-1.41L16.17 13H4v-2z"/>',
  hazard: '<path d="M12 3L2 20h20L12 3zm0 4.2L18.5 18h-13L12 7.2z"/><path d="M12 10.5l3.6 6h-7.2z"/>',
  belt: '<circle cx="12" cy="4.5" r="2.5"/><path d="M8 8h8l1 7h-2l-1 7h-4l-1-7H7z" opacity=".5"/><path d="M8.6 7.6l8.2 10.6-1.4 1.1L7.2 8.7z"/>',
  lights: '<path d="M13 5c-3.3 0-6 3.1-6 7s2.7 7 6 7c2.2 0 4-3.1 4-7s-1.8-7-4-7z"/><path d="M1.5 7h4.2v1.7H1.5zM1.5 11.15h4.2v1.7H1.5zM1.5 15.3h4.2V17H1.5z"/>',
  cruise: '<path d="M12 4a10 10 0 0 0-8.66 15h17.32A10 10 0 0 0 12 4zm0 2a8 8 0 0 1 7.42 11H4.58A8 8 0 0 1 12 6zm3.5 2.6L11 13a1.5 1.5 0 1 0 2 .9z"/>',
  hand: '<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 2a7 7 0 1 1 0 14 7 7 0 0 1 0-14z"/><path d="M9.5 7.5h3.3a2.9 2.9 0 0 1 0 5.8h-1.5v3.2H9.5zm1.8 1.6v2.6h1.4a1.3 1.3 0 0 0 0-2.6z"/>',
  door: '<path d="M5 3h10l4 5v13H5zm2 2v5h10.2L14 5zm8 8v2h2v-2z"/>',
  gun: '<path d="M2 7h17l1-2h2v5h-4l-1 2h-5l-1.2 3.5c-.3.9-1.1 1.5-2 1.5H6l1-5H3L2 9z"/>',
  pin: '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5a2.5 2.5 0 0 1 0-5 2.5 2.5 0 0 1 0 5z"/>',
  job: '<path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/>',
  cash: '<path d="M2 6h20v12H2zm2 2v8h16V8zm8 1.2a2.8 2.8 0 1 1 0 5.6 2.8 2.8 0 0 1 0-5.6z"/>',
  bank: '<path d="M4 10h3v7H4zm6.5 0h3v7h-3zM2 19h20v3H2zm15-9h3v7h-3zM12 1L2 6v2h20V6z"/>',
  id: '<path d="M3 5h18v14H3zm2 2v10h14V7z"/><circle cx="9" cy="11" r="2"/><path d="M5.8 16c.5-1.6 1.7-2.4 3.2-2.4s2.7.8 3.2 2.4zM14 10h4v1.5h-4zm0 3h3v1.5h-3z"/>'
};
const svg = (k, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}">${I[k] || ''}</svg>`;

/* ---------- defaults ---------- */
const STATUS_KEYS = ['health', 'armour', 'hunger', 'thirst', 'stress', 'stamina', 'oxygen', 'voice'];
const STATUS_NAMES = { health: 'Health', armour: 'Armour', hunger: 'Hunger', thirst: 'Thirst', stress: 'Stress', stamina: 'Stamina', oxygen: 'Oxygen', voice: 'Voice' };
const DEFAULTS = {
  v: 1,
  look: 'slant',
  theme: { accent: '#ff2d95', accent2: '#ffffff', panel: 0.72, radius: 16, glow: true, size: 0.75 },
  units: 'mph',
  minimap: 'vehicle',
  hideFull: false,
  autoHide: true,
  mmFrame: 'bezel',
  mmAdjust: { x: 0, y: 0, w: 0, h: 0 },
  userLayouts: [],
  components: {
    status:     { x: 1.6, y: 94.4, scale: 1, opacity: 1, show: true, style: 'rings',
                  items: { health: true, armour: true, hunger: true, thirst: true, stress: true, stamina: true, oxygen: true, voice: true },
                  colors: { health: '#ff4d6d', armour: '#4da3ff', hunger: '#ffb020', thirst: '#3ec7ff', stress: '#b06bff', stamina: '#ffe14d', oxygen: '#7ff0ff', voice: '#ffffff' } },
    location:   { x: 1.6, y: 69.0, scale: 1, opacity: 1, show: true, style: 'panel', vehicleOnly: true },
    compass:    { x: 40.6, y: 1.8, scale: 1, opacity: 1, show: true, style: 'strip', vehicleOnly: false },
    speedo:     { x: 82.2, y: 69.0, scale: 1, opacity: 1, show: true, style: 'dial' },
    indicators: { x: 69.4, y: 86.6, scale: 1, opacity: 1, show: true, style: 'grid' },
    weapon:     { x: 83.8, y: 2.5, scale: 1, opacity: 1, show: true, style: 'panel' },
    info:       { x: 87.0, y: 12.0, scale: 1, opacity: 1, show: true, style: 'chips',
                  items: { job: true, cash: true, bank: true, id: true } }
  }
};
const COMP_NAMES = { status: 'Status', location: 'Street & area', compass: 'Compass', speedo: 'Speedometer', indicators: 'Vehicle lights & warnings', weapon: 'Weapon', info: 'Job & money' };
const STYLES = {
  status: [['rings', 'Rings / Tiles'], ['bars', 'Bars'], ['minimal', 'Minimal']],
  location: [['panel', 'Panel'], ['plain', 'Plain text']],
  compass: [['strip', 'Strip'], ['round', 'Round']],
  speedo: [['dial', 'Dial / Swoosh'], ['digital', 'Digital'], ['minimal', 'Minimal']],
  indicators: [['grid', 'Grid'], ['row', 'Row']],
  weapon: [['panel', 'Panel']],
  info: [['chips', 'Chips']]
};
const PRESETS = [
  ['Luxe Pink', { accent: '#ff2d95', accent2: '#ffffff' }],
  ['Ocean', { accent: '#22d3ee', accent2: '#ffffff' }],
  ['Midnight', { accent: '#8b5cf6', accent2: '#e9e3ff' }],
  ['Gold', { accent: '#f5b700', accent2: '#fff4d1' }],
  ['Lime', { accent: '#a3e635', accent2: '#ffffff' }],
  ['Mono', { accent: '#ffffff', accent2: '#ffffff' }]
];
const LAYOUTS = [
  ['Classic', 'Status under the map, dial speedo bottom right', {}],
  ['Minimal', 'Small and clean, numbers only', {
    status: { style: 'minimal', x: 1.6, y: 94.6 }, location: { style: 'plain', x: 1.6, y: 69 },
    compass: { scale: .85, x: 42, y: 1.5 }, speedo: { style: 'minimal', x: 86, y: 80 },
    indicators: { style: 'row', scale: .75, x: 80.4, y: 93 }, weapon: { scale: .9, x: 84.6, y: 2.5 },
    info: { x: 92, y: 11, items: { job: false, cash: true, bank: false, id: false } } }],
  ['Racer', 'Digital speedo in the middle, bars for status', {
    status: { style: 'bars', x: 1.6, y: 93 }, location: { x: 1.6, y: 69 },
    compass: { style: 'round', x: 91.7, y: 2 }, speedo: { style: 'digital', x: 40.1, y: 79 },
    indicators: { style: 'row', scale: .8, x: 40.7, y: 72 }, weapon: { x: 83.8, y: 16 }, info: { show: false } }],
  ['Centre bar', 'Status and street in the middle at the bottom', {
    status: { x: 37.8, y: 94.4 }, location: { x: 42, y: 88 },
    speedo: { x: 82.2, y: 69 }, indicators: { x: 69.4, y: 86.6 } }],
  ['Compact', 'Everything a bit smaller', {
    status: { scale: .85, x: 1.6, y: 95 }, location: { scale: .85, x: 1.6, y: 69.5 }, compass: { scale: .85, x: 42, y: 1.5 },
    speedo: { scale: .8, x: 85.5, y: 75 }, indicators: { scale: .8, x: 75, y: 89.5 }, weapon: { scale: .85, x: 86, y: 2.5 }, info: { scale: .85, x: 89, y: 11 } }]
];
const SWATCHES = ['#ff2d95', '#ff6fbd', '#ff3b5c', '#ff7a1a', '#f5b700', '#a3e635', '#22c55e', '#22d3ee', '#3b82f6', '#8b5cf6', '#ffffff', '#9ca3af'];

/* ---------- state ---------- */
let S = clone(DEFAULTS);       // live settings
let saved = clone(DEFAULTS);   // last saved (for cancel)
let serverDefault = null;
let locked = false;
let editing = false;
let selected = null;
let hudVisible = !IN_GAME;
const P = { health: 100, armour: 0, hunger: 100, thirst: 100, stress: 0, stamina: 100, oxygen: 100, underwater: false,
  talking: false, voiceMode: 2, radio: 0, job: 'Unemployed', grade: '', cash: 0, bank: 0, id: 1,
  heading: 0, street: '', cross: '', zone: '', weapon: null, dead: false };
const V = { in: false, speed: 0, rpm: 0, gear: 1, fuel: 100, engine: 100, lights: 0, ind: 0, belt: false, cruise: false, hand: false, door: false, odo: 0, kind: 'car' };

const merge = (base, over) => {
  if (!over || typeof over !== 'object') return base;
  for (const k of Object.keys(over)) {
    if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k] && typeof base[k] === 'object') merge(base[k], over[k]);
    else base[k] = over[k];
  }
  return base;
};
const baseDefaults = () => merge(clone(DEFAULTS), serverDefault ? clone(serverDefault) : null);

/* ---------- theme ---------- */
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
function applyTheme() {
  const r = document.documentElement.style, t = S.theme;
  r.setProperty('--accent', t.accent);
  r.setProperty('--accent2', t.accent2);
  r.setProperty('--panel', `rgba(14,10,16,${t.panel})`);
  r.setProperty('--panelSolid', `rgba(14,10,16,${Math.min(1, t.panel + 0.2)})`);
  r.setProperty('--radius', t.radius + 'px');
  document.body.classList.toggle('look-slant', S.look === 'slant');
}

/* ---------- components ---------- */
const hud = $('#hud');
const comps = {};   // id -> {el, inner, style, update()}
let k = 1;           // autoscale factor

function shell(id) {
  const el = h(`<div class="comp" data-id="${id}"><div class="tag">${COMP_NAMES[id]}</div><div class="inner"></div></div>`);
  hud.appendChild(el);
  el.addEventListener('mousedown', (e) => startDrag(e, id));
  el.addEventListener('wheel', (e) => { if (!editing) return; e.preventDefault(); const c = S.components[id]; c.scale = clamp(+(c.scale + (e.deltaY < 0 ? .05 : -.05)).toFixed(2), .4, 2.5); place(id); syncEditorField(id); }, { passive: false });
  return el;
}

/* -- status -- */
function buildStatus(c) {
  const st = c.style;
  const wrap = h(`<div class="status s-${st}"></div>`);
  const items = {};
  for (const key of STATUS_KEYS) {
    const col = c.colors[key];
    let el;
    if (st === 'rings' && S.look === 'slant') {
      el = h(`<div class="item tilew" style="--c:${col}"><div class="tile"><i class="lvl"></i><div class="ico">${svg(key)}</div></div></div>`);
    } else if (st === 'rings') {
      el = h(`<div class="item ring" style="--c:${col}"><svg class="r" viewBox="0 0 50 50"><circle cx="25" cy="25" r="21" fill="none" stroke="${hexA(col, .18)}" stroke-width="4"/><circle class="p" cx="25" cy="25" r="21" fill="none" stroke="${col}" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100"/></svg><div class="ico">${svg(key)}</div></div>`);
    } else if (st === 'bars') {
      el = h(`<div class="item bar" style="--c:${col}">${svg(key)}<div class="track"><div class="fill"></div></div><div class="num">100</div></div>`);
    } else {
      el = h(`<div class="item chip" style="--c:${col}">${svg(key)}<span class="num">100</span></div>`);
    }
    if (key === 'voice') el.appendChild(h(`<div class="badge hidden"></div>`));
    wrap.appendChild(el);
    items[key] = el;
  }
  return { node: wrap, update() {
    const vals = statusValues();
    for (const key of STATUS_KEYS) {
      const el = items[key], v = vals[key];
      const visible = c.items[key] && v.show;
      el.classList.toggle('hide', !visible);
      if (!visible) continue;
      const pct = clamp(Math.round(v.val), 0, 100);
      if (st === 'rings' && S.look === 'slant') el.style.setProperty('--v', pct + '%');
      else if (st === 'rings') el.querySelector('.p').setAttribute('stroke-dasharray', `${pct} 100`);
      else if (st === 'bars') { el.querySelector('.fill').style.width = pct + '%'; el.querySelector('.num').textContent = key === 'voice' ? ['', 'Whisper', 'Normal', 'Shout'][P.voiceMode] || '' : pct; }
      else el.querySelector('.num').textContent = key === 'voice' ? ['', 'W', 'N', 'S'][P.voiceMode] || '' : pct;
      el.classList.toggle('low', !!v.low);
      if (key === 'voice') {
        el.classList.toggle('talk', P.talking && st === 'rings');
        el.style.setProperty('--c', P.talking ? S.theme.accent : c.colors.voice);
        const b = el.querySelector('.badge');
        b.classList.toggle('hidden', !(P.radio > 0) || st !== 'rings');
        b.textContent = P.radio > 0 ? P.radio : '';
      }
    }
  } };
}
function statusValues() {
  const hf = S.hideFull && !editing;
  return {
    health: { val: P.health, show: editing || !(hf && P.health >= 100), low: P.health < 25 },
    armour: { val: P.armour, show: editing || P.armour > 0 || !S.autoHide, low: false },
    hunger: { val: P.hunger, show: editing || !(hf && P.hunger >= 95), low: P.hunger < 20 },
    thirst: { val: P.thirst, show: editing || !(hf && P.thirst >= 95), low: P.thirst < 20 },
    stress: { val: P.stress, show: editing || P.stress > 0 || !S.autoHide, low: P.stress > 80 },
    stamina: { val: P.stamina, show: editing || P.stamina < 99 || !S.autoHide, low: P.stamina < 15 },
    oxygen: { val: P.oxygen, show: editing || P.underwater || !S.autoHide, low: P.oxygen < 25 },
    voice: { val: [0, 33, 66, 100][P.voiceMode] || 66, show: true, low: false }
  };
}

/* -- speedo -- */
const arcPath = (r, a0, a1, sweep) => {
  const p = (a) => [150 + r * Math.cos(a * Math.PI / 180), 150 + r * Math.sin(a * Math.PI / 180)].map(n => n.toFixed(2));
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${x0} ${y0} A${r} ${r} 0 ${large} ${sweep} ${x1} ${y1}`;
};
const unitLabel = () => S.units === 'kmh' ? 'KM/H' : 'MPH';
const odoText = () => String(Math.floor(V.odo * (S.units === 'kmh' ? 1.609 : 1))).padStart(6, '0');
// D = smoothed values drawn on screen; P/V hold the latest numbers from the game
const D = { heading: 0, rpm: 0, speed: 0, kmh: 0 };
const spd = () => Math.round(S.units === 'kmh' ? D.kmh : D.speed);
const gearText = () => V.rev ? 'R' : ((V.gear === 0 || (V.speed < 1 && V.rpm < .25)) ? 'N' : String(V.gear));

const SW_MAIN = 'M8 172 Q 196 192 334 26 Q 186 158 8 172 Z';
const SW_LINE = 'M8 172 Q 190 175 334 26';
const SW_THIN = 'M40 150 Q 205 150 334 6 Q 200 140 40 150 Z';
function buildSwoosh() {
  const node = h(`<div class="swoosh">
    <svg viewBox="0 0 340 200">
      <defs>
        <clipPath id="swc"><path d="${SW_MAIN}"/></clipPath>
        <linearGradient id="swg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" style="stop-color:var(--accent);stop-opacity:.35"/><stop offset=".75" style="stop-color:var(--accent)"/><stop offset="1" style="stop-color:#ff3b5c"/></linearGradient>
      </defs>
      <path d="${SW_MAIN}" fill="rgba(255,255,255,.09)"/>
      <g clip-path="url(#swc)"><path class="rpm" d="${SW_LINE}" fill="none" stroke="url(#swg)" stroke-width="44" pathLength="100" stroke-dasharray="0 100"/></g>
      <path d="${SW_THIN}" style="fill:var(--accent2)" opacity=".9"/>
    </svg>
    <div class="spdrow"><div class="spd">0</div><div class="unit">MPH</div></div>
    <div class="gear">N</div>
    <div class="foot"><div class="sb fu">${svg('fuel')}<i><b></b></i></div><div class="sb en">${svg('engine')}<i><b></b></i></div><div class="odo"><span class="o">000000</span><small>MI</small></div></div>
  </div>`);
  const q = (x) => node.querySelector(x);
  return { node, update() {
    q('.rpm').setAttribute('stroke-dasharray', `${(clamp(D.rpm, 0, 1) * 100).toFixed(1)} 100`);
    q('.spd').textContent = spd();
    q('.unit').textContent = unitLabel();
    q('.gear').textContent = gearText();
    q('.fu b').style.width = clamp(V.fuel, 0, 100) + '%';
    q('.en b').style.width = clamp(V.engine, 0, 100) + '%';
    q('.fu').classList.toggle('warn', V.fuel < 15);
    q('.en').classList.toggle('warn', V.engine < 30);
    q('.o').textContent = odoText();
    q('.odo small').textContent = S.units === 'kmh' ? 'KM' : 'MI';
  } };
}
function buildSpeedo(c) {
  const st = c.style;
  if (st === 'dial' && S.look === 'slant') return buildSwoosh();
  if (st === 'dial') {
    let ticks = '';
    for (let i = 0; i <= 10; i++) {
      const a = (135 + i * 27) * Math.PI / 180;
      const x0 = 150 + 102 * Math.cos(a), y0 = 150 + 102 * Math.sin(a), x1 = 150 + 110 * Math.cos(a), y1 = 150 + 110 * Math.sin(a);
      ticks += `<line class="tick${i >= 8 ? ' red' : ''}" x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}"/>`;
      ticks += `<text class="lbl" x="${(150 + 88 * Math.cos(a)).toFixed(1)}" y="${(150 + 88 * Math.sin(a)).toFixed(1)}">${i}</text>`;
    }
    const main = arcPath(120, 135, 405, 1), fuel = arcPath(142, 125, 235, 1), eng = arcPath(142, 55, -55, 0);
    const node = h(`<div class="dial"><div class="face"></div>
      <svg viewBox="0 0 300 300">
        <defs><linearGradient id="rg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="var(--accent)" stop-opacity=".55"/><stop offset="1" stop-color="var(--accent)"/></linearGradient></defs>
        <path d="${main}" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="8" stroke-linecap="round"/>
        <path class="rpm" d="${main}" fill="none" stroke="url(#rg)" stroke-width="8" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" ${S.theme.glow ? 'style="filter:drop-shadow(0 0 5px var(--accent))"' : ''}/>
        <path d="${fuel}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="7" stroke-linecap="round"/>
        <path class="fuel" d="${fuel}" fill="none" stroke="var(--accent2)" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100"/>
        <path d="${eng}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="7" stroke-linecap="round"/>
        <path class="eng" d="${eng}" fill="none" stroke="var(--accent2)" stroke-width="7" stroke-linecap="round" pathLength="100" stroke-dasharray="100 100"/>
        ${ticks}
      </svg>
      <div class="sideico fi" style="left:44px;top:6px">${svg('fuel')}</div>
      <div class="sideico ei" style="right:44px;top:6px">${svg('engine')}</div>
      <div class="center"><div class="gear">1</div><div class="spd">0</div><div class="unit">MPH</div></div>
      <div class="odo"><span class="o">000000</span><small>MI</small></div></div>`);
    const q = (s) => node.querySelector(s);
    return { node, update() {
      q('.rpm').setAttribute('stroke-dasharray', `${(clamp(D.rpm, 0, 1) * 100).toFixed(1)} 100`);
      q('.fuel').setAttribute('stroke-dasharray', `${clamp(V.fuel, 0, 100).toFixed(0)} 100`);
      q('.fuel').setAttribute('stroke', V.fuel < 15 ? '#ff3b5c' : 'var(--accent2)');
      q('.eng').setAttribute('stroke-dasharray', `${clamp(V.engine, 0, 100).toFixed(0)} 100`);
      q('.eng').setAttribute('stroke', V.engine < 30 ? '#ff3b5c' : 'var(--accent2)');
      q('.fi').classList.toggle('warn', V.fuel < 15);
      q('.ei').classList.toggle('warn', V.engine < 30);
      q('.gear').textContent = gearText();
      q('.spd').textContent = spd();
      q('.unit').textContent = unitLabel();
      q('.o').textContent = odoText();
      q('.odo small').textContent = S.units === 'kmh' ? 'KM' : 'MI';
    } };
  }
  if (st === 'digital') {
    const node = h(`<div class="digital panel"><div class="row"><div class="gear">1</div><div class="spd"></div><div class="unit">MPH</div></div>
      <div class="segs">${'<i></i>'.repeat(32)}</div>
      <div class="foot"><div class="mini fu">${svg('fuel')}<span>100%</span></div><div class="mini en">${svg('engine')}<span>100%</span></div><div class="odo"><span class="o">000000</span><small>MI</small></div></div></div>`);
    const segs = [...node.querySelectorAll('.segs i')];
    segs.forEach((s, i) => { if (i >= 26) s.classList.add('red'); });
    const q = (s) => node.querySelector(s);
    return { node, update() {
      const s = String(spd()).padStart(3, '0');
      const lead = s.match(/^0*/)[0].length;
      const ghost = Math.min(lead, 2);
      q('.spd').innerHTML = `<span class="ghost">${s.slice(0, ghost)}</span>${s.slice(ghost)}`;
      const on = Math.round(clamp(D.rpm, 0, 1) * segs.length);
      segs.forEach((el, i) => el.classList.toggle('on', i < on));
      q('.gear').textContent = gearText();
      q('.unit').textContent = unitLabel();
      q('.fu span').textContent = Math.round(V.fuel) + '%';
      q('.en span').textContent = Math.round(V.engine) + '%';
      q('.fu').classList.toggle('warn', V.fuel < 15);
      q('.en').classList.toggle('warn', V.engine < 30);
      q('.o').textContent = odoText();
      q('.odo small').textContent = S.units === 'kmh' ? 'KM' : 'MI';
    } };
  }
  const node = h(`<div class="minimal"><div class="spd">0</div><div class="meta"><span class="g">1</span><span class="u">MPH</span>${svg('fuel', 'fi')}</div><div class="fbar"><i></i></div></div>`);
  node.querySelector('.fi').style.cssText = 'width:15px;height:15px;fill:currentColor';
  const q = (s) => node.querySelector(s);
  return { node, update() {
    q('.spd').textContent = spd();
    q('.g').textContent = gearText();
    q('.u').textContent = unitLabel();
    q('.fbar i').style.width = clamp(V.fuel, 0, 100) + '%';
    q('.fbar i').style.background = V.fuel < 15 ? '#ff3b5c' : '';
  } };
}

/* -- indicators -- */
function buildIndicators(c) {
  const keys = ['left', 'hazard', 'right', 'belt', 'lights', 'engine', 'cruise', 'hand'];
  const node = h(`<div class="inds panel"></div>`);
  if (c.style === 'row') node.style.gridTemplateColumns = 'repeat(8,46px)';
  const els = {};
  for (const key of keys) { els[key] = h(`<div class="ind ${key}">${svg(key)}</div>`); node.appendChild(els[key]); }
  els.left.classList.add('blink'); els.right.classList.add('blink'); els.hazard.classList.add('blink');
  return { node, update() {
    const haz = V.ind === 3;
    els.left.classList.toggle('on', V.ind === 1);
    els.right.classList.toggle('on', V.ind === 2);
    els.hazard.classList.toggle('on', haz);
    els.belt.classList.toggle('on', V.belt);
    els.belt.classList.toggle('bad', !V.belt && V.kind === 'car');
    els.lights.classList.toggle('on', V.lights > 0);
    els.lights.classList.toggle('amber', V.lights === 2);
    els.engine.classList.toggle('bad', V.engine < 30);
    els.engine.classList.toggle('amber', V.engine >= 30 && V.engine < 60);
    els.cruise.classList.toggle('on', V.cruise);
    els.hand.classList.toggle('bad', V.hand);
  } };
}

/* -- compass -- */
const CARD = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
const hdg = () => ((D.heading % 360) + 360) % 360;
const cardinal = (hd) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(((hd % 360) + 360) % 360 / 45) % 8];
function buildCompass(c) {
  if (c.style === 'round') {
    let marks = '';
    for (let a = 0; a < 360; a += 30) {
      const lab = CARD[a] && a % 90 === 0 ? CARD[a] : '·';
      marks += `<b class="${a === 0 ? 'n' : ''}" style="transform:translate(-50%,-50%) rotate(${a}deg) translateY(-48px) rotate(${-a}deg)">${lab}</b>`;
    }
    const node = h(`<div class="cround panel"><div class="ptr"></div><div class="dialr">${marks}</div><div class="mid"><div><span class="d">0</span>°<small class="c">N</small></div></div></div>`);
    const q = (s) => node.querySelector(s);
    return { node, update() {
      q('.dialr').style.transform = `rotate(${(-D.heading).toFixed(2)}deg)`;
      node.querySelectorAll('.dialr b').forEach((b, i) => { b.style.transform = `translate(-50%,-50%) rotate(${i * 30}deg) translateY(-48px) rotate(${(-(i * 30) + D.heading).toFixed(2)}deg)`; });
      q('.d').textContent = Math.round(hdg()) % 360;
      q('.c').textContent = cardinal(hdg());
    } };
  }
  const PPD = 2.6, W = 360;
  let tape = '';
  for (let a = -180; a <= 540; a += 5) {
    const n = ((a % 360) + 360) % 360;
    const card = CARD[n];
    const big = a % 15 === 0;
    tape += `<div class="t${big ? ' big' : ''}${card ? ' card' : ''}${n === 0 ? ' north' : ''}" style="left:${((a + 180) * PPD).toFixed(1)}px">${card ? `<b>${card}</b>` : (big && a % 45 !== 0 ? `<b>${n}</b>` : '')}</div>`;
  }
  const node = h(`<div class="cstrip panel"><div class="tape">${tape}</div><div class="fade"></div><div class="ptr"></div><div class="chead">0°</div></div>`);
  const q = (s) => node.querySelector(s);
  return { node, update() {
    q('.tape').style.transform = `translate3d(${(-(hdg() + 180) * PPD + W / 2 - 1).toFixed(2)}px,0,0)`;
    q('.chead').textContent = `${Math.round(hdg()) % 360}° ${cardinal(hdg())}`;
  } };
}

/* -- location -- */
function buildLocation(c) {
  const node = h(`<div class="loc panel ${c.style === 'plain' ? 'plain' : ''}"><div class="pin">${svg('pin')}</div><div class="dir">N</div><div style="min-width:0"><div class="st"></div><div class="zn"></div></div></div>`);
  const q = (s) => node.querySelector(s);
  return { node, update() {
    q('.dir').textContent = cardinal(P.heading);
    q('.st').textContent = P.street || 'Unknown road';
    q('.zn').textContent = [P.cross, P.zone].filter(Boolean).join(' · ');
  } };
}

/* -- weapon -- */
function buildWeapon() {
  const node = h(`<div class="wpn panel"><div class="wi">${svg('gun')}</div><div style="flex:1;min-width:0"><div class="nm"></div><div class="am"><b class="cl">0</b> / <span class="tt">0</span></div><div class="ab"><i></i></div></div></div>`);
  const q = (s) => node.querySelector(s);
  return { node, update() {
    const w = P.weapon || (editing ? { name: 'Pistol', clip: 12, total: 48, max: 12 } : null);
    if (!w) return;
    q('.nm').textContent = w.name;
    q('.cl').textContent = w.clip;
    q('.tt').textContent = w.total;
    q('.ab i').style.width = (w.max > 0 ? clamp(w.clip / w.max * 100, 0, 100) : 0) + '%';
  } };
}

/* -- info -- */
const money = (n) => '$' + Math.round(n).toLocaleString('en-GB');
function buildInfo(c) {
  const node = h(`<div class="info">
    <div class="chip job" style="--c:var(--accent)">${svg('job')}<span><b class="j"></b> <span class="gr"></span></span></div>
    <div class="chip cash" style="--c:#4ade80">${svg('cash')}<span class="v"></span></div>
    <div class="chip bank" style="--c:#60a5fa">${svg('bank')}<span class="v"></span></div>
    <div class="chip id" style="--c:var(--accent2)">${svg('id')}<span>ID <span class="v"></span></span></div></div>`);
  const q = (s) => node.querySelector(s);
  return { node, update() {
    for (const key of ['job', 'cash', 'bank', 'id']) q('.' + key).classList.toggle('hidden', !c.items[key]);
    q('.j').textContent = P.job;
    q('.gr').textContent = P.grade ? '· ' + P.grade : '';
    q('.cash .v').textContent = money(P.cash);
    q('.bank .v').textContent = money(P.bank);
    q('.id .v').textContent = P.id;
  } };
}

const BUILDERS = { status: buildStatus, location: buildLocation, compass: buildCompass, speedo: buildSpeedo, indicators: buildIndicators, weapon: buildWeapon, info: buildInfo };

function build(id) {
  const c = S.components[id];
  if (!comps[id]) comps[id] = { el: shell(id) };
  const comp = comps[id];
  const inner = comp.el.querySelector('.inner');
  inner.innerHTML = '';
  const b = BUILDERS[id](c);
  inner.appendChild(b.node);
  comp.update = b.update;
  comp.key = c.style + JSON.stringify(c.colors || '') + S.theme.glow + S.look;
  place(id);
  comp.update();
  requestAnimationFrame(() => fitOnScreen(id));
}
function fitOnScreen(id) {
  const c = S.components[id], el = comps[id] && comps[id].el;
  if (!el || el.classList.contains('gone') && !editing) return;
  const r = el.querySelector('.inner').firstElementChild.getBoundingClientRect();
  if (!r.width) return;
  const W = window.innerWidth, H = window.innerHeight, m = 8;
  let x = c.x / 100 * W, y = c.y / 100 * H;
  if (x + r.width > W - m) x = W - m - r.width;
  if (y + r.height > H - m) y = H - m - r.height;
  x = Math.max(m, x); y = Math.max(m, y);
  const nx = +(x / W * 100).toFixed(2), ny = +(y / H * 100).toFixed(2);
  if (nx !== c.x || ny !== c.y) { c.x = nx; c.y = ny; place(id); }
}
function buildAll() { applyTheme(); for (const id of Object.keys(S.components)) build(id); refresh(); }
function rebuildIfNeeded(id) { const c = S.components[id]; if (comps[id].key !== c.style + JSON.stringify(c.colors || '') + S.theme.glow + S.look) build(id); }

function place(id) {
  const c = S.components[id], comp = comps[id];
  comp.el.style.left = c.x + '%';
  comp.el.style.top = c.y + '%';
  const sc = c.scale * k * (S.theme.size || 1);
  const inner = comp.el.querySelector('.inner');
  inner.style.transform = `scale(${sc.toFixed(3)})`;
  const child = inner.firstElementChild;
  if (child) { comp.el.style.width = (child.offsetWidth * sc) + 'px'; comp.el.style.height = (child.offsetHeight * sc) + 'px'; }
  comp.el.querySelector('.inner').style.opacity = c.opacity;
}
// change the overall size while keeping right/bottom parts the same distance from the edge
function rescale(oldSize, newSize) {
  const W = window.innerWidth, H = window.innerHeight, f = newSize / oldSize;
  for (const id in comps) {
    const c = S.components[id];
    const r = comps[id].el.querySelector('.inner').firstElementChild.getBoundingClientRect();
    if (!r.width) continue;
    let x = c.x / 100 * W, y = c.y / 100 * H;
    const cx = x + r.width / 2;
    if (Math.abs(cx - W / 2) < W * 0.12) x = cx - r.width * f / 2;
    else if (cx > W / 2) x = W - (W - (x + r.width)) - r.width * f;
    if (y + r.height / 2 > H / 2) y = H - (H - (y + r.height)) - r.height * f;
    c.x = +(Math.max(0, x) / W * 100).toFixed(2); c.y = +(Math.max(0, y) / H * 100).toFixed(2);
  }
  S.theme.size = newSize;
  for (const id in comps) place(id);
}
// layouts are written for size 1: build at 1, then shrink to the chosen size
function buildAt(size) {
  S.theme.size = 1; buildAll(); rescale(1, size); refresh();
}
function autoscale() { k = window.innerHeight / 1080; for (const id in comps) place(id); }
window.addEventListener('resize', autoscale);

function visibleNow(id) {
  if (!S.components[id].show) return false;
  if (editing) return true;
  if (P.dead) return id === 'status';
  if (id === 'speedo' || id === 'indicators') return V.in;
  if (S.components[id].vehicleOnly && !V.in) return false;
  if (id === 'weapon') return !!P.weapon;
  return true;
}
function refresh() {
  hud.classList.toggle('off', !hudVisible && !editing);
  renderMM();
  for (const id in comps) {
    const vis = visibleNow(id);
    comps[id].el.classList.toggle('gone', !vis);
    if (vis || editing) comps[id].update();
  }
}

/* ---------- smooth motion ---------- */
let lastT = performance.now();
function tick(now) {
  const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  // heading: follow the shortest way round, keep D.heading continuous so the round compass never spins
  let dh = ((P.heading - D.heading) % 360 + 540) % 360 - 180;
  const kH = 1 - Math.exp(-dt * 14), kR = 1 - Math.exp(-dt * 12), kS = 1 - Math.exp(-dt * 10);
  const targetKmh = V.kmh ?? V.speed * 1.609;
  let moved = false;
  if (Math.abs(dh) > 0.02) { D.heading += dh * kH; moved = true; }
  if (Math.abs(V.rpm - D.rpm) > 0.002) { D.rpm += (V.rpm - D.rpm) * kR; moved = true; }
  if (Math.abs(V.speed - D.speed) > 0.05) { D.speed += (V.speed - D.speed) * kS; moved = true; }
  if (Math.abs(targetKmh - D.kmh) > 0.05) { D.kmh += (targetKmh - D.kmh) * kS; moved = true; }
  if (moved && (hudVisible || editing)) {
    for (const id of ['compass', 'speedo']) if (comps[id] && visibleNow(id)) comps[id].update();
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* ---------- minimap frame ---------- */
const MM = { show: false, x: 0, y: 0.8, w: 0.14, h: 0.176 };
const mm = h('<div id="mm"><div class="cut"><div class="hole"></div><div class="mmring"></div><div class="mmtick t1"></div><div class="mmtick t2"></div></div></div>');
document.body.insertBefore(mm, hud);
const mmSlant = h('<div id="mms"></div>');
document.body.insertBefore(mmSlant, hud);
let mmKey = '';
function renderMM() {
  const W = window.innerWidth, H = window.innerHeight, p = Math.round(7 * k);
  const on = S.mmFrame !== 'off' && (MM.show || (!IN_GAME)) && (hudVisible || editing);
  const slant = S.look === 'slant';
  mm.className = on && !slant ? 'on ' + S.mmFrame : '';
  mmSlant.style.display = on && slant ? 'block' : 'none';
  if (!on) return;
  if (slant) {
    const a = S.mmAdjust || { x: 0, y: 0, w: 0, h: 0 };
    const L = (MM.x + a.x / 100) * W - p, T = (MM.y + a.y / 100) * H - p;
    const Wp = Math.round((MM.w + a.w / 100) * W + p * 2), Hp = Math.round((MM.h + a.h / 100) * H + p * 2);
    const key = [L, T, Wp, Hp, p, S.mmFrame, S.theme.glow].join(',');
    mmSlant.style.left = L + 'px'; mmSlant.style.top = T + 'px';
    if (key === mmKey) return;
    mmKey = key;
    const c = Math.round(26 * k), co = Math.round(p * 1.4), sl = Math.round(10 * k);
    const inner = `M${p + c} ${p} H${Wp - p} V${Hp - p - c} L${Wp - p - c} ${Hp - p} H${p} V${p + c} Z`;
    const outer = `M${co} 0 H${Wp} V${Hp - co} L${Wp - co} ${Hp} H0 V${co} Z`;
    const glow = S.theme.glow ? 'filter:drop-shadow(0 0 6px var(--accent))' : '';
    mmSlant.innerHTML = `<svg width="${Wp}" height="${Hp}" style="overflow:visible">
      ${S.mmFrame === 'bezel' ? `<path d="${outer} ${inner}" fill-rule="evenodd" fill="rgba(14,10,16,.97)"/>` : ''}
      <path d="${inner}" fill="none" style="stroke:var(--accent);${glow}" stroke-width="2"/>
      <path d="M${p - 2} ${p + c + sl + 6} L${p + c + sl + 6} ${p - 2}" style="stroke:var(--accent);${glow}" stroke-width="${Math.max(3, Math.round(4 * k))}" stroke-linecap="square"/>
      <path d="M${Wp - p + 2} ${Hp - p - c - sl - 6} L${Wp - p - c - sl - 6} ${Hp - p + 2}" style="stroke:var(--accent2)" stroke-width="${Math.max(2, Math.round(3 * k))}" opacity=".8"/>
      <path d="M${p + c + 14} ${p - 4} h${Math.round(46 * k)}" style="stroke:var(--accent)" stroke-width="${Math.max(3, Math.round(4 * k))}"/>
    </svg>`;
    return;
  }
  const a = S.mmAdjust || { x: 0, y: 0, w: 0, h: 0 };
  mm.style.left = ((MM.x + a.x / 100) * W - p) + 'px';
  mm.style.top = ((MM.y + a.y / 100) * H - p) + 'px';
  mm.style.width = ((MM.w + a.w / 100) * W + p * 2) + 'px';
  mm.style.height = ((MM.h + a.h / 100) * H + p * 2) + 'px';
  mm.style.setProperty('--p', p + 'px');
  mm.style.setProperty('--r', Math.round(Math.max(4, S.theme.radius) * k) + 'px');
}
window.addEventListener('resize', renderMM);

/* ---------- drag ---------- */
let drag = null;
const guideV = h('<div id="guideV"></div>'), guideH = h('<div id="guideH"></div>');
document.body.append(guideV, guideH);
function startDrag(e, id) {
  if (!editing || e.button !== 0) return;
  e.preventDefault();
  select(id);
  const el = comps[id].el, r = el.getBoundingClientRect();
  drag = { id, dx: e.clientX - r.left, dy: e.clientY - r.top, w: r.width, h: r.height };
  el.classList.add('dragging');
}
window.addEventListener('mousemove', (e) => {
  if (!drag) return;
  const W = window.innerWidth, H = window.innerHeight;
  let x = clamp(e.clientX - drag.dx, 0, W - 20), y = clamp(e.clientY - drag.dy, 0, H - 20);
  const cx = x + drag.w / 2, cy = y + drag.h / 2;
  const snapX = Math.abs(cx - W / 2) < 8, snapY = Math.abs(cy - H / 2) < 8;
  if (snapX) x = W / 2 - drag.w / 2;
  if (snapY) y = H / 2 - drag.h / 2;
  guideV.style.display = snapX ? 'block' : 'none';
  guideH.style.display = snapY ? 'block' : 'none';
  const c = S.components[drag.id];
  c.x = +(x / W * 100).toFixed(2); c.y = +(y / H * 100).toFixed(2);
  place(drag.id);
});
window.addEventListener('mouseup', () => {
  if (!drag) return;
  comps[drag.id].el.classList.remove('dragging');
  guideV.style.display = guideH.style.display = 'none';
  drag = null;
});

/* ---------- editor ---------- */
const ed = $('#editor');
const showTab = h('<button class="btn pri showtab hidden">Show settings</button>');
document.body.appendChild(showTab);
showTab.addEventListener('click', () => { showTab.classList.add('hidden'); ed.classList.remove('hidden'); });
function toast(msg) { const t = h(`<div class="toast">${msg}</div>`); document.body.appendChild(t); setTimeout(() => { t.style.opacity = 0; setTimeout(() => t.remove(), 300); }, 1600); }
const seg = (opts, cur, attr) => `<div class="seg" data-k="${attr}">${opts.map(([v, l]) => `<button data-v="${v}" class="${v === cur ? 'on' : ''}">${l}</button>`).join('')}</div>`;
const sw = (on, attr) => `<div class="sw ${on ? 'on' : ''}" data-k="${attr}"></div>`;
const swatches = (cur, attr) => `<div class="swatches" data-k="${attr}">${SWATCHES.map(c => `<b data-v="${c}" style="background:${c}" class="${c.toLowerCase() === (cur || '').toLowerCase() ? 'on' : ''}"></b>`).join('')}<input class="hex" data-k="${attr}" value="${cur}" maxlength="7"></div>`;
const range = (val, min, max, step, attr, fmt) => `<div class="rowf"><input type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-k="${attr}"><span class="val" data-for="${attr}">${fmt(val)}</span></div>`;
const pct = (v) => Math.round(v * 100) + '%';

function applyLayout(layout) {
  const size = S.theme.size || 0.75;
  S.components = merge(clone(baseDefaults().components), clone(layout));
  buildAt(size); renderEditor();
}
const esc = (t) => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function renderEditor() {
  const t = S.theme;
  let html = `<div class="ed-head"><h1><i></i>Luxe HUD</h1><p>Drag anything on screen to move it. Scroll over it to resize. Click it to jump to its settings.</p>
    <div class="ed-tools"><button class="btn sm" data-act="side">Move panel to other side</button><button class="btn sm" data-act="reset">Reset layout</button><button class="btn sm" data-act="mini">Hide panel</button></div></div><div class="ed-body">`;
  html += `<details class="sec" open><summary>Layouts</summary><div class="bd">
    <div class="layouts">${LAYOUTS.map(([n, d], i) => `<button data-layout="${i}"><b>${n}</b><span>${d}</span></button>`).join('')}</div>
    <div class="fld"><label>Your layouts</label>
      ${(S.userLayouts || []).map((u, i) => `<div class="rowf ulay"><span>${esc(u.name)}</span><div><button class="btn sm" data-uload="${i}">Use</button> <button class="btn sm" data-udel="${i}">Delete</button></div></div>`).join('') || '<p class="note">None saved yet.</p>'}
      <div class="rowf"><input class="hex lname" maxlength="24" placeholder="Name this layout"><button class="btn sm pri" data-act="usave">Save current</button></div>
    </div><p class="note">Layouts change positions, sizes and styles. Your colours stay the same.</p></div></details>`;
  html += `<details class="sec"><summary>Colours</summary><div class="bd">
    <div class="fld"><label>Look</label>${seg([['slant', 'Luxe'], ['classic', 'Classic']], S.look, 'look')}</div>
    <div class="fld"><label>Presets</label><div class="presets">${PRESETS.map(([n, p], i) => `<button data-preset="${i}"><i style="background:${p.accent}"></i>${n}</button>`).join('')}</div></div>
    <div class="fld"><label>Main colour</label>${swatches(t.accent, 'theme.accent')}</div>
    <div class="fld"><label>Second colour (needle, gear, fuel bars)</label>${swatches(t.accent2, 'theme.accent2')}</div>
    <div class="fld"><label>Panel darkness</label>${range(t.panel, 0, 1, .02, 'theme.panel', pct)}</div>
    <div class="fld"><label>Corner roundness</label>${range(t.radius, 0, 28, 1, 'theme.radius', v => v + 'px')}</div>
    <div class="rowf"><label>Glow effects</label>${sw(t.glow, 'theme.glow')}</div></div></details>`;
  html += `<details class="sec"><summary>General</summary><div class="bd">
    <div class="fld"><label>HUD size</label>${range(t.size || 1, .4, 1.4, .05, 'theme.size', pct)}</div>
    <div class="fld"><label>Speed units</label>${seg([['mph', 'MPH'], ['kmh', 'KM/H']], S.units, 'units')}</div>
    <div class="fld"><label>Minimap</label>${seg([['vehicle', 'In vehicles'], ['always', 'Always'], ['never', 'Never']], S.minimap, 'minimap')}</div>
    <div class="fld"><label>Minimap frame</label>${seg([['bezel', 'Rounded frame'], ['outline', 'Outline only'], ['off', 'Off']], S.mmFrame, 'mmFrame')}</div>
    <div class="fld"><label>Fit the frame to the map (move or stretch until it lines up)</label>
      <div class="mmfit">
        <span>Left / right</span>${range(S.mmAdjust.x, -5, 5, .1, 'mmAdjust.x', v => (+v).toFixed(1))}
        <span>Up / down</span>${range(S.mmAdjust.y, -5, 5, .1, 'mmAdjust.y', v => (+v).toFixed(1))}
        <span>Width</span>${range(S.mmAdjust.w, -5, 5, .1, 'mmAdjust.w', v => (+v).toFixed(1))}
        <span>Height</span>${range(S.mmAdjust.h, -5, 5, .1, 'mmAdjust.h', v => (+v).toFixed(1))}
      </div><button class="btn sm" data-act="mmreset">Reset fit</button></div>
    <div class="rowf"><label>Hide things not in use (armour at 0, stress, stamina, oxygen)</label>${sw(S.autoHide, 'autoHide')}</div>
    <div class="rowf"><label>Hide full health, food and water</label>${sw(S.hideFull, 'hideFull')}</div></div></details>`;
  for (const id of Object.keys(S.components)) {
    const c = S.components[id], p = `components.${id}`;
    html += `<details class="sec" data-sec="${id}"><summary>${COMP_NAMES[id]}</summary><div class="bd">
      <div class="rowf"><label>Show</label>${sw(c.show, p + '.show')}</div>
      ${'vehicleOnly' in c ? `<div class="rowf"><label>Only in vehicles</label>${sw(c.vehicleOnly, p + '.vehicleOnly')}</div>` : ''}
      ${STYLES[id].length > 1 ? `<div class="fld"><label>Style</label>${seg(STYLES[id], c.style, p + '.style')}</div>` : ''}
      <div class="fld"><label>Size</label>${range(c.scale, .4, 2.5, .05, p + '.scale', pct)}</div>
      <div class="fld"><label>Opacity</label>${range(c.opacity, .2, 1, .05, p + '.opacity', pct)}</div>`;
    if (id === 'status') {
      for (const key of STATUS_KEYS) html += `<div class="fld"><div class="rowf"><label>${STATUS_NAMES[key]}</label>${sw(c.items[key], `${p}.items.${key}`)}</div>${swatches(c.colors[key], `${p}.colors.${key}`)}</div>`;
    }
    if (id === 'info') for (const key of ['job', 'cash', 'bank', 'id']) html += `<div class="rowf"><label>${{ job: 'Job', cash: 'Cash', bank: 'Bank', id: 'Server ID' }[key]}</label>${sw(c.items[key], `${p}.items.${key}`)}</div>`;
    html += `</div></details>`;
  }
  html += `<details class="sec"><summary>Share layout</summary><div class="bd"><p class="note">Copy this code to share your layout, or paste someone else's and press Import.</p>
    <textarea class="json" spellcheck="false"></textarea><div class="ed-tools"><button class="btn sm" data-act="export">Show my code</button><button class="btn sm" data-act="import">Import</button></div></div></details>`;
  html += `</div><div class="ed-foot"><button class="btn" data-act="cancel">Cancel</button><button class="btn pri" data-act="save">Save</button></div>`;
  ed.innerHTML = html;
  if (selected) markSelected(selected);
}

const getPath = (path) => path.split('.').reduce((o, k2) => o && o[k2], S);
function setPath(path, val) {
  if (path === 'theme.size') { rescale(S.theme.size || 1, val); refresh(); return; }
  const ks = path.split('.'); let o = S;
  for (let i = 0; i < ks.length - 1; i++) o = o[ks[i]];
  o[ks[ks.length - 1]] = val;
  afterChange(path);
}
function afterChange(path) {
  applyTheme();
  if (path.startsWith('components.')) {
    const id = path.split('.')[1];
    if (/\.(style|colors)/.test(path)) build(id); else { place(id); if (/\.scale$/.test(path)) fitOnScreen(id); }
  } else if (path === 'theme.glow' || path === 'theme.accent') {
    for (const id in comps) rebuildIfNeeded(id);
  }
  if (path === 'look') { buildAll(); renderMM(); }
  if (path === 'minimap') post('minimap', { mode: S.minimap });
  if (path === 'theme.radius' || path === 'mmFrame' || path.startsWith('mmAdjust')) renderMM();
  refresh();
}
function syncEditorField(id) {
  const inp = ed.querySelector(`input[data-k="components.${id}.scale"]`);
  if (inp) { inp.value = S.components[id].scale; ed.querySelector(`[data-for="components.${id}.scale"]`).textContent = pct(S.components[id].scale); }
}

ed.addEventListener('click', (e) => {
  const b = e.target.closest('button,.sw,.swatches b');
  if (!b) return;
  if (b.dataset.preset !== undefined) {
    const p = PRESETS[+b.dataset.preset][1];
    S.theme.accent = p.accent; S.theme.accent2 = p.accent2;
    applyTheme(); for (const id in comps) rebuildIfNeeded(id); refresh(); renderEditor(); return;
  }
  if (b.dataset.layout !== undefined) { applyLayout(LAYOUTS[+b.dataset.layout][2]); toast(LAYOUTS[+b.dataset.layout][0] + ' layout'); return; }
  if (b.dataset.uload !== undefined) { const u = S.userLayouts[+b.dataset.uload]; if (u) { S.components = merge(clone(baseDefaults().components), clone(u.components)); const ns = S.theme.size; S.theme.size = u.size || ns; buildAll(); if (S.theme.size !== ns) rescale(S.theme.size, ns); renderEditor(); toast(u.name); } return; }
  if (b.dataset.udel !== undefined) { S.userLayouts.splice(+b.dataset.udel, 1); renderEditor(); return; }
  if (b.classList.contains('sw')) { const on = !b.classList.contains('on'); b.classList.toggle('on', on); setPath(b.dataset.k, on); return; }
  if (b.parentElement.classList.contains('seg')) {
    const key = b.parentElement.dataset.k;
    b.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
    setPath(key, b.dataset.v); return;
  }
  if (b.parentElement.classList.contains('swatches')) {
    const key = b.parentElement.dataset.k;
    b.parentElement.querySelectorAll('b').forEach(x => x.classList.toggle('on', x === b));
    b.parentElement.querySelector('.hex').value = b.dataset.v;
    setPath(key, b.dataset.v); return;
  }
  const act = b.dataset.act;
  if (act === 'save') save();
  else if (act === 'cancel') closeEditor(false);
  else if (act === 'side') ed.classList.toggle('left');
  else if (act === 'mmreset') { S.mmAdjust = clone(DEFAULTS.mmAdjust); renderMM(); renderEditor(); ed.querySelectorAll('details.sec')[2].open = true; }
  else if (act === 'usave') {
    const name = ed.querySelector('.lname').value.trim() || 'Layout ' + ((S.userLayouts || []).length + 1);
    S.userLayouts = S.userLayouts || [];
    if (S.userLayouts.length >= 10) { toast('You can keep up to 10 layouts'); return; }
    S.userLayouts.push({ name, size: S.theme.size, components: clone(S.components) });
    renderEditor(); toast('Saved "' + name + '" - press Save to keep it');
  }
  else if (act === 'mini') { ed.classList.add('hidden'); showTab.classList.remove('hidden'); }
  else if (act === 'reset') { applyLayout({}); toast('Layout reset'); }
  else if (act === 'export') { const ta = ed.querySelector('textarea.json'); ta.value = JSON.stringify(S); ta.select(); }
  else if (act === 'import') {
    const raw = ed.querySelector('textarea.json').value.trim();
    try {
      const data = raw.startsWith('{') ? JSON.parse(raw) : JSON.parse(decodeURIComponent(escape(atob(raw))));
      S = merge(baseDefaults(), data); buildAll(); renderEditor(); toast('Layout imported');
    } catch (err) { toast('That code is not valid'); }
  }
});
ed.addEventListener('input', (e) => {
  const t = e.target, key = t.dataset.k;
  if (!key) return;
  if (t.type === 'range') {
    const v = +t.value; const lab = ed.querySelector(`[data-for="${key}"]`);
    if (lab) lab.textContent = key === 'theme.radius' ? v + 'px' : key.startsWith('mmAdjust') ? v.toFixed(1) : pct(v);
    setPath(key, v);
  } else if (t.classList.contains('hex') && !t.classList.contains('lname')) {
    if (/^#[0-9a-fA-F]{6}$/.test(t.value)) setPath(key, t.value.toLowerCase());
  }
});
ed.addEventListener('toggle', (e) => { const s = e.target.closest('[data-sec]'); if (s && s.open) select(s.dataset.sec, false); }, true);

function select(id, scroll = true) {
  selected = id;
  for (const cid in comps) comps[cid].el.classList.toggle('sel', cid === id);
  markSelected(id, scroll);
}
function markSelected(id, scroll) {
  ed.querySelectorAll('[data-sec]').forEach(s => s.classList.toggle('sel', s.dataset.sec === id));
  const sec = ed.querySelector(`[data-sec="${id}"]`);
  if (sec && scroll) { sec.open = true; sec.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
}

function openEditor() {
  if (locked) { toast('The HUD layout is locked on this server'); post('close'); return; }
  editing = true; saved = clone(S);
  document.body.classList.add('edit');
  ed.classList.remove('hidden');
  renderEditor(); refresh();
}
function closeEditor(keep) {
  if (!keep) { S = clone(saved); buildAll(); post('minimap', { mode: S.minimap }); }
  editing = false; selected = null;
  document.body.classList.remove('edit');
  ed.classList.add('hidden'); showTab.classList.add('hidden');
  for (const id in comps) comps[id].el.classList.remove('sel');
  refresh();
  post('close');
}
function save() {
  saved = clone(S);
  post('save', { settings: S });
  toast('HUD saved');
  closeEditor(true);
}
window.addEventListener('keydown', (e) => { if (editing && e.key === 'Escape') closeEditor(false); });

/* ---------- promo controls (used by luxe_promo, never saved) ---------- */
let promoBackup = null;
function promoEditor(on) {
  editing = !!on;
  document.body.classList.toggle('edit', editing);
  ed.classList.toggle('hidden', !editing);
  if (editing) renderEditor(); else for (const id in comps) comps[id].el.classList.remove('sel');
  refresh();
}
function promo(cmd, a) {
  switch (cmd) {
    case 'begin': promoBackup = clone(S); break;
    case 'end':
      if (promoBackup) { S = promoBackup; promoBackup = null; }
      if (editing) promoEditor(false);
      buildAll(); mmKey = ''; renderMM(); break;
    case 'preset': {
      const p = PRESETS[a] && PRESETS[a][1]; if (!p) break;
      S.theme.accent = p.accent; S.theme.accent2 = p.accent2;
      applyTheme(); for (const id in comps) rebuildIfNeeded(id); refresh();
      if (editing) renderEditor(); break;
    }
    case 'look': S.look = a; buildAll(); mmKey = ''; renderMM(); if (editing) renderEditor(); break;
    case 'layout': if (LAYOUTS[a]) { applyLayout(LAYOUTS[a][2]); if (!editing) ed.classList.add('hidden'); } break;
    case 'style': if (S.components[a.id]) { S.components[a.id].style = a.style; build(a.id); refresh(); if (editing) renderEditor(); } break;
    case 'show': if (S.components[a.id]) { S.components[a.id].show = !!a.on; refresh(); } break;
    case 'editor': promoEditor(a); break;
    case 'select': if (editing) select(a); break;
    case 'move': {
      const c = S.components[a.id]; if (!c) break;
      if (!c._home) c._home = { x: c.x, y: c.y };
      if (a.home) { a.x = c._home.x; a.y = c._home.y; }
      const x0 = c.x, y0 = c.y, t0 = performance.now(), ms = a.ms || 800;
      const ease = (t) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const step = (now) => {
        const t = Math.min(1, (now - t0) / ms), e = ease(t);
        c.x = x0 + (a.x - x0) * e; c.y = y0 + (a.y - y0) * e; place(a.id);
        if (t < 1) requestAnimationFrame(step); else if (a.home) delete c._home;
      };
      requestAnimationFrame(step); break;
    }
  }
}

/* ---------- messages from game ---------- */
window.addEventListener('message', (e) => {
  const m = e.data || {};
  switch (m.t) {
    case 'init':
      serverDefault = m.serverDefault || null;
      locked = !!m.locked;
      S = merge(baseDefaults(), m.settings || null);
      { const a = S.mmAdjust; if (a && a.x === 0 && a.y === 0 && a.w === 0 && a.h === 1.9) a.h = 0; } // old default from before the square mask
      if (m.units && !(m.settings && m.settings.units)) S.units = m.units;
      {
        const target = (m.settings && m.settings.theme && m.settings.theme.size) || (serverDefault && serverDefault.theme && serverDefault.theme.size) || DEFAULTS.theme.size;
        const hasSize = m.settings && m.settings.theme && m.settings.theme.size;
        if (hasSize) buildAll(); else buildAt(target);
      }
      post('minimap', { mode: S.minimap });
      break;
    case 'p': { const first = P._got !== true; Object.assign(P, m.d); if (first && m.d.heading !== undefined) { D.heading = P.heading; P._got = true; } refresh(); break; }
    case 'v': Object.assign(V, m.d); refresh(); break;
    case 'show': hudVisible = !!m.v; refresh(); break;
    case 'mm': Object.assign(MM, m.d); renderMM(); break;
    case 'promo': promo(m.cmd, m.arg); break;
    case 'edit': openEditor(); break;
  }
});

/* ---------- boot ---------- */
autoscale();
buildAll();
if (IN_GAME) post('ready');
else {
  // browser preview: fake data
  document.body.classList.add('preview');
  Object.assign(P, { health: 82, armour: 45, hunger: 64, thirst: 38, stress: 22, stamina: 70, talking: true, voiceMode: 2, radio: 3,
    job: 'Police', grade: 'Sergeant', cash: 2450, bank: 184300, id: 27, heading: 268, street: 'Del Perro Freeway', cross: 'Boulevard Del Perro', zone: 'Del Perro',
    weapon: { name: 'Special Carbine', clip: 24, total: 180, max: 30 } });
  Object.assign(MM, { show: true, x: 0.015, y: 0.938 - 0.183, w: 0.1638, h: 0.183 });
  Object.assign(V, { in: true, speed: 64, rpm: .62, gear: 3, fuel: 72, engine: 88, lights: 1, ind: 1, belt: true, odo: 12408 });
  const q = new URLSearchParams(location.search);
  if (q.get('speedo')) S.components.speedo.style = q.get('speedo');
  if (q.get('status')) S.components.status.style = q.get('status');
  if (q.get('compass')) S.components.compass.style = q.get('compass');
  if (q.get('accent')) S.theme.accent = '#' + q.get('accent');
  buildAt(S.theme.size);
  if (q.get('foot')) { V.in = false; P.weapon = null; P.armour = 0; P.stress = 0; P.stamina = 100; }
  if (q.get('edit')) openEditor();
  hudVisible = true; refresh();
}
