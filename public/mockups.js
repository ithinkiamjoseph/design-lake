'use strict';
// Mockups: visual-only app screens built by placing components.
//
// A mockup is a core.records row of type design_mockup. metadata.root is a tree
// of nodes { id, t: type, p: props, s: spacing/size/background, c: children }.
// It's drawn with a brainstorm's tokens (metadata.brainstorm_id), so choosing
// another brainstorm restyles the whole thing. Health components can show the
// user's own core.daily_metrics.

const DEVICES = { phone: [390, 844], tablet: [820, 1180], desktop: [1280, 800] };
const uidN6 = () => `n${Math.random().toString(36).slice(2, 8)}`;
const clone = (x) => JSON.parse(JSON.stringify(x));

Object.assign(ICON, {
  walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M9.5 21l2.5-6.5 3 3V21M8 12.5l2-4.5 3.5-1 2.5 3.5 2.5 1M12 14.5l1-6"/>',
  flame: '<path d="M12 21a6.5 6.5 0 0 0 6.5-6.5c0-4.5-4-6.5-4.5-10.5-2.5 1.5-4 4-4 6.5-1-.5-2-1.5-2.3-3-2 1.8-2.7 4.3-2.7 7A6.5 6.5 0 0 0 12 21z"/>',
  bolt: '<path d="M13 3L5 13.5h6L10 21l8-10.5h-6z"/>',
  scale: '<rect x="3.5" y="4" width="17" height="16" rx="4"/><path d="M8.5 9.5a5 5 0 0 1 7 0L12 12z"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  inbox: '<path d="M3.5 13.5l2.5-8h12l2.5 8V19a1.5 1.5 0 0 1-1.5 1.5h-14A1.5 1.5 0 0 1 3.5 19z"/><path d="M3.5 13.5h5l1.5 2.5h4l1.5-2.5h5"/>',
  list: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.8" cy="6.5" r="1"/><circle cx="4.8" cy="12" r="1"/><circle cx="4.8" cy="17.5" r="1"/>',
  flag: '<path d="M5.5 21V4.5M5.5 4.5h11l-2 4 2 4h-11"/>',
  tag: '<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z"/><circle cx="8" cy="8" r="1.3"/>',
  pulse: '<path d="M3 12h4l2-5 4 10 2-5h6"/>',
  phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  tablet: '<rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
  desktop: '<rect x="2.5" y="4" width="19" height="12.5" rx="2"/><path d="M8.5 20.5h7M12 16.5v4"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
  eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.5 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  dup: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  col: '<rect x="5" y="3.5" width="14" height="5" rx="1.5"/><rect x="5" y="10" width="14" height="4" rx="1.5"/><rect x="5" y="15.5" width="14" height="5" rx="1.5"/>',
  row: '<rect x="3" y="6" width="5" height="12" rx="1.5"/><rect x="9.5" y="6" width="5" height="12" rx="1.5"/><rect x="16" y="6" width="5" height="12" rx="1.5"/>',
  card: '<rect x="3.5" y="5" width="17" height="14" rx="3"/><path d="M7 9.5h7M7 13h10"/>',
  sidebar: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M9.5 4.5v15M5.8 8.5h1.6M5.8 11.5h1.6"/>',
  topbar: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M3.5 9.5h17"/>',
  tabbar: '<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><path d="M3.5 15h17M8 17.3h0M12 17.3h0M16 17.3h0"/>',
  spacer: '<path d="M12 4v16M8 7l4-3 4 3M8 17l4 3 4-3"/>',
  divider: '<path d="M3.5 12h17"/>',
  heading: '<path d="M6 5v14M18 5v14M6 12h12"/>',
  text: '<path d="M4 6.5h16M4 11h16M4 15.5h11"/>',
  eyebrow: '<path d="M4 9h7M4 14h16M4 18h12"/>',
  segment: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><rect x="4.5" y="9" width="7" height="6" rx="3"/>',
  rings: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2.5"/>',
  ring: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 8 8"/>',
  bars: '<path d="M5 20v-6M10 20V8M15 20v-9M20 20V5"/>',
  toggle: '<rect x="2.5" y="7" width="19" height="10" rx="5"/><circle cx="16.5" cy="12" r="3"/>',
  input: '<rect x="3" y="7" width="18" height="10" rx="2.5"/><path d="M6.5 10.5v3"/>',
  chips: '<rect x="2.5" y="8.5" width="8" height="7" rx="3.5"/><rect x="12.5" y="8.5" width="9" height="7" rx="3.5"/>',
  row2: '<rect x="3.5" y="7" width="5" height="10" rx="1.5"/><path d="M11 10h9M11 14h6"/>',
  empty: '<rect x="4" y="4" width="16" height="16" rx="4" stroke-dasharray="3 3"/>',
  sun2: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2"/>',
});

// ---------- Health data ----------

const METRIC_INFO = {
  steps: ['Steps', 'walk', ''], sleep_hours: ['Sleep', 'moon', ''], resting_hr: ['Resting heart rate', 'heart', 'bpm'],
  hrv_ms: ['HRV', 'pulse', 'ms'], exercise_minutes: ['Exercise', 'flame', 'min'], stand_hours: ['Stand', 'clock', 'h'],
  weight_kg: ['Weight', 'scale', 'kg'], water_ml: ['Water', 'drop', 'ml'], active_energy_kcal: ['Active energy', 'flame', 'kcal'],
  calories_kcal: ['Calories', 'flame', 'kcal'], total_calories_kcal: ['Total calories', 'flame', 'kcal'], distance_km: ['Distance', 'walk', 'km'],
  mindful_minutes: ['Mindful minutes', 'sparkle', 'min'], protein_g: ['Protein', 'bolt', 'g'], carbs_g: ['Carbs', 'bolt', 'g'],
  fat_g: ['Fat', 'bolt', 'g'], fiber_g: ['Fiber', 'bolt', 'g'], sugar_g: ['Sugar', 'bolt', 'g'], sodium_mg: ['Sodium', 'bolt', 'mg'],
  spo2_pct: ['Blood oxygen', 'drop', '%'], vo2_max: ['VO₂ max', 'heart', ''], body_fat_pct: ['Body fat', 'scale', '%'],
  hr_avg_bpm: ['Average heart rate', 'heart', 'bpm'], respiratory_rate: ['Respiratory rate', 'pulse', 'br/min'],
  sleep_deep_min: ['Deep sleep', 'moon', 'min'], sleep_light_min: ['Light sleep', 'moon', 'min'], sleep_rem_min: ['REM sleep', 'moon', 'min'],
  sleep_awake_min: ['Awake', 'moon', 'min'], active_zone_minutes: ['Active zone minutes', 'flame', 'min'], hrv_rmssd_ms: ['HRV (RMSSD)', 'pulse', 'ms'],
};
const metricLabel = (k) => METRIC_INFO[k]?.[0] || k.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
// Sources that both report a day (Apple and Google) count once: the larger for totals, the mean otherwise.
const ADDITIVE = /^(count|min|h|kcal|ml|g|mg|km)$/;

let metricsLoading = null;
function loadMetrics() {
  if (S.metrics) return Promise.resolve(S.metrics);
  metricsLoading ||= (async () => {
    const since = new Date(Date.now() - 120 * 86400000).toISOString().slice(0, 10);
    const rows = [];
    try {
      for (;;) {
        const page = await rest('GET', `daily_metrics?select=metric_date,metric,value,unit&metric_date=gte.${since}&deleted_at=is.null&order=metric_date.asc&limit=1000&offset=${rows.length}`);
        rows.push(...page);
        if (page.length < 1000) break;
      }
    } catch { /* no data: health pieces keep their typed numbers */ }
    const byKey = new Map();
    for (const r of rows) {
      const key = `${r.metric}|${r.metric_date}`;
      const v = Number(r.value);
      const e = byKey.get(key) || { metric: r.metric, d: r.metric_date, unit: r.unit, vals: [] };
      e.vals.push(v);
      byKey.set(key, e);
    }
    const m = new Map();
    for (const e of byKey.values()) {
      const v = ADDITIVE.test(e.unit || '') ? Math.max(...e.vals) : e.vals.reduce((a, b) => a + b, 0) / e.vals.length;
      if (!m.has(e.metric)) m.set(e.metric, { unit: e.unit, days: [] });
      m.get(e.metric).days.push({ d: e.d, v });
    }
    S.metrics = m;
    if (S.top === 'mockups') { if (S.mcur) paintMockup(); else renderMockups(); }
    return m;
  })();
  return metricsLoading;
}
const metricKeys = () => [...(S.metrics?.keys() || [])].sort((a, b) => metricLabel(a).localeCompare(metricLabel(b)));
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
function metricValue(key, period = 'latest') {
  const m = S.metrics?.get(key);
  if (!m || !m.days.length) return null;
  const days = m.days;
  if (period === 'avg7') return mean(days.slice(-7).map((x) => x.v));
  if (period === 'avg30') return mean(days.slice(-30).map((x) => x.v));
  if (period === 'yesterday') return days.length > 1 ? days[days.length - 2].v : days[0].v;
  return days[days.length - 1].v;
}
function metricSeries(key, n = 7) {
  const m = S.metrics?.get(key);
  if (!m) return null;
  return m.days.slice(-n);
}
const metricUnit = (key) => METRIC_INFO[key]?.[2] ?? (S.metrics?.get(key)?.unit || '');
function fmtNum(v, key = '') {
  if (v == null || Number.isNaN(v)) return '—';
  const unit = S.metrics?.get(key)?.unit || '';
  if (unit === 'h') { const h = Math.floor(v); const mm = Math.round((v - h) * 60); return mm ? `${h}h ${mm}m` : `${h}h`; }
  if (unit === 'count' || v >= 1000) return Math.round(v).toLocaleString();
  if (Math.abs(v) < 10 && v % 1) return v.toFixed(1);
  return String(Math.round(v * 10) / 10);
}
// A piece's number: from Lake when it's bound to a metric, else what was typed.
function dataVal(n) {
  const d = n.p.metric;
  if (!d) return { value: n.p.value, unit: n.p.unit };
  if (!S.metrics) { loadMetrics(); return { value: '…', unit: n.p.unit }; }
  const v = metricValue(d, n.p.period);
  const unit = S.metrics.get(d)?.unit === 'h' ? '' : metricUnit(d);
  return { value: fmtNum(v, d), unit, raw: v };
}

// ---------- Components ----------

const MK = {};
const def = (t, d) => { MK[t] = { t, p: {}, s: {}, fields: [], ...d }; };
const lines = (s) => String(s || '').split('\n').map((x) => x.trim()).filter(Boolean);
const COLOR_OPTS = [['text', 'Text'], ['muted', 'Muted'], ['accent', 'Accent']];
const ALIGN_OPTS = [['left', 'Left'], ['center', 'Center'], ['right', 'Right']];
const colorVar = (c) => ({ muted: 'var(--mut)', accent: 'var(--acc)' }[c] || 'var(--txt)');
const tint = (hex) => (hex ? `--acc:${hex};--acc-ink:${ink(hex)}` : '');
const num = (v) => parseFloat(String(v ?? '').replace(/[^0-9.-]/g, ''));
// Pieces can be drawn more than one way. `looks` on a piece lists named designs
// (clicked through on the screen or in the inspector) and the switches under
// them; the switches are ordinary props, so old mockups keep their look.
const L = (base, over = {}) => ({ ...base, ...over });
const ICON_STYLES = [['tile', 'Tile'], ['circle', 'Circle'], ['solid', 'Solid'], ['plain', 'No background'], ['none', 'Off']];
const PROG_STYLES = [['', 'Theme'], ['bar', 'Thin bar'], ['thick', 'Thick bar'], ['segments', 'Segments'], ['dots', 'Steps'], ['ring', 'Ring'], ['pie', 'Pie']];
const tileHtml = (p, ic, cls = '') => (p.iconStyle === 'none' ? '' : `<span class="mk-tile is-${p.iconStyle || 'tile'} ${cls}">${icon(ic)}</span>`);
const progOf = (b, p) => p.prog || b.metadata.components.progress;
const roundOf = (b, p) => ROUND.has(progOf(b, p));
const ICON_LOOK = { iconStyle: 'tile' };
const ICON_PRESETS = ICON_STYLES.map(([k, l]) => [l === 'Off' ? 'No icon' : l, { iconStyle: k }]);
const ICON_FIELDS = [['iconStyle', 'Icon', 'seg', ICON_STYLES]];
const ICON_CHOICES = ['home', 'search', 'list', 'calendar', 'inbox', 'folder', 'star', 'heart', 'bell', 'sliders', 'chart', 'bars', 'check', 'plus', 'flag', 'tag', 'clock', 'sun', 'moon', 'drop', 'walk', 'flame', 'bolt', 'scale', 'pulse', 'image', 'layers', 'sparkle', 'send', 'grid'];

// Layout
def('screen', { label: 'Screen', box: true, p: { dir: 'column' }, s: { bg: 'background' }, fields: [['dir', 'Direction', 'sel', [['column', 'Top to bottom'], ['row', 'Side by side']]]] });
def('column', { label: 'Column', cat: 'Layout', icon: 'col', box: true, s: { gap: 12 } });
def('row', { label: 'Row', cat: 'Layout', icon: 'row', box: true, p: { wrap: false }, s: { gap: 12, align: 'center' }, fields: [['wrap', 'Wrap onto more lines', 'bool']] });
def('card', { label: 'Card', cat: 'Layout', icon: 'card', box: true, p: { title: '' }, s: { gap: 10 }, fields: [['title', 'Title (optional)', 'text']] });
def('grid', { label: 'Grid', cat: 'Layout', icon: 'grid', box: true, p: { cols: 2 }, s: { gap: 12 }, fields: [['cols', 'Columns', 'range', 1, 6, 1]] });
def('sidebar', {
  label: 'Sidebar', cat: 'Layout', icon: 'sidebar', box: true, s: { w: 240, pad: 16, gap: 4, bg: 'surface' },
  kids: () => [N('heading', { text: 'App name', level: 'h3' }, { mt: 2, pad: 6 }), N('navitem', { label: 'Home', icon: 'home', active: true }), N('navitem', { label: 'Search', icon: 'search' }), N('navitem', { label: 'Settings', icon: 'sliders' })],
});
def('topbar', {
  label: 'Top bar', cat: 'Layout', icon: 'topbar', p: { title: 'Today', subtitle: 'Tuesday, December 8', action: '', actionIcon: 'plus', search: false },
  fields: [['title', 'Title', 'text'], ['subtitle', 'Subtitle', 'text'], ['action', 'Button label (blank for none)', 'text'], ['actionIcon', 'Button icon', 'icon'], ['search', 'Search button', 'bool']],
  r: (n, { b }) => `<div class="mk-tb"><div class="mk-tb-t"><div class="h" style="font-size:var(--t-h2)">${esc(n.p.title)}</div>${n.p.subtitle ? `<div class="muted-text">${esc(n.p.subtitle)}</div>` : ''}</div>
    <div class="mk-tb-a">${n.p.search ? `<span class="${btnCls(b, 'icon sec')}">${icon('search')}</span>` : ''}${n.p.action ? `<span class="${btnCls(b)}">${n.p.actionIcon ? icon(n.p.actionIcon) : ''}${esc(n.p.action)}</span>` : ''}</div></div>`,
});
def('tabbar', {
  label: 'Tab bar', cat: 'Layout', icon: 'tabbar', p: { items: 'home:Home\nlist:Tasks\ncalendar:Calendar\nsliders:Settings', active: 0 },
  fields: [['items', 'Tabs, one per line (icon:label)', 'lines'], ['active', 'Active tab (from 0)', 'num']],
  r: (n) => `<div class="mk-tabbar">${lines(n.p.items).map((x, i) => { const [ic, lb] = x.includes(':') ? x.split(':') : ['grid', x]; return `<span class="${i === Number(n.p.active) ? 'on' : ''}">${icon(ic.trim())}<small>${esc((lb || '').trim())}</small></span>`; }).join('')}</div>`,
});
def('spacer', { label: 'Spacer', cat: 'Layout', icon: 'spacer', p: { size: 24 }, fields: [['size', 'Height', 'range', 4, 160, 2]], r: (n) => `<div style="height:${n.p.size}px"></div>` });
def('divider', { label: 'Divider', cat: 'Layout', icon: 'divider', r: () => '<hr class="mk-hr">' });

