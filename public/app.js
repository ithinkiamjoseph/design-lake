'use strict';
// Lake Design: brainstorm a design language for the Lake apps.
//
// A brainstorm is a core.records row of type design_brainstorm. Its metadata
// holds everything tried and chosen: fonts, the type pair and sizes, the color
// palette with roles, gradients, a button style, component settings, and which
// sections are locked in. Inspiration is Lake Links itself, hosted at
// /inspiration/ by server.py and scoped to links marked metadata.scope = design.

const { url: SB, key: KEY } = window.LAKE;
const SESSION_KEY = 'lake-design.session';
const REC_COLS = 'id,type,title,metadata,created_at,updated_at';
const SECTIONS = [
  ['identity', 'Identity'],
  ['type', 'Typography'],
  ['color', 'Color'],
  ['buttons', 'Buttons'],
  ['components', 'Components'],
  ['mood', 'Mood board'],
  ['board', 'Put together'],
];
const SECTION_ICON = { identity: 'sparkle', type: 'type', color: 'drop', buttons: 'button', components: 'layers', mood: 'image', board: 'grid' };
const LOCKABLE = ['type', 'color', 'buttons', 'components'];

const S = {
  session: null,
  list: [], // brainstorm records, metadata normalized
  loaded: false,
  top: 'brainstorms',
  cur: null,
  section: 'type',
  role: 'heading', // which font a click on a font sets
  cat: 'All',
  sel: null, // the color being explored
  trial: null, // a suggested color tried as the accent
  gfonts: null, // Map family -> {family, category, weights, range, pop}
  inspo: null, // design inspiration links with images
  mockups: [], // design_mockup records (see mockups.js)
  mcur: null, // the open mockup
  inspires: [], // core.links rows { id, from_id, to_id }: library --inspires--> brainstorm
  mode: localStorage.getItem('lake-design.mode') === 'dark' ? 'dark' : 'light', // how previews are shown
  dirty: new Set(),
  ctlHidden: localStorage.getItem('lake-design.ctlHidden') === '1', // the right-hand panel is collapsed
};

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const enc = encodeURIComponent;
const nowSec = () => Math.floor(Date.now() / 1000);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
let uidN = 0;
const uid = () => `u${++uidN}`;

// ---------- Icons ----------

const ICON = {
  home: '<path d="M4 11l8-7 8 7v8.5a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  chart: '<path d="M4 19h16M7 16v-5M12 16V7M17 16v-8"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  panel: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M14.5 4.5v15"/>',
  star: '<path d="M12 4l2.4 5 5.4.7-4 3.7 1 5.4-4.8-2.7-4.8 2.7 1-5.4-4-3.7 5.4-.7z"/>',
  sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>',
  unlock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 7.7-1.5"/>',
  left: '<path d="M14.5 5.5L8 12l6.5 6.5"/>',
  right: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  shuffle: '<path d="M4 7h3.5c4 0 5 10 9 10H20M4 17h3.5c1.6 0 2.7-1.6 3.6-3.6M13 10.6C13.9 8.6 15 7 16.5 7H20M17.5 4.5L20 7l-2.5 2.5M17.5 14.5L20 17l-2.5 2.5"/>',
  drop: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/>',
  send: '<path d="M4.5 12L20 4.5 15.5 20l-3-6.5z"/><path d="M12.5 13.5L20 4.5"/>',
  folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  layers: '<path d="M12 4l8.5 4.5L12 13 3.5 8.5z"/><path d="M3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
  image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 16l-5-5-9 8.5"/>',
  grid: '<rect x="4" y="4" width="7" height="9" rx="1.5"/><rect x="13" y="4" width="7" height="6" rx="1.5"/><rect x="4" y="15" width="7" height="5" rx="1.5"/><rect x="13" y="12" width="7" height="8" rx="1.5"/>',
  type: '<path d="M4 19L9 6l5 13M5.9 14.5h6.2"/><path d="M15.5 12.5c.6-1 1.6-1.5 2.7-1.5 1.6 0 2.3 1 2.3 2.4V19M20.5 15.5c-2.8 0-4.6.6-4.6 2 0 1 .8 1.6 1.9 1.6 1.4 0 2.7-1 2.7-2.6"/>',
  button: '<rect x="3" y="7.5" width="18" height="9" rx="4.5"/><path d="M8 12h8"/>',
  sparkle: '<path d="M12 3.5l1.8 5.2 5.2 1.8-5.2 1.8L12 17.5l-1.8-5.2L5 10.5l5.2-1.8z"/><path d="M18.5 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
};
const icon = (name, cls = '') => `<svg viewBox="0 0 24 24" class="${cls}">${ICON[name] || ''}</svg>`;

// ---------- Defaults ----------

const ROLES = ['accent', 'background', 'surface', 'text', 'muted'];
const ROLE_DEFAULT = { accent: '#FF5A36', background: '#F5F3EE', surface: '#FFFFFF', text: '#1C1B1F', muted: '#76726B' };

function defaults() {
  return {
    fonts: [],
    type: { heading: 'Fraunces', headingWeight: 600, body: 'Inter', bodyWeight: 400, mono: 'JetBrains Mono', monoWeight: 400, base: 16, scale: 1.25, tracking: -0.02, leading: 1.55, roles: normRoles() },
    colors: ROLES.map((role) => ({ hex: ROLE_DEFAULT[role], role })),
    gradients: [],
    buttons: { style: 'flat', radius: 10, size: 'md', case: 'sentence' },
    components: { radius: 14, shadow: 'soft', density: 'regular', border: 'hairline', card: 'elevated', check: 'rounded', done: 'strike', progress: 'bar', ...CB, taskLines: 'none', taskSpace: 'regular', tagStyle: 'soft', dueStyle: 'accent' },
    dark: { background: '#1C1C1F', lift: 0.05, accent: '' },
    board: { hero: 'card' }, // Put together: the hero card's background (HERO_BGS)
    locks: {},
  };
}
function norm(m) {
  const d = defaults();
  m = m || {};
  return {
    ...m,
    fonts: Array.isArray(m.fonts) ? m.fonts : d.fonts,
    type: { ...d.type, ...(m.type || {}), roles: normRoles(m.type?.roles) },
    colors: Array.isArray(m.colors) && m.colors.length ? m.colors : d.colors,
    gradients: Array.isArray(m.gradients) ? m.gradients : [],
    buttons: { ...d.buttons, ...(m.buttons || {}) },
    // Brainstorms from before the checkbox switches get the ones of their style.
    components: { ...d.components, ...(m.components?.check ? CHECK_PRESETS[m.components.check] || {} : {}), ...(m.components || {}) },
    dark: { ...d.dark, ...(m.dark || {}) },
    board: { ...d.board, ...(m.board || {}) },
    locks: { ...(m.locks || {}) },
  };
}

// ---------- Fonts ----------

const R = (a, b) => ({ range: [a, b] });
const SEED_FONTS = [
  ['Inter', 'Sans Serif', R(100, 900)],
  ['Fraunces', 'Serif', R(100, 900)],
  ['DM Sans', 'Sans Serif', R(100, 1000)],
  ['Space Grotesk', 'Sans Serif', R(300, 700)],
  ['Playfair Display', 'Serif', R(400, 900)],
  ['Source Serif 4', 'Serif', R(200, 900)],
  ['Manrope', 'Sans Serif', R(200, 800)],
  ['Bricolage Grotesque', 'Sans Serif', R(200, 800)],
  ['Instrument Serif', 'Serif', { weights: [400] }],
  ['IBM Plex Sans', 'Sans Serif', R(100, 700)],
  ['Syne', 'Sans Serif', R(400, 800)],
  ['Outfit', 'Sans Serif', R(100, 900)],
  ['Lora', 'Serif', R(400, 700)],
  ['Dancing Script', 'Handwriting', R(400, 700)],
  ['JetBrains Mono', 'Monospace', R(100, 800)],
  ['Libre Baskerville', 'Serif', { weights: [400, 700] }],
  ['Nunito', 'Sans Serif', R(200, 1000)],
  ['Montserrat', 'Sans Serif', R(100, 900)],
  ['Cormorant Garamond', 'Serif', R(300, 700)],
  ['Poppins', 'Sans Serif', { weights: [100, 200, 300, 400, 500, 600, 700, 800, 900] }],
  ['Shrikhand', 'Display', { weights: [400] }],
].map(([family, category, w]) => ({ family, category, weights: w.weights || [], range: w.range || null, seed: true }));

const COMBOS = [
  { name: 'Editorial', heading: 'Fraunces', hw: 600, body: 'Inter', bw: 400, tracking: -0.02 },
  { name: 'Swiss', heading: 'Inter', hw: 700, body: 'Inter', bw: 400, tracking: -0.035 },
  { name: 'Grotesk', heading: 'Space Grotesk', hw: 600, body: 'DM Sans', bw: 400, tracking: -0.03 },
  { name: 'Classic', heading: 'Playfair Display', hw: 700, body: 'Source Serif 4', bw: 400, tracking: -0.01 },
  { name: 'Literary', heading: 'Instrument Serif', hw: 400, body: 'IBM Plex Sans', bw: 400, tracking: -0.01 },
  { name: 'Friendly', heading: 'Bricolage Grotesque', hw: 700, body: 'Manrope', bw: 500, tracking: -0.03 },
  { name: 'Statement', heading: 'Syne', hw: 700, body: 'Outfit', bw: 400, tracking: -0.02 },
  { name: 'Diary', heading: 'Dancing Script', hw: 700, body: 'Lora', bw: 400, tracking: 0 },
  { name: 'Technical', heading: 'JetBrains Mono', hw: 700, body: 'IBM Plex Sans', bw: 400, tracking: -0.04 },
  // Used by Words (words.js).
  { name: 'Soft', heading: 'Nunito', hw: 800, body: 'Nunito', bw: 400, tracking: -0.01 },
  { name: 'Luxe', heading: 'Cormorant Garamond', hw: 600, body: 'Montserrat', bw: 400, tracking: 0 },
  { name: 'Geometric', heading: 'Poppins', hw: 600, body: 'Poppins', bw: 400, tracking: -0.02 },
  { name: 'Steady', heading: 'Manrope', hw: 700, body: 'Inter', bw: 400, tracking: -0.02 },
  { name: 'Retro', heading: 'Shrikhand', hw: 400, body: 'DM Sans', bw: 400, tracking: 0 },
];

// Text styles beyond heading, body and mono. Each starts out using its base
// style's font (font: '') so it follows a new pair, until a font is picked for it.
// [key, name, what it's for, base style, which extra controls it has]
const TEXT_ROLES = [
  ['display', 'Display', 'Hero titles', 'heading', { size: true }],
  ['heading', 'Heading', 'Page and section titles'],
  ['sub', 'Subheading', 'Card titles and H3', 'heading'],
  ['body', 'Body', 'Paragraphs and rows'],
  ['label', 'Labels', 'Buttons, tabs, chips, fields', 'body', { size: true }],
  ['meta', 'Metadata', 'Dates, counts, captions, tags', 'body', { size: true }],
  ['overline', 'Overline', 'Small text above titles', 'mono', { size: true }],
  ['num', 'Numbers', 'Stats and big figures', 'heading', { tabular: true }],
  ['mono', 'Mono', 'Code and times'],
];
const BASE_ROLES = ['heading', 'body', 'mono'];
const ROLE_DEFAULTS = { display: {}, sub: {}, label: { weight: 600 }, meta: {}, overline: { case: 'upper', tracking: 0.12 }, num: { tabular: true } };
const ROLE_BLANK = { font: '', weight: '', tracking: '', size: '', case: '', italic: false, tabular: false };
const ROLE_TAG = { heading: 'H', body: 'B', mono: 'M', display: 'D', sub: 'S', label: 'L', meta: 'Mt', overline: 'O', num: 'N' };
function normRoles(r = {}) {
  const out = {};
  for (const k of Object.keys(ROLE_DEFAULTS)) out[k] = { ...ROLE_BLANK, ...ROLE_DEFAULTS[k], ...(r[k] || {}) };
  return out;
}
const roleInfo = (k) => TEXT_ROLES.find((x) => x[0] === k);
const baseFont = (t, k) => ({ heading: t.heading, body: t.body, mono: t.mono }[k]);
const baseWeight = (t, k) => Number({ heading: t.headingWeight, body: t.bodyWeight, mono: t.monoWeight || 400 }[k]);
// What a text style comes to: its own settings, else its base style's.
function textRole(t, k) {
  if (BASE_ROLES.includes(k)) return { ...ROLE_BLANK, font: baseFont(t, k), weight: baseWeight(t, k), tracking: k === 'heading' ? t.tracking : 0, linked: false };
  const r = (t.roles || normRoles())[k];
  const base = roleInfo(k)[3];
  const font = r.font || baseFont(t, base);
  const weight = r.weight !== '' && r.weight != null ? Number(r.weight) : r.font ? nearestWeight(font, baseWeight(t, base)) : baseWeight(t, base);
  const tracking = r.tracking !== '' && r.tracking != null ? Number(r.tracking) : base === 'heading' ? t.tracking : 0;
  return { ...r, font, weight, tracking, base, linked: !r.font };
}
// The size a style is drawn at when none is set.
function roleSizeAuto(t, k) {
  if (k === 'display') return Math.round(t.base * t.scale ** 5);
  if (k === 'label') return Math.round(t.base * 0.94);
  return Math.round(t.base / t.scale);
}

const CATS = ['All', 'Sans Serif', 'Serif', 'Display', 'Handwriting', 'Monospace'];
const FALLBACK = { Serif: 'Georgia, serif', Monospace: 'ui-monospace, Menlo, monospace', Handwriting: 'cursive', Display: 'system-ui, sans-serif' };

function fontInfo(family, b) {
  const g = S.gfonts?.get(family);
  if (g) return g;
  const seed = SEED_FONTS.find((f) => f.family === family);
  if (seed) return seed;
  for (const x of b ? [b] : S.list) {
    const f = x.metadata.fonts.find((f) => f.family === family);
    if (f) return f;
  }
  return { family, category: '', weights: [400, 700], range: null };
}
function weightsOf(family) {
  const f = fontInfo(family);
  if (f.range) {
    const out = [];
    for (let w = Math.ceil(f.range[0] / 100) * 100; w <= f.range[1]; w += 100) out.push(w);
    return out;
  }
  return f.weights?.length ? f.weights : [400, 700];
}
const stack = (family) => `"${family}", ${FALLBACK[fontInfo(family).category] || 'system-ui, sans-serif'}`;
function fontSpec(family) {
  const f = fontInfo(family);
  const name = family.replace(/ /g, '+');
  if (f.range) return `family=${name}:wght@${f.range[0]}..${f.range[1]}`;
  if (f.weights?.length) return `family=${name}:wght@${f.weights.join(';')}`;
  return `family=${name}`;
}
const fontHref = (families) => `https://fonts.googleapis.com/css2?${[...new Set(families)].map(fontSpec).join('&')}&display=swap`;
const loadedFonts = new Map();
function loadFont(family) {
  if (!family) return;
  const spec = fontSpec(family);
  if (loadedFonts.get(family) === spec) return;
  loadedFonts.set(family, spec);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = fontHref([family]);
  document.head.append(link);
}