// Text
const HSIZE = { display: '--t-d', h1: '--t-h1', h2: '--t-h2', h3: '--t-h3', lead: '--t-lead' };
def('heading', {
  label: 'Heading', cat: 'Text', icon: 'heading', p: { text: 'Heading', level: 'h2', color: 'text', align: 'left' },
  fields: [['text', 'Text', 'text'], ['level', 'Size', 'sel', [['display', 'Display'], ['h1', 'H1'], ['h2', 'H2'], ['h3', 'H3'], ['lead', 'Small']]], ['color', 'Color', 'sel', COLOR_OPTS], ['align', 'Align', 'sel', ALIGN_OPTS]],
  r: (n) => `<div class="h${n.p.level === 'display' ? ' mkh-display' : n.p.level === 'h3' ? ' mkh-h3' : ''}" style="font-size:${n.p.level === 'display' ? 'var(--fs-display, var(--t-d))' : `var(${HSIZE[n.p.level] || '--t-h2'})`};color:${colorVar(n.p.color)};text-align:${n.p.align}">${esc(n.p.text)}</div>`,
});
def('text', {
  label: 'Text', cat: 'Text', icon: 'text', p: { text: 'A few words about this screen.', size: 'body', color: 'text', align: 'left' },
  fields: [['text', 'Text', 'area'], ['size', 'Size', 'sel', [['lead', 'Large'], ['body', 'Body'], ['small', 'Small']]], ['color', 'Color', 'sel', COLOR_OPTS], ['align', 'Align', 'sel', ALIGN_OPTS]],
  r: (n) => `<p class="mk-text" style="font-size:var(${{ lead: '--t-lead', small: '--t-sm' }[n.p.size] || '--base'});color:${colorVar(n.p.color)};text-align:${n.p.align}">${esc(n.p.text).replace(/\n/g, '<br>')}</p>`,
});
def('eyebrow', { label: 'Eyebrow', cat: 'Text', icon: 'eyebrow', p: { text: 'Section' }, fields: [['text', 'Text', 'text']], r: (n) => `<div class="eyebrow mono">${esc(n.p.text)}</div>` });

// Navigation
def('navitem', {
  label: 'Nav item', cat: 'Navigation', icon: 'list', p: { icon: 'home', label: 'Item', count: '', active: false },
  fields: [['label', 'Label', 'text'], ['icon', 'Icon', 'icon'], ['count', 'Count', 'text'], ['active', 'Selected', 'bool']],
  r: (n) => `<div class="mk-nav${n.p.active ? ' on' : ''}">${icon(n.p.icon)}<span>${esc(n.p.label)}</span>${n.p.count ? `<span class="n">${esc(n.p.count)}</span>` : ''}</div>`,
});
def('navheader', { label: 'Nav heading', cat: 'Navigation', icon: 'eyebrow', p: { text: 'Section' }, fields: [['text', 'Text', 'text']], r: (n) => `<div class="mk-navh">${esc(n.p.text)}</div>` });
def('tabs', {
  label: 'Tabs', cat: 'Navigation', icon: 'topbar', p: { items: 'Overview\nActivity\nNotes', active: 0 }, fields: [['items', 'Tabs, one per line', 'lines'], ['active', 'Active tab (from 0)', 'num']],
  r: (n) => `<div class="tabs">${lines(n.p.items).map((x, i) => `<span class="${i === Number(n.p.active) ? 'on' : ''}">${esc(x)}</span>`).join('')}</div>`,
});
def('segmented', {
  label: 'Segmented', cat: 'Navigation', icon: 'segment', p: { items: 'Day\nWeek\nMonth', active: 1 }, fields: [['items', 'Options, one per line', 'lines'], ['active', 'Selected (from 0)', 'num']],
  r: (n) => `<div class="seg">${lines(n.p.items).map((x, i) => `<span class="${i === Number(n.p.active) ? 'on' : ''}">${esc(x)}</span>`).join('')}</div>`,
});
def('search', { label: 'Search', cat: 'Navigation', icon: 'search', p: { placeholder: 'Search' }, fields: [['placeholder', 'Placeholder', 'text']], r: (n) => `<span class="input">${icon('search')}<span class="muted-text">${esc(n.p.placeholder)}</span></span>` });

// Tasks and projects
def('task', {
  label: 'Task', cat: 'Tasks', icon: 'check', p: { title: 'A task to do', done: false, note: '', tag: '', due: '', flag: 'none', divider: true },
  fields: [['title', 'Title', 'text'], ['done', 'Done', 'bool'], ['note', 'Note', 'text'], ['tag', 'Tag', 'text'], ['due', 'Due', 'text'], ['flag', 'Priority', 'sel', [['none', 'None'], ['low', 'Low'], ['med', 'Medium'], ['high', 'High']]], ['divider', 'Line under it', 'bool']],
  r: (n, { b }) => `<div class="task mk-task${n.p.done ? ' done' : ''} done-${b.metadata.components.done}${n.p.divider ? ' mk-divided' : ''}">${checkbox(b, n.p.done)}<span class="mk-task-t">${esc(n.p.title)}${n.p.note ? `<small class="muted-text">${esc(n.p.note)}</small>` : ''}</span>${n.p.tag ? `<span class="tag">${esc(n.p.tag)}</span>` : ''}${n.p.due ? `<span class="due mono">${esc(n.p.due)}</span>` : ''}${n.p.flag !== 'none' ? `<span class="mk-flag f-${n.p.flag}">${icon('flag')}</span>` : ''}</div>`,
});
const PROJ_LOOK = { layout: 'row', prog: '', iconStyle: 'tile' };
def('project', {
  label: 'Project', cat: 'Tasks', icon: 'folder', p: { name: 'Project', meta: '8 tasks', progress: 40, icon: 'folder', color: '', count: '', ...PROJ_LOOK },
  looks: {
    fit: (p) => ({ card: [170, 140], nav: [200, 40] }[p.layout] || [240, 60]),
    presets: [
      ['Row', L(PROJ_LOOK)], ['Row, ring', L(PROJ_LOOK, { prog: 'ring' })], ['Row, segments', L(PROJ_LOOK, { prog: 'segments' })],
      ['Card', L(PROJ_LOOK, { layout: 'card' })], ['Card, ring', L(PROJ_LOOK, { layout: 'card', prog: 'ring' })], ['Card, solid icon', L(PROJ_LOOK, { layout: 'card', iconStyle: 'solid' })],
      ['Card, no icon', L(PROJ_LOOK, { layout: 'card', iconStyle: 'none', prog: 'thick' })], ['Sidebar item', L(PROJ_LOOK, { layout: 'nav' })],
    ],
    fields: [
      ['layout', 'Look', 'seg', [['row', 'Row'], ['card', 'Card'], ['nav', 'Sidebar item']]],
      ['prog', 'Progress', 'sel', PROG_STYLES, { when: (p) => p.layout !== 'nav' }],
      ['iconStyle', 'Icon', 'seg', ICON_STYLES, { when: (p) => p.layout === 'card' }],
    ],
  },
  fields: [['name', 'Name', 'text'], ['meta', 'Details', 'text'], ['progress', 'Progress', 'range', 0, 100, 1], ['icon', 'Icon', 'icon', { when: (p) => p.layout === 'card' && p.iconStyle !== 'none' }], ['color', 'Color', 'color'], ['count', 'Count (sidebar look)', 'text']],
  r: (n, { b }) => {
    const p = n.p;
    const style = progOf(b, p);
    const round = ROUND.has(style);
    const bar = progress(b, p.progress, style);
    if (p.layout === 'nav') return `<div class="mk-nav" style="${tint(p.color)}"><i class="mk-dot"></i><span>${esc(p.name)}</span>${p.count ? `<span class="n">${esc(p.count)}</span>` : ''}</div>`;
    if (p.layout === 'card') {
      const top = tileHtml(p, p.icon) || (round ? '<span></span>' : '');
      return `<div class="card mk-projcard" style="${tint(p.color)}">${top || round ? `<div class="mk-pc-top">${top}${round ? bar : ''}</div>` : ''}
        <b class="h">${esc(p.name)}</b><small class="muted-text">${esc(p.meta)}</small>${round ? '' : `<div class="mk-pc-bar">${bar}<span class="mono pct">${p.progress}%</span></div>`}</div>`;
    }
    return round
      ? `<div class="proj" style="${tint(p.color)}">${bar}<span class="lt"><b>${esc(p.name)}</b><small>${esc(p.meta)}</small></span></div>`
      : `<div class="proj col" style="${tint(p.color)}"><div class="proj-top"><span class="lt"><b>${esc(p.name)}</b><small>${esc(p.meta)}</small></span><span class="mono pct">${p.progress}%</span></div>${bar}</div>`;
  },
});
def('sechead', { label: 'Section heading', cat: 'Tasks', icon: 'heading', p: { title: 'Section', count: '' }, fields: [['title', 'Title', 'text'], ['count', 'Count', 'text']], r: (n) => `<div class="mk-sec"><span class="h">${esc(n.p.title)}</span>${n.p.count ? `<span class="mono count">${esc(n.p.count)}</span>` : ''}</div>` });
def('progress', {
  label: 'Progress', cat: 'Tasks', icon: 'ring', p: { label: 'Progress', value: 60, show: true, prog: '' },
  looks: { fit: () => [200, 44], presets: PROG_STYLES.map(([k, l]) => [l, { prog: k }]), fields: [] },
  fields: [['label', 'Label', 'text'], ['value', 'Value', 'range', 0, 100, 1], ['show', 'Show label', 'bool']],
  r: (n, { b }) => {
    const style = progOf(b, n.p);
    return ROUND.has(style)
      ? `<div class="mk-prog round">${progress(b, n.p.value, style)}${n.p.show ? `<span>${esc(n.p.label)}</span>` : ''}</div>`
      : `<div class="mk-prog">${n.p.show ? `<div class="mk-prog-top"><span>${esc(n.p.label)}</span><span class="mono">${n.p.value}%</span></div>` : ''}${progress(b, n.p.value, style)}</div>`;
  },
});
def('calendar', {
  label: 'Week strip', cat: 'Tasks', icon: 'calendar', p: { selected: (new Date().getDay() + 6) % 7, dots: '1,3,4' }, fields: [['selected', 'Selected day (0 = Monday)', 'range', 0, 6, 1], ['dots', 'Days with dots (0–6, commas)', 'text']],
  r: (n) => {
    const t = new Date();
    const mon = new Date(t.getFullYear(), t.getMonth(), t.getDate() - ((t.getDay() + 6) % 7));
    const dots = String(n.p.dots).split(',').map((x) => Number(x.trim()));
    return `<div class="mk-cal">${'MTWTFSS'.split('').map((w, i) => { const d = new Date(mon); d.setDate(mon.getDate() + i); return `<div class="mk-day${i === Number(n.p.selected) ? ' on' : ''}"><small>${w}</small><b>${d.getDate()}</b>${dots.includes(i) ? '<i></i>' : '<i class="off"></i>'}</div>`; }).join('')}</div>`;
  },
});
def('event', {
  label: 'Event', cat: 'Tasks', icon: 'clock', p: { time: '9:30', end: '10:15', title: 'Event', place: '', color: '' },
  fields: [['title', 'Title', 'text'], ['time', 'Starts', 'text'], ['end', 'Ends', 'text'], ['place', 'Place', 'text'], ['color', 'Color', 'color']],
  r: (n) => `<div class="mk-event" style="${tint(n.p.color)}"><span class="mk-ev-time mono">${esc(n.p.time)}<small>${esc(n.p.end)}</small></span><span class="mk-ev-bar"></span><span class="lt"><b>${esc(n.p.title)}</b>${n.p.place ? `<small>${esc(n.p.place)}</small>` : ''}</span></div>`,
});

// Health
// Rings, icons and charts can each be drawn many ways. A piece's `looks` lists
// named designs (clicked through on the screen or in the inspector) and the
// finer switches under them; the switches are ordinary props on the piece.
const DATA_FIELDS = [['metric', 'Lake data', 'metric'], ['period', 'Which value', 'period', 'data']];

// A ring or an arc: solid, dots, segments or ticks; flat or a gradient; with or without its track.
const ARC = { full: [1, -90], gauge: [0.75, 135], half: [0.5, 180] };
function ringMarks({ r, pct, w, p, color, color2, id }) {
  const [span, start] = ARC[p.shape] || ARC.full;
  const v = clamp(Number(pct) || 0, 0, 100) / 100;
  const grad = p.fill === 'gradient';
  const paint = grad ? `url(#${id})` : color;
  const trk = p.track === 'none' ? '' : p.track === 'gray' ? 'color-mix(in oklab, var(--txt) 11%, transparent)' : `color-mix(in oklab, ${color} 17%, transparent)`;
  const glow = p.glow ? `;filter:drop-shadow(0 0 ${Math.max(2, w * 0.45).toFixed(1)}px color-mix(in oklab, ${color} 70%, transparent))` : '';
  const cap = p.cap === 'flat' ? 'butt' : 'round';
  const defs = grad ? `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="100"><stop offset="0" style="stop-color:${color}"/><stop offset="1" style="stop-color:${color2}"/></linearGradient></defs>` : '';
  const at = (f, rad = r) => { const a = ((start + f * span * 360) * Math.PI) / 180; return [50 + rad * Math.cos(a), 50 + rad * Math.sin(a)]; };
  const out = [defs];
  if (p.stroke === 'dots' || p.stroke === 'ticks') {
    const C = 2 * Math.PI * r * span;
    const count = p.stroke === 'dots' ? Math.max(8, Math.round(C / (w * 1.75))) : Math.max(12, Math.round(C / 3.6));
    const steps = span === 1 ? count : count - 1;
    const on = Math.round(v * count);
    for (let i = 0; i < count; i++) {
      const lit = i < on;
      if (!lit && !trk) continue;
      const f = i / steps;
      if (p.stroke === 'dots') {
        const [x, y] = at(f);
        out.push(`<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${(w / 2).toFixed(2)}" style="stroke:none;fill:${lit ? paint : trk}${lit ? glow : ''}"/>`);
      } else {
        const [x1, y1] = at(f, r - w / 2);
        const [x2, y2] = at(f, r + w / 2);
        out.push(`<line x1="${x1.toFixed(2)}" y1="${y1.toFixed(2)}" x2="${x2.toFixed(2)}" y2="${y2.toFixed(2)}" stroke-width="${Math.max(1.3, Math.min(2.6, w * 0.24)).toFixed(2)}" stroke-linecap="round" style="stroke:${lit ? paint : trk}${lit ? glow : ''}"/>`);
      }
    }
    return out.join('');
  }
  const rot = `transform="rotate(${start} 50 50)"`;
  const base = `cx="50" cy="50" r="${r.toFixed(2)}" fill="none" stroke-width="${w}" pathLength="100" ${rot}`;
  if (p.stroke === 'segments') {
    const count = Math.round(Number(p.segs) || 12);
    const step = (100 * span) / count;
    const len = step * 0.72;
    const on = Math.round(v * count);
    for (let i = 0; i < count; i++) {
      const lit = i < on;
      if (!lit && !trk) continue;
      out.push(`<circle ${base} stroke-linecap="${cap}" stroke-dasharray="${len.toFixed(2)} ${(100 - len).toFixed(2)}" stroke-dashoffset="${(-i * step).toFixed(2)}" style="stroke:${lit ? paint : trk}${lit ? glow : ''}"/>`);
    }
    return out.join('');
  }
  if (trk) out.push(`<circle ${base} stroke-linecap="${cap}" ${span < 1 ? `stroke-dasharray="${span * 100} 100"` : ''} style="stroke:${trk}"/>`);
  if (v > 0) out.push(`<circle ${base} stroke-linecap="${cap}" stroke-dasharray="${(v * span * 100).toFixed(2)} 100" style="stroke:${paint}${glow}"/>`);
  return out.join('');
}

const RING_LOOK = { stroke: 'solid', fill: 'flat', thick: 7, cap: 'round', track: 'soft', glow: false, shape: 'full', center: 'value', labelPos: 'below', segs: 12 };
const RING_FIELDS = [
  ['stroke', 'Line', 'seg', [['solid', 'Solid'], ['dots', 'Dotted'], ['segments', 'Segments'], ['ticks', 'Ticks']]],
  ['segs', 'Segments', 'range', 4, 40, 1, { when: (p) => p.stroke === 'segments' }],
  ['fill', 'Color', 'seg', [['flat', 'Flat'], ['gradient', 'Gradient']]],
  ['thick', 'Thickness', 'range', 2, 18, 1],
  ['shape', 'Shape', 'seg', [['full', 'Ring'], ['gauge', 'Gauge'], ['half', 'Half']]],
  ['track', 'Track', 'seg', [['soft', 'Tinted'], ['gray', 'Gray'], ['none', 'None']]],
  ['cap', 'Ends', 'seg', [['round', 'Round'], ['flat', 'Flat']], { when: (p) => p.stroke === 'solid' || p.stroke === 'segments' }],
  ['center', 'In the middle', 'seg', [['value', 'Value'], ['pct', 'Percent'], ['icon', 'Icon'], ['none', 'Nothing']]],
  ['icon', 'Icon', 'icon', { when: (p) => p.center === 'icon' }],
  ['labelPos', 'Label', 'seg', [['below', 'Below'], ['inside', 'Inside'], ['none', 'Off']]],
  ['glow', 'Glow', 'bool'],
];
const RING_PRESETS = [
  ['Classic', L(RING_LOOK)],
  ['Bold', L(RING_LOOK, { thick: 14 })],
  ['Hairline', L(RING_LOOK, { thick: 3, cap: 'flat', track: 'gray', center: 'pct' })],
  ['Dotted', L(RING_LOOK, { stroke: 'dots', thick: 7 })],
  ['Segments', L(RING_LOOK, { stroke: 'segments', thick: 10, cap: 'flat' })],
  ['Ticks', L(RING_LOOK, { stroke: 'ticks', thick: 11, track: 'gray' })],
  ['Gradient glow', L(RING_LOOK, { fill: 'gradient', thick: 11, glow: true })],
  ['Gauge', L(RING_LOOK, { shape: 'gauge', thick: 10 })],
  ['Half', L(RING_LOOK, { shape: 'half', thick: 10, labelPos: 'inside' })],
  ['Icon', L(RING_LOOK, { center: 'icon', thick: 9 })],
  ['Bare', L(RING_LOOK, { track: 'none', thick: 6, center: 'pct' })],
];

const RINGS_LOOK = { stroke: 'solid', fill: 'flat', thick: 9, gap: 3, cap: 'round', track: 'soft', glow: false, palette: 'accents', layout: 'side', showPct: true, showDetail: true, segs: 16 };
const RINGS_FIELDS = [
  ['stroke', 'Line', 'seg', [['solid', 'Solid'], ['dots', 'Dotted'], ['segments', 'Segments'], ['ticks', 'Ticks']]],
  ['segs', 'Segments', 'range', 6, 40, 1, { when: (p) => p.stroke === 'segments' }],
  ['fill', 'Color', 'seg', [['flat', 'Flat'], ['gradient', 'Gradient']]],
  ['palette', 'Colors', 'seg', [['accents', 'Accents'], ['mono', 'One color'], ['vivid', 'Vivid']]],
  ['thick', 'Thickness', 'range', 3, 14, 1],
  ['gap', 'Space between', 'range', 0, 8, 1, { when: (p) => p.layout !== 'split' }],
  ['layout', 'Layout', 'seg', [['side', 'Beside'], ['below', 'Below'], ['rings', 'Rings only'], ['split', 'Apart']]],
  ['track', 'Track', 'seg', [['soft', 'Tinted'], ['gray', 'Gray'], ['none', 'None']]],
  ['cap', 'Ends', 'seg', [['round', 'Round'], ['flat', 'Flat']], { when: (p) => p.stroke === 'solid' || p.stroke === 'segments' }],
  ['_show', 'Show', 'toggles', [['showPct', 'Percent'], ['showDetail', 'Numbers'], ['glow', 'Glow']]],
];
const RINGS_PRESETS = [
  ['Classic', L(RINGS_LOOK)],
  ['Bold', L(RINGS_LOOK, { thick: 13, gap: 2, layout: 'below' })],
  ['Thin', L(RINGS_LOOK, { thick: 5, gap: 5, palette: 'mono' })],
  ['Dotted', L(RINGS_LOOK, { stroke: 'dots', thick: 8 })],
  ['Segments', L(RINGS_LOOK, { stroke: 'segments', thick: 9, cap: 'flat' })],
  ['Gradient glow', L(RINGS_LOOK, { fill: 'gradient', glow: true, thick: 10 })],
  ['Vivid', L(RINGS_LOOK, { palette: 'vivid', thick: 11, gap: 2 })],
  ['Apart', L(RINGS_LOOK, { layout: 'split', thick: 8 })],
  ['Rings only', L(RINGS_LOOK, { layout: 'rings', thick: 12, gap: 2 })],
];

const STAT_LOOK = { iconStyle: 'tile', layout: 'stack', showLabel: true, showDelta: true, showIcon: true, valueSize: 'h2', prog: '' };
const STAT_FIELDS = [
  ['iconStyle', 'Icon', 'seg', ICON_STYLES],
  ['layout', 'Layout', 'seg', [['stack', 'Stacked'], ['side', 'Side by side'], ['center', 'Centered']]],
  ['valueSize', 'Number size', 'seg', [['h3', 'Small'], ['h2', 'Medium'], ['h1', 'Large']]],
  ['_show', 'Show', 'toggles', [['showLabel', 'Label'], ['showDelta', 'Change']]],
  ['prog', 'Goal progress', 'sel', PROG_STYLES, { when: (p) => p.goal > 0 }],
];
const STAT_PRESETS = [
  ['Classic', L(STAT_LOOK)],
  ['Circle icon', L(STAT_LOOK, { iconStyle: 'circle' })],
  ['Solid icon', L(STAT_LOOK, { iconStyle: 'solid' })],
  ['Plain icon', L(STAT_LOOK, { iconStyle: 'plain' })],
  ['No icon', L(STAT_LOOK, { iconStyle: 'none' })],
  ['Side by side', L(STAT_LOOK, { layout: 'side', iconStyle: 'circle' })],
  ['Centered', L(STAT_LOOK, { layout: 'center', iconStyle: 'solid', valueSize: 'h1' })],
  ['Just the number', L(STAT_LOOK, { iconStyle: 'none', showDelta: false, valueSize: 'h1' })],
];

const CHART_LOOK = { kind: 'bar', bars: 'round', grad: false, area: true, smooth: false, axis: true, number: true, highlight: 'last' };
const CHART_FIELDS = [
  ['kind', 'Kind', 'seg', [['bar', 'Bars'], ['line', 'Line']]],
  ['bars', 'Bars', 'seg', [['round', 'Rounded'], ['square', 'Square'], ['pill', 'Pill'], ['thin', 'Thin']], { when: (p) => p.kind === 'bar' }],
  ['highlight', 'Highlight', 'seg', [['last', 'Last'], ['all', 'All'], ['none', 'None']], { when: (p) => p.kind === 'bar' }],
  ['_show', 'Show', 'toggles', [['grad', 'Gradient'], ['area', 'Fill under'], ['smooth', 'Curved'], ['axis', 'Days'], ['number', 'Big number']]],
];
const CHART_PRESETS = [
  ['Bars', L(CHART_LOOK)],
  ['Square bars', L(CHART_LOOK, { bars: 'square' })],
  ['Pills', L(CHART_LOOK, { bars: 'pill', highlight: 'all' })],
  ['Thin bars', L(CHART_LOOK, { bars: 'thin' })],
  ['Gradient bars', L(CHART_LOOK, { grad: true, highlight: 'all' })],
  ['Line', L(CHART_LOOK, { kind: 'line', area: false })],
  ['Area', L(CHART_LOOK, { kind: 'line', area: true, smooth: true })],
  ['Gradient line', L(CHART_LOOK, { kind: 'line', area: true, grad: true, smooth: true })],
  ['Sparkline', L(CHART_LOOK, { kind: 'line', area: false, smooth: true, axis: false, number: false })],
];

const SLEEP_LOOK = { style: 'bar', legend: true, total: true, height: 14 };
const SLEEP_FIELDS = [
  ['style', 'Style', 'seg', [['bar', 'Blocks'], ['solid', 'One bar'], ['rows', 'Rows']]],
  ['height', 'Thickness', 'range', 4, 30, 1],
  ['_show', 'Show', 'toggles', [['total', 'Total'], ['legend', 'Key']]],
];
const SLEEP_PRESETS = [
  ['Blocks', L(SLEEP_LOOK)],
  ['One bar', L(SLEEP_LOOK, { style: 'solid', height: 10 })],
  ['Thick', L(SLEEP_LOOK, { height: 26 })],
  ['Rows', L(SLEEP_LOOK, { style: 'rows', height: 8, legend: false })],
  ['Minimal', L(SLEEP_LOOK, { style: 'solid', height: 6, legend: false })],
];