// Every font tried in any brainstorm, after the starters.
function allFonts() {
  const seen = new Map(SEED_FONTS.map((f) => [f.family, f]));
  for (const b of S.list) {
    for (const f of b.metadata.fonts) if (!seen.has(f.family)) seen.set(f.family, { ...fontInfo(f.family), family: f.family });
    for (const fam of [b.metadata.type.heading, b.metadata.type.body, b.metadata.type.mono]) if (!seen.has(fam)) seen.set(fam, fontInfo(fam));
  }
  return [...seen.values()];
}

let gfontsLoading = null;
function loadGoogleFonts() {
  if (S.gfonts) return Promise.resolve(S.gfonts);
  gfontsLoading ||= fetchGoogleFonts();
  return gfontsLoading;
}
async function fetchGoogleFonts() {
  try {
    const rows = await fetch('api/fonts').then((r) => (r.ok ? r.json() : Promise.reject(new Error())));
    S.gfonts = new Map(rows.map(([family, category, weights, range, pop]) => [family, { family, category, weights, range, pop }]));
  } catch {
    S.gfonts = new Map();
  }
  return S.gfonts;
}

// A Google Fonts link (css or css2, an <link> or @import), a specimen page, or names.
function parseFonts(raw) {
  const s = String(raw || '').trim().replace(/&amp;/g, '&');
  const hit = s.match(/https?:\/\/fonts\.(googleapis|google)\.com\/[^"'\s)]+/);
  if (hit) {
    try {
      const u = new URL(hit[0]);
      if (u.hostname === 'fonts.googleapis.com') {
        return u.searchParams.getAll('family').flatMap((f) => f.split('|')).map((f) => f.split(':')[0].trim()).filter(Boolean);
      }
      const m = u.pathname.match(/\/specimen\/([^/?#]+)/);
      if (m) return [decodeURIComponent(m[1]).replace(/\+/g, ' ')];
    } catch { /* fall through to names */ }
    return [];
  }
  return s.split(/\s*[,\n]\s*/).filter(Boolean);
}

// ---------- Color ----------

function hexToRgb(h) {
  h = String(h).replace('#', '');
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('').toUpperCase();
function normHex(raw) {
  const m = String(raw || '').trim().match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i);
  return m ? toHex(hexToRgb(m[1])) : '';
}
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const delin = (c) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.sign(c) * Math.abs(c) ** (1 / 2.4) - 0.055);
function toOklch(hex) {
  const [r, g, b] = hexToRgb(hex).map(lin);
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
function oklchLinear(L, C, H) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
}
// Back to hex, giving up chroma until the color fits in sRGB.
function fromOklch(L, C, H) {
  L = clamp(L, 0, 1);
  for (let i = 0; i < 40; i++) {
    const rgb = oklchLinear(L, C, H);
    if (rgb.every((v) => v >= -0.0005 && v <= 1.0005)) return toHex(rgb.map((v) => delin(clamp(v, 0, 1))));
    C *= 0.9;
  }
  return toHex(oklchLinear(L, 0, H).map((v) => delin(clamp(v, 0, 1))));
}
const rot = (hex, deg) => { const [L, C, H] = toOklch(hex); return fromOklch(L, C, (H + deg + 360) % 360); };
const lighten = (hex, d) => { const [L, C, H] = toOklch(hex); return fromOklch(L + d, C * (d > 0 ? 0.85 : 1), H); };
function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map(lin);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
}
const ink = (hex) => (contrast(hex, '#FFFFFF') >= contrast(hex, '#141414') ? '#FFFFFF' : '#141414');
const isDark = (hex) => toOklch(hex)[0] < 0.55;

function harmonies(hex) {
  return [
    ['Complementary', [hex, rot(hex, 180)]],
    ['Analogous', [rot(hex, -30), hex, rot(hex, 30)]],
    ['Split complementary', [hex, rot(hex, 150), rot(hex, 210)]],
    ['Triadic', [hex, rot(hex, 120), rot(hex, 240)]],
    ['Tetradic', [hex, rot(hex, 90), rot(hex, 180), rot(hex, 270)]],
  ];
}
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950];
function tonalScale(hex) {
  const [, C, H] = toOklch(hex);
  const Ls = [0.975, 0.94, 0.87, 0.78, 0.69, 0.6, 0.52, 0.44, 0.36, 0.28, 0.21];
  return Ls.map((L, i) => fromOklch(L, C * [0.18, 0.35, 0.6, 0.85, 1, 1, 1, 0.95, 0.85, 0.7, 0.55][i], H));
}
function tintedNeutrals(hex) {
  const [, , H] = toOklch(hex);
  return [[0.985, 0.004], [0.96, 0.008], [0.92, 0.012], [0.74, 0.016], [0.55, 0.018], [0.36, 0.016], [0.24, 0.012], [0.16, 0.01]].map(([L, C]) => fromOklch(L, C, H));
}
function gradientIdeas(hex) {
  return [
    { name: 'Drift', stops: [hex, rot(hex, 45)], angle: 135 },
    { name: 'Complement', stops: [hex, rot(hex, 180)], angle: 120 },
    { name: 'Light to deep', stops: [lighten(hex, 0.2), lighten(hex, -0.18)], angle: 180 },
    { name: 'Triad', stops: [rot(hex, -60), hex, rot(hex, 60)], angle: 110 },
    { name: 'Glow', stops: [lighten(hex, 0.22), hex, lighten(hex, -0.28)], kind: 'radial' },
    { name: 'Dusk', stops: [lighten(rot(hex, -30), 0.12), hex, lighten(rot(hex, 40), -0.22)], angle: 160 },
  ];
}
const gradCss = (g) => (g.kind === 'radial'
  ? `radial-gradient(circle at 30% 25%, ${g.stops.join(', ')})`
  : `linear-gradient(${g.angle ?? 135}deg, ${g.stops.join(', ')})`);

const roleHex = (b, role) => b.metadata.colors.find((c) => c.role === role)?.hex || ROLE_DEFAULT[role];

// Dark mode: a background (never pure black) and everything else derived from it.
const DARK_BGS = [
  ['Graphite', '#1C1C1F'], ['Charcoal', '#252528'], ['Ink', '#141A24'], ['Slate', '#1A2028'],
  ['Espresso', '#1F1A16'], ['Forest', '#141C17'], ['Plum', '#1D1722'], ['Deep sea', '#0F1D22'],
];
function darkBg(b) {
  const d = b.metadata.dark;
  if (d.background === 'tint') return fromOklch(0.215, 0.028, toOklch(roleHex(b, 'accent'))[2]);
  return normHex(d.background) || '#1C1C1F';
}
function darkRoles(b) {
  const d = b.metadata.dark;
  const bg = darkBg(b);
  const [L, C, H] = toOklch(bg);
  return {
    background: bg,
    surface: fromOklch(L + Number(d.lift ?? 0.05), Math.min(C * 1.15, 0.05), H),
    text: fromOklch(0.945, Math.min(C, 0.012), H),
    muted: fromOklch(0.7, Math.min(C, 0.02), H),
    accent: normHex(d.accent) || roleHex(b, 'accent'),
  };
}
const roleIn = (b, role, mode = S.mode) => (mode === 'dark' ? darkRoles(b)[role] : roleHex(b, role));

// ---------- Tokens: a brainstorm as CSS variables ----------

const SHADOWS = {
  none: 'none',
  soft: '0 1px 2px rgba(0,0,0,.05), 0 4px 16px rgba(0,0,0,.06)',
  lifted: '0 2px 4px rgba(0,0,0,.06), 0 14px 36px rgba(0,0,0,.14)',
  hard: '4px 4px 0 var(--txt)',
};
const DENSITY = { compact: 12, regular: 18, airy: 26 };
const BORDER = { none: 0, hairline: 1, strong: 2 };

const SHADOWS_DARK = {
  none: 'none',
  soft: '0 1px 2px rgba(0,0,0,.3), 0 4px 16px rgba(0,0,0,.28)',
  lifted: '0 2px 4px rgba(0,0,0,.35), 0 14px 36px rgba(0,0,0,.5)',
  hard: '4px 4px 0 rgba(0,0,0,.55)',
};
// The two shadows of a neumorphic button pressed out of a color.
function neo(hex, dark) {
  const [L, C, H] = toOklch(hex);
  return dark ? [fromOklch(L - 0.07, C, H), fromOklch(L + 0.06, C, H)] : [fromOklch(L - 0.13, C, H), fromOklch(Math.min(1, L + 0.08), C * 0.5, H)];
}

function tokens(b, { trial = null, mode = 'light' } = {}) {
  const m = b.metadata;
  const t = m.type;
  const dark = mode === 'dark';
  const acc = trial || roleIn(b, 'accent', mode);
  const bg = roleIn(b, 'background', mode);
  const surf = roleIn(b, 'surface', mode);
  const txt = roleIn(b, 'text', mode);
  const [nbD, nbL] = neo(bg, dark);
  const [nsD, nsL] = neo(surf, dark);
  const g = m.gradients[0];
  const c = m.components;
  const size = (n) => `${Math.round(t.base * t.scale ** n * 10) / 10}px`;
  const card = c.card;
  return {
    '--bg': bg, '--surf': surf, '--txt': txt, '--mut': roleIn(b, 'muted', mode), '--acc': acc,
    '--neo-d': nbD, '--neo-l': nbL, '--neo-sd': nsD, '--neo-sl': nsL,
    '--acc2': trial || !g ? rot(acc, 45) : g.stops[g.stops.length - 1],
    '--acc-ink': ink(acc),
    // Light and shade for the tactile button styles, by mode.
    '--b-hi': dark ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.95)',
    '--b-sh': dark ? 'rgba(0,0,0,.45)' : 'rgba(29,27,28,.09)',
    '--b-sh2': dark ? 'rgba(0,0,0,.65)' : 'rgba(29,27,28,.16)',
    '--b-rim': dark ? 'rgba(255,255,255,.09)' : 'rgba(29,27,28,.11)',
    '--b-ts': ink(acc) === '#FFFFFF' ? '0 -1px 0 rgba(0,0,0,.2)' : '0 1px 0 rgba(255,255,255,.35)',
    '--grad': trial || !g ? gradCss({ stops: [acc, rot(acc, 45)], angle: 135 }) : gradCss(g),
    '--fh': stack(t.heading), '--fb': stack(t.body), '--fm': stack(t.mono),
    '--fhw': t.headingWeight, '--fbw': t.bodyWeight, '--fmw': t.monoWeight || 400,
    '--base': `${t.base}px`, '--track': `${t.tracking}em`, '--lh': t.leading,
    '--t-sm': `${Math.round((t.base / t.scale) * 10) / 10}px`, '--t-lead': size(1), '--t-h3': size(2), '--t-h2': size(3), '--t-h1': size(4), '--t-d': size(5),
    '--r': `${c.radius}px`, '--br': `${m.buttons.radius}px`,
    '--pad': `${DENSITY[c.density] || 18}px`, '--bw': `${BORDER[c.border] ?? 1}px`,
    '--shadow': card === 'elevated' ? (dark ? SHADOWS_DARK : SHADOWS)[c.shadow] || SHADOWS.soft : c.shadow === 'hard' ? (dark ? SHADOWS_DARK : SHADOWS).hard : 'none',
    '--card-bg': card === 'outlined' ? 'transparent' : surf,
    '--card-bw': card === 'filled' ? '0px' : `${Math.max(1, BORDER[c.border] ?? 1)}px`,
    '--dark': dark ? 1 : 0,
    ...roleTokens(t),
    ...checkTokens(c),
  };
}
function roleTokens(t) {
  const out = {};
  for (const [k] of TEXT_ROLES) {
    if (BASE_ROLES.includes(k)) continue;
    const r = textRole(t, k);
    out[`--f-${k}`] = stack(r.font);
    out[`--fw-${k}`] = r.weight;
    out[`--tr-${k}`] = `${r.tracking}em`;
    out[`--fst-${k}`] = r.italic ? 'italic' : 'normal';
    out[`--fv-${k}`] = r.case === 'smallcaps' ? 'all-small-caps' : 'normal';
    if (r.case === 'upper' || r.case === 'lower') out[`--tt-${k}`] = r.case === 'upper' ? 'uppercase' : 'lowercase';
    if (r.size !== '' && r.size != null) out[`--fs-${k}`] = `${r.size}px`;
    if (k === 'num') out['--fnum'] = r.tabular ? 'tabular-nums' : 'normal';
  }
  return out;
}
const styleVars = (b, opts) => Object.entries(tokens(b, opts)).map(([k, v]) => `${k}:${String(v).replace(/"/g, "'")}`).join(';');
function loadBrainstormFonts(b) {
  const t = b.metadata.type;
  [t.heading, t.body, t.mono, ...Object.values(t.roles || {}).map((r) => r.font).filter(Boolean)].forEach(loadFont);
}

// ---------- Lake ----------

function loadSession() { try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch { return null; } }
function saveSession(s) {
  S.session = s;
  if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s)); else localStorage.removeItem(SESSION_KEY);
}

async function authGrant(grant, body) {
  const res = await fetch(`${SB}/auth/v1/token?grant_type=${grant}`, {
    method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(j.error_description || j.msg || j.message || `Sign-in failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  const md = j.user?.user_metadata || {};
  return {
    access_token: j.access_token, refresh_token: j.refresh_token,
    expires_at: j.expires_at || nowSec() + (j.expires_in || 3600),
    user: { id: j.user?.id, email: j.user?.email || '', name: md.full_name || md.name || '' },
  };
}

let refreshing = null;
async function accessToken(rejected) {
  const s = S.session;
  if (s && s.access_token !== rejected && s.expires_at > nowSec() + 30) return s.access_token;
  // Inspiration (Lake Links, same sign-in) may already have rotated the refresh token.
  const stored = loadSession();
  if (stored && stored.access_token !== rejected && stored.expires_at > nowSec() + 30) { S.session = stored; return stored.access_token; }
  refreshing ||= (async () => {
    try {
      saveSession(await authGrant('refresh_token', { refresh_token: (stored || s).refresh_token }));
    } catch (err) {
      if (err.status >= 400 && err.status < 500) signOut('Your session ended. Please sign in again.');
      throw err;
    }
  })().finally(() => { refreshing = null; });
  await refreshing;
  return S.session.access_token;
}

async function rest(method, path, { body, prefer } = {}) {
  const send = (token) => fetch(`${SB}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: KEY, Authorization: `Bearer ${token}`, 'Accept-Profile': 'core', 'Content-Profile': 'core',
      ...(body ? { 'Content-Type': 'application/json' } : {}), ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  let token = await accessToken();
  let res = await send(token);
  if (res.status === 401) res = await send(await accessToken(token));
  const text = await res.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = null; }
  if (!res.ok) throw new Error(data?.message || `Lake returned HTTP ${res.status}`);
  return data;
}

const adopt = (row) => ({ ...row, metadata: norm(row.metadata) });
const cur = () => S.list.find((b) => b.id === S.cur) || null;

async function reload() {
  try {
    const rows = await rest('GET', `records?select=${REC_COLS}&type=in.(design_brainstorm,design_mockup)&deleted_at=is.null&order=updated_at.desc&limit=1000`);
    const keep = (list, r, make) => (S.dirty.has(r.id) ? list.find((x) => x.id === r.id) || make(r) : make(r));
    S.list = rows.filter((r) => r.type === 'design_brainstorm').map((r) => keep(S.list, r, adopt));
    S.mockups = rows.filter((r) => r.type === 'design_mockup').map((r) => keep(S.mockups, r, adoptMockup));
    S.loaded = true;
    route();
  } catch (err) {
    toast(err.message || 'Could not reach Lake');
  }
}

// Design inspiration (Lake Links links with scope design) and which brainstorms each is saved to.
let inspoLoading = null;
function loadInspiration() {
  inspoLoading ||= (async () => {
    try {
      const [rows, ins] = await Promise.all([
        rest('GET', 'library?select=id,title,url,summary,metadata,created_at&metadata->>scope=eq.design&deleted_at=is.null&order=created_at.desc&limit=500'),
        rest('GET', 'links?select=id,from_id,to_id&relation=eq.inspires&from_table=eq.library&to_table=eq.records&order=created_at&limit=5000'),
      ]);
      S.inspo = rows.map((r) => {
        const m = r.metadata || {};
        const img = m.image_cached ? `inspiration/${m.image_cached}` : m.image || '';
        let host = '';
        try { host = new URL(r.url).hostname.replace(/^www\./, ''); } catch { /* not a url */ }
        return { id: r.id, title: r.title, url: r.url, host, summary: r.summary || '', img, aspect: Number(m.aspect) || 0, palette: Array.isArray(m.palette) ? m.palette.map(normHex).filter(Boolean) : [] };
      });
      S.inspires = ins;
    } catch { S.inspo = S.inspo || []; }
  })().finally(() => { inspoLoading = null; });
  return inspoLoading.then(() => { renderSide(); if (S.top === 'brainstorms' && cur() && ['color', 'mood', 'board'].includes(S.section)) renderStudio(); });
}
const inspoOf = (b) => {
  const ids = new Set(S.inspires.filter((l) => l.to_id === b.id).map((l) => l.from_id));
  return (S.inspo || []).filter((x) => ids.has(x.id));
};
async function toggleInspires(itemId, b, on) {
  const has = S.inspires.find((l) => l.from_id === itemId && l.to_id === b.id);
  try {
    if (on && !has) {
      const temp = { id: 'temp', from_id: itemId, to_id: b.id };
      S.inspires.push(temp);
      renderStudio(); renderSide();
      const [row] = await rest('POST', 'links?select=id,from_id,to_id', {
        body: { from_table: 'library', from_id: itemId, relation: 'inspires', to_table: 'records', to_id: b.id }, prefer: 'return=representation',
      });
      Object.assign(temp, row || {});
    } else if (!on && has) {
      S.inspires = S.inspires.filter((l) => l !== has);
      renderStudio(); renderSide();
      await rest('DELETE', `links?relation=eq.inspires&from_table=eq.library&from_id=eq.${enc(itemId)}&to_table=eq.records&to_id=eq.${enc(b.id)}`);
    }
  } catch (err) { toast(err.message); loadInspiration(); }
}
// Inspiration (Lake Links in the frame) says when a link was saved to a brainstorm.
addEventListener('message', (e) => {
  if (e.origin === location.origin && e.data?.type === 'lake-design:inspires') loadInspiration();
});

// Changes are kept as they're made and written a moment later.
let saveTimer = null;
function touch(b, { soon = false } = {}) {
  b.updated_at = new Date().toISOString();
  S.dirty.add(b.id);
  setSaveState('Saving…');
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, soon ? 50 : 700);
}
async function flush() {
  clearTimeout(saveTimer);
  const ids = [...S.dirty];
  S.dirty.clear();
  try {
    for (const id of ids) {
      const b = S.list.find((x) => x.id === id) || S.mockups.find((x) => x.id === id);
      if (!b) continue;
      await rest('PATCH', `records?id=eq.${enc(id)}&deleted_at=is.null`, { body: { title: b.title, metadata: b.metadata } });
    }
    setSaveState(ids.length ? 'Saved' : '');
  } catch (err) {
    ids.forEach((id) => S.dirty.add(id));
    setSaveState('Not saved');
    toast(err.message || 'Could not save');
  }
}
function setSaveState(text) {
  const el = $('#save-state');
  el.textContent = text;
  el.classList.toggle('warn', text === 'Not saved');
  if (text === 'Saved') setTimeout(() => { if (el.textContent === 'Saved') el.textContent = ''; }, 1800);
}
addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && S.dirty.size) flush(); });
addEventListener('pagehide', () => { if (S.dirty.size) flush(); });

async function createBrainstorm(title, from = null) {
  const metadata = from ? JSON.parse(JSON.stringify(from.metadata)) : defaults();
  if (from) metadata.locks = {};
  else {
    // A new brainstorm starts with the fonts tried before, so they're at hand.
    const tried = new Map();
    for (const b of S.list) for (const f of b.metadata.fonts) tried.set(f.family, f);
    metadata.fonts = [...tried.values()];
  }
  try {
    const [row] = await rest('POST', `records?select=${REC_COLS}`, {
      body: { type: 'design_brainstorm', title, source: 'lake_design', metadata }, prefer: 'return=representation',
    });
    const b = adopt(row);
    S.list.unshift(b);
    // A new one starts with words for what it is; a copy goes straight to its type.
    location.hash = `#/b/${b.id}/${from ? 'type' : 'identity'}`;
  } catch (err) { toast(err.message); }
}

async function deleteBrainstorm(b) {
  const ok = await confirmSheet({ title: `Delete “${b.title}”?`, message: 'Its fonts, colors and choices go with it. Inspiration links stay.', ok: 'Delete', danger: true });
  if (!ok) return;
  S.list = S.list.filter((x) => x !== b);
  S.dirty.delete(b.id);
  if (S.cur === b.id) location.hash = '#/brainstorms';
  render();
  try {
    await rest('PATCH', `records?id=eq.${enc(b.id)}`, { body: { deleted_at: new Date().toISOString() } });
    toast(`Deleted ${b.title}`);
  } catch (err) { toast(err.message); reload(); }
}

// ---------- Sign in ----------

function showLogin(message = '') {
  $('#app').hidden = true;
  $('#login').hidden = false;
  document.body.classList.remove('booting');
  $('#login-error').textContent = message;
}
function signOut(message) {
  saveSession(null);
  S.list = [];
  $('#inspiration').innerHTML = '';
  showLogin(message);
}
$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const button = $('button', f);
  button.disabled = true;
  $('#login-error').textContent = '';
  try {
    saveSession(await authGrant('password', { email: f.email.value.trim(), password: f.password.value }));
    f.password.value = '';
    start();
  } catch (err) {
    $('#login-error').textContent = err.message;
  } finally {
    button.disabled = false;
  }
});

// ---------- Routing ----------

function route() {
  const [top, id, section] = location.hash.replace(/^#\/?/, '').split('/');
  const wasCur = S.cur;
  const wasTop = S.top;
  if (top === 'inspiration') { S.top = 'inspiration'; }
  else if (top === 'mockups' || top === 'm') {
    S.top = 'mockups';
    if (S.mcur !== (id || null)) { S.msel = null; S.mhist = null; }
    S.mcur = top === 'm' ? id : null;
    if (S.loaded && S.mcur && !curMockup()) { location.replace('#/mockups'); return; }
  } else if (top === 'b' && id) {
    S.top = 'brainstorms';
    S.cur = id;
    const sec = section === 'words' ? 'identity' : section; // Identity was once called Words
    if (sec !== section) history.replaceState(null, '', `#/b/${id}/${sec}`);
    S.section = SECTIONS.some(([k]) => k === sec) ? sec : 'type';
    if (S.loaded && !cur()) { location.replace('#/brainstorms'); return; }
  } else { S.top = 'brainstorms'; S.cur = null; }
  if (wasCur !== S.cur) { S.trial = null; S.sel = null; }
  if (S.section !== 'color') S.trial = null;
  localStorage.setItem('lake-design.last', location.hash);
  setDrawer(false);
  render();
  // Coming back from Inspiration: what was saved there shows up here.
  if (wasTop === 'inspiration' && S.top !== 'inspiration' && S.session) loadInspiration();
}
addEventListener('hashchange', route);

function setDrawer(open) { document.body.classList.toggle('drawer-open', open); }
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-drawer]')) setDrawer(!document.body.classList.contains('drawer-open'));
});
$('#scrim').addEventListener('click', () => setDrawer(false));

// ---------- Rendering ----------

function render() {
  renderSide();
  const insp = $('#inspiration');
  insp.hidden = S.top !== 'inspiration';
  $('#studio').hidden = S.top === 'inspiration';
  if (S.top === 'inspiration' && !insp.firstChild) insp.innerHTML = '<iframe src="inspiration/" title="Inspiration"></iframe>';
  $('#mbar-title').textContent = S.top === 'inspiration' ? 'Inspiration' : S.top === 'mockups' ? curMockup()?.title || 'Mockups' : cur()?.title || 'Brainstorms';
  if (S.top === 'brainstorms') renderStudio();
  if (S.top === 'mockups') renderMockups();
}

function renderSide() {
  const nav = $('#side-nav');
  if (!nav) return;
  const n = S.inspo ? S.inspo.length : '';
  const rows = S.list.map((b) => {
    const m = b.metadata;
    const on = S.top === 'brainstorms' && S.cur === b.id;
    const locked = LOCKABLE.filter((k) => m.locks[k]).length;
    const sub = on ? `<div class="nav-sub">${SECTIONS.map(([k, label]) => {
      const extra = m.locks[k] ? icon('lock', 'sub-lock') : k === 'mood' && inspoOf(b).length ? `<span class="n">${inspoOf(b).length}</span>` : '';
      return `<a class="sub-row${S.section === k ? ' on' : ''}" href="#/b/${b.id}/${k}">${icon(SECTION_ICON[k])}<span class="label">${label}</span>${extra}</a>`;
    }).join('')}</div>` : '';
    return `<a class="nav-row bs-row${on ? ' on' : ''}" href="#/b/${b.id}/${on ? S.section : 'type'}">
        <span class="bs-sw" style="background:${roleHex(b, 'accent')};box-shadow:inset 0 0 0 3px ${roleHex(b, 'background')}"></span>
        <span class="label">${esc(b.title)}</span><span class="n">${locked ? `${locked}/4` : ''}</span></a>${sub}`;
  }).join('');
  nav.innerHTML = `
    <a class="nav-row${S.top === 'inspiration' ? ' on' : ''}" href="#/inspiration">${icon('image')}<span class="label">Inspiration</span><span class="n">${n}</span></a>
    <div class="nav-head"><a href="#/brainstorms" class="${S.top === 'brainstorms' && !S.cur ? 'on' : ''}">Brainstorms</a><button class="icon-btn xs" data-act="new-bs" aria-label="New brainstorm" title="New brainstorm">${icon('plus')}</button></div>
    ${rows || (S.loaded ? '<p class="nav-empty">None yet.</p>' : '')}
    ${mockupNav()}`;
}
$('#side-nav').addEventListener('click', (e) => {
  if (e.target.closest('[data-act=new-bs]')) { e.preventDefault(); newBrainstorm(); }
});

function renderStudio() {
  const studio = $('#studio');
  const b = cur();
  if (!b) {
    studio.innerHTML = homeHtml();
    studio.dataset.view = 'home';
    return;
  }
  loadBrainstormFonts(b);
  if (S.inspo === null) { S.inspo = []; loadInspiration(); }
  if (!S.gfonts) loadGoogleFonts().then(() => { if (cur() === b && S.section === 'type' && !$('.add-font input:focus')) renderStudio(); });
  const view = `${b.id}/${S.section}`;
  const same = studio.dataset.view === view;
  const keep = same ? ['.ws-stage', '.ws-ctl', '.ws'].map((sel) => [sel, $(sel, studio)?.scrollTop || 0]) : [];
  studio.dataset.view = view;
  const two = S.section !== 'board';
  studio.innerHTML = `${barHtml(b)}<div class="ws ws-${S.section}${two ? ' two' : ''}${two && S.ctlHidden ? ' ctl-hidden' : ''}">${sectionHtml(b)}</div>`;
  if (S.section === 'type') allFonts().forEach((f) => loadFont(f.family));
  for (const [sel, top] of keep) { const el = $(sel, studio); if (el) el.scrollTop = top; }
}

const stageOpts = () => ({ trial: S.section === 'color' ? S.trial : null, mode: S.mode });

// Only the preview: used while a slider moves, so the controls keep focus.
function paintStage() {
  const b = cur();
  if (!b) return;
  $$('[data-stage]').forEach((el) => {
    el.setAttribute('style', styleVars(b, stageOpts()));
    const fn = STAGES[el.dataset.stage];
    if (fn) el.innerHTML = fn(b);
  });
}

// ---------- Home: the brainstorms ----------

function homeHtml() {
  const cards = S.list.map((b) => {
    loadBrainstormFonts(b);
    const m = b.metadata;
    const locked = LOCKABLE.filter((k) => m.locks[k]).length;
    const dots = m.colors.slice(0, 7).map((c) => `<i style="background:${c.hex}"></i>`).join('');
    return `<a class="bs-card" href="#/b/${b.id}/type">
      <div class="bs-prev">
        <div class="bs-half ds" style="${styleVars(b)}"><span class="bs-aa">Aa</span><span class="bs-dots">${dots}</span></div>
        <div class="bs-half ds" style="${styleVars(b, { mode: 'dark' })}"><span class="bs-btn dbtn s-${m.buttons.style} z-sm">Button</span>${progress(b, 64)}</div>
      </div>
      <div class="bs-foot">
        <div><div class="bs-name">${esc(b.title)}</div><div class="bs-sub">${esc(m.type.heading)} · ${esc(m.type.body)}</div></div>
        <span class="bs-locks" title="${locked} of 4 locked in">${LOCKABLE.map((k) => `<i class="${m.locks[k] ? 'on' : ''}"></i>`).join('')}</span>
        <button class="icon-btn sm" data-act="bs-menu" data-id="${b.id}" aria-label="More">${icon('more')}</button>
      </div>
    </a>`;
  }).join('');
  return `<div class="home">
    <div class="home-head">
      <h1>Brainstorms</h1>
      <button class="btn primary" data-act="new-bs">${icon('plus')}New brainstorm</button>
    </div>
    ${S.loaded && !S.list.length ? `<div class="empty"><div class="empty-art">${icon('sparkle')}</div><h2>Start a design brainstorm</h2><p>Each one is a design language for your Lake apps: a type pair, a palette for light and dark, a button style and a component feel.</p><button class="btn primary" data-act="new-bs">${icon('plus')}New brainstorm</button></div>` : ''}
    <div class="bs-grid">${cards}</div>
  </div>`;
}

// ---------- A brainstorm ----------