def('stat', {
  label: 'Stat', cat: 'Health', icon: 'bolt', p: { label: 'Steps', value: '8,412', unit: '', delta: '+12%', icon: 'walk', goal: 0, metric: '', period: 'latest', compare: true, card: true, ...STAT_LOOK },
  looks: { presets: STAT_PRESETS, fields: STAT_FIELDS, fit: (p) => (p.layout === 'side' ? [220, 90] : [170, 130]) },
  fields: [...DATA_FIELDS, ['label', 'Label', 'text'], ['value', 'Value', 'text', 'manual'], ['unit', 'Unit', 'text', 'manual'], ['delta', 'Change', 'text', 'manual'], ['compare', 'Compare with 30-day average', 'bool', 'data'], ['goal', 'Goal (0 for none)', 'num'], ['icon', 'Icon', 'icon', { when: (p) => p.iconStyle !== 'none' }], ['card', 'Card', 'bool']],
  r: (n, { b }) => {
    const p = n.p;
    const { value, unit, raw } = dataVal(n);
    let delta = p.delta;
    if (p.metric) {
      delta = '';
      const avg = metricValue(p.metric, 'avg30');
      if (p.compare && raw != null && avg) { const d = Math.round(((raw - avg) / avg) * 100); delta = `${d >= 0 ? '+' : ''}${d}% vs 30d avg`; }
    }
    if (!p.showDelta) delta = '';
    const pct = p.goal > 0 ? clamp(Math.round(((raw ?? num(value)) / p.goal) * 100), 0, 100) : null;
    const style = progOf(b, p);
    const round = ROUND.has(style);
    const tile = tileHtml(p, p.icon);
    const label = p.showLabel ? `<span class="w-label">${esc(p.label)}</span>` : '';
    const num_ = `<div class="mk-stat-v"><span class="h" style="font-size:var(--t-${p.valueSize || 'h2'})">${esc(value)}</span>${unit ? `<small>${esc(unit)}</small>` : ''}</div>`;
    const pill = delta ? `<span class="pill${String(delta).trim().startsWith('-') ? ' neg' : ''}">${esc(delta)}</span>` : '';
    const bar = pct != null ? progress(b, pct, style) : '';
    if (p.layout === 'side') return `<div class="mk-stat l-side">${tile}<div class="mk-stat-b">${label}${num_}${pill}${round ? '' : bar}</div>${round ? bar : ''}</div>`;
    if (p.layout === 'center') return `<div class="mk-stat l-center">${tile}${label}${num_}${pill}${bar}</div>`;
    return `<div class="mk-stat"><div class="mk-stat-top">${tile}${label || '<span class="grow"></span>'}${round ? bar : ''}</div>${num_}${pill}${round ? '' : bar}</div>`;
  },
});
def('ring', {
  label: 'Goal ring', cat: 'Health', icon: 'ring', p: { label: 'Steps', value: '6,200', unit: '', goal: 10000, pct: 62, metric: '', period: 'latest', size: 140, card: true, icon: 'walk', ...RING_LOOK },
  looks: { presets: RING_PRESETS, fields: RING_FIELDS, fit: (p) => [Number(p.size) + 8, Number(p.size) * (p.shape === 'half' ? 0.56 : 1) + (p.labelPos === 'below' ? 28 : 4)] },
  fields: [...DATA_FIELDS, ['label', 'Label', 'text'], ['value', 'Value', 'text', 'manual'], ['unit', 'Unit', 'text', 'manual'], ['pct', 'Filled', 'range', 0, 100, 1, 'manual'], ['goal', 'Goal', 'num', 'data'], ['size', 'Size', 'range', 70, 260, 2], ['card', 'Card', 'bool']],
  r: (n) => {
    const p = n.p;
    const { value, unit, raw } = dataVal(n);
    const pct = p.metric ? clamp(Math.round(((raw ?? 0) / (p.goal || 1)) * 100), 0, 100) : Number(p.pct);
    const sub = unit || (p.metric && p.goal ? `of ${Number(p.goal).toLocaleString()}` : '');
    const w = clamp(Number(p.thick) || 7, 1, 24);
    const r = 50 - w / 2 - (p.glow ? 4 : 1);
    const half = p.shape === 'half';
    const vbH = half ? Math.ceil(50 + w / 2 + 2) : 100;
    const marks = ringMarks({ r, pct, w, p, color: 'var(--acc)', color2: 'var(--acc2)', id: `rg-${n.id}` });
    const mid = p.center === 'pct' ? `<b class="h">${pct}%</b>`
      : p.center === 'icon' ? `<span class="mk-ring-ic">${icon(p.icon || 'walk')}</span>`
        : p.center === 'none' ? '' : `<b class="h">${esc(value)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`;
    const inside = p.labelPos === 'inside' ? `<span class="w-label">${esc(p.label)}</span>` : '';
    return `<div class="mk-ring"><div class="mk-ring-g${half ? ' half' : ''}" style="width:${p.size}px;height:${Math.round((p.size * vbH) / 100)}px"><svg viewBox="0 0 100 ${vbH}">${marks}</svg>
      <div class="mk-ring-c">${mid}${inside}</div></div>${p.labelPos === 'below' ? `<span class="w-label">${esc(p.label)}</span>` : ''}</div>`;
  },
});
const RING_COLS = {
  accents: ['var(--acc)', 'var(--acc2)', 'var(--acc3)'],
  mono: ['var(--acc)', 'color-mix(in oklab, var(--acc) 68%, var(--surf))', 'color-mix(in oklab, var(--acc) 42%, var(--surf))'],
  vivid: ['#FF3B5C', '#8BE33C', '#2FD8E8'],
};
def('rings', {
  label: 'Activity rings', cat: 'Health', icon: 'rings', p: { live: false, move: 72, exercise: 45, stand: 83, moveGoal: 500, exGoal: 30, standGoal: 12, card: true, ...RINGS_LOOK },
  looks: { presets: RINGS_PRESETS, fields: RINGS_FIELDS, fit: (p) => ({ below: [240, 210], rings: [160, 150], split: [300, 130] }[p.layout] || [290, 130]) },
  fields: [['live', 'Use my Lake data', 'bool'], ['move', 'Move %', 'range', 0, 150, 1, 'manual'], ['exercise', 'Exercise %', 'range', 0, 150, 1, 'manual'], ['stand', 'Stand %', 'range', 0, 150, 1, 'manual'], ['moveGoal', 'Move goal (kcal)', 'num', 'live'], ['exGoal', 'Exercise goal (min)', 'num', 'live'], ['standGoal', 'Stand goal (h)', 'num', 'live'], ['card', 'Card', 'bool']],
  r: (n) => {
    const p = n.p;
    let vals = [[p.move, 'Move', ''], [p.exercise, 'Exercise', ''], [p.stand, 'Stand', '']];
    if (p.live) {
      if (!S.metrics) loadMetrics();
      const mv = metricValue('active_energy_kcal') ?? metricValue('calories_kcal');
      const ex = metricValue('exercise_minutes');
      const st = metricValue('stand_hours');
      vals = [[mv / p.moveGoal * 100, 'Move', `${fmtNum(mv)} / ${p.moveGoal} kcal`], [ex / p.exGoal * 100, 'Exercise', `${fmtNum(ex)} / ${p.exGoal} min`], [st / p.standGoal * 100, 'Stand', `${fmtNum(st)} / ${p.standGoal} h`]];
    }
    const cols = RING_COLS[p.palette] || RING_COLS.accents;
    const w = clamp(Number(p.thick) || 9, 2, 16);
    const gap = clamp(Number(p.gap) || 0, 0, 10);
    const light = (c) => `color-mix(in oklab, ${c} 45%, #fff)`;
    const pctOf = (v) => Math.round(Number(v) || 0);
    if (p.layout === 'split') {
      const r = 50 - w / 2 - (p.glow ? 4 : 1);
      return `<div class="mk-rings split">${vals.map(([v, l, d], i) => `<div class="mk-rings-one"><div class="mk-ring-g"><svg viewBox="0 0 100 100">${ringMarks({ r, pct: v, w, p, color: cols[i], color2: light(cols[i]), id: `rs-${n.id}-${i}` })}</svg>
        <div class="mk-ring-c">${p.showPct ? `<b class="h">${pctOf(v)}%</b>` : ''}</div></div><span class="w-label">${l}</span>${p.showDetail && d ? `<small class="muted-text">${esc(d)}</small>` : ''}</div>`).join('')}</div>`;
    }
    const svg = vals.map(([v], i) => ringMarks({ r: Math.max(2, 50 - w / 2 - (p.glow ? 4 : 1) - i * (w + gap)), pct: v, w, p, color: cols[i], color2: light(cols[i]), id: `rr-${n.id}-${i}` })).join('');
    const legend = p.layout === 'rings' ? '' : `<div class="mk-rings-l">${vals.map(([v, l, d], i) => `<div><i style="background:${cols[i]}"></i><span class="w-label">${l}</span>${p.showPct ? `<b class="h">${pctOf(v)}%</b>` : '<span></span>'}${p.showDetail && d ? `<small class="muted-text">${esc(d)}</small>` : ''}</div>`).join('')}</div>`;
    return `<div class="mk-rings l-${p.layout}"><svg viewBox="0 0 100 100">${svg}</svg>${legend}</div>`;
  },
});
// A line for the chart piece: straight or curved, with or without the fill under it.
function mkLine(vals, p, id) {
  const w = 240;
  const h = 86;
  const max = Math.max(...vals, 1) * 1.1;
  const xy = vals.map((v, i) => [(i / Math.max(1, vals.length - 1)) * w, h - (v / max) * (h - 6) - 3]);
  let d = `M${xy[0][0].toFixed(1)},${xy[0][1].toFixed(1)}`;
  for (let i = 1; i < xy.length; i++) {
    const [x, y] = xy[i];
    if (p.smooth) { const [px, py] = xy[i - 1]; const mx = (px + x) / 2; d += ` C${mx.toFixed(1)},${py.toFixed(1)} ${mx.toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`; } else d += ` L${x.toFixed(1)},${y.toFixed(1)}`;
  }
  const [lx, ly] = xy[xy.length - 1];
  const stroke = p.grad ? `url(#${id}-s)` : 'var(--acc)';
  return `<svg class="chart mk-line" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">
    <defs><linearGradient id="${id}-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:${p.grad ? 'var(--acc2)' : 'var(--acc)'};stop-opacity:.34"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></linearGradient>
    <linearGradient id="${id}-s" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:var(--acc)"/><stop offset="1" style="stop-color:var(--acc2)"/></linearGradient></defs>
    ${p.area ? `<path d="${d} L${w},${h} L0,${h} Z" fill="url(#${id}-a)" stroke="none"/>` : ''}
    <path d="${d}" fill="none" style="stroke:${stroke}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>
    <circle cx="${lx}" cy="${ly}" r="3.5" style="fill:var(--surf);stroke:${p.grad ? 'var(--acc2)' : 'var(--acc)'}" stroke-width="2" vector-effect="non-scaling-stroke"/>
  </svg>`;
}
def('chart', {
  label: 'Chart', cat: 'Health', icon: 'bars', p: { title: 'Steps', values: '6200, 8100, 7400, 9900, 5200, 11200, 8400', value: '8,412', unit: '', metric: '', days: 7, card: true, ...CHART_LOOK },
  looks: { presets: CHART_PRESETS, fields: CHART_FIELDS, fit: (p) => [260, p.number ? 190 : 130] },
  fields: [['metric', 'Lake data', 'metric'], ['days', 'Days', 'sel', [[7, '7 days'], [14, '14 days'], [30, '30 days'], [90, '90 days']], 'data'], ['title', 'Title', 'text'], ['values', 'Values (commas)', 'text', 'manual'], ['value', 'Big number', 'text', 'manual'], ['unit', 'Unit', 'text', 'manual'], ['card', 'Card', 'bool']],
  r: (n) => {
    const p = n.p;
    let vals = String(p.values).split(/[,\s]+/).map(Number).filter((x) => !Number.isNaN(x));
    let labels = vals.length === 7 ? 'MTWTFSS'.split('') : [];
    let { value, unit } = { value: p.value, unit: p.unit };
    if (p.metric) {
      if (!S.metrics) loadMetrics();
      const series = metricSeries(p.metric, Number(p.days)) || [];
      vals = series.map((x) => x.v);
      const dl = (d) => new Date(`${d}T12:00`);
      labels = series.length <= 7 ? series.map((x) => 'SMTWTFS'[dl(x.d).getDay()]) : [series[0], series[Math.floor(series.length / 2)], series[series.length - 1]].filter(Boolean).map((x) => dl(x.d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }));
      value = fmtNum(mean(vals), p.metric);
      unit = `${S.metrics?.get(p.metric)?.unit === 'h' ? '' : metricUnit(p.metric)} avg`.trim();
    }
    if (!vals.length) vals = [0];
    const max = Math.max(...vals, 1);
    const graph = p.kind === 'line' ? mkLine(vals.length > 1 ? vals : [vals[0], vals[0]], p, `ln-${n.id}`)
      : `<div class="mk-bars b-${p.bars}${p.grad ? ' grad' : ''} hl-${p.highlight}">${vals.map((v, i) => `<i class="${i === vals.length - 1 ? 'on' : ''}" style="height:${Math.max(3, (v / max) * 100)}%"></i>`).join('')}</div>`;
    return `<div class="mk-chart"><div class="w-head"><span class="w-label">${esc(p.title)}</span>${p.metric ? `<span class="mono muted-text">${p.days} days</span>` : ''}</div>
      ${p.number ? `<div class="w-num h">${esc(value)}${unit ? `<small>${esc(unit)}</small>` : ''}</div>` : ''}${graph}${p.axis && labels.length ? `<div class="w-axis mono">${labels.map((l) => `<span>${esc(l)}</span>`).join('')}</div>` : ''}</div>`;
  },
});
def('metricrow', {
  label: 'Metric row', cat: 'Health', icon: 'row2', p: { icon: 'scale', label: 'Weight', value: '82.4', unit: 'kg', sub: '', metric: '', period: 'latest', ...ICON_LOOK },
  looks: { presets: ICON_PRESETS, fields: ICON_FIELDS, fit: () => [240, 56] },
  fields: [...DATA_FIELDS, ['label', 'Label', 'text'], ['sub', 'Detail', 'text'], ['value', 'Value', 'text', 'manual'], ['unit', 'Unit', 'text', 'manual'], ['icon', 'Icon', 'icon', { when: (p) => p.iconStyle !== 'none' }]],
  r: (n) => {
    const { value, unit } = dataVal(n);
    let sub = n.p.sub;
    if (!sub && n.p.metric && S.metrics) sub = `30-day avg ${fmtNum(metricValue(n.p.metric, 'avg30'), n.p.metric)} ${unit}`.trim();
    return `<div class="lrow mk-mrow">${tileHtml(n.p, n.p.icon, 'lic')}<span class="lt"><b>${esc(n.p.label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}</span><span class="mk-mv"><b class="h">${esc(value)}</b>${unit ? ` <small>${esc(unit)}</small>` : ''}</span></div>`;
  },
});
def('sleep', {
  label: 'Sleep stages', cat: 'Health', icon: 'moon', p: { live: false, deep: 90, light: 220, rem: 75, awake: 8, card: true, ...SLEEP_LOOK },
  looks: { presets: SLEEP_PRESETS, fields: SLEEP_FIELDS, fit: () => [290, 120] },
  fields: [['live', 'Use my Lake data', 'bool'], ['deep', 'Deep (min)', 'num', 'manual'], ['light', 'Light (min)', 'num', 'manual'], ['rem', 'REM (min)', 'num', 'manual'], ['awake', 'Awake (min)', 'num', 'manual'], ['card', 'Card', 'bool']],
  r: (n) => {
    const p = n.p;
    let st = { deep: +p.deep, light: +p.light, rem: +p.rem, awake: +p.awake };
    if (p.live) { if (!S.metrics) loadMetrics(); st = { deep: metricValue('sleep_deep_min') ?? 0, light: metricValue('sleep_light_min') ?? 0, rem: metricValue('sleep_rem_min') ?? 0, awake: metricValue('sleep_awake_min') ?? 0 }; }
    const asleep = st.deep + st.light + st.rem;
    const total = asleep + st.awake || 1;
    const cols = { deep: 'var(--acc)', rem: 'var(--acc2)', light: 'color-mix(in oklab, var(--acc) 40%, var(--surf))', awake: 'color-mix(in oklab, var(--txt) 22%, transparent)' };
    const order = ['awake', 'rem', 'light', 'deep'];
    const name = (k) => (k === 'rem' ? 'REM' : k[0].toUpperCase() + k.slice(1));
    const h = clamp(Number(p.height) || 14, 2, 40);
    const bars = p.style === 'rows'
      ? `<div class="mk-sleep-rows">${order.map((k) => `<div><span>${name(k)}</span><span class="mk-sleep-trk" style="height:${h}px"><i style="width:${((st[k] / total) * 100).toFixed(1)}%;background:${cols[k]}"></i></span><b class="mono">${Math.round(st[k])}m</b></div>`).join('')}</div>`
      : `<div class="mk-sleep-bar${p.style === 'solid' ? ' solid' : ''}" style="height:${h}px">${order.map((k) => `<i style="flex:${st[k] / total};background:${cols[k]}"></i>`).join('')}</div>`;
    return `<div class="mk-sleep"><div class="w-head"><span class="w-label">Sleep</span>${p.total ? `<span class="h mk-sleep-t">${Math.floor(asleep / 60)}h ${Math.round(asleep % 60)}m</span>` : ''}</div>
      ${bars}
      ${p.legend && p.style !== 'rows' ? `<div class="mk-sleep-l">${order.map((k) => `<span><i style="background:${cols[k]}"></i>${name(k)} <b class="mono">${Math.round(st[k])}m</b></span>`).join('')}</div>` : ''}</div>`;
  },
});