const HINT = {
  identity: '',
  type: 'Pick a text style, then click a font to use it for that style.',
  color: 'Click a palette color to explore it. Click a suggestion to try it as the accent; + saves it.',
  buttons: 'One button language for every app, drawn with your accent and fonts.',
  components: 'The feel of cards, inputs and controls, plus task checkboxes and progress.',
  mood: 'Things saved to this brainstorm from Inspiration.',
  board: '',
};

function barHtml(b) {
  const m = b.metadata;
  const key = S.section;
  const label = SECTIONS.find(([k]) => k === key)[1];
  const locked = !!m.locks[key];
  const lockBtn = LOCKABLE.includes(key)
    ? `<button class="btn sm ${locked ? 'locked' : 'lock'}" data-act="lock" data-key="${key}">${icon(locked ? 'lock' : 'unlock')}<span>${locked ? 'Locked in' : 'Lock in'}</span></button>` : '';
  const modeCtl = key === 'mood' ? '' : `<div class="seg-ctl mode-ctl" role="group" aria-label="Preview mode">
      <button data-act="mode" data-mode="light" class="${S.mode === 'light' ? 'on' : ''}" title="Light">${icon('sun')}<span>Light</span></button>
      <button data-act="mode" data-mode="dark" class="${S.mode === 'dark' ? 'on' : ''}" title="Dark">${icon('moon')}<span>Dark</span></button>
    </div>`;
  return `<div class="ws-bar">
    <input class="bs-title" data-act="title" value="${esc(b.title)}" aria-label="Brainstorm name" spellcheck="false" size="${Math.max(6, b.title.length + 1)}">
    <span class="crumb">${icon('right')}${label}</span>
    <span class="grow"></span>
    ${key === 'board' ? `<button class="btn sm" data-act="copy-tokens">${icon('copy')}<span>CSS tokens</span></button>` : ''}
    ${modeCtl}
    ${lockBtn}
    ${key === 'board' ? '' : `<button class="icon-btn sm${S.ctlHidden ? '' : ' on'}" data-act="toggle-ctl" aria-label="${S.ctlHidden ? 'Show' : 'Hide'} the side panel" title="${S.ctlHidden ? 'Show' : 'Hide'} the side panel">${icon('panel')}</button>`}
    <button class="icon-btn sm" data-act="bs-menu" data-id="${b.id}" aria-label="More">${icon('more')}</button>
  </div>`;
}

const lockedNote = (b, key) => (b.metadata.locks[key] ? `<p class="locked-note">${icon('lock')}Locked in. Unlock to change it.</p>` : '');
const ctlClass = (b, key) => `controls${b.metadata.locks[key] ? ' is-locked' : ''}`;
const ctlCol = (b, key, inner) => `<aside class="ws-ctl">${HINT[key] ? `<p class="hint">${HINT[key]}</p>` : ''}${lockedNote(b, key)}<div class="${ctlClass(b, key)}">${inner}</div></aside>`;

function sectionHtml(b) {
  switch (S.section) {
    case 'identity': return wordsHtml(b);
    case 'type': return typeHtml(b);
    case 'color': return colorHtml(b);
    case 'buttons': return buttonsHtml(b);
    case 'components': return componentsHtml(b);
    case 'mood': return moodHtml(b);
    default: return boardHtml(b);
  }
}
const stage = (b, name, cls = '') => `<div class="stage ds mode-${S.mode} ${cls}" data-stage="${name}" style="${styleVars(b, stageOpts())}">${STAGES[name](b)}</div>`;

function slider(label, path, value, min, max, step, fmt = (v) => v) {
  return `<label class="slider"><span class="sl-label">${label}</span><input type="range" data-bind="${path}" min="${min}" max="${max}" step="${step}" value="${value}"><output data-out="${path}">${fmt(value)}</output></label>`;
}
const choice = (path, value, options) => `<div class="seg-ctl">${options.map(([v, label]) => `<button data-act="set" data-path="${path}" data-value="${v}" class="${String(value) === String(v) ? 'on' : ''}">${label}</button>`).join('')}</div>`;
const FMT = {
  'type.base': (v) => `${v}px`,
  'type.tracking': (v) => `${Number(v).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}em`,
  'type.leading': (v) => Number(v).toFixed(2),
  'buttons.radius': (v) => (Number(v) >= 40 ? 'pill' : `${v}px`),
  'components.radius': (v) => `${v}px`,
  'dark.lift': (v) => `+${Math.round(Number(v) * 100)}`,
  'role.size': (v) => `${v}px`,
  'role.tracking': (v) => `${Number(v).toFixed(3).replace(/0+$/, '').replace(/\.$/, '')}em`,
  'components.cbRadius': (v) => (Number(v) >= 50 ? 'circle' : `${v}%`),
  'components.cbBorder': (v) => `${v}px`,
  'components.cbSize': (v) => `${Number(v).toFixed(2)}em`,
  'components.cbMarkW': (v) => Number(v).toFixed(1),
};

// ---------- Typography ----------

function typeHtml(b) {
  const t = b.metadata.type;
  const cr = textRole(t, S.role);
  const roleFont = cr.font;
  const roleWeight = cr.weight;
  const weights = weightsOf(roleFont).map((w) => `<button class="wchip${w === Number(roleWeight) ? ' on' : ''}" data-act="weight" data-w="${w}" style="font-family:${esc(stack(roleFont))};font-weight:${w}">${w}</button>`).join('');
  const fonts = allFonts().filter((f) => S.cat === 'All' || f.category === S.cat);
  const own = new Set(b.metadata.fonts.map((f) => f.family));
  const cards = fonts.map((f) => {
    const tags = TEXT_ROLES.filter(([k]) => (BASE_ROLES.includes(k) ? baseFont(t, k) === f.family : t.roles[k].font === f.family)).map(([k]) => ROLE_TAG[k]);
    const n = weightsOf(f.family).length;
    return `<div class="font-card${roleFont === f.family ? ' on' : ''}" role="button" tabindex="0" data-act="pick-font" data-family="${esc(f.family)}">
      <span class="fc-aa" style="font-family:${esc(stack(f.family))}">Aa</span>
      <span class="fc-name" style="font-family:${esc(stack(f.family))}">${esc(f.family)}</span>
      <span class="fc-meta">${esc(f.category || 'Font')} · ${n} weight${n === 1 ? '' : 's'}</span>
      ${tags.length ? `<span class="fc-tags">${tags.map((x) => `<i>${x}</i>`).join('')}</span>` : ''}
      ${own.has(f.family) && !tags.length ? `<button class="fc-x" data-act="drop-font" data-family="${esc(f.family)}" aria-label="Remove ${esc(f.family)}">${icon('x')}</button>` : ''}
    </div>`;
  }).join('');
  return `<div class="ws-stage">
      ${stage(b, 'type')}
    </div>
    ${ctlCol(b, 'type', `
      <div class="panel">
        <div class="panel-title">Text styles<span class="grow"></span><span class="dim small">A font click sets the one picked</span></div>
        <div class="ts-list">${TEXT_ROLES.map(([k, name, what]) => {
    const r = textRole(t, k);
    return `<button class="ts-row${S.role === k ? ' on' : ''}" data-act="role" data-role="${k}"><span class="ts-row-t"><b>${name}</b><small>${what}</small></span>
            <span class="ts-row-f" style="font-family:${esc(stack(r.font))};font-weight:${r.weight}${r.italic ? ';font-style:italic' : ''}">${esc(r.font)}<small>${r.weight}${r.linked ? ` · as ${r.base}` : ''}</small></span></button>`;
  }).join('')}</div>
      </div>
      ${roleEditor(t)}
      <div class="panel">
        <div class="panel-row"><span class="ctl-label">${esc(roleFont)} weights</span><span class="grow"></span>
          <button class="icon-btn sm" data-act="shuffle" title="Surprise me: a random popular font for this style" aria-label="Surprise me">${icon('shuffle')}</button></div>
        <div class="wchips">${weights}</div>
      </div>
      <div class="panel sliders">
        ${slider('Base size', 'type.base', t.base, 12, 22, 1, FMT['type.base'])}
        <label class="slider"><span class="sl-label">Scale</span><select data-bind="type.scale">${[[1.125, 'Major second'], [1.2, 'Minor third'], [1.25, 'Major third'], [1.333, 'Perfect fourth'], [1.414, 'Augmented fourth'], [1.5, 'Perfect fifth'], [1.618, 'Golden ratio']].map(([v, nm]) => `<option value="${v}"${Number(t.scale) === v ? ' selected' : ''}>${nm} · ${v}</option>`).join('')}</select></label>
        ${slider('Heading tracking', 'type.tracking', t.tracking, -0.08, 0.06, 0.005, FMT['type.tracking'])}
        ${slider('Line height', 'type.leading', t.leading, 1.2, 1.9, 0.05, FMT['type.leading'])}
      </div>
      <div class="panel">
        <form class="add-font" data-act="add-font" autocomplete="off">
          <div class="af-field">${icon('plus')}<input name="font" placeholder="Google Fonts link or font name" spellcheck="false" autocapitalize="off"><div class="af-suggest" hidden></div></div>
          <button class="btn sm" type="submit">Add</button>
        </form>
        <div class="cat-row">${CATS.map((c) => `<button class="chip${S.cat === c ? ' on' : ''}" data-act="cat" data-cat="${c}">${c === 'Sans Serif' ? 'Sans' : c === 'Handwriting' ? 'Script' : c === 'Monospace' ? 'Mono' : c}</button>`).join('')}</div>
        <div class="font-grid">${cards || '<p class="dim">No fonts in this group yet.</p>'}</div>
      </div>`)}`;
}

// The picked style's own settings: its font link, size, spacing, case and slant.
function roleEditor(t) {
  const k = S.role;
  if (BASE_ROLES.includes(k)) return '';
  const [, name, , base, extra = {}] = roleInfo(k);
  const r = textRole(t, k);
  const path = (x) => `type.roles.${k}.${x}`;
  const reset = (x) => (t.roles[k][x] !== '' && t.roles[k][x] !== (ROLE_DEFAULTS[k][x] ?? '') ? `<button class="icon-btn xs" data-act="role-reset" data-key="${x}" title="Back to automatic">${icon('x')}</button>` : '');
  const size = extra.size ? `<div class="ts-sl">${slider('Size', path('size'), r.size === '' ? roleSizeAuto(t, k) : r.size, 9, k === 'display' ? 96 : 28, 1, (v) => `${v}px`)}${reset('size')}</div>` : '';
  return `<div class="panel ts-edit">
    <div class="panel-title">${name}</div>
    <div class="panel-row"><span class="ctl-label">Font</span>${r.linked ? `<span class="chip on">Same as ${base}</span><span class="dim small">Click a font below to give it its own.</span>`
    : `<b class="ts-own">${esc(r.font)}</b><button class="btn xs" data-act="role-link">Use the ${base} font</button>`}</div>
    ${size}
    <div class="ts-sl">${slider('Letter spacing', path('tracking'), r.tracking, -0.08, 0.3, 0.005, FMT['type.tracking'])}${reset('tracking')}</div>
    <div class="slider"><span class="sl-label">Case</span>${choice(path('case'), r.case, [['', 'As typed'], ['upper', 'UPPER'], ['lower', 'lower'], ['smallcaps', 'Small caps']])}</div>
    <div class="slider"><span class="sl-label">Slant</span>${choice(path('italic'), String(!!r.italic), [['false', 'Upright'], ['true', 'Italic']])}</div>
    ${extra.tabular ? `<div class="slider"><span class="sl-label">Figures</span>${choice(path('tabular'), String(!!r.tabular), [['true', 'Even width'], ['false', 'Natural']])}</div>` : ''}
  </div>`;
}

function typeStage(b) {
  const t = b.metadata.type;
  const ladder = [['Display', '--t-d', 5], ['H1', '--t-h1', 4], ['H2', '--t-h2', 3], ['H3', '--t-h3', 2], ['Lead', '--t-lead', 1], ['Body', '--base', 0], ['Small', '--t-sm', -1]]
    .map(([n, v, k]) => `<div class="ladder-row"><span class="mono">${n} · ${Math.round(t.base * t.scale ** k)}px</span><span class="${k > 0 ? 'h' : ''}" style="font-size:var(${v})">${k > 1 ? 'Quiet water' : 'The lake keeps what you give it.'}</span></div>`).join('');
  const sample = { display: 'Quiet water', heading: 'Notes from the lake', sub: 'Projects this week', body: 'The lake keeps what you give it.', label: 'Save · Overview · All', meta: 'Dec 9 · 3 tasks · 4 min read', overline: 'Section', num: '8,412 · 68% · 12:40', mono: 'git main · 09:41' };
  const cls = { display: 't-display', heading: 'h', sub: 'h t-sub', body: '', label: 't-label', meta: 't-meta', overline: 't-overline', num: 't-num', mono: 'mono' };
  const roles = TEXT_ROLES.map(([k, name]) => {
    const r = textRole(t, k);
    const style = k === 'display' ? 'font-size:var(--t-h2)' : k === 'heading' ? 'font-size:var(--t-h3)' : k === 'sub' || k === 'num' ? 'font-size:var(--t-lead)' : '';
    return `<div class="ts-role"><span class="mono">${name} · ${esc(r.font)} ${r.weight}</span><span class="${cls[k]}" style="${style}">${sample[k]}</span></div>`;
  }).join('');
  return `<div class="spec">
    <div class="spec-page">
      <div class="eyebrow mono">Lake · Journal · No. 12</div>
      <h1 class="h t-display">Notes from the quiet lake</h1>
      <div class="t-meta muted-text">Wednesday, December 9 · 4 min read · Journal</div>
      <p class="lede">A design language for small, personal apps: calm, legible, and a little warm.</p>
      <p>Everything you capture lands in one place. Tasks, links, people and places sit side by side, and each app is a different window onto the same water. Good type makes that feel like one home rather than many rooms.</p>
      <h3 class="h t-sub" style="font-size:var(--t-h3)">What it should feel like</h3>
      <p>Quick to read on a phone at night, unhurried on a big screen. Numbers line up: <span class="mono">12:40 · 3 tasks · 68%</span>.</p>
      <div class="ts-nums">
        <div><span class="t-num" style="font-size:var(--t-h2)">8,412</span><span class="w-label">steps today</span></div>
        <div><span class="t-num" style="font-size:var(--t-h2)">68%</span><span class="w-label">of the goal</span></div>
        <div><span class="t-num" style="font-size:var(--t-h2)">7h 40m</span><span class="w-label">asleep</span></div>
      </div>
      <div class="ts-ui">
        <div class="tabs"><span class="on">Overview</span><span>Activity</span><span>Notes</span></div>
        <div class="scene-row"><span class="${btnCls(b)}">Save note</span><span class="${btnCls(b, 'sec')}">Cancel</span><span class="dchip on">All</span><span class="dchip">Tasks</span><span class="tag">garden</span></div>
      </div>
    </div>
    <div class="spec-side">
      <div class="aa-pair"><span class="h aa">Aa</span><span class="aa aa-b">Aa</span></div>
      <div class="ts-roles">${roles}</div>
      <div class="ladder">${ladder}</div>
    </div>
  </div>`;
}

// ---------- Color ----------

function swatch(hex, { act = 'try', label = '', save = true, size = '' } = {}) {
  const saved = cur()?.metadata.colors.some((c) => c.hex === hex);
  return `<div class="sw ${size}" style="--c:${hex};--i:${ink(hex)}">
    <button class="sw-chip" data-act="${act}" data-hex="${hex}" title="${hex}${act === 'try' ? ' · click to try as the accent' : ''}"><span>${label || hex}</span></button>
    ${save ? `<button class="sw-save${saved ? ' saved' : ''}" data-act="save-color" data-hex="${hex}" title="${saved ? 'In your palette' : 'Save to palette'}">${icon(saved ? 'check' : 'plus')}</button>` : ''}
  </div>`;
}

function inspoPalettes(list) {
  return list.slice(0, 12).map((x) => `<div class="inspo-pal">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : ''}<div class="inspo-sw">${x.palette.map((h) => swatch(h, { size: 'sm' })).join('')}</div></div>`).join('');
}

function colorHtml(b) {
  const m = b.metadata;
  S.sel = S.sel && normHex(S.sel) ? S.sel : roleHex(b, 'accent');
  const sel = S.sel;
  const palette = m.colors.map((c, i) => `<div class="pal${c.hex === sel ? ' on' : ''}" style="--c:${c.hex};--i:${ink(c.hex)}">
      <button class="pal-chip" data-act="select-color" data-hex="${c.hex}">${c.role ? `<span class="pal-role">${c.role}</span>` : ''}</button>
      <div class="pal-foot"><span class="pal-hex">${c.hex}</span><button class="icon-btn xs" data-act="color-menu" data-i="${i}" aria-label="Color options">${icon('more')}</button></div>
    </div>`).join('');
  const scale = tonalScale(sel).map((h, i) => swatch(h, { label: String(STEPS[i]) })).join('');
  const harm = harmonies(sel).map(([name, list]) => `<div class="harm"><span class="harm-name">${name}</span><div class="harm-row">${list.map((h) => swatch(h)).join('')}</div></div>`).join('');
  const neutrals = tintedNeutrals(sel).map((h) => swatch(h)).join('');
  const grads = gradientIdeas(sel).map((g, i) => `<div class="grad" style="background:${gradCss(g)}">
      <span class="grad-name">${g.name}</span>
      <button class="btn glass xs" data-act="save-grad" data-i="${i}">${icon('plus')}Save</button>
    </div>`).join('');
  const savedGrads = m.gradients.map((g, i) => `<div class="grad small" style="background:${gradCss(g)}"><button class="icon-btn xs on-dark" data-act="drop-grad" data-i="${i}" aria-label="Remove gradient">${icon('x')}</button>${i === 0 ? '<span class="grad-name">Main</span>' : `<button class="btn glass xs" data-act="main-grad" data-i="${i}">Make main</button>`}</div>`).join('');
  const mine = inspoOf(b).filter((x) => x.palette.length);
  const others = (S.inspo || []).filter((x) => x.palette.length && !mine.includes(x));
  const d = m.dark;
  const dr = darkRoles(b);
  const tintHex = fromOklch(0.215, 0.028, toOklch(roleHex(b, 'accent'))[2]);
  const bgs = [...DARK_BGS, ['Accent tint', 'tint']].map(([name, v]) => {
    const hex = v === 'tint' ? tintHex : v;
    const on = d.background === v;
    return `<button class="dbg${on ? ' on' : ''}" data-act="dark-bg" data-value="${v}" style="background:${hex};color:${fromOklch(0.9, 0.01, toOklch(hex)[2])}" title="${name} ${hex}"><span>${name}</span></button>`;
  }).join('');
  const custom = !DARK_BGS.some(([, v]) => v === d.background) && d.background !== 'tint';
  const accents = [['', 'Same'], ...m.colors.filter((c) => c.role !== 'background' && c.role !== 'surface' && c.role !== 'text').map((c) => [c.hex, ''])];
  const accentChips = accents.map(([hex, label]) => `<button class="acc-chip${(d.accent || '') === hex ? ' on' : ''}" data-act="dark-accent" data-hex="${hex}" ${hex ? `style="background:${hex}" title="${hex}"` : ''}>${label}</button>`).join('')
    + [lighten(roleHex(b, 'accent'), 0.08), lighten(roleHex(b, 'accent'), 0.16)].map((h) => `<button class="acc-chip${d.accent === h ? ' on' : ''}" data-act="dark-accent" data-hex="${h}" style="background:${h}" title="Lighter: ${h}"></button>`).join('');
  const trial = S.trial ? `<div class="trial-bar"><span class="trial-dot" style="background:${S.trial}"></span><span>Trying <b>${S.trial}</b></span>
      <button class="btn sm" data-act="save-color" data-hex="${S.trial}">Save</button>
      <button class="btn primary sm" data-act="make-accent" data-hex="${S.trial}">Make it the accent</button>
      <button class="icon-btn sm" data-act="end-trial" aria-label="Stop trying">${icon('x')}</button></div>` : '';
  return `<div class="ws-stage">${stage(b, 'color')}${trial}</div>
    ${ctlCol(b, 'color', `
      <div class="panel">
        <div class="panel-title">Palette</div>
        <div class="palette">${palette}</div>
        <form class="pal-add" data-act="add-color" autocomplete="off">
          <input type="color" name="pick" value="${sel.toLowerCase()}" aria-label="Pick a color">
          <input name="hex" placeholder="#hex" spellcheck="false" autocapitalize="off" maxlength="7">
          <button class="btn sm" type="submit">Add</button>
        </form>
      </div>
      <div class="panel">
        <div class="panel-title">${icon('moon')}Dark mode<span class="grow"></span>${S.mode === 'dark' ? '' : '<button class="btn xs" data-act="mode" data-mode="dark">Preview</button>'}</div>
        <div class="dark-bgs">${bgs}</div>
        <form class="pal-add" data-act="dark-custom" autocomplete="off">
          <span class="dbg-custom${custom ? ' on' : ''}" style="background:${dr.background}"></span>
          <input name="hex" placeholder="Your own #hex" spellcheck="false" autocapitalize="off" maxlength="7" value="${custom ? esc(d.background) : ''}">
          <button class="btn sm" type="submit">Use</button>
        </form>
        ${slider('Surface lift', 'dark.lift', d.lift, 0.02, 0.12, 0.005, FMT['dark.lift'])}
        <div class="ctl-label">Accent in dark mode</div><div class="acc-chips">${accentChips}</div>
        <div class="dark-strip">${['background', 'surface', 'text', 'muted', 'accent'].map((r) => `<span style="background:${dr[r]};color:${ink(dr[r])}" title="${r} ${dr[r]}">${r}</span>`).join('')}</div>
      </div>
      <div class="panel">
        <div class="panel-title"><span class="sel-dot" style="background:${sel}"></span>Exploring ${sel}</div>
        <div class="ex-block"><span class="harm-name">Tints and shades</span><div class="scale-row">${scale}</div></div>
        ${harm}
        <div class="ex-block"><span class="harm-name">Neutrals with a hint of it</span><div class="harm-row">${neutrals}</div></div>
        <div class="ex-block"><span class="harm-name">Gradients</span><div class="grads">${grads}</div></div>
      </div>
      ${m.gradients.length ? `<div class="panel"><div class="panel-title">Saved gradients</div><div class="grads">${savedGrads}</div></div>` : ''}
      <div class="panel"><div class="panel-title">From this brainstorm’s inspiration</div>
        ${mine.length ? `<div class="inspo-grid">${inspoPalettes(mine)}</div>` : `<p class="dim">Colors from images you save to this brainstorm in <a href="#/inspiration">Inspiration</a> show up here.</p>`}
        ${others.length ? `<details class="more-inspo"><summary>Other inspiration (${others.length})</summary><div class="inspo-grid">${inspoPalettes(others)}</div></details>` : ''}
      </div>`)}`;
}

let chartN = 0;
function chartSvg(points = [22, 30, 26, 38, 34, 46, 41, 52, 48, 60, 57, 66], h = 80) {
  const id = `cg${++chartN}`;
  const w = 240;
  const max = Math.max(...points) * 1.1;
  const xy = points.map((p, i) => [(i / (points.length - 1)) * w, h - (p / max) * h]);
  const line = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const [lx, ly] = xy[xy.length - 1];
  return `<svg class="chart" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--acc);stop-opacity:.32"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></linearGradient></defs>
    <path d="${line} L${w},${h} L0,${h} Z" fill="url(#${id})" stroke="none"/>
    <path d="${line}" fill="none" style="stroke:var(--acc)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${lx}" cy="${ly}" r="3.5" style="fill:var(--surf);stroke:var(--acc)" stroke-width="2" vector-effect="non-scaling-stroke"/>
  </svg>`;
}
const chartCard = () => `<div class="card w-chart">
    <div class="w-head"><span class="w-label">Focus this week</span><span class="pill">+12%</span></div>
    <div class="w-num h">32.4<small>h</small></div>
    ${chartSvg()}
    <div class="w-axis mono"><span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span></div>
  </div>`;
const iconsCard = () => `<div class="card w-icons">
    <div class="w-label">Icons</div>
    <div class="icon-row">
      <span class="ic on">${icon('home')}</span><span class="ic">${icon('search')}</span><span class="ic">${icon('calendar')}</span><span class="ic">${icon('bell')}<i class="dot"></i></span><span class="ic">${icon('sliders')}</span>
    </div>
    <div class="icon-tiles">
      <span class="tile t1">${icon('heart')}</span><span class="tile t2">${icon('star')}</span><span class="tile t3">${icon('chart')}</span><span class="tile t4">${icon('folder')}</span>
    </div>
  </div>`;

// ---------- Checkboxes and progress ----------

const CHECK_STYLES = [['rounded', 'Rounded'], ['square', 'Square'], ['circle', 'Circle'], ['outline', 'Outline'], ['soft', 'Soft'], ['bold', 'Bold'], ['dot', 'Dot'], ['minimal', 'Minimal']];
// A checkbox is made of these switches; each style is a set of them.
const CB = { cbRadius: 28, cbBorder: 1.6, cbSize: 1.3, cbColor: 'muted', cbFill: 'fill', cbMark: 'check', cbMarkW: 3, cbEmpty: 'none' };
const CHECK_PRESETS = {
  rounded: { ...CB },
  square: { ...CB, cbRadius: 10 },
  circle: { ...CB, cbRadius: 50 },
  outline: { ...CB, cbRadius: 50, cbFill: 'outline', cbMarkW: 3.2 },
  soft: { ...CB, cbRadius: 50, cbBorder: 0, cbEmpty: 'tint', cbFill: 'soft' },
  bold: { ...CB, cbRadius: 24, cbBorder: 2.6, cbColor: 'text', cbMarkW: 3.6 },
  dot: { ...CB, cbRadius: 50, cbBorder: 1.8, cbFill: 'outline', cbMark: 'dot' },
  minimal: { ...CB, cbRadius: 30, cbBorder: 1, cbSize: 1.12, cbFill: 'mark', cbMarkW: 2.4 },
};
const checkPreset = (c) => CHECK_STYLES.map(([k]) => k).find((k) => Object.entries(CHECK_PRESETS[k]).every(([x, v]) => String(c[x]) === String(v))) || '';
const CB_BORDER = { muted: 'color-mix(in oklab, var(--txt) 30%, transparent)', text: 'color-mix(in oklab, var(--txt) 75%, transparent)', accent: 'var(--acc)' };
const TAG_STYLE = {
  soft: ['color-mix(in oklab, var(--acc2) 16%, transparent)', 'transparent', '.55em'],
  outline: ['transparent', 'color-mix(in oklab, var(--acc2) 55%, transparent)', '.55em'],
  solid: ['var(--acc2)', 'transparent', '.55em'],
  text: ['transparent', 'transparent', '0'],
};
// The checkbox and task-row switches as CSS variables.
function checkTokens(c) {
  const [tagBg, tagBd, tagPx] = TAG_STYLE[c.tagStyle] || TAG_STYLE.soft;
  return {
    '--cb-r': `${clamp(Number(c.cbRadius), 0, 50)}%`, '--cb-bw': `${Number(c.cbBorder)}px`, '--cb-s': `${Number(c.cbSize)}em`,
    '--cb-bc': CB_BORDER[c.cbColor] || CB_BORDER.muted, '--cb-mw': Number(c.cbMarkW),
    '--cb-bg': c.cbEmpty === 'tint' ? 'color-mix(in oklab, var(--txt) 9%, transparent)' : c.cbEmpty === 'surface' ? 'var(--surf)' : 'transparent',
    '--tag-bg': tagBg, '--tag-bd': tagBd, '--tag-px': tagPx, '--tag-c': c.tagStyle === 'solid' ? '#fff' : 'color-mix(in oklab, var(--acc2) 75%, var(--txt))',
    '--due-c': { muted: 'var(--mut)', text: 'var(--txt)' }[c.dueStyle] || 'var(--acc)',
    '--task-gap': `${{ tight: 0.3, roomy: 0.95 }[c.taskSpace] ?? 0.55}em`,
  };
}
const cbVars = (v) => Object.entries(checkTokens({ ...CB, ...v })).filter(([k]) => k.startsWith('--cb')).map(([k, x]) => `${k}:${x}`).join(';');
const PROGRESS_STYLES = [['bar', 'Thin bar'], ['thick', 'Thick bar'], ['segments', 'Segments'], ['dots', 'Steps'], ['ring', 'Ring'], ['pie', 'Pie']];
const ROUND = new Set(['ring', 'pie']);
// A task checkbox drawn from the brainstorm's switches, or from one style's (for the style tiles).
function checkbox(b, done, style = null) {
  const c = style ? { ...CB, ...CHECK_PRESETS[style] } : b.metadata.components;
  const mark = !done ? '' : c.cbMark === 'dot' ? '<i class="cb-dot"></i>' : c.cbMark === 'dash' ? '<i class="cb-dash"></i>' : c.cbMark === 'none' ? '' : icon('check');
  return `<span class="cb f-${c.cbFill}${done ? ' on' : ''}"${style ? ` style="${cbVars(CHECK_PRESETS[style])}"` : ''}>${mark}</span>`;
}
function progress(b, p, style = b.metadata.components.progress) {
  switch (style) {
    case 'thick': return `<div class="pg pg-thick"><i style="width:${p}%"></i></div>`;
    case 'segments': return `<div class="pg pg-seg">${Array.from({ length: 10 }, (_, i) => `<i class="${i < Math.round(p / 10) ? 'on' : ''}"></i>`).join('')}</div>`;
    case 'dots': return `<div class="pg pg-dots">${Array.from({ length: 5 }, (_, i) => `<i class="${i < Math.round(p / 20) ? 'on' : ''}"></i>`).join('')}</div>`;
    case 'ring': return `<span class="pg-ring"><svg viewBox="0 0 36 36"><circle class="trk" cx="18" cy="18" r="15"/><circle class="val" cx="18" cy="18" r="15" pathLength="100" style="stroke-dasharray:${p} 100"/></svg>${p >= 100 ? icon('check') : `<b>${p}</b>`}</span>`;
    case 'pie': return `<span class="pg-pie" style="--p:${p}">${p >= 100 ? icon('check') : ''}</span>`;
    default: return `<div class="pg pg-bar"><i style="width:${p}%"></i></div>`;
  }
}
const TASKS = [['Pick the heading font', true], ['Save three colors', true], ['Try neumorphic buttons', false, '<span class="tag">design</span>'], ['Lock in the palette', false, '<span class="due mono">5 pm</span>']];
function taskCard(b) {
  const c = b.metadata.components;
  const round = ROUND.has(c.progress);
  return `<div class="card w-tasks done-${c.done} tl-${c.taskLines}">
    <div class="w-head"><span class="h w-title">Today</span>${round ? progress(b, 50) : '<span class="mono count">2 / 4</span>'}</div>
    ${TASKS.map(([t, done, extra = '']) => `<div class="task${done ? ' done' : ''}">${checkbox(b, done)}<span>${t}</span>${extra}</div>`).join('')}
    ${round ? '' : progress(b, 50)}
  </div>`;
}
const PROJECTS = [['Lake Design', '12 tasks · due Friday', 68, 'layers'], ['Garden beds', '5 tasks', 35, 'sparkle'], ['Taxes', 'Finished', 100, 'folder']];
function projectsCard(b) {
  const round = ROUND.has(b.metadata.components.progress);
  return `<div class="card w-projects">
    <div class="w-head"><span class="h w-title">Projects</span><span class="w-label">3 active</span></div>
    ${PROJECTS.map(([name, sub, p]) => (round
    ? `<div class="proj">${progress(b, p)}<span class="lt"><b>${name}</b><small>${sub}</small></span></div>`
    : `<div class="proj col"><div class="proj-top"><span class="lt"><b>${name}</b><small>${sub}</small></span><span class="mono pct">${p}%</span></div>${progress(b, p)}</div>`)).join('')}
  </div>`;
}