// Controls
def('button', {
  label: 'Button', cat: 'Controls', icon: 'button', p: { label: 'Button', variant: 'primary', icon: '', full: false },
  fields: [['label', 'Label', 'text'], ['variant', 'Kind', 'sel', [['primary', 'Primary'], ['secondary', 'Secondary'], ['icon', 'Icon only']]], ['icon', 'Icon', 'icon'], ['full', 'Full width', 'bool']],
  r: (n, { b }) => (n.p.variant === 'icon'
    ? `<span class="${btnCls(b, 'icon')}">${icon(n.p.icon || 'plus')}</span>`
    : `<span class="${btnCls(b, `${n.p.variant === 'secondary' ? 'sec' : ''}${n.p.full ? ' mk-full' : ''}`)}">${n.p.icon ? icon(n.p.icon) : ''}${esc(n.p.label)}</span>`),
});
def('input', { label: 'Input', cat: 'Controls', icon: 'input', p: { label: 'Label', placeholder: 'Type here', value: '' }, fields: [['label', 'Label', 'text'], ['placeholder', 'Placeholder', 'text'], ['value', 'Value', 'text']], r: (n) => `<label class="field">${n.p.label ? `<span>${esc(n.p.label)}</span>` : ''}<span class="input">${n.p.value ? esc(n.p.value) : `<span class="muted-text">${esc(n.p.placeholder)}</span>`}</span></label>` });
def('toggle', { label: 'Toggle', cat: 'Controls', icon: 'toggle', p: { label: 'Setting', on: true }, fields: [['label', 'Label', 'text'], ['on', 'On', 'bool']], r: (n) => `<div class="row-between"><span>${esc(n.p.label)}</span><span class="switch${n.p.on ? ' on' : ''}"><i></i></span></div>` });
def('chips', { label: 'Chips', cat: 'Controls', icon: 'chips', p: { items: 'All\nTasks\nLinks', active: 0 }, fields: [['items', 'Chips, one per line', 'lines'], ['active', 'Selected (from 0)', 'num']], r: (n) => `<div class="chips">${lines(n.p.items).map((x, i) => `<span class="dchip${i === Number(n.p.active) ? ' on' : ''}">${esc(x)}</span>`).join('')}</div>` });
def('listrow', {
  label: 'List row', cat: 'Controls', icon: 'row2', p: { icon: 'calendar', title: 'Row', sub: 'Detail', trailing: '', chevron: true, ...ICON_LOOK },
  looks: { presets: ICON_PRESETS, fields: ICON_FIELDS, fit: () => [240, 56] },
  fields: [['title', 'Title', 'text'], ['sub', 'Detail', 'text'], ['trailing', 'Right side', 'text'], ['icon', 'Icon', 'icon', { when: (p) => p.iconStyle !== 'none' }], ['chevron', 'Arrow', 'bool']],
  r: (n) => `<div class="lrow">${tileHtml(n.p, n.p.icon, 'lic')}<span class="lt"><b>${esc(n.p.title)}</b>${n.p.sub ? `<small>${esc(n.p.sub)}</small>` : ''}</span>${n.p.trailing ? `<span class="muted-text">${esc(n.p.trailing)}</span>` : ''}${n.p.chevron ? icon('right', 'chev') : ''}</div>`,
});
def('image', { label: 'Image', cat: 'Controls', icon: 'image', p: { src: '', height: 180, fit: 'cover' }, fields: [['src', 'Image', 'image'], ['height', 'Height', 'range', 40, 480, 4], ['fit', 'Fit', 'sel', [['cover', 'Fill'], ['contain', 'Whole image']]]], r: (n) => `<div class="mk-img" style="height:${n.p.height}px">${n.p.src ? `<img src="${esc(n.p.src)}" alt="" style="object-fit:${n.p.fit}">` : icon('image')}</div>` });
def('empty', {
  label: 'Empty state', cat: 'Controls', icon: 'empty', p: { icon: 'inbox', title: 'Nothing here yet', text: 'Things you add show up here.', button: 'Add one', ...ICON_LOOK },
  looks: { presets: ICON_PRESETS, fields: ICON_FIELDS, fit: () => [240, 200] },
  fields: [['title', 'Title', 'text'], ['text', 'Text', 'area'], ['button', 'Button (blank for none)', 'text'], ['icon', 'Icon', 'icon', { when: (p) => p.iconStyle !== 'none' }]],
  r: (n, { b }) => `<div class="mk-empty">${tileHtml(n.p, n.p.icon, 'big')}<b class="h">${esc(n.p.title)}</b><p class="muted-text">${esc(n.p.text)}</p>${n.p.button ? `<span class="${btnCls(b)}">${esc(n.p.button)}</span>` : ''}</div>`,
});

const CATS_MK = ['Layout', 'Text', 'Navigation', 'Tasks', 'Health', 'Controls'];
const CARDABLE = new Set(['stat', 'ring', 'rings', 'chart', 'sleep']);

// A piece's props with its defaults under them: pieces saved before a prop existed still draw.
const P = (n) => ({ ...(MK[n.t]?.p || {}), ...n.p });
// Which of a piece's designs it matches now (-1 when it's been changed by hand).
function lookIndex(n) {
  const lk = MK[n.t]?.looks;
  if (!lk) return -1;
  const p = P(n);
  return lk.presets.findIndex(([, v]) => Object.entries(v).every(([k, x]) => String(p[k] ?? '') === String(x ?? '')));
}

function N(t, p = {}, s = {}, c) {
  const d = MK[t];
  const n = { id: uidN6(), t, p: { ...clone(d.p), ...p }, s: { ...clone(d.s), ...s } };
  if (d.box) n.c = c || (d.kids ? d.kids() : []);
  return n;
}
function reId(n) { n.id = uidN6(); (n.c || []).forEach(reId); return n; }

// ---------- Templates ----------

const TEMPLATES = [
  ['tasks-phone', 'Task app', 'phone', 'Today, a week strip, projects and tasks'],
  ['health-phone', 'Health app', 'phone', 'Activity rings, stats and charts from your Lake data'],
  ['tasks-desktop', 'Task app, desktop', 'desktop', 'A sidebar of projects beside today’s tasks'],
  ['health-desktop', 'Health dashboard', 'desktop', 'A sidebar and a grid of your health data'],
  ['blank-phone', 'Blank phone', 'phone', 'An empty screen with a title'],
  ['blank-desktop', 'Blank desktop', 'desktop', 'An empty window with a sidebar'],
];
const main = (kids, s = {}) => N('column', {}, { pad: 20, gap: 14, grow: true, ...s }, kids);
const todayLong = () => new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
const someTasks = () => [
  N('task', { title: 'Pick the heading font', done: true }), N('task', { title: 'Water the tomatoes', due: '9 am' }),
  N('task', { title: 'Draft the release note', tag: 'work' }), N('task', { title: 'Call the plumber', flag: 'high' }),
  N('task', { title: 'Book a haircut', divider: false }),
];
function template(key) {
  const today = todayLong();
  switch (key) {
    case 'tasks-phone': return N('screen', {}, {}, [
      main([
        N('topbar', { title: 'Today', subtitle: today, search: true }),
        N('calendar'),
        N('sechead', { title: 'Projects', count: '3' }, { mt: 6 }),
        N('grid', { cols: 2 }, {}, [N('project', { name: 'Lake Design', meta: '12 tasks', progress: 68, layout: 'card', icon: 'layers' }), N('project', { name: 'Garden', meta: '5 tasks', progress: 35, layout: 'card', icon: 'sparkle' })]),
        N('sechead', { title: 'Tasks', count: '1 / 5' }, { mt: 6 }),
        N('column', {}, { gap: 0 }, someTasks()),
      ]),
      N('tabbar', { items: 'calendar:Today\nlist:Tasks\nfolder:Projects\nsliders:Settings', active: 0 }),
    ]);
    case 'tasks-desktop': return N('screen', { dir: 'row' }, {}, [
      N('sidebar', {}, { w: 248 }, [
        N('heading', { text: 'Tasks', level: 'h3' }, { pad: 8 }),
        N('search', {}, { mt: 6 }),
        N('navitem', { label: 'Inbox', icon: 'inbox', count: '4' }, { mt: 10 }), N('navitem', { label: 'Today', icon: 'calendar', count: '5', active: true }),
        N('navitem', { label: 'Upcoming', icon: 'clock' }), N('navitem', { label: 'Important', icon: 'star' }),
        N('navheader', { text: 'Projects' }, { mt: 14 }),
        N('project', { name: 'Lake Design', layout: 'nav', count: '12' }), N('project', { name: 'Garden', layout: 'nav', count: '5', color: '#4CAF7A' }), N('project', { name: 'Taxes', layout: 'nav', count: '2', color: '#E0A030' }),
      ]),
      main([
        N('topbar', { title: 'Today', subtitle: today, action: 'New task', actionIcon: 'plus', search: true }),
        N('grid', { cols: 3 }, { gap: 14 }, [
          N('project', { name: 'Lake Design', meta: '12 tasks · due Friday', progress: 68, layout: 'card', icon: 'layers' }),
          N('project', { name: 'Garden', meta: '5 tasks', progress: 35, layout: 'card', icon: 'sparkle', color: '#4CAF7A' }),
          N('project', { name: 'Taxes', meta: '2 tasks left', progress: 90, layout: 'card', icon: 'folder', color: '#E0A030' }),
        ]),
        N('card', { title: 'Tasks' }, { gap: 0 }, someTasks()),
      ], { pad: 32, gap: 18 }),
    ]);
    case 'health-phone': return N('screen', {}, {}, [
      main([
        N('topbar', { title: 'Summary', subtitle: today }),
        N('rings', { live: true }),
        N('grid', { cols: 2 }, {}, [
          N('stat', { metric: 'steps', label: 'Steps', icon: 'walk', goal: 10000 }), N('stat', { metric: 'sleep_hours', label: 'Sleep', icon: 'moon' }),
          N('stat', { metric: 'resting_hr', label: 'Resting HR', icon: 'heart' }), N('stat', { metric: 'hrv_ms', label: 'HRV', icon: 'pulse' }),
        ]),
        N('chart', { metric: 'steps', title: 'Steps', days: 7 }),
        N('sleep', { live: true }),
        N('card', {}, { gap: 0 }, [N('metricrow', { metric: 'weight_kg', label: 'Weight', icon: 'scale' }), N('metricrow', { metric: 'water_ml', label: 'Water', icon: 'drop' })]),
      ]),
      N('tabbar', { items: 'heart:Summary\nbars:Trends\nsparkle:Mindful\nsliders:Settings', active: 0 }),
    ]);
    case 'health-desktop': return N('screen', { dir: 'row' }, {}, [
      N('sidebar', {}, { w: 232 }, [
        N('heading', { text: 'Health', level: 'h3' }, { pad: 8 }),
        N('navitem', { label: 'Summary', icon: 'heart', active: true }, { mt: 10 }), N('navitem', { label: 'Activity', icon: 'flame' }),
        N('navitem', { label: 'Sleep', icon: 'moon' }), N('navitem', { label: 'Heart', icon: 'pulse' }), N('navitem', { label: 'Nutrition', icon: 'bolt' }), N('navitem', { label: 'Body', icon: 'scale' }),
      ]),
      main([
        N('topbar', { title: 'Summary', subtitle: today, action: 'Log', actionIcon: 'plus' }),
        N('grid', { cols: 4 }, {}, [
          N('stat', { metric: 'steps', label: 'Steps', icon: 'walk', goal: 10000 }), N('stat', { metric: 'sleep_hours', label: 'Sleep', icon: 'moon' }),
          N('stat', { metric: 'resting_hr', label: 'Resting HR', icon: 'heart' }), N('stat', { metric: 'hrv_ms', label: 'HRV', icon: 'pulse' }),
        ]),
        N('grid', { cols: 2 }, {}, [N('chart', { metric: 'steps', title: 'Steps', days: 30, kind: 'line' }), N('chart', { metric: 'sleep_hours', title: 'Sleep', days: 14 })]),
        N('grid', { cols: 3 }, {}, [
          N('rings', { live: true }), N('sleep', { live: true }),
          N('card', {}, { gap: 0 }, [N('metricrow', { metric: 'weight_kg', label: 'Weight', icon: 'scale' }), N('metricrow', { metric: 'body_fat_pct', label: 'Body fat', icon: 'scale' }), N('metricrow', { metric: 'vo2_max', label: 'VO₂ max', icon: 'heart' })]),
        ]),
      ], { pad: 32, gap: 18 }),
    ]);
    case 'blank-desktop': return N('screen', { dir: 'row' }, {}, [
      N('sidebar'),
      main([N('topbar', { title: 'Title', subtitle: '' })], { pad: 32, gap: 18 }),
    ]);
    default: return N('screen', {}, {}, [main([N('topbar', { title: 'Title', subtitle: '' })])]);
  }
}

// ---------- Records ----------

function adoptMockup(r) {
  const m = r.metadata || {};
  return {
    ...r,
    metadata: {
      ...m,
      device: DEVICES[m.device] ? m.device : 'phone', mode: m.mode === 'dark' ? 'dark' : 'light',
      brainstorm_id: m.brainstorm_id || '', root: m.root?.t === 'screen' ? m.root : template('blank-phone'),
    },
  };
}
const curMockup = () => S.mockups.find((x) => x.id === S.mcur) || null;
let defaultBsCache = null;
const defaultBs = () => (defaultBsCache ||= { id: '', title: 'Lake Design default', metadata: norm({}) });
const mockBs = (mk) => S.list.find((b) => b.id === mk.metadata.brainstorm_id) || defaultBs();
function mkVars(mk) {
  const b = mockBs(mk);
  const mode = mk.metadata.mode;
  return `${styleVars(b, { mode })};--acc3:${rot(roleIn(b, 'accent', mode), -80)}`;
}

async function newMockup(key = 'tasks-phone', from = null) {
  const tpl = TEMPLATES.find((t) => t[0] === key) || TEMPLATES[0];
  const metadata = from ? clone(from.metadata) : { device: tpl[2], mode: S.mode, brainstorm_id: S.cur || S.list[0]?.id || '', root: template(key) };
  if (from) reId(metadata.root);
  const title = from ? `${from.title} copy` : tpl[0].startsWith('blank') ? 'Untitled mockup' : tpl[1];
  try {
    const [row] = await rest('POST', `records?select=${REC_COLS}`, {
      body: { type: 'design_mockup', title, source: 'lake_design', metadata }, prefer: 'return=representation',
    });
    const mk = adoptMockup(row);
    S.mockups.unshift(mk);
    location.hash = `#/m/${mk.id}`;
  } catch (err) { toast(err.message); }
}
async function deleteMockup(mk) {
  const ok = await confirmSheet({ title: `Delete “${mk.title}”?`, message: 'The mockup goes. Brainstorms and your health data are untouched.', ok: 'Delete', danger: true });
  if (!ok) return;
  S.mockups = S.mockups.filter((x) => x !== mk);
  S.dirty.delete(mk.id);
  if (S.mcur === mk.id) location.hash = '#/mockups';
  render();
  try {
    await rest('PATCH', `records?id=eq.${enc(mk.id)}`, { body: { deleted_at: new Date().toISOString() } });
    toast(`Deleted ${mk.title}`);
  } catch (err) { toast(err.message); reload(); }
}
function mockupMenu(anchor, mk) {
  popover(anchor, [
    { label: 'Rename', act: async () => {
      const t = await promptSheet({ title: 'Rename', value: mk.title, ok: 'Save' });
      if (t && t !== mk.title) { mk.title = t; touch(mk, { soon: true }); render(); }
    } },
    { label: 'Duplicate', act: () => newMockup(null, mk) },
    { label: 'Delete', danger: true, act: () => deleteMockup(mk) },
  ]);
}

// ---------- Tree ----------

function find(id, n, parent = null) {
  if (!n) return null;
  if (n.id === id) return { n, parent };
  for (const k of n.c || []) { const r = find(id, k, n); if (r) return r; }
  return null;
}
const isBox = (n) => !!MK[n?.t]?.box;
const contains = (a, id) => a.id === id || (a.c || []).some((k) => contains(k, id));
function pathTo(root, id) {
  if (root.id === id) return [root];
  for (const k of root.c || []) { const p = pathTo(k, id); if (p) return [root, ...p]; }
  return null;
}
// Where a click-to-add piece goes: into the selected box, after the selected piece, or into the main column.
function addTarget(root) {
  const hit = S.msel && find(S.msel, root);
  if (hit && isBox(hit.n)) return [hit.n, (hit.n.c || []).length];
  if (hit && hit.parent) return [hit.parent, hit.parent.c.indexOf(hit.n) + 1];
  const mainCol = (root.c || []).find((k) => k.t === 'column' && k.s.grow);
  if (mainCol) return [mainCol, mainCol.c.length];
  const tab = root.c.findIndex((k) => k.t === 'tabbar');
  return [root, tab >= 0 ? tab : root.c.length];
}

// Every change goes through here: one undo step, saved a moment later.
function change(fn, { step = true, paint = 'all', key = '' } = {}) {
  const mk = curMockup();
  if (!mk) return;
  S.mhist ||= { past: [], future: [], key: '', at: 0 };
  const h = S.mhist;
  const merge = key && h.key === key && Date.now() - h.at < 1200;
  if (step && !merge) { h.past.push(JSON.stringify(mk.metadata)); if (h.past.length > 80) h.past.shift(); h.future = []; }
  h.key = key; h.at = Date.now();
  fn(mk.metadata.root, mk);
  touch(mk);
  if (paint === 'all') renderMockups(); else paintMockup();
}
function undoRedo(redo) {
  const mk = curMockup();
  const h = S.mhist;
  if (!mk || !h) return;
  const from = redo ? h.future : h.past;
  const to = redo ? h.past : h.future;
  if (!from.length) return;
  to.push(JSON.stringify(mk.metadata));
  mk.metadata = JSON.parse(from.pop());
  h.key = '';
  if (S.msel && !find(S.msel, mk.metadata.root)) S.msel = null;
  touch(mk);
  renderMockups();
}
function insert(node, parent, index) {
  change((root) => {
    const p = find(parent.id, root)?.n || parent;
    p.c.splice(clamp(index, 0, p.c.length), 0, node);
  });
}
function move(id, parentId, index) {
  change((root) => {
    const hit = find(id, root);
    const to = find(parentId, root)?.n;
    if (!hit?.parent || !to || contains(hit.n, parentId)) return;
    const from = hit.parent.c.indexOf(hit.n);
    hit.parent.c.splice(from, 1);
    if (hit.parent === to && from < index) index -= 1;
    to.c.splice(clamp(index, 0, to.c.length), 0, hit.n);
  });
}
function removeNode(id) {
  const mk = curMockup();
  const hit = mk && find(id, mk.metadata.root);
  if (!hit?.parent) return;
  const i = hit.parent.c.indexOf(hit.n);
  S.msel = hit.parent.c[i + 1]?.id || hit.parent.c[i - 1]?.id || (hit.parent.t === 'screen' ? null : hit.parent.id);
  change((root) => { const h = find(id, root); h.parent.c.splice(h.parent.c.indexOf(h.n), 1); });
}
function duplicateNode(id) {
  const mk = curMockup();
  const hit = mk && find(id, mk.metadata.root);
  if (!hit?.parent) return;
  const copy = reId(clone(hit.n));
  S.msel = copy.id;
  change((root) => { const h = find(id, root); h.parent.c.splice(h.parent.c.indexOf(h.n) + 1, 0, copy); });
}
function nudge(id, by) {
  const mk = curMockup();
  const hit = mk && find(id, mk.metadata.root);
  if (!hit?.parent) return;
  const i = hit.parent.c.indexOf(hit.n);
  const j = i + by;
  if (j < 0 || j >= hit.parent.c.length) return;
  change((root) => { const h = find(id, root); const c = h.parent.c; [c[i], c[j]] = [c[j], c[i]]; });
}
function wrapNode(id, t) {
  const mk = curMockup();
  const hit = mk && find(id, mk.metadata.root);
  if (!hit?.parent) return;
  const box = N(t, {}, {}, []);
  S.msel = box.id;
  change((root) => { const h = find(id, root); const i = h.parent.c.indexOf(h.n); h.parent.c.splice(i, 1, { ...box, c: [h.n] }); });
}

// ---------- Drawing ----------

const BG = {
  background: 'background:var(--bg)', surface: 'background:var(--surf)',
  soft: 'background:color-mix(in oklab, var(--acc) 11%, var(--bg))',
  accent: 'background:var(--acc);color:var(--acc-ink);--txt:var(--acc-ink);--mut:color-mix(in oklab, var(--acc-ink) 72%, transparent)',
  gradient: 'background:var(--grad);color:#fff;--txt:#fff;--mut:rgba(255,255,255,.78)',
};
const BG_OPTS = [['', 'None'], ['background', 'Page'], ['surface', 'Surface'], ['soft', 'Accent tint'], ['accent', 'Accent'], ['gradient', 'Gradient']];
const boxDir = (n) => (n.t === 'row' || (n.t === 'screen' && n.p.dir === 'row') ? 'row' : 'column');

function nodeHtml(n, ctx, pdir = 'column') {
  const d = MK[n.t];
  if (!d) return '';
  const s = n.s || {};
  const st = [];
  if (s.pad !== undefined && s.pad !== '') st.push(`padding:${s.pad}px`);
  if (d.box && s.gap !== undefined && s.gap !== '') st.push(`gap:${s.gap}px`);
  if (s.mt) st.push(`margin-${pdir === 'row' ? 'left' : 'top'}:${s.mt}px`);
  if (s.grow) st.push('flex:1 1 0');
  if (s.w) st.push(`${pdir === 'row' ? 'flex-basis' : 'max-width'}:${s.w}px;width:${s.w}px`);
  if (s.h) st.push(`min-height:${s.h}px`);
  if (s.bg && BG[s.bg]) st.push(BG[s.bg]);
  if (s.r !== undefined && s.r !== '') st.push(`border-radius:${s.r}px`);
  if (d.box && s.align) st.push(`align-items:${s.align}`);
  if (d.box && s.justify) st.push(`justify-content:${s.justify}`);
  if (n.t === 'screen' && ctx.minH) st.push(`min-height:${ctx.minH}px`);
  const cls = ['mk-n', `mkn-${n.t}`];
  if (d.box) cls.push('mk-box', `dir-${boxDir(n)}`);
  if (n.t === 'card' || (CARDABLE.has(n.t) && P(n).card)) cls.push('card');
  if (ctx.sel === n.id) cls.push('sel');
  let inner;
  if (d.box) {
    if (n.t === 'grid') st.push(`grid-template-columns:repeat(${clamp(Number(n.p.cols) || 2, 1, 6)}, minmax(0, 1fr))`);
    if (n.t === 'row' && n.p.wrap) st.push('flex-wrap:wrap');
    const dir = n.t === 'grid' ? 'grid' : boxDir(n);
    const kids = (n.c || []).map((k) => nodeHtml(k, ctx, dir)).join('');
    const title = n.t === 'card' && n.p.title ? `<div class="h mk-cardtitle">${esc(n.p.title)}</div>` : '';
    inner = title + (kids || (ctx.edit ? `<div class="mk-drop">${n.t === 'screen' ? 'Drag pieces here' : 'Drop pieces here'}</div>` : ''));
  } else {
    try { inner = d.r({ ...n, p: P(n) }, ctx); } catch (err) { inner = `<span class="muted-text">${esc(d.label)}</span>`; console.warn(err); }
    if (ctx.edit && ctx.sel === n.id && d.looks) {
      const i = lookIndex(n);
      const count = d.looks.presets.length;
      inner += `<div class="mk-lookbar"><button data-mk="look-prev" title="Previous design ([)">${icon('left')}</button><span>${i >= 0 ? `${esc(d.looks.presets[i][0])} <small>${i + 1}/${count}</small>` : 'Custom'}</span><button data-mk="look-next" title="Next design (])">${icon('right')}</button></div>`;
    }
  }
  return `<div class="${cls.join(' ')}" data-nid="${n.id}"${st.length ? ` style="${st.join(';')}"` : ''}>${inner}</div>`;
}

const CHROME_H = { phone: 44, tablet: 30, desktop: 34 };
function deviceHtml(mk, { edit = false, sel = null } = {}) {
  const b = mockBs(mk);
  loadBrainstormFonts(b);
  const dev = mk.metadata.device;
  const [W, H] = DEVICES[dev];
  const chrome = dev === 'desktop'
    ? `<div class="mk-win"><i></i><i></i><i></i><span>${esc(mk.title)}</span></div>`
    : `<div class="mk-status d-${dev}"><b>9:41</b><span class="mk-sig"><i></i><i></i><i></i><i></i></span><span class="mk-batt"><i></i></span></div>`;
  return `<div class="ds mk-device d-${dev} mode-${mk.metadata.mode}${edit ? ' editing' : ''}" style="${mkVars(mk)};width:${W}px;min-height:${H}px">${chrome}${nodeHtml(mk.metadata.root, { b, sel, edit, minH: H - CHROME_H[dev] })}</div>`;
}

// ---------- The sidebar ----------

function mockupNav() {
  const rows = S.mockups.map((mk) => {
    const on = S.top === 'mockups' && S.mcur === mk.id;
    const b = mockBs(mk);
    return `<a class="nav-row mk-row${on ? ' on' : ''}" href="#/m/${mk.id}">${icon(mk.metadata.device)}<span class="label">${esc(mk.title)}</span><span class="bs-dot" style="background:${roleHex(b, 'accent')}" title="${esc(b.title)}"></span></a>`;
  }).join('');
  return `<div class="nav-head"><a href="#/mockups" class="${S.top === 'mockups' && !S.mcur ? 'on' : ''}">Mockups</a><button class="icon-btn xs" data-mk="new" aria-label="New mockup" title="New mockup">${icon('plus')}</button></div>
    ${rows || (S.loaded ? '<p class="nav-empty">None yet.</p>' : '')}`;
}

// ---------- The gallery ----------

function thumb(mk, w = 300, h = 210) {
  const [W] = DEVICES[mk.metadata.device];
  const z = Math.min(1, w / W) * (mk.metadata.device === 'phone' ? 0.62 : 1);
  return `<div class="mk-thumb" style="height:${h}px"><div style="zoom:${z}">${deviceHtml(mk)}</div></div>`;
}
function galleryHtml() {
  const cards = S.mockups.map((mk) => {
    const b = mockBs(mk);
    return `<a class="mk-card" href="#/m/${mk.id}">${thumb(mk)}
      <div class="mk-card-foot"><span class="mk-card-t">${esc(mk.title)}</span><span class="mk-card-s"><i class="bs-dot" style="background:${roleHex(b, 'accent')}"></i>${esc(b.title)} · ${mk.metadata.device}</span></div>
      <button class="icon-btn sm mk-card-more" data-mk="card-menu" data-id="${mk.id}" aria-label="More">${icon('more')}</button></a>`;
  }).join('');
  const tpls = TEMPLATES.map(([k, label, dev, sub]) => `<button class="mk-tpl" data-mk="new" data-tpl="${k}">${icon(dev)}<span><b>${esc(label)}</b><small>${esc(sub)}</small></span></button>`).join('');
  return `<div class="ws-bar"><span class="bs-title static">Mockups</span><span class="grow"></span></div>
    <div class="ws mk-home">
      <p class="hint">Build app screens by placing pieces: a sidebar, tasks, projects, health stats. Nothing works; it’s only how it looks. Pick a brainstorm and the whole mockup takes its fonts, colors, buttons and components.</p>
      <div class="panel-title">Start from</div>
      <div class="mk-tpls">${tpls}</div>
      ${cards ? `<div class="panel-title">Your mockups</div><div class="mk-cards">${cards}</div>` : ''}
    </div>`;
}

// ---------- The builder ----------

function paletteHtml() {
  const q = (S.mq || '').toLowerCase();
  return `<aside class="mk-pal">
    <input class="mk-pal-q" data-mk="pal-q" placeholder="Find a piece" value="${esc(S.mq || '')}" autocomplete="off" spellcheck="false">
    ${CATS_MK.map((cat) => {
    const items = Object.values(MK).filter((d) => d.cat === cat && (!q || d.label.toLowerCase().includes(q)));
    if (!items.length) return '';
    return `<div class="mk-pal-h">${cat}</div><div class="mk-pal-grid">${items.map((d) => `<button class="mk-piece" data-piece="${d.t}" title="Drag onto the screen, or tap to add">${icon(d.icon)}<span>${esc(d.label)}</span></button>`).join('')}</div>`;
  }).join('')}
    <p class="hint small">Drag a piece onto the screen, or tap it to add it after what’s selected.</p>
  </aside>`;
}