function contrastBadge(label, a, b2, large = false) {
  const r = contrast(a, b2);
  const grade = r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? (large ? 'AA large' : 'Large only') : 'Fails';
  return `<span class="cbadge ${r >= 4.5 ? 'ok' : r >= 3 ? 'meh' : 'bad'}"><i style="background:${b2};color:${a}">Aa</i>${label}<b>${r.toFixed(1)}</b><em>${grade}</em></span>`;
}
function colorStage(b) {
  const acc = S.trial || roleIn(b, 'accent');
  const bg = roleIn(b, 'background');
  const surf = roleIn(b, 'surface');
  const txt = roleIn(b, 'text');
  return `<div class="w-grid">${chartCard()}${iconsCard()}${taskCard(b)}</div>
    <div class="contrast-row">
      ${contrastBadge('Text on background', txt, bg)}
      ${contrastBadge('Muted on surface', roleIn(b, 'muted'), surf)}
      ${contrastBadge('Accent on surface', acc, surf, true)}
      ${contrastBadge('Label on accent', ink(acc), acc)}
    </div>`;
}

// ---------- Buttons ----------

const BUTTON_STYLES = [
  ['flat', 'Flat', 'Solid accent, no depth.'],
  ['outline', 'Outline', 'A line and the accent.'],
  ['soft', 'Soft', 'A tint of the accent.'],
  ['neo', 'Neumorphic', 'Pressed out of the surface.'],
  ['skeuo', 'Skeuomorphic', 'Glossy, beveled, tactile.'],
  ['tactile', 'Tactile', 'A key you press down.'],
  ['glass', 'Glass', 'Frosted and see-through.'],
  ['gradient', 'Gradient', 'A glow of accent colors.'],
  ['brutal', 'Brutalist', 'Thick lines, hard shadow.'],
  ['keycap', 'Matte keycap', 'A crisp plinth under a matte key.'],
  ['detent', 'Recessed', 'Sits in a channel cut into the surface.'],
  ['ceramic', 'Warm ceramic', 'Soft neumorphism, lit from above.'],
  ['lens', 'Lens', 'Lit from inside, with a warm glow.'],
  ['chamfer', 'Chamfered', 'A tight rim and a fine bevel.'],
  ['console', 'Console', 'A hardware key with a glowing light.'],
  ['press', 'Quiet press', 'Flat, with a thin pressed lip.'],
];
const btnCls = (b, extra = '') => `dbtn s-${b.metadata.buttons.style} z-${b.metadata.buttons.size}${b.metadata.buttons.case === 'upper' ? ' upper' : ''} ${extra}`;

function buttonsHtml(b) {
  const bt = b.metadata.buttons;
  const vars = styleVars(b, { mode: S.mode });
  const gallery = BUTTON_STYLES.map(([k, name, note]) => `<button class="opt${bt.style === k ? ' on' : ''}" data-act="set" data-path="buttons.style" data-value="${k}">
      <div class="opt-stage ds" style="${vars}">
        <span class="dbtn s-${k} z-sm">Continue</span>
        <span class="dbtn s-${k} z-sm sec">Cancel</span>
        <span class="dbtn s-${k} z-sm icon">${icon('heart')}</span>
      </div>
      <div class="opt-foot"><b>${name}</b><span>${note}</span></div>
    </button>`).join('');
  return `<div class="ws-stage">${stage(b, 'buttons')}</div>
    ${ctlCol(b, 'buttons', `
      <div class="panel sliders">
        ${slider('Corner radius', 'buttons.radius', bt.radius, 0, 40, 1, FMT['buttons.radius'])}
        <div class="slider"><span class="sl-label">Size</span>${choice('buttons.size', bt.size, [['sm', 'Small'], ['md', 'Medium'], ['lg', 'Large']])}</div>
        <div class="slider"><span class="sl-label">Label</span>${choice('buttons.case', bt.case, [['sentence', 'Sentence'], ['upper', 'UPPERCASE']])}</div>
      </div>
      <div class="opts">${gallery}</div>`)}`;
}
function buttonsStage(b) {
  return `<div class="btn-scene">
    <div class="card dialog">
      <div class="h d-title">Publish this brainstorm?</div>
      <p>It becomes the design language your Lake apps follow. You can still change it later.</p>
      <div class="d-actions"><span class="${btnCls(b, 'sec')}">Not yet</span><span class="${btnCls(b)}">Publish</span></div>
    </div>
    <div class="scene-col">
      <div class="scene-row"><span class="${btnCls(b)}">${icon('plus')}New task</span><span class="${btnCls(b, 'sec')}">${icon('calendar')}Schedule</span></div>
      <div class="scene-row"><span class="${btnCls(b, 'icon')}">${icon('heart')}</span><span class="${btnCls(b, 'icon sec')}">${icon('star')}</span><span class="${btnCls(b, 'icon sec')}">${icon('send')}</span><span class="${btnCls(b, 'icon sec')}">${icon('more')}</span></div>
      <div class="scene-row"><span class="${btnCls(b, 'wide')}">Save to Lake</span></div>
      <div class="scene-row"><span class="${btnCls(b, 'pressed')}">Pressed</span><span class="${btnCls(b, 'sec disabled')}">Disabled</span></div>
    </div>
  </div>
  <div class="all-styles">${BUTTON_STYLES.map(([k, name]) => `<div class="as-cell"><span class="dbtn s-${k} z-sm">${name}</span></div>`).join('')}</div>`;
}

// ---------- Components ----------

function componentsHtml(b) {
  const c = b.metadata.components;
  const vars = styleVars(b, { mode: S.mode });
  const curCheck = checkPreset(c);
  const checks = CHECK_STYLES.map(([k, name]) => `<button class="opt${curCheck === k ? ' on' : ''}" data-act="set" data-path="components.check" data-value="${k}">
      <div class="opt-stage ds col" style="${vars}">
        <div class="task done done-${c.done}">${checkbox(b, true, k)}<span>Done</span></div>
        <div class="task">${checkbox(b, false, k)}<span>To do</span></div>
      </div>
      <div class="opt-foot"><b>${name}</b></div>
    </button>`).join('');
  const progs = PROGRESS_STYLES.map(([k, name]) => `<button class="opt${c.progress === k ? ' on' : ''}" data-act="set" data-path="components.progress" data-value="${k}">
      <div class="opt-stage ds ${ROUND.has(k) ? '' : 'col'}" style="${vars}">${ROUND.has(k) ? `${progress(b, 35, k)}${progress(b, 70, k)}${progress(b, 100, k)}` : `${progress(b, 35, k)}${progress(b, 70, k)}`}</div>
      <div class="opt-foot"><b>${name}</b></div>
    </button>`).join('');
  return `<div class="ws-stage">${stage(b, 'components')}</div>
    ${ctlCol(b, 'components', `
      <div class="panel sliders">
        ${slider('Corner radius', 'components.radius', c.radius, 0, 32, 1, FMT['components.radius'])}
        <div class="slider"><span class="sl-label">Cards</span>${choice('components.card', c.card, [['filled', 'Filled'], ['outlined', 'Outlined'], ['elevated', 'Elevated']])}</div>
        <div class="slider"><span class="sl-label">Shadow</span>${choice('components.shadow', c.shadow, [['none', 'None'], ['soft', 'Soft'], ['lifted', 'Lifted'], ['hard', 'Hard']])}</div>
        <div class="slider"><span class="sl-label">Borders</span>${choice('components.border', c.border, [['none', 'None'], ['hairline', 'Hairline'], ['strong', 'Strong']])}</div>
        <div class="slider"><span class="sl-label">Density</span>${choice('components.density', c.density, [['compact', 'Compact'], ['regular', 'Regular'], ['airy', 'Airy']])}</div>
      </div>
      <div class="panel">
        <div class="panel-title">Task checkbox<span class="grow"></span><span class="dim small">${curCheck ? '' : 'Your own'}</span></div>
        <div class="opts small">${checks}</div>
        <div class="sliders">
          ${slider('Corners', 'components.cbRadius', c.cbRadius, 0, 50, 1, FMT['components.cbRadius'])}
          ${slider('Border', 'components.cbBorder', c.cbBorder, 0, 4, 0.2, FMT['components.cbBorder'])}
          ${slider('Size', 'components.cbSize', c.cbSize, 0.9, 2, 0.05, FMT['components.cbSize'])}
          ${slider('Check mark weight', 'components.cbMarkW', c.cbMarkW, 1.4, 4.4, 0.1, FMT['components.cbMarkW'])}
          <div class="slider"><span class="sl-label">Border color</span>${choice('components.cbColor', c.cbColor, [['muted', 'Light'], ['text', 'Dark'], ['accent', 'Accent']])}</div>
          <div class="slider"><span class="sl-label">Empty box</span>${choice('components.cbEmpty', c.cbEmpty, [['none', 'Clear'], ['tint', 'Tinted'], ['surface', 'White']])}</div>
          <div class="slider"><span class="sl-label">When done</span>${choice('components.cbFill', c.cbFill, [['fill', 'Filled'], ['outline', 'Outline'], ['soft', 'Soft'], ['mark', 'Just the mark']])}</div>
          <div class="slider"><span class="sl-label">Mark</span>${choice('components.cbMark', c.cbMark, [['check', 'Check'], ['dot', 'Dot'], ['dash', 'Dash'], ['none', 'None']])}</div>
        </div>
      </div>
      <div class="panel sliders">
        <div class="panel-title">Task rows</div>
        <div class="slider"><span class="sl-label">Done tasks</span>${choice('components.done', c.done, [['strike', 'Strike'], ['fade', 'Fade'], ['both', 'Both'], ['none', 'Neither']])}</div>
        <div class="slider"><span class="sl-label">Between tasks</span>${choice('components.taskLines', c.taskLines, [['none', 'Space'], ['line', 'Lines']])}</div>
        <div class="slider"><span class="sl-label">Spacing</span>${choice('components.taskSpace', c.taskSpace, [['tight', 'Tight'], ['regular', 'Regular'], ['roomy', 'Roomy']])}</div>
        <div class="slider"><span class="sl-label">Tags</span>${choice('components.tagStyle', c.tagStyle, [['soft', 'Soft'], ['outline', 'Outline'], ['solid', 'Solid'], ['text', 'Text']])}</div>
        <div class="slider"><span class="sl-label">Due time</span>${choice('components.dueStyle', c.dueStyle, [['accent', 'Accent'], ['muted', 'Muted'], ['text', 'Text']])}</div>
      </div>
      <div class="panel">
        <div class="panel-title">Progress for tasks and projects</div>
        <div class="opts small">${progs}</div>
      </div>`)}`;
}
const segCtl = () => '<div class="seg"><span>Day</span><span class="on">Week</span><span>Month</span></div>';
const formCard = (b) => `<div class="card comp-form">
    <div class="h c-title">New entry</div>
    <label class="field"><span>Title</span><span class="input focus">Morning swim<i class="caret"></i></span></label>
    <label class="field"><span>Where</span><span class="input muted-text">Add a place</span></label>
    <div class="row-between"><span>Remind me</span><span class="switch on"><i></i></span></div>
    <div class="row-between"><span>Share with family</span><span class="switch"><i></i></span></div>
    <div class="d-actions"><span class="${btnCls(b, 'sec')}">Cancel</span><span class="${btnCls(b)}">Save</span></div>
  </div>`;
const chipsRow = () => '<div class="chips"><span class="dchip on">All</span><span class="dchip">Tasks</span><span class="dchip">Links</span><span class="dchip">People</span><span class="dchip">Places</span></div>';
const listCard = () => `<div class="card comp-list">
    <div class="lrow"><span class="lic">${icon('calendar')}</span><span class="lt"><b>Calendar</b><small>3 events today</small></span><span class="badge">3</span>${icon('right', 'chev')}</div>
    <div class="lrow"><span class="lic">${icon('folder')}</span><span class="lt"><b>Projects</b><small>Garden, Lake apps</small></span>${icon('right', 'chev')}</div>
    <div class="lrow"><span class="lic">${icon('bell')}</span><span class="lt"><b>Reminders</b><small>Next at 5:00 pm</small></span>${icon('right', 'chev')}</div>
  </div>`;
const statCard = (b) => `<div class="card stat"><span class="w-label">Steps today</span><span class="h stat-num">8,412</span>${ROUND.has(b.metadata.components.progress) ? '' : progress(b, 84)}<span class="mono muted-text">84% of 10,000</span></div>`;
function componentsStage(b) {
  return `<div class="comp-grid">
    <div class="comp-col">${formCard(b)}${taskCard(b)}</div>
    <div class="comp-col">
      <div class="card comp-controls">
        <div class="tabs"><span class="on">Overview</span><span>Activity</span><span>Notes</span></div>
        ${segCtl()}
        ${chipsRow()}
        <div class="checks">${checkbox(b, true)}Done ${checkbox(b, false)}Not yet <span class="radio on"></span>One <span class="radio"></span>Other</div>
        <div class="range"><i style="width:62%"></i><b style="left:62%"></b></div>
      </div>
      ${projectsCard(b)}
    </div>
    <div class="comp-col">
      <div class="card comp-search"><span class="input">${icon('search')}<span class="muted-text">Search the lake</span></span></div>
      ${statCard(b)}
      ${listCard()}
      <div class="dtoast">${icon('check')}Saved to Lake<span class="toast-act">Undo</span></div>
    </div>
  </div>`;
}