function builderBar(mk) {
  const m = mk.metadata;
  const b = mockBs(mk);
  const opts = [['', defaultBs().title], ...S.list.map((x) => [x.id, x.title])];
  const h = S.mhist || { past: [], future: [] };
  return `<div class="ws-bar mk-bar">
    <input class="bs-title" data-mk="title" value="${esc(mk.title)}" aria-label="Mockup name" spellcheck="false" size="${Math.max(6, mk.title.length + 1)}">
    <span class="grow"></span>
    <label class="mk-bs-pick" title="Draw it with a brainstorm"><span class="bs-sw" style="background:${roleHex(b, 'accent')};box-shadow:inset 0 0 0 3px ${roleHex(b, 'background')}"></span>
      <select data-mk="bs" aria-label="Brainstorm">${opts.map(([id, t]) => `<option value="${id}"${id === (b.id || '') ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>${icon('down', 'mk-caret')}</label>
    <div class="seg-ctl mk-dev" role="group" aria-label="Device">${Object.keys(DEVICES).map((d) => `<button data-mk="device" data-v="${d}" class="${m.device === d ? 'on' : ''}" title="${d[0].toUpperCase() + d.slice(1)}">${icon(d)}</button>`).join('')}</div>
    <div class="seg-ctl mode-ctl" role="group" aria-label="Mode">
      <button data-mk="mode" data-v="light" class="${m.mode === 'light' ? 'on' : ''}" title="Light">${icon('sun')}</button>
      <button data-mk="mode" data-v="dark" class="${m.mode === 'dark' ? 'on' : ''}" title="Dark">${icon('moon')}</button></div>
    <label class="mk-zoom-pick" title="Zoom"><select data-mk="zoom" aria-label="Zoom">${[['fit', 'Fit'], ['0.5', '50%'], ['0.75', '75%'], ['1', '100%'], ['1.25', '125%']].map(([v, l]) => `<option value="${v}"${String(S.mzoom) === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <button class="icon-btn sm" data-mk="undo" title="Undo (⌘Z)" ${h.past.length ? '' : 'disabled'}>${icon('undo')}</button>
    <button class="icon-btn sm" data-mk="redo" title="Redo (⇧⌘Z)" ${h.future.length ? '' : 'disabled'}>${icon('redo')}</button>
    <button class="btn sm ${S.mprev ? 'locked' : 'lock'}" data-mk="preview" title="Hide the outlines">${icon('eye')}<span>Preview</span></button>
    <button class="icon-btn sm" data-mk="menu" aria-label="More">${icon('more')}</button>
  </div>`;
}

function renderMockups() {
  const studio = $('#studio');
  const mk = curMockup();
  if (!mk) {
    studio.dataset.view = 'mockups';
    studio.innerHTML = galleryHtml();
    return;
  }
  if (S.msel && !find(S.msel, mk.metadata.root)) S.msel = null;
  const view = `m/${mk.id}`;
  const keep = studio.dataset.view === view ? ['.mk-canvas', '.mk-insp', '.mk-pal'].map((sel) => [sel, $(sel, studio)?.scrollTop || 0, $(sel, studio)?.scrollLeft || 0]) : [];
  studio.dataset.view = view;
  studio.innerHTML = `${builderBar(mk)}<div class="mk-ws${S.mprev ? ' previewing' : ''}">
    ${paletteHtml()}
    <div class="mk-canvas" data-mk="canvas"><div class="mk-zoom">${deviceHtml(mk, { edit: !S.mprev, sel: S.mprev ? null : S.msel })}</div></div>
    ${inspectorHtml(mk)}</div>`;
  fitZoom();
  for (const [sel, top, left] of keep) { const el = $(sel, studio); if (el) { el.scrollTop = top; el.scrollLeft = left; } }
}
// Only the screen: used while typing in the inspector, so the field keeps focus.
function paintMockup() {
  const mk = curMockup();
  const z = $('.mk-zoom');
  if (!mk || !z) return;
  z.innerHTML = deviceHtml(mk, { edit: !S.mprev, sel: S.mprev ? null : S.msel });
}
function fitZoom() {
  const c = $('.mk-canvas');
  const z = $('.mk-zoom');
  const mk = curMockup();
  if (!c || !z || !mk) return;
  const [W] = DEVICES[mk.metadata.device];
  const f = S.mzoom === 'fit' ? Math.min(1, (c.clientWidth - 48) / W) : Number(S.mzoom);
  z.style.zoom = String(Math.max(0.25, Math.round(f * 100) / 100));
}
addEventListener('resize', () => { if (S.top === 'mockups' && S.mcur) fitZoom(); });

// ---------- The inspector ----------

function fieldHtml(n, f) {
  const [key, label, kind] = f;
  const last = f[f.length - 1];
  const cond = ['manual', 'data', 'live'].includes(last) && f.length > 3 ? last : '';
  const bound = n.p.metric || n.p.live;
  if (cond === 'manual' && bound) return '';
  if (cond === 'data' && !n.p.metric) return '';
  if (cond === 'live' && !n.p.live) return '';
  const all = P(n);
  const when = f.find((x) => x && typeof x === 'object' && !Array.isArray(x))?.when;
  if (when && !when(all)) return '';
  const v = all[key];
  const name = `data-prop="${key}"`;
  switch (kind) {
    case 'text': return `<label class="mk-f"><span>${label}</span><input ${name} value="${esc(v)}" autocomplete="off"></label>`;
    case 'area': case 'lines': return `<label class="mk-f"><span>${label}</span><textarea ${name} rows="${kind === 'lines' ? Math.max(3, lines(v).length + 1) : 3}">${esc(v)}</textarea></label>`;
    case 'num': return `<label class="mk-f"><span>${label}</span><input ${name} type="number" value="${esc(v)}"></label>`;
    case 'range': return `<label class="mk-f"><span>${label}<output>${v}</output></span><input ${name} type="range" min="${f[3]}" max="${f[4]}" step="${f[5]}" value="${v}"></label>`;
    case 'seg': return `<div class="mk-f"><span>${label}</span><div class="mk-seg">${f[3].map(([val, l]) => `<button data-seg="${key}" data-v="${esc(val)}" class="${String(val) === String(v ?? '') ? 'on' : ''}">${esc(l)}</button>`).join('')}</div></div>`;
    case 'toggles': return `<div class="mk-f"><span>${label}</span><div class="mk-togs">${f[3].map(([k, l]) => `<button data-tog="${k}" class="${all[k] ? 'on' : ''}">${icon(all[k] ? 'check' : 'plus')}${esc(l)}</button>`).join('')}</div></div>`;
    case 'bool': return `<label class="mk-f mk-bool"><input ${name} type="checkbox"${v ? ' checked' : ''}><span>${label}</span></label>`;
    case 'sel': return `<label class="mk-f"><span>${label}</span><select ${name}>${f[3].map(([val, l]) => `<option value="${val}"${String(val) === String(v) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
    case 'period': return `<label class="mk-f"><span>${label}</span><select ${name}>${[['latest', 'Latest day'], ['yesterday', 'The day before'], ['avg7', '7-day average'], ['avg30', '30-day average']].map(([val, l]) => `<option value="${val}"${val === (v || 'latest') ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
    case 'metric': {
      const keys = metricKeys();
      const opt = (k) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(metricLabel(k))}${S.metrics ? ` · ${esc(fmtNum(metricValue(k), k))}` : ''}</option>`;
      return `<label class="mk-f mk-data"><span>${icon('pulse')}${label}</span><select ${name}><option value="">None: type my own</option>${keys.map(opt).join('')}${v && !keys.includes(v) ? opt(v) : ''}</select>${!S.metrics ? '<small>Loading your data…</small>' : ''}</label>`;
    }
    case 'icon': return `<div class="mk-f"><span>${label}</span><div class="mk-icons">${key === 'actionIcon' || n.t === 'button' ? `<button data-icon="" data-key="${key}" class="${!v ? 'on' : ''}" title="No icon">${icon('x')}</button>` : ''}${ICON_CHOICES.map((ic) => `<button data-icon="${ic}" data-key="${key}" class="${v === ic ? 'on' : ''}" title="${ic}">${icon(ic)}</button>`).join('')}</div></div>`;
    case 'color': {
      const b = mockBs(curMockup());
      const cols = [...new Set(b.metadata.colors.map((c) => c.hex))];
      return `<div class="mk-f"><span>${label}</span><div class="mk-colors"><button data-color="" data-key="${key}" class="${!v ? 'on' : ''}" title="The accent">A</button>${cols.map((h) => `<button data-color="${h}" data-key="${key}" class="${v === h ? 'on' : ''}" style="background:${h}" title="${h}"></button>`).join('')}<input type="color" data-prop="${key}" value="${v || roleHex(b, 'accent')}" title="Any color"></div></div>`;
    }
    case 'image': {
      const imgs = (S.inspo || []).map((x) => x.img).filter(Boolean).slice(0, 12);
      return `<label class="mk-f"><span>${label}</span><input ${name} value="${esc(v)}" placeholder="Paste an image link" autocomplete="off"></label>${imgs.length ? `<div class="mk-imgs">${imgs.map((u) => `<button data-img="${esc(u)}" style="background-image:url('${esc(u).replace(/'/g, '%27')}')" title="From Inspiration"></button>`).join('')}</div>` : ''}`;
    }
    default: return '';
  }
}

// The piece drawn in each of its designs, to click; then the switches that make them.
function looksHtml(mk, n) {
  const d = MK[n.t];
  const lk = d.looks;
  const b = mockBs(mk);
  const cur = lookIndex(n);
  const p0 = P(n);
  const tiles = lk.presets.map(([name, v], i) => {
    const p = { ...p0, ...v };
    // Drawn at its own size, then shrunk to fit the tile.
    const card = CARDABLE.has(n.t) && p.card;
    const [w, h] = lk.fit(p).map((x) => x + (card ? 36 : 0));
    const k = Math.min(1, 111 / w, 70 / h);
    let html;
    try { html = d.r({ ...n, id: `${n.id}-l${i}`, p }, { b }); } catch { html = ''; }
    return `<button class="mk-look${i === cur ? ' on' : ''}" data-look="${i}" title="${esc(name)}"><div class="mk-look-prev"><div class="${card ? 'card' : ''}" style="width:${w}px;transform:scale(${k.toFixed(3)})">${html}</div></div><span>${esc(name)}</span></button>`;
  }).join('');
  const fields = lk.fields.map((f) => fieldHtml(n, f)).join('');
  return `<div class="mk-group mk-looks-g"><div class="mk-group-h">${icon('sparkle')}Design<span class="grow"></span><span class="mk-look-n">${cur >= 0 ? `${cur + 1} of ${lk.presets.length}` : 'Custom'}</span></div>
    <div class="ds mode-${mk.metadata.mode} mk-looks" style="${mkVars(mk)}">${tiles}</div>
    ${fields ? `<details class="mk-fine"${S.mfine ? ' open' : ''}><summary>Fine-tune</summary><div class="mk-fine-in">${fields}</div></details>` : ''}
  </div>`;
}
function cycleLook(n, by) {
  const lk = MK[n?.t]?.looks;
  if (!lk) return;
  const count = lk.presets.length;
  const i = lookIndex(n);
  const next = i < 0 ? (by > 0 ? 0 : count - 1) : (i + by + count) % count;
  change(() => Object.assign(n.p, lk.presets[next][1]));
}

const ALIGNS = [['', 'Stretch'], ['flex-start', 'Start'], ['center', 'Center'], ['flex-end', 'End']];
const JUSTIFY = [['', 'Start'], ['center', 'Center'], ['flex-end', 'End'], ['space-between', 'Spread']];
function spacingHtml(n) {
  const s = n.s || {};
  const box = isBox(n);
  const num = (key, label, max, step = 1) => {
    const set = s[key] !== undefined && s[key] !== '';
    return `<label class="mk-f mk-sp"><span>${label}<output>${set ? `${s[key]}` : 'auto'}</output></span><input type="range" data-sp="${key}" min="0" max="${max}" step="${step}" value="${set ? s[key] : 0}">${set ? `<button class="mk-reset" data-sp-reset="${key}" title="Back to the theme">${icon('x')}</button>` : ''}</label>`;
  };
  const sel = (key, label, opts) => `<label class="mk-f"><span>${label}</span><select data-sp="${key}">${opts.map(([v, l]) => `<option value="${v}"${String(s[key] ?? '') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
  return `<div class="mk-group"><div class="mk-group-h">Spacing and size</div>
    ${num('pad', 'Padding', 64)}${box ? num('gap', 'Gap between', 48) : ''}${num('mt', 'Space before', 80)}
    ${n.t === 'screen' ? '' : `<label class="mk-f mk-bool"><input type="checkbox" data-sp="grow"${s.grow ? ' checked' : ''}><span>Fill the leftover space</span></label>`}
    ${n.t === 'screen' ? '' : num('w', 'Width', 640, 4)}${num('h', 'Min height', 600, 4)}
    ${sel('bg', 'Background', BG_OPTS)}${num('r', 'Corner radius', 40)}
    ${box && n.t !== 'grid' ? `<div class="mk-two">${sel('align', 'Align', ALIGNS)}${sel('justify', 'Spread', JUSTIFY)}</div>` : ''}
  </div>`;
}

function layersHtml(n, depth = 0) {
  const d = MK[n.t];
  const name = n.p.title || n.p.text || n.p.label || n.p.name || '';
  return `<button class="mk-layer${S.msel === n.id ? ' on' : ''}" data-sel="${n.id}" style="padding-left:${8 + depth * 14}px">${icon(d.icon || 'col')}<span>${esc(d.label)}</span>${name && name !== d.label ? `<small>${esc(String(name).slice(0, 28))}</small>` : ''}</button>${(n.c || []).map((k) => layersHtml(k, depth + 1)).join('')}`;
}

function inspectorHtml(mk) {
  const root = mk.metadata.root;
  const hit = S.msel && find(S.msel, root);
  const n = hit?.n || root;
  const d = MK[n.t];
  const path = pathTo(root, n.id) || [root];
  const crumbs = path.map((x, i) => `${i ? icon('right') : ''}<button data-sel="${x.id}" class="${x === n ? 'on' : ''}">${esc(MK[x.t].label)}</button>`).join('');
  const acts = n === root ? '' : `<div class="mk-acts">
      <button class="icon-btn sm" data-mk="up" title="Move up">${icon('up')}</button><button class="icon-btn sm" data-mk="down" title="Move down">${icon('down')}</button>
      <button class="icon-btn sm" data-mk="dup" title="Duplicate (⌘D)">${icon('dup')}</button>
      <button class="icon-btn sm" data-mk="wrap" title="Put it in a box">${icon('card')}</button>
      <span class="grow"></span><button class="icon-btn sm danger" data-mk="delete" title="Delete">${icon('trash')}</button></div>`;
  const fields = d.fields.map((f) => fieldHtml(n, f)).join('');
  const look = d.looks ? looksHtml(mk, n) : '';
  const dataNote = n.p.metric || n.p.live ? `<p class="mk-note">${icon('pulse')}Showing your own numbers from Lake.</p>` : '';
  return `<aside class="mk-insp">
    <div class="mk-crumbs">${crumbs}</div>
    ${look}
    <div class="mk-group"><div class="mk-group-h">${icon(d.icon || 'col')}${esc(d.label)}</div>${dataNote}${fields || (n === root ? '<p class="hint small">The whole screen. Pick a piece on it to change that piece.</p>' : '')}${acts}</div>
    ${spacingHtml(n)}
    <div class="mk-group"><div class="mk-group-h">Layers</div><div class="mk-layers">${layersHtml(root)}</div></div>
  </aside>`;
}

// ---------- Events ----------

const inMockup = () => S.top === 'mockups' && !!S.mcur;
const selNode = () => { const mk = curMockup(); return mk && S.msel ? find(S.msel, mk.metadata.root)?.n : null; };
const inspNode = () => selNode() || curMockup()?.metadata.root;
function select(id) { S.msel = id || null; renderMockups(); }

async function pickTemplate() {
  let chosen = null;
  const wait = sheet(`<h2>New mockup</h2><p class="sheet-msg">Start from one of these. Everything in it can be moved, changed or deleted.</p>
    <div class="mk-tpls in-sheet">${TEMPLATES.map(([k, label, dev, sub]) => `<button class="mk-tpl" data-tpl="${k}" data-close>${icon(dev)}<span><b>${esc(label)}</b><small>${esc(sub)}</small></span></button>`).join('')}</div>
    <div class="sheet-actions"><button class="btn" data-close>Cancel</button></div>`);
  $$('#modal [data-tpl]').forEach((el) => el.addEventListener('click', () => { chosen = el.dataset.tpl; }));
  await wait;
  if (chosen) newMockup(chosen);
}
$('#side-nav').addEventListener('click', (e) => {
  if (e.target.closest('[data-mk=new]')) { e.preventDefault(); pickTemplate(); }
});

$('#studio').addEventListener('click', (e) => {
  if (S.top !== 'mockups') return;
  const mk = curMockup();
  const el = e.target.closest('[data-mk],[data-sel],[data-icon],[data-color],[data-img],[data-sp-reset],[data-look],[data-seg],[data-tog]');
  if (!el) return;
  if (el.dataset.sel !== undefined) return select(el.dataset.sel);
  const n = inspNode();
  if (el.dataset.look !== undefined) return change(() => Object.assign(n.p, MK[n.t].looks.presets[Number(el.dataset.look)][1]));
  if (el.dataset.seg !== undefined) {
    const key = el.dataset.seg;
    const def0 = MK[n.t].p[key];
    const v = typeof def0 === 'number' ? Number(el.dataset.v) : typeof def0 === 'boolean' ? el.dataset.v === 'true' : el.dataset.v;
    return change(() => { n.p[key] = v; });
  }
  if (el.dataset.tog !== undefined) return change(() => { n.p[el.dataset.tog] = !P(n)[el.dataset.tog]; });
  if (el.dataset.icon !== undefined) return change(() => { n.p[el.dataset.key || 'icon'] = el.dataset.icon; });
  if (el.dataset.color !== undefined) return change(() => { n.p[el.dataset.key] = el.dataset.color; });
  if (el.dataset.img !== undefined) return change(() => { n.p.src = el.dataset.img; });
  if (el.dataset.spReset !== undefined) return change(() => { delete n.s[el.dataset.spReset]; });
  const act = el.dataset.mk;
  if (act === 'new') { e.preventDefault(); return newMockup(el.dataset.tpl); }
  if (act === 'card-menu') { e.preventDefault(); e.stopPropagation(); return mockupMenu(el, S.mockups.find((x) => x.id === el.dataset.id)); }
  if (!mk) return;
  switch (act) {
    case 'device': return change((r, m) => { m.metadata.device = el.dataset.v; });
    case 'mode': return change((r, m) => { m.metadata.mode = el.dataset.v; });
    case 'undo': return undoRedo(false);
    case 'redo': return undoRedo(true);
    case 'preview': S.mprev = !S.mprev; return renderMockups();
    case 'menu': return mockupMenu(el, mk);
    case 'look-prev': return cycleLook(selNode(), -1);
    case 'look-next': return cycleLook(selNode(), 1);
    case 'up': return nudge(S.msel, -1);
    case 'down': return nudge(S.msel, 1);
    case 'dup': return duplicateNode(S.msel);
    case 'wrap': return popover(el, [
      { label: 'Put it in a card', act: () => wrapNode(S.msel, 'card') },
      { label: 'Put it in a row', act: () => wrapNode(S.msel, 'row') },
      { label: 'Put it in a column', act: () => wrapNode(S.msel, 'column') },
    ]);
    case 'delete': return removeNode(S.msel);
    case 'canvas': if (e.target === el || e.target.classList.contains('mk-zoom')) select(null); return;
    default:
  }
});
$('#studio').addEventListener('toggle', (e) => { if (e.target.classList?.contains('mk-fine')) S.mfine = e.target.open; }, true);
$('#studio').addEventListener('dblclick', (e) => {
  if (!inMockup() || !e.target.closest('.mk-device.editing')) return;
  const f = $('.mk-insp .mk-f input:not([type=checkbox]):not([type=range]):not([type=color]), .mk-insp .mk-f textarea');
  if (f) { f.focus(); f.select?.(); }
});

function setProp(el, full) {
  const n = inspNode();
  const key = el.dataset.prop;
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.type === 'range' || el.type === 'number') v = Number(v);
  if (MK[n.t].fields.find((f) => f[0] === key)?.[2] === 'sel' && typeof MK[n.t].p[key] === 'number') v = Number(v);
  if (el.type === 'range') { const out = el.parentElement.querySelector('output'); if (out) out.textContent = v; }
  change(() => {
    n.p[key] = v;
    // Choosing Lake data names the piece after it.
    if (key === 'metric' && v && METRIC_INFO[v]) {
      if ('label' in n.p) n.p.label = METRIC_INFO[v][0];
      if (n.t === 'chart') n.p.title = METRIC_INFO[v][0];
      if ('icon' in n.p) n.p.icon = METRIC_INFO[v][1];
    }
  }, { paint: full ? 'all' : 'canvas', key: `${n.id}.${key}` });
}
function setSpacing(el, full) {
  const n = inspNode();
  const key = el.dataset.sp;
  let v = el.type === 'checkbox' ? el.checked : el.value;
  if (el.type === 'range') {
    v = Number(v);
    const out = el.parentElement.querySelector('output');
    if (out) out.textContent = v;
  }
  change(() => {
    if (v === '' || v === false) delete n.s[key]; else n.s[key] = v;
  }, { paint: full ? 'all' : 'canvas', key: `${n.id}.s.${key}` });
}
$('#studio').addEventListener('input', (e) => {
  if (!inMockup()) return;
  const el = e.target;
  if (el.dataset.mk === 'title') el.size = Math.max(6, el.value.length + 1);
  if (el.dataset.mk === 'pal-q') {
    S.mq = el.value;
    const pos = el.selectionStart;
    const pal = $('.mk-pal');
    pal.outerHTML = paletteHtml();
    const q = $('.mk-pal-q');
    q.focus();
    q.setSelectionRange(pos, pos);
  }
  if (el.dataset.prop && el.type !== 'checkbox' && el.tagName !== 'SELECT') setProp(el, false);
  if (el.dataset.sp && el.type === 'range') setSpacing(el, false);
});
$('#studio').addEventListener('change', (e) => {
  if (!inMockup()) return;
  const el = e.target;
  const mk = curMockup();
  if (el.dataset.mk === 'title') {
    const v = el.value.trim();
    if (v && v !== mk.title) { mk.title = v; touch(mk, { soon: true }); renderSide(); $('#mbar-title').textContent = v; } else el.value = mk.title;
  }
  if (el.dataset.mk === 'zoom') { S.mzoom = el.value; localStorage.setItem('lake-design.zoom', el.value); return fitZoom(); }
  if (el.dataset.mk === 'bs') return change((r, m) => { m.metadata.brainstorm_id = el.value; renderSide(); });
  if (el.dataset.prop && (el.type === 'checkbox' || el.tagName === 'SELECT')) setProp(el, true);
  if (el.dataset.prop && el.type === 'range') renderMockups();
  if (el.dataset.sp) {
    if (el.type === 'range') {
      // The first touch of a spacing slider takes it off the theme default.
      if (!$(`[data-sp-reset="${el.dataset.sp}"]`)) renderMockups();
    } else setSpacing(el, true);
  }
});
$('#studio').addEventListener('keydown', (e) => {
  if (inMockup() && e.key === 'Enter' && e.target.dataset.mk === 'title') e.target.blur();
});

document.addEventListener('keydown', (e) => {
  if (!inMockup() || !$('#modal').hidden) return;
  const typing = e.target.closest?.('input, textarea, select, [contenteditable]');
  const mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'z' && !typing) { e.preventDefault(); return undoRedo(e.shiftKey); }
  if (mod && e.key.toLowerCase() === 'y' && !typing) { e.preventDefault(); return undoRedo(true); }
  if (typing) return;
  if (mod && e.key.toLowerCase() === 'd' && S.msel) { e.preventDefault(); return duplicateNode(S.msel); }
  if ((e.key === '[' || e.key === ']') && !mod && S.msel) { e.preventDefault(); return cycleLook(selNode(), e.key === ']' ? 1 : -1); }
  if ((e.key === 'Backspace' || e.key === 'Delete') && S.msel) { e.preventDefault(); return removeNode(S.msel); }
  if (e.key === 'Escape' && S.msel) {
    const mk = curMockup();
    const p = find(S.msel, mk.metadata.root)?.parent;
    return select(p && p.t !== 'screen' ? p.id : null);
  }
  if (e.altKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown') && S.msel) { e.preventDefault(); nudge(S.msel, e.key === 'ArrowUp' ? -1 : 1); }
});

// ---------- Drag and drop ----------
// Pointer events, so it works with a mouse, a pen or a finger.

let drag = null;
S.mzoom = localStorage.getItem('lake-design.zoom') || 'fit';
function dropTarget(x, y) {
  const mk = curMockup();
  const root = mk.metadata.root;
  const moving = drag.id ? find(drag.id, root)?.n : null;
  let el = document.elementFromPoint(x, y)?.closest('.mk-device.editing [data-nid]');
  while (el) {
    const hit = find(el.dataset.nid, root);
    if (!hit) return null;
    const parentEl = el.parentElement?.closest('[data-nid]');
    if (moving && contains(moving, hit.n.id)) { el = parentEl; continue; }
    const r = el.getBoundingClientRect();
    if (isBox(hit.n)) {
      const dir = hit.n.t === 'grid' ? 'grid' : boxDir(hit.n);
      const edge = Math.min(10, (dir === 'row' ? r.width : r.height) / 5);
      const near = hit.parent && (dir === 'row' ? x - r.left < edge || r.right - x < edge : y - r.top < edge || r.bottom - y < edge);
      if (!near) return slot(hit.n, el, x, y);
    }
    if (hit.parent && parentEl) {
      const pdir = hit.parent.t === 'grid' ? 'grid' : boxDir(hit.parent);
      const before = pdir === 'column' ? y < r.top + r.height / 2 : x < r.left + r.width / 2;
      return { parent: hit.parent, el: parentEl, index: hit.parent.c.indexOf(hit.n) + (before ? 0 : 1) };
    }
    return slot(hit.n, el, x, y);
  }
  return null;
}
function slot(box, el, x, y) {
  const kids = [...el.children].filter((k) => k.dataset.nid);
  const dir = box.t === 'grid' ? 'grid' : boxDir(box);
  let index = kids.length;
  for (let i = 0; i < kids.length; i++) {
    const r = kids[i].getBoundingClientRect();
    const hit = dir === 'column' ? y < r.top + r.height / 2
      : dir === 'row' ? x < r.left + r.width / 2
        : y < r.top || (y < r.bottom && x < r.left + r.width / 2);
    if (hit) { index = i; break; }
  }
  return { parent: box, el, index };
}
function showIndicator(t) {
  let ind = $('#mk-ind');
  if (!ind) { ind = document.createElement('div'); ind.id = 'mk-ind'; document.body.append(ind); }
  $$('.mk-drop-into').forEach((x) => x.classList.remove('mk-drop-into'));
  if (!t) { ind.hidden = true; return; }
  const kids = [...t.el.children].filter((k) => k.dataset.nid && k.dataset.nid !== drag.id);
  const dir = t.parent.t === 'grid' ? 'row' : boxDir(t.parent);
  const all = [...t.el.children].filter((k) => k.dataset.nid);
  const ref = all[t.index];
  t.el.classList.add('mk-drop-into');
  if (!kids.length) { ind.hidden = true; return; }
  let r;
  let after = false;
  if (ref && ref.dataset.nid !== drag.id) r = ref.getBoundingClientRect();
  else { const last = all[t.index - 1] || kids[kids.length - 1]; r = last.getBoundingClientRect(); after = true; }
  ind.hidden = false;
  if (dir === 'column') Object.assign(ind.style, { left: `${r.left}px`, top: `${(after ? r.bottom : r.top) - 2}px`, width: `${r.width}px`, height: '4px' });
  else Object.assign(ind.style, { left: `${(after ? r.right : r.left) - 2}px`, top: `${r.top}px`, width: '4px', height: `${r.height}px` });
}
function endDrag() {
  $('#mk-ghost')?.remove();
  $('#mk-ind')?.setAttribute('hidden', '');
  $$('.mk-drop-into, .mk-dragging-src').forEach((x) => x.classList.remove('mk-drop-into', 'mk-dragging-src'));
  document.body.classList.remove('mk-dragging');
  drag = null;
}
document.addEventListener('pointerdown', (e) => {
  if (!inMockup() || e.button !== 0) return;
  if (e.target.closest('.mk-lookbar')) return;
  const piece = e.target.closest('.mk-piece');
  let node = !S.mprev && e.target.closest('.mk-device.editing [data-nid]');
  if (!piece && !node) return;
  // Inside the selected piece, the selected piece is what moves.
  const selEl = S.msel && node && e.target.closest(`[data-nid="${S.msel}"]`);
  if (selEl) node = selEl;
  drag = { x: e.clientX, y: e.clientY, piece: piece?.dataset.piece, id: node?.dataset.nid, started: false };
  if (drag.id === curMockup().metadata.root.id) drag.id = null;
});
document.addEventListener('pointermove', (e) => {
  if (!drag) return;
  if (!drag.started) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 6) return;
    if (!drag.piece && !drag.id) return;
    drag.started = true;
    document.body.classList.add('mk-dragging');
    const g = document.createElement('div');
    g.id = 'mk-ghost';
    const d = MK[drag.piece || find(drag.id, curMockup().metadata.root).n.t];
    g.innerHTML = `${icon(d.icon || 'col')}<span>${esc(d.label)}</span>`;
    document.body.append(g);
    if (drag.id) $(`[data-nid="${drag.id}"]`)?.classList.add('mk-dragging-src');
  }
  e.preventDefault();
  const g = $('#mk-ghost');
  g.style.transform = `translate(${e.clientX + 12}px, ${e.clientY + 12}px)`;
  drag.target = dropTarget(e.clientX, e.clientY);
  showIndicator(drag.target);
  // Near the top or bottom of the canvas, it scrolls.
  const c = $('.mk-canvas');
  if (c) {
    const r = c.getBoundingClientRect();
    if (e.clientY < r.top + 40) c.scrollTop -= 14; else if (e.clientY > r.bottom - 40) c.scrollTop += 14;
  }
});
document.addEventListener('pointerup', (e) => {
  if (!drag) return;
  const d = drag;
  endDrag();
  const mk = curMockup();
  if (!mk) return;
  if (!d.started) {
    if (d.piece) {
      const [parent, index] = addTarget(mk.metadata.root);
      const n = N(d.piece);
      S.msel = n.id;
      insert(n, parent, index);
      requestAnimationFrame(() => $(`.mk-device [data-nid="${n.id}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    } else if (e.target.closest('.mk-device.editing')) {
      const el = e.target.closest('[data-nid]');
      const id = el?.dataset.nid;
      select(id === mk.metadata.root.id ? null : id);
    }
    return;
  }
  const t = d.target;
  if (!t) return;
  if (d.piece) { const n = N(d.piece); S.msel = n.id; insert(n, t.parent, t.index); }
  else if (d.id) { S.msel = d.id; move(d.id, t.parent.id, t.index); }
});
document.addEventListener('pointercancel', () => { if (drag) endDrag(); });