// ---------- Mood board ----------

function moodHtml(b) {
  const mine = inspoOf(b);
  const tiles = mine.map((x) => `<figure class="mood-tile">
      <a href="${esc(x.url)}" target="_blank" rel="noopener">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : `<div class="mood-text"><b>${esc(x.title)}</b><span>${esc(x.summary.slice(0, 160))}</span></div>`}</a>
      <figcaption><span class="mood-title">${esc(x.title)}</span><span class="mood-host">${esc(x.host)}</span></figcaption>
      ${x.palette.length ? `<div class="mood-pal">${x.palette.map((h) => `<button data-act="select-palette-color" data-hex="${h}" style="background:${h}" title="Save ${h} to the palette"></button>`).join('')}</div>` : ''}
      <button class="icon-btn xs on-dark mood-x" data-act="mood-remove" data-id="${x.id}" aria-label="Remove from this brainstorm">${icon('x')}</button>
    </figure>`).join('');
  const rest = (S.inspo || []).filter((x) => !mine.includes(x));
  const q = (S.moodQ || '').toLowerCase();
  const pick = rest.filter((x) => !q || `${x.title} ${x.host}`.toLowerCase().includes(q)).map((x) => `<div class="pick-item">
      ${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : `<span class="pick-ph">${icon('image')}</span>`}
      <span class="lt"><b>${esc(x.title)}</b><small>${esc(x.host)}</small></span>
      <button class="icon-btn sm" data-act="mood-add" data-id="${x.id}" aria-label="Add to this brainstorm">${icon('plus')}</button>
    </div>`).join('');
  return `<div class="ws-stage">
      ${mine.length ? `<div class="mood">${tiles}</div>` : `<div class="empty"><div class="empty-art">${icon('image')}</div><h2>Nothing saved here yet</h2><p>Open something in <a href="#/inspiration">Inspiration</a> and use the <b>+</b> by <b>Brainstorms</b> in its panel, or add from the list on the right.</p></div>`}
    </div>
    <aside class="ws-ctl"><p class="hint">${HINT.mood}</p>
      <div class="panel">
        <div class="panel-title">Add from Inspiration</div>
        <input class="find" data-act="mood-q" placeholder="Filter" value="${esc(S.moodQ || '')}">
        <div class="pick-list">${pick || `<p class="dim">${rest.length ? 'Nothing matches.' : 'Everything in Inspiration is here.'}</p>`}</div>
      </div>
    </aside>`;
}

// ---------- Put together ----------

function cssTokens(b) {
  const m = b.metadata;
  const tk = tokens(b);
  const dr = darkRoles(b);
  const named = m.colors.filter((c) => !c.role).map((c, i) => `  --color-${i + 1}: ${c.hex};`);
  return [
    `/* ${b.title} · Lake Design */`,
    `/* <link rel="stylesheet" href="${fontHref([m.type.heading, m.type.body, m.type.mono])}"> */`,
    ':root {',
    `  --font-heading: ${tk['--fh']};`, `  --font-heading-weight: ${m.type.headingWeight};`,
    `  --font-body: ${tk['--fb']};`, `  --font-body-weight: ${m.type.bodyWeight};`,
    `  --font-mono: ${tk['--fm']};`,
    ...TEXT_ROLES.filter(([k]) => !BASE_ROLES.includes(k)).flatMap(([k]) => [`  --font-${k}: ${tk[`--f-${k}`]};`, `  --font-${k}-weight: ${tk[`--fw-${k}`]};`, ...(tk[`--fs-${k}`] ? [`  --text-${k}: ${tk[`--fs-${k}`]};`] : [])]),
    `  --text-base: ${tk['--base']};`, `  --text-small: ${tk['--t-sm']};`, `  --text-lead: ${tk['--t-lead']};`,
    `  --text-h3: ${tk['--t-h3']};`, `  --text-h2: ${tk['--t-h2']};`, `  --text-h1: ${tk['--t-h1']};`, `  --text-display: ${tk['--t-d']};`,
    `  --leading: ${m.type.leading};`, `  --tracking-heading: ${m.type.tracking}em;`,
    ...ROLES.map((r) => `  --color-${r}: ${roleHex(b, r)};`),
    `  --color-on-accent: ${tk['--acc-ink']};`,
    ...named,
    ...m.gradients.map((g, i) => `  --gradient-${i + 1}: ${gradCss(g)};`),
    `  --radius: ${tk['--r']};`, `  --radius-button: ${m.buttons.radius >= 40 ? '999px' : tk['--br']};`,
    `  --space: ${tk['--pad']};`, `  --border-width: ${tk['--bw']};`, `  --shadow: ${tk['--shadow']};`,
    `  /* buttons: ${m.buttons.style}, ${m.buttons.size}${m.buttons.case === 'upper' ? ', uppercase' : ''}; cards: ${m.components.card}; checkbox: ${m.components.check}; progress: ${m.components.progress} */`,
    '}',
    '@media (prefers-color-scheme: dark) {',
    '  :root {',
    ...ROLES.map((r) => `    --color-${r}: ${dr[r]};`),
    `    --color-on-accent: ${ink(dr.accent)};`,
    `    --shadow: ${tokens(b, { mode: 'dark' })['--shadow']};`,
    '  }',
    '}',
  ].join('\n');
}

function boardHtml(b) {
  const m = b.metadata;
  const status = LOCKABLE.map((k) => `<a class="lock-pill${m.locks[k] ? ' on' : ''}" href="#/b/${b.id}/${k}">${icon(m.locks[k] ? 'lock' : 'unlock')}${SECTIONS.find(([x]) => x === k)[1]}</a>`).join('');
  return `<div class="ws-stage"><div class="lock-pills">${status}</div>${stage(b, 'board', 'board-stage')}</div>`;
}
// The hero card's background, picked with the swatches on the card.
const HERO_BGS = [['card', 'Plain'], ['tint', 'Accent tint'], ['accent', 'Accent'], ['dark', 'Dark'], ['grad', 'Gradient'], ['photo', 'Photo from the mood board']];

function boardStage(b) {
  const m = b.metadata;
  const t = m.type;
  const dr = darkRoles(b);
  const swatches = m.colors.map((c) => `<div class="bp-sw" style="background:${c.hex};color:${ink(c.hex)}"><span class="mono">${c.hex}</span>${c.role ? `<b>${c.role}</b>` : ''}</div>`).join('');
  const darkSw = ['background', 'surface', 'text', 'accent'].map((r) => `<div class="bp-sw" style="background:${dr[r]};color:${ink(dr[r])}"><span class="mono">${dr[r]}</span><b>${r}</b></div>`).join('');
  const grads = m.gradients.length ? m.gradients : [{ stops: [roleHex(b, 'accent'), rot(roleHex(b, 'accent'), 45)], angle: 135 }];
  const pics = inspoOf(b).filter((x) => x.img).slice(0, 6);
  const draft = (k) => (m.locks[k] ? '' : '<span class="draft mono">draft</span>');
  const bgs = HERO_BGS.filter(([k]) => k !== 'photo' || pics.length);
  const hero = bgs.some(([k]) => k === m.board.hero) ? m.board.hero : 'card';
  const heroImg = hero === 'photo' ? ` style="--hero-img:url('${esc(pics[0].img)}')"` : '';
  const heroPick = `<div class="hero-bgs" role="group" aria-label="Hero background">${bgs.map(([k, label]) => `<button class="hb-sw hb-sw-${k}${hero === k ? ' on' : ''}" data-act="set" data-path="board.hero" data-value="${k}" title="${label}" aria-label="${label}"${k === 'photo' ? ` style="--hero-img:url('${esc(pics[0].img)}')"` : ''}></button>`).join('')}</div>`;
  return `<div class="bento">
    <div class="bt hero hb-${hero}"${heroImg}>${heroPick}
      <div class="hero-in">
        <div class="eyebrow mono">Design language · ${new Date(b.created_at).getFullYear()}</div>
        <h1 class="h t-display">${esc(b.title)}</h1>
        <p class="lede">A calm, legible system for the Lake apps: ${esc(t.heading)} over ${esc(t.body)}, with ${roleIn(b, 'accent')} doing the pointing.</p>
        <div class="d-actions left"><span class="${btnCls(b)}">Get started</span><span class="${btnCls(b, 'sec')}">See the palette</span></div>
      </div>
    </div>
    <div class="bt type-tile">${draft('type')}
      <div class="aa-big h">Aa</div>
      <div class="tt-names"><div><span class="w-label">Heading</span><b class="h">${esc(t.heading)}</b><span class="mono">${t.headingWeight}</span></div><div><span class="w-label">Body</span><b>${esc(t.body)}</b><span class="mono">${t.bodyWeight}</span></div></div>
      <div class="tt-alpha">ABCDEFGHIJKLM<br>abcdefghijklm<br><span class="mono">0123456789 &amp;@#</span></div>
    </div>
    <div class="bt palette-tile">${draft('color')}<div class="bp-row">${swatches}</div><div class="bp-row dark-row">${darkSw}</div></div>
    <div class="bt">${chartCard()}</div>
    <div class="bt">${taskCard(b)}</div>
    <div class="bt">${projectsCard(b)}</div>
    <div class="bt btn-tile">${draft('buttons')}
      <span class="w-label">Buttons · ${BUTTON_STYLES.find(([k]) => k === m.buttons.style)?.[1] || ''}</span>
      <div class="scene-row"><span class="${btnCls(b)}">Primary</span><span class="${btnCls(b, 'sec')}">Secondary</span></div>
      <div class="scene-row"><span class="${btnCls(b, 'icon')}">${icon('plus')}</span><span class="${btnCls(b, 'icon sec')}">${icon('heart')}</span><span class="${btnCls(b, 'icon sec')}">${icon('send')}</span></div>
    </div>
    <div class="bt comp-tile">${draft('components')}
      <span class="input focus">Search the lake<i class="caret"></i></span>
      ${segCtl()}
      ${chipsRow()}
      <div class="row-between"><span>Remind me</span><span class="switch on"><i></i></span></div>
    </div>
    <div class="bt grad-tile" style="background:${gradCss(grads[0])}"><span class="mono">${grads[0].stops.join(' → ')}</span></div>
    <div class="bt">${iconsCard()}</div>
    <div class="bt article-tile">
      <div class="eyebrow mono">Field notes</div>
      <h2 class="h" style="font-size:var(--t-h2)">Why everything goes into one lake</h2>
      <p>Apps come and go; the water stays. Each Lake app is a small window: tasks, links, places, people. They share one look so moving between them feels like turning your head, not changing rooms.</p>
    </div>
    <div class="bt list-tile">${listCard()}</div>
    ${pics.length ? `<div class="bt inspo-tile"><span class="w-label">Inspiration</span><div class="inspo-pics">${pics.map((p) => `<img src="${esc(p.img)}" alt="" loading="lazy">`).join('')}</div></div>` : ''}
    <div class="bt tokens-tile"><pre class="mono">${esc(cssTokens(b))}</pre></div>
  </div>`;
}

const STAGES = { type: typeStage, color: colorStage, buttons: buttonsStage, components: componentsStage, board: boardStage };

// ---------- Changes ----------

function getPath(obj, path) { return path.split('.').reduce((o, k) => o?.[k], obj); }
function setPath(obj, path, value) {
  const keys = path.split('.');
  const last = keys.pop();
  const target = keys.reduce((o, k) => o[k], obj);
  target[last] = value;
}
const lockKey = (path) => ({ dark: 'color' }[path.split('.')[0]] || path.split('.')[0]);
const isLocked = (b, path) => !!b.metadata.locks[lockKey(path)];

function setValue(path, raw, { full = true } = {}) {
  if (path === 'ui.role') { S.role = raw; renderStudio(); return; }
  const b = cur();
  if (!b || isLocked(b, path)) return;
  const old = getPath(b.metadata, path);
  let value = typeof old === 'number' || (old === '' && /\.(size|tracking|weight)$/.test(path) && raw !== '') ? Number(raw) : raw;
  if (typeof old === 'boolean') value = raw === true || raw === 'true';
  // A checkbox style sets all the switches it's made of.
  if (path === 'components.check' && CHECK_PRESETS[raw]) Object.assign(b.metadata.components, CHECK_PRESETS[raw]);
  setPath(b.metadata, path, value);
  touch(b);
  if (full) renderStudio(); else paintStage();
}

function applyCombo(name) {
  const b = cur();
  const c = COMBOS.find((x) => x.name === name);
  if (!b || !c || b.metadata.locks.type) return;
  Object.assign(b.metadata.type, { heading: c.heading, headingWeight: c.hw, body: c.body, bodyWeight: c.bw, tracking: c.tracking });
  touch(b);
  renderStudio();
}

function nearestWeight(family, want) {
  const ws = weightsOf(family);
  return ws.reduce((best, w) => (Math.abs(w - want) < Math.abs(best - want) ? w : best), ws[0]);
}
function pickFont(family) {
  const b = cur();
  if (!b || b.metadata.locks.type) return;
  const t = b.metadata.type;
  loadFont(family);
  if (S.role === 'heading') { t.heading = family; t.headingWeight = nearestWeight(family, t.headingWeight); }
  else if (S.role === 'body') { t.body = family; t.bodyWeight = nearestWeight(family, t.bodyWeight); }
  else if (S.role === 'mono') { t.mono = family; t.monoWeight = nearestWeight(family, t.monoWeight || 400); }
  else { const r = t.roles[S.role]; r.weight = nearestWeight(family, textRole(t, S.role).weight); r.font = family; }
  touch(b);
  renderStudio();
}
function setWeight(w) {
  const b = cur();
  if (!b || b.metadata.locks.type) return;
  const key = { heading: 'headingWeight', body: 'bodyWeight', mono: 'monoWeight' }[S.role];
  if (key) b.metadata.type[key] = Number(w); else b.metadata.type.roles[S.role].weight = Number(w);
  touch(b);
  renderStudio();
}
function rememberFont(b, family) {
  const f = fontInfo(family);
  if (!b.metadata.fonts.some((x) => x.family === family) && !SEED_FONTS.some((x) => x.family === family)) {
    b.metadata.fonts.push({ family, category: f.category || '', weights: f.weights || [], range: f.range || null });
  }
}
async function addFonts(raw) {
  const b = cur();
  if (!b) return;
  const names = parseFonts(raw);
  if (!names.length) { toast('No font found in that.'); return; }
  const g = await loadGoogleFonts();
  const added = [];
  const unknown = [];
  for (const name of names) {
    const canon = g.size ? [...g.keys()].find((k) => k.toLowerCase() === name.toLowerCase()) : name;
    if (!canon) { unknown.push(name); continue; }
    rememberFont(b, canon);
    loadFont(canon);
    added.push(canon);
  }
  if (added.length) {
    touch(b);
    S.cat = 'All';
    renderStudio();
    toast(`Added ${added.join(', ')}`);
  }
  if (unknown.length) toast(`Not on Google Fonts: ${unknown.join(', ')}`);
}
async function shuffleFont() {
  const b = cur();
  if (!b || b.metadata.locks.type) return;
  const g = await loadGoogleFonts();
  const base = BASE_ROLES.includes(S.role) ? S.role : roleInfo(S.role)[3];
  const want = { heading: ['Serif', 'Sans Serif', 'Display'], body: ['Sans Serif', 'Serif'], mono: ['Monospace', 'Sans Serif'] }[base];
  const pool = [...g.values()].filter((f) => want.includes(f.category) && !(f.family.startsWith('Noto') && base !== 'mono')).slice(0, base === 'mono' ? 30 : 300);
  if (!pool.length) { toast('Google Fonts couldn’t be reached.'); return; }
  const f = pool[Math.floor(Math.random() * pool.length)];
  rememberFont(b, f.family);
  pickFont(f.family);
  toast(`Trying ${f.family}`);
}
function dropFont(family) {
  const b = cur();
  if (!b || b.metadata.locks.type) return;
  b.metadata.fonts = b.metadata.fonts.filter((f) => f.family !== family);
  for (const x of S.list) if (x !== b && x.metadata.fonts.some((f) => f.family === family)) { x.metadata.fonts = x.metadata.fonts.filter((f) => f.family !== family); touch(x); }
  touch(b);
  renderStudio();
}

function saveColor(hex, role = '') {
  const b = cur();
  hex = normHex(hex);
  if (!b || !hex || b.metadata.locks.color) return;
  const m = b.metadata;
  if (role) m.colors.forEach((c) => { if (c.role === role) c.role = ''; });
  const have = m.colors.find((c) => c.hex === hex);
  if (have) { if (role) have.role = role; else toast(`${hex} is already in the palette`); }
  else m.colors.push({ hex, role });
  touch(b);
  renderStudio();
  renderSide();
  if (!have) toast(`Saved ${hex}`);
}
function setRole(i, role) {
  const b = cur();
  const m = b.metadata;
  if (role) m.colors.forEach((c) => { if (c.role === role) c.role = ''; });
  m.colors[i].role = role;
  touch(b);
  renderStudio();
  renderSide();
}
function setMode(mode) {
  S.mode = mode === 'dark' ? 'dark' : 'light';
  localStorage.setItem('lake-design.mode', S.mode);
  renderStudio();
}

// ---------- Events ----------

$('#studio').addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.tagName === 'FORM' || el.tagName === 'INPUT') return;
  const act = el.dataset.act;
  const b = cur();
  if (act === 'bs-menu') { e.preventDefault(); e.stopPropagation(); return brainstormMenu(el, S.list.find((x) => x.id === el.dataset.id)); }
  if (act === 'new-bs') return newBrainstorm();
  if (act === 'mode') return setMode(el.dataset.mode);
  if (act === 'toggle-ctl') {
    S.ctlHidden = !S.ctlHidden;
    localStorage.setItem('lake-design.ctlHidden', S.ctlHidden ? '1' : '0');
    return renderStudio();
  }
  if (!b) return;
  const colorLocked = b.metadata.locks.color;
  switch (act) {
    case 'lock': {
      const k = el.dataset.key;
      b.metadata.locks[k] = !b.metadata.locks[k];
      if (k === 'color') S.trial = null;
      touch(b, { soon: true });
      renderStudio();
      renderSide();
      toast(b.metadata.locks[k] ? `${SECTIONS.find(([x]) => x === k)[1]} locked in` : 'Unlocked');
      break;
    }
    case 'set': setValue(el.dataset.path, el.dataset.value); break;
    case 'role': S.role = el.dataset.role; renderStudio(); break;
    case 'role-link': {
      if (b.metadata.locks.type) break;
      Object.assign(b.metadata.type.roles[S.role], { font: '', weight: ROLE_DEFAULTS[S.role].weight ?? '' });
      touch(b); renderStudio(); break;
    }
    case 'role-reset': {
      if (b.metadata.locks.type) break;
      const k = el.dataset.key;
      b.metadata.type.roles[S.role][k] = ROLE_DEFAULTS[S.role][k] ?? '';
      touch(b); renderStudio(); break;
    }
    case 'pick-font': if (!e.target.closest('.fc-x')) pickFont(el.dataset.family); break;
    case 'drop-font': e.stopPropagation(); dropFont(el.dataset.family); break;
    case 'weight': setWeight(el.dataset.w); break;
    case 'cat': S.cat = el.dataset.cat; renderStudio(); break;
    case 'shuffle': shuffleFont(); break;
    case 'select-color': S.sel = el.dataset.hex; renderStudio(); break;
    case 'try':
      if (colorLocked) { S.sel = el.dataset.hex; renderStudio(); break; }
      S.trial = S.trial === el.dataset.hex ? null : el.dataset.hex;
      renderStudio();
      break;
    case 'end-trial': S.trial = null; renderStudio(); break;
    case 'save-color': e.stopPropagation(); saveColor(el.dataset.hex); break;
    case 'make-accent': saveColor(el.dataset.hex, 'accent'); S.trial = null; S.sel = el.dataset.hex; renderStudio(); break;
    case 'color-menu': colorMenu(el, Number(el.dataset.i)); break;
    case 'save-grad':
      if (colorLocked) break;
      b.metadata.gradients.push(gradientIdeas(S.sel)[Number(el.dataset.i)]);
      touch(b); renderStudio(); toast('Gradient saved');
      break;
    case 'drop-grad': b.metadata.gradients.splice(Number(el.dataset.i), 1); touch(b); renderStudio(); break;
    case 'main-grad': {
      const [g] = b.metadata.gradients.splice(Number(el.dataset.i), 1);
      b.metadata.gradients.unshift(g); touch(b); renderStudio();
      break;
    }
    case 'dark-bg':
      if (colorLocked) break;
      b.metadata.dark.background = el.dataset.value;
      touch(b);
      if (S.mode !== 'dark') setMode('dark'); else renderStudio();
      break;
    case 'dark-accent':
      if (colorLocked) break;
      b.metadata.dark.accent = el.dataset.hex;
      touch(b);
      if (S.mode !== 'dark') setMode('dark'); else renderStudio();
      break;
    case 'select-palette-color': saveColor(el.dataset.hex); break;
    case 'mood-add': toggleInspires(el.dataset.id, b, true); break;
    case 'mood-remove': e.preventDefault(); toggleInspires(el.dataset.id, b, false); break;
    case 'copy-tokens':
      navigator.clipboard.writeText(cssTokens(b)).then(() => toast('CSS tokens copied'), () => toast('Couldn’t copy'));
      break;
    default:
  }
});

$('#studio').addEventListener('keydown', (e) => {
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.font-card')) { e.preventDefault(); pickFont(e.target.dataset.family); }
  if (e.key === 'Enter' && e.target.dataset.act === 'title') e.target.blur();
});

$('#studio').addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.bind && el.type === 'range') {
    const out = $(`output[data-out="${CSS.escape(el.dataset.bind)}"]`);
    const roleKey = el.dataset.bind.replace(/^type\.roles\.\w+\./, 'role.');
    if (out) out.textContent = (FMT[el.dataset.bind] || FMT[roleKey] || ((v) => v))(el.value);
    setValue(el.dataset.bind, el.value, { full: false });
  }
  if (el.name === 'pick' && el.closest('.pal-add')) el.form.hex.value = el.value.toUpperCase();
  if (el.name === 'font' && el.closest('.add-font')) suggestFonts(el);
  if (el.dataset.act === 'title') el.size = Math.max(6, el.value.length + 1);
  if (el.dataset.act === 'mood-q') {
    S.moodQ = el.value;
    const pos = el.selectionStart;
    renderStudio();
    const f = $('[data-act=mood-q]');
    f.focus();
    f.setSelectionRange(pos, pos);
  }
});
$('#studio').addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset.bind && el.tagName === 'SELECT') setValue(el.dataset.bind, el.value);
  if (el.dataset.bind && el.type === 'range') renderStudio();
  if (el.dataset.act === 'title') {
    const b = cur();
    const v = el.value.trim();
    if (b && v && v !== b.title) { b.title = v; touch(b, { soon: true }); renderSide(); $('#mbar-title').textContent = v; }
    else el.value = b?.title || '';
  }
});
$('#studio').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const b = cur();
  if (f.dataset.act === 'add-color') {
    const hex = normHex(f.hex.value) || normHex(f.pick.value);
    if (!normHex(f.hex.value) && f.hex.value.trim()) { toast('That isn’t a hex color.'); return; }
    S.sel = hex;
    saveColor(hex);
  }
  if (f.dataset.act === 'dark-custom' && b && !b.metadata.locks.color) {
    const hex = normHex(f.hex.value);
    if (!hex) { toast('That isn’t a hex color.'); return; }
    if (toOklch(hex)[0] < 0.13) toast('That’s close to black. A little lighter reads softer.');
    b.metadata.dark.background = hex;
    touch(b);
    if (S.mode !== 'dark') setMode('dark'); else renderStudio();
  }
  if (f.dataset.act === 'add-font') { const v = f.font.value; f.font.value = ''; addFonts(v); }
});

function suggestFonts(input) {
  const box = input.parentElement.querySelector('.af-suggest');
  const q = input.value.trim().toLowerCase();
  if (!q || /https?:|fonts\./.test(q) || !S.gfonts?.size) { box.hidden = true; return; }
  const hits = [...S.gfonts.values()].filter((f) => f.family.toLowerCase().includes(q)).slice(0, 8);
  box.hidden = !hits.length;
  box.innerHTML = hits.map((f) => `<button type="button" data-family="${esc(f.family)}"><b>${esc(f.family)}</b><span>${esc(f.category)}</span></button>`).join('');
}
document.addEventListener('pointerdown', (e) => {
  const pick = e.target.closest('.af-suggest button');
  if (pick) { e.preventDefault(); addFonts(pick.dataset.family); return; }
  if (!e.target.closest('.af-field')) $$('.af-suggest').forEach((x) => { x.hidden = true; });
});

async function newBrainstorm() {
  const title = await promptSheet({ title: 'New brainstorm', placeholder: 'Name it', value: `Brainstorm ${S.list.length + 1}`, ok: 'Create' });
  if (title) createBrainstorm(title);
}

function brainstormMenu(anchor, b) {
  if (!b) return;
  popover(anchor, [
    { label: 'Rename', act: async () => {
      const t = await promptSheet({ title: 'Rename', value: b.title, ok: 'Save' });
      if (t && t !== b.title) { b.title = t; touch(b, { soon: true }); render(); }
    } },
    { label: 'Duplicate', act: () => createBrainstorm(`${b.title} copy`, b) },
    { label: 'Copy CSS tokens', act: () => navigator.clipboard.writeText(cssTokens(b)).then(() => toast('CSS tokens copied')) },
    { label: 'Delete', danger: true, act: () => deleteBrainstorm(b) },
  ]);
}
function colorMenu(anchor, i) {
  const b = cur();
  const c = b.metadata.colors[i];
  if (!c) return;
  const locked = b.metadata.locks.color;
  popover(anchor, [
    ...(!locked ? ROLES.map((r) => ({ label: `Use as ${r}`, on: c.role === r, act: () => setRole(i, c.role === r ? '' : r) })) : []),
    { label: 'Explore it', act: () => { S.sel = c.hex; renderStudio(); } },
    { label: 'Copy hex', act: () => navigator.clipboard.writeText(c.hex).then(() => toast(`Copied ${c.hex}`)) },
    ...(!locked ? [{ label: 'Remove', danger: true, act: () => { b.metadata.colors.splice(i, 1); touch(b); renderStudio(); renderSide(); } }] : []),
  ]);
}

$('#menu-btn').addEventListener('click', (e) => {
  popover(e.currentTarget, [
    { label: S.session?.user?.email || 'Signed in', disabled: true },
    { label: 'Reload from Lake', act: () => { reload(); loadInspiration(); } },
    { label: 'Sign out', danger: true, act: async () => { await flush(); signOut(''); } },
  ]);
});

// ---------- Popover, sheets, toast ----------

function popover(anchor, items) {
  const pop = $('#popover');
  pop.innerHTML = items.map((it, i) => `<button data-i="${i}" class="${it.danger ? 'danger' : ''}${it.on ? ' on' : ''}" ${it.disabled ? 'disabled' : ''}>${it.on ? icon('check') : ''}<span>${esc(it.label)}</span></button>`).join('');
  pop.hidden = false;
  const r = anchor.getBoundingClientRect();
  const w = pop.offsetWidth;
  const h = pop.offsetHeight;
  pop.style.left = `${clamp(r.right - w, 8, innerWidth - w - 8)}px`;
  pop.style.top = `${r.bottom + 6 + h > innerHeight ? Math.max(8, r.top - h - 6) : r.bottom + 6}px`;
  const close = () => { pop.hidden = true; document.removeEventListener('pointerdown', outside, true); };
  const outside = (e) => { if (!pop.contains(e.target)) close(); };
  setTimeout(() => document.addEventListener('pointerdown', outside, true));
  pop.onclick = (e) => {
    const btn = e.target.closest('button[data-i]');
    if (!btn) return;
    close();
    items[Number(btn.dataset.i)].act?.();
  };
}

function sheet(html) {
  const modal = $('#modal');
  modal.innerHTML = `<div class="sheet">${html}</div>`;
  modal.hidden = false;
  return new Promise((resolve) => {
    const done = (v) => { modal.hidden = true; modal.innerHTML = ''; document.removeEventListener('keydown', key); resolve(v); };
    const key = (e) => { if (e.key === 'Escape') done(null); };
    document.addEventListener('keydown', key);
    modal.onclick = (e) => {
      if (e.target === modal || e.target.closest('[data-close]')) done(null);
      if (e.target.closest('[data-ok]')) done(true);
    };
    const form = $('form', modal);
    if (form) form.onsubmit = (e) => { e.preventDefault(); done(form.elements.namedItem('value').value.trim() || null); };
    setTimeout(() => { const inp = $('input', modal); if (inp) { inp.focus(); inp.select(); } });
  });
}
const promptSheet = ({ title, value = '', placeholder = '', ok = 'OK' }) => sheet(`<h2>${esc(title)}</h2>
  <form><input name="value" value="${esc(value)}" placeholder="${esc(placeholder)}" autocomplete="off" required>
  <div class="sheet-actions"><button type="button" class="btn" data-close>Cancel</button><button class="btn primary" type="submit">${esc(ok)}</button></div></form>`);
const confirmSheet = ({ title, message, ok, danger }) => sheet(`<h2>${esc(title)}</h2><p class="sheet-msg">${esc(message)}</p>
  <div class="sheet-actions"><button class="btn" data-close>Cancel</button><button class="btn ${danger ? 'danger' : 'primary'}" data-ok>${esc(ok)}</button></div>`);

let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2600);
}

// ---------- Start ----------

async function start() {
  $('#login').hidden = true;
  $('#app').hidden = false;
  document.body.classList.remove('booting');
  if (!location.hash) location.replace(localStorage.getItem('lake-design.last') || '#/brainstorms');
  route();
  await reload();
  if (S.inspo === null) { S.inspo = []; loadInspiration(); }
}

// Started once every script (mockups.js too) has loaded.
addEventListener('DOMContentLoaded', () => {
  S.session = loadSession();
  if (S.session?.refresh_token) start(); else showLogin();
});

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
