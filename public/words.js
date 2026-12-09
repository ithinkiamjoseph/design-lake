'use strict';
// Identity (once called Words): the first step of a brainstorm. Type words for what the app, service
// or brand does or how it should feel, and they're matched against a set of
// moods (calm, playful, technical, nature…). Each mood carries a type pair, a
// palette, a button style and a component feel. The top two moods are blended
// into one suggestion; each part can be switched to another matched mood, used
// on its own, or all used at once. Locked sections are never changed.
//
// Stored on the brainstorm: metadata.words (the text) and metadata.word_picks
// ({ color, type, buttons, components } -> mood key, when one was switched).

// ---------- The moods ----------

const pal = (accent, background, surface, text, muted) => ({ accent, background, surface, text, muted });
const comp = (radius, shadow, card, density, border, check, progress, done) => ({ radius, shadow, card, density, border, check, progress, done });

const MOODS = [
  { key: 'calm', name: 'Calm', type: 'Literary', palette: pal('#5F8C82', '#F2F3EF', '#FFFFFF', '#1F2523', '#6E7773'), dark: '#1A2028', buttons: ['soft', 12], comp: comp(16, 'soft', 'elevated', 'airy', 'hairline', 'circle', 'ring', 'fade'),
    words: 'calm quiet peaceful peace serene relax relaxed relaxing gentle mindful mindfulness zen meditation meditate slow tranquil still breathe rest balance balanced soothing grounded' },
  { key: 'warm', name: 'Warm', type: 'Friendly', palette: pal('#D2643A', '#F7F1EA', '#FFFDF9', '#2A211C', '#7D6E64'), dark: '#1F1A16', buttons: ['flat', 12], comp: comp(16, 'soft', 'elevated', 'regular', 'hairline', 'rounded', 'bar', 'strike'),
    words: 'warm cozy cosy friendly welcoming homey homely inviting human kind caring community family neighbor neighbour comfort comforting approachable sunny' },
  { key: 'playful', name: 'Playful', type: 'Soft', palette: pal('#7C5CFF', '#FFF8EE', '#FFFFFF', '#231F33', '#77718A'), dark: '#1D1722', buttons: ['tactile', 40], comp: comp(22, 'lifted', 'elevated', 'regular', 'none', 'circle', 'segments', 'strike'),
    words: 'playful play fun funny joy joyful kids kid children child game games gaming cheerful bubbly quirky silly whimsical happy colorful colourful toy toys party' },
  { key: 'minimal', name: 'Minimal', type: 'Swiss', palette: pal('#2F6BFF', '#F6F6F5', '#FFFFFF', '#18181B', '#71717A'), dark: '#1C1C1F', buttons: ['flat', 8], comp: comp(10, 'none', 'outlined', 'regular', 'hairline', 'square', 'bar', 'fade'),
    words: 'minimal minimalist clean simple simplicity plain modern swiss neutral uncluttered essential essentials basic lightweight crisp tidy sparse less' },
  { key: 'luxe', name: 'Premium', type: 'Luxe', palette: pal('#9C7A4D', '#F4F0E8', '#FBF9F4', '#1E1B16', '#7A7266'), dark: '#1F1A16', buttons: ['outline', 2], comp: comp(4, 'none', 'outlined', 'airy', 'hairline', 'square', 'bar', 'fade'),
    words: 'premium luxury luxurious elegant elegance refined sophisticated exclusive fashion boutique classy upscale high-end timeless jewelry jewellery hotel beauty' },
  { key: 'technical', name: 'Technical', type: 'Technical', palette: pal('#12A06E', '#F3F4F6', '#FFFFFF', '#111827', '#6B7280'), dark: '#141A24', buttons: ['flat', 6], comp: comp(8, 'none', 'outlined', 'compact', 'hairline', 'square', 'segments', 'fade'),
    words: 'technical developer developers code coding data precise precision engineering engineer terminal analytics dashboard api devtools metrics logs nerdy hacker cli infrastructure server servers database' },
  { key: 'editorial', name: 'Editorial', type: 'Classic', palette: pal('#B4432B', '#F5F2EC', '#FFFFFF', '#1D1B19', '#74706A'), dark: '#252528', buttons: ['flat', 6], comp: comp(10, 'soft', 'elevated', 'regular', 'hairline', 'rounded', 'bar', 'strike'),
    words: 'editorial journal journaling writing write writer reading read reader magazine news newsletter story stories literary blog books book essay essays publishing library articles' },
  { key: 'nature', name: 'Nature', type: 'Editorial', palette: pal('#3F7D58', '#F1F1EA', '#FFFFFF', '#1D241F', '#6C756D'), dark: '#141C17', buttons: ['soft', 12], comp: comp(18, 'soft', 'elevated', 'airy', 'hairline', 'circle', 'ring', 'strike'),
    words: 'nature natural organic garden gardening gardener plants plant earthy earth outdoors outdoor eco sustainable sustainability forest botanical farm farming hiking grow growing leaf leaves trees' },
  { key: 'ocean', name: 'Ocean', type: 'Geometric', palette: pal('#1E88B6', '#F0F5F7', '#FFFFFF', '#14232B', '#63757E'), dark: '#0F1D22', buttons: ['soft', 40], comp: comp(18, 'soft', 'elevated', 'regular', 'hairline', 'circle', 'ring', 'fade'),
    words: 'ocean water lake fresh clear cool sea beach coastal marine breeze swim swimming wave waves rain aqua river' },
  { key: 'energetic', name: 'Energetic', type: 'Grotesk', palette: pal('#FF5A1F', '#F4F4F2', '#FFFFFF', '#141414', '#6F6F6B'), dark: '#1C1C1F', buttons: ['gradient', 40], comp: comp(16, 'lifted', 'elevated', 'regular', 'none', 'circle', 'ring', 'strike'),
    words: 'energetic energy sporty sport sports fitness fit active fast dynamic workout workouts run running runner strong intense motivating motivation gym training athletic speed power' },
  { key: 'health', name: 'Health', type: 'Friendly', palette: pal('#E5487A', '#F7F4F5', '#FFFFFF', '#221A1D', '#7B6F73'), dark: '#1D1722', buttons: ['flat', 40], comp: comp(20, 'soft', 'elevated', 'regular', 'none', 'circle', 'ring', 'strike'),
    words: 'health healthy wellness well care medical wellbeing clinic doctor therapy sleep body heart nutrition habits habit selfcare self-care tracker tracking' },
  { key: 'trust', name: 'Trustworthy', type: 'Steady', palette: pal('#25509E', '#F4F5F8', '#FFFFFF', '#141A2A', '#687085'), dark: '#141A24', buttons: ['flat', 8], comp: comp(10, 'soft', 'elevated', 'compact', 'hairline', 'rounded', 'bar', 'fade'),
    words: 'finance financial money bank banking budget budgeting trust trusted trustworthy secure security reliable serious professional business corporate invest investing legal insurance safe stable accounting enterprise payments' },
  { key: 'moody', name: 'Moody', type: 'Statement', palette: pal('#8B7CF6', '#EEEDF2', '#FAF9FC', '#18161F', '#6F6B7D'), dark: '#1D1722', mode: 'dark', buttons: ['glass', 12], comp: comp(14, 'lifted', 'elevated', 'regular', 'none', 'rounded', 'ring', 'fade'),
    words: 'moody dark night nighttime mysterious mystery dramatic drama cinematic noir gothic midnight movies horror deep shadow' },
  { key: 'retro', name: 'Retro', type: 'Retro', palette: pal('#D9822B', '#F3EBDD', '#FBF6EC', '#2B2118', '#7E6E5C'), dark: '#1F1A16', buttons: ['skeuo', 10], comp: comp(10, 'hard', 'elevated', 'regular', 'strong', 'rounded', 'segments', 'strike'),
    words: 'retro vintage nostalgic nostalgia old-school oldschool 70s 80s 90s analog analogue classic throwback diner records vinyl cassette arcade' },
  { key: 'future', name: 'Futuristic', type: 'Grotesk', palette: pal('#6D5EF7', '#F2F2F7', '#FFFFFF', '#15151E', '#6C6C80'), dark: '#141A24', buttons: ['glass', 14], comp: comp(20, 'lifted', 'elevated', 'regular', 'none', 'circle', 'ring', 'fade'),
    words: 'futuristic future sleek glass tech ai space scifi sci-fi innovative innovation cutting-edge smart startup crypto digital cyber robot robots automation' },
  { key: 'brutal', name: 'Raw', type: 'Statement', palette: pal('#FF4A1C', '#EFEDE6', '#FFFFFF', '#111111', '#5E5C57'), dark: '#252528', buttons: ['brutal', 0], comp: comp(0, 'hard', 'elevated', 'regular', 'strong', 'square', 'segments', 'strike'),
    words: 'brutal brutalist raw edgy punk loud rebellious rebel unconventional experimental artsy zine underground gritty honest blunt' },
  { key: 'dreamy', name: 'Dreamy', type: 'Soft', palette: pal('#B07CE0', '#F8F4FA', '#FFFFFF', '#2A2230', '#7F7488'), dark: '#1D1722', buttons: ['soft', 40], comp: comp(22, 'soft', 'elevated', 'airy', 'none', 'circle', 'pie', 'fade'),
    words: 'dreamy dream dreams pastel delicate cute sweet romantic romance airy magical magic fairy soft wedding baby lovely tender' },
  { key: 'productive', name: 'Productive', type: 'Steady', palette: pal('#FF5A36', '#F5F3EE', '#FFFFFF', '#1C1B1F', '#76726B'), dark: '#1C1C1F', buttons: ['flat', 10], comp: comp(14, 'soft', 'elevated', 'regular', 'hairline', 'rounded', 'bar', 'strike'),
    words: 'productive productivity focus focused tasks task todo to-do todos organized organised organize efficient planning planner plan plans work getting done gtd schedule calendar projects project reminders' },
  { key: 'personal', name: 'Personal', type: 'Diary', palette: pal('#C55A7A', '#F7F1EC', '#FFFCF8', '#2A2024', '#7D6F70'), dark: '#1F1A16', buttons: ['soft', 14], comp: comp(14, 'soft', 'elevated', 'regular', 'hairline', 'circle', 'dots', 'strike'),
    words: 'personal handmade diary scrapbook crafty craft crafts handwritten intimate memories memory letters private sketch sketches doodle doodles keepsake' },
  { key: 'bold', name: 'Bold', type: 'Statement', palette: pal('#E8361D', '#F5F2EE', '#FFFFFF', '#121212', '#6A6662'), dark: '#1C1C1F', buttons: ['tactile', 10], comp: comp(12, 'lifted', 'elevated', 'regular', 'none', 'rounded', 'thick', 'strike'),
    words: 'bold confident punchy striking vibrant vivid daring statement big impactful fearless electric neon' },
  { key: 'food', name: 'Food', type: 'Editorial', palette: pal('#C8553D', '#F7F0E6', '#FFFBF5', '#2A1F18', '#7E6E60'), dark: '#1F1A16', buttons: ['flat', 40], comp: comp(18, 'soft', 'elevated', 'regular', 'hairline', 'circle', 'bar', 'strike'),
    words: 'food foodie recipe recipes cooking cook kitchen coffee bakery baking restaurant taste tasty delicious cafe meal meals eat eating wine tea chef grocery groceries' },
  { key: 'creative', name: 'Creative', type: 'Literary', palette: pal('#E0409A', '#F4F2F0', '#FFFFFF', '#19171A', '#6F6A70'), dark: '#252528', buttons: ['outline', 40], comp: comp(12, 'none', 'outlined', 'regular', 'hairline', 'circle', 'bar', 'fade'),
    words: 'music musician creative creativity art arts artist artists design designer studio photography photo photos gallery portfolio video podcast culture inspiration' },
  { key: 'tactile', name: 'Tactile', type: 'Geometric', palette: pal('#5B6CFF', '#E9ECF2', '#EEF1F6', '#1E2430', '#6B7385'), dark: '#1A2028', buttons: ['neo', 16], comp: comp(20, 'soft', 'filled', 'regular', 'none', 'soft', 'ring', 'fade'),
    words: 'tactile physical neumorphic neumorphism skeuomorphic realistic material touch squishy 3d soft-ui' },
  { key: 'travel', name: 'Travel', type: 'Grotesk', palette: pal('#0E9AA7', '#F2F4F1', '#FFFFFF', '#17211F', '#687370'), dark: '#0F1D22', buttons: ['flat', 40], comp: comp(18, 'soft', 'elevated', 'regular', 'none', 'circle', 'bar', 'strike'),
    words: 'travel traveling travelling trip trips maps map places place explore exploring adventure adventures journey wander vacation holiday holidays city cities' },
].map((m) => ({ ...m, list: m.words.split(/\s+/) }));

// A color named in the words sets the accent.
const COLOR_WORDS = {
  red: '#E5484D', crimson: '#C9243F', orange: '#F76B15', amber: '#E79A18', yellow: '#E2B203', mustard: '#C9A227', gold: '#B8913A', golden: '#B8913A',
  green: '#30A46C', olive: '#7A8B3B', sage: '#7F9C86', mint: '#3DB9A0', teal: '#12A594', turquoise: '#1AA7B5', cyan: '#0CA5C8', blue: '#3E63DD',
  navy: '#2B3F7A', indigo: '#4C4FD8', purple: '#8E4EC6', violet: '#7C5CFF', lavender: '#A78BDA', lilac: '#B98ED8', pink: '#E93D82', magenta: '#D6409F',
  rose: '#E0607E', coral: '#FF6F59', peach: '#F59C78', terracotta: '#C9623F', rust: '#B5502B', brown: '#8D6A4F', tan: '#B08A64', beige: '#B9A27F',
  gray: '#6F6E77', grey: '#6F6E77', silver: '#8B8D98', charcoal: '#3A3A40', black: '#26262A', monochrome: '#3A3A40',
};

const STOP = new Set('a an the and or for of to with my our your their its it is are be this that these those in on at by from as i me we you they app apps application service brand company product tool website site thing things like feel feels feeling very really quite but not more less also just some kind sort way something want would should could make makes made helps help people who what where when which how'.split(' '));
const DIMS = [['color', 'Color'], ['type', 'Typography'], ['buttons', 'Buttons'], ['components', 'Components']];
const LOCK_OF = { color: 'color', type: 'type', buttons: 'buttons', components: 'components' };

// ---------- Matching ----------

const wordTokens = (text) => String(text || '').toLowerCase().split(/[^a-z0-9-]+/).map((t) => t.replace(/^-+|-+$/g, '')).filter((t) => t && !STOP.has(t));
function wordHits(t, list) {
  let best = 0;
  for (const w of list) {
    if (t === w) return 1;
    if ((w.length >= 4 && t.startsWith(w)) || (t.length >= 5 && w.startsWith(t))) best = 0.75;
  }
  return best;
}
// What the words say: each word with the moods (or color) it matched, and the moods ranked.
function readWords(text) {
  const seen = new Set();
  const words = [];
  const score = new Map();
  const colors = [];
  for (const t of wordTokens(text)) {
    if (seen.has(t)) continue;
    seen.add(t);
    const moods = [];
    for (const m of MOODS) {
      const s = wordHits(t, m.list);
      if (s) { moods.push(m); score.set(m.key, (score.get(m.key) || 0) + s); }
    }
    const color = COLOR_WORDS[t] || null;
    if (color) colors.push([t, color]);
    words.push({ t, moods, color });
  }
  // Ties go to the mood whose word came first.
  const order = new Map();
  words.forEach((w, i) => w.moods.forEach((m) => { if (!order.has(m.key)) order.set(m.key, i); }));
  const ranked = MOODS.filter((m) => score.has(m.key)).sort((a, b) => score.get(b.key) - score.get(a.key) || order.get(a.key) - order.get(b.key));
  return { words, ranked, colors, score };
}
const moodOf = (key) => MOODS.find((m) => m.key === key);

// Which mood supplies each part: the one picked, else the top two blended
// (the first sets color and components, the second type and buttons).
function plan(b) {
  const r = readWords(b.metadata.words);
  const picks = b.metadata.word_picks || {};
  const [first, second = first] = r.ranked;
  const auto = { color: first, components: first, type: second, buttons: second };
  const from = {};
  for (const [k] of DIMS) from[k] = (picks[k] && r.ranked.find((m) => m.key === picks[k])) || auto[k] || null;
  return { ...r, from };
}

function tintedPalette(hex, base) {
  const H = toOklch(hex)[2];
  if (base) return { ...base, accent: hex };
  return pal(hex, fromOklch(0.965, 0.008, H), '#FFFFFF', fromOklch(0.22, 0.012, H), fromOklch(0.56, 0.018, H));
}
// What each part would set, as plain metadata.
function suggestion(p) {
  const out = {};
  const cm = p.from.color;
  if (cm || p.colors.length) {
    const palette = p.colors.length ? tintedPalette(p.colors[0][1], cm?.palette) : cm.palette;
    out.color = { palette, dark: cm?.dark || '#1C1C1F', mode: cm?.mode };
  }
  if (p.from.type) {
    const c = COMBOS.find((x) => x.name === p.from.type.type) || COMBOS[0];
    out.type = { heading: c.heading, headingWeight: c.hw, body: c.body, bodyWeight: c.bw, tracking: c.tracking };
  }
  if (p.from.buttons) out.buttons = { style: p.from.buttons.buttons[0], radius: p.from.buttons.buttons[1] };
  if (p.from.components) out.components = { ...p.from.components.comp };
  return out;
}

// Puts one part of a suggestion into metadata (a brainstorm's, or a copy for a preview).
function applyPart(m, key, s) {
  if (!s) return;
  if (key === 'color') {
    const roles = s.palette;
    const roleHexes = new Set(Object.values(roles).map((h) => h.toUpperCase()));
    m.colors = [...ROLES.map((role) => ({ hex: roles[role], role })), ...m.colors.filter((c) => !c.role && !roleHexes.has(c.hex.toUpperCase()))];
    m.dark = { ...m.dark, background: s.dark, accent: '' };
  } else if (key === 'type') Object.assign(m.type, s);
  else if (key === 'buttons') Object.assign(m.buttons, s);
  else if (key === 'components') Object.assign(m.components, CHECK_PRESETS[s.check] || {}, s);
}
function inUse(b, key, s) {
  if (!s) return false;
  const m = b.metadata;
  if (key === 'color') return ROLES.every((r) => roleHex(b, r).toUpperCase() === s.palette[r].toUpperCase()) && (m.dark.background === s.dark);
  const have = { type: m.type, buttons: m.buttons, components: m.components }[key];
  return Object.entries(s).every(([k, v]) => String(have[k]) === String(v));
}
// The brainstorm as it would be with every unlocked part used.
function previewBs(b, s) {
  const m = norm(JSON.parse(JSON.stringify(b.metadata)));
  for (const [k] of DIMS) if (!b.metadata.locks[LOCK_OF[k]]) applyPart(m, k, s[k]);
  return { ...b, metadata: m };
}

// ---------- Drawing ----------

const EXAMPLES = ['calm', 'playful', 'premium', 'technical', 'warm', 'nature', 'minimal', 'retro', 'energetic', 'dreamy', 'bold', 'trustworthy'];

function foundHtml(p) {
  if (!p.words.length) return `<div class="w-try"><span class="dim">Try</span>${EXAMPLES.map((w) => `<button class="chip" data-act="word-add" data-word="${w}">${w}</button>`).join('')}</div>`;
  return `<div class="w-found">${p.words.map((w) => {
    const what = [...w.moods.map((m) => m.name), ...(w.color ? ['accent color'] : [])];
    return `<span class="w-word${what.length ? ' hit' : ''}" title="${what.length ? esc(what.join(', ')) : 'No match yet'}">${w.color ? `<i style="background:${w.color}"></i>` : ''}<b>${esc(w.t)}</b>${what.length ? `<small>${esc(what.join(' · '))}</small>` : ''}</span>`;
  }).join('')}</div>
  ${p.ranked.length ? '' : '<p class="dim small">None of these words match a mood yet. Try words for a feeling (calm, bold, cozy) or what it’s for (tasks, garden, money).</p>'}`;
}

function previewHtml(b, s) {
  const fb = previewBs(b, s);
  loadBrainstormFonts(fb);
  const t = fb.metadata.type;
  const sw = ROLES.map((r) => `<i style="background:${roleIn(fb, r)}" title="${r}"></i>`).join('');
  return `<div class="stage ds mode-${S.mode} w-stage" style="${styleVars(fb, { mode: S.mode })}">
    <div class="w-prev">
      <div class="w-hero card">
        <div class="eyebrow mono">${esc(b.title)}</div>
        <h1 class="h" style="font-size:var(--t-h1)">Notes from the quiet lake</h1>
        <p class="lede">${esc(t.heading)} over ${esc(t.body)}. Everything you keep, in one calm place.</p>
        <div class="scene-row"><span class="${btnCls(fb)}">Get started</span><span class="${btnCls(fb, 'sec')}">Learn more</span></div>
        <div class="w-sw">${sw}</div>
      </div>
      <div class="w-col">${taskCard(fb)}${projectsCard(fb)}</div>
    </div>
  </div>`;
}

// One part, drawn with the rest of the suggestion so its colors and fonts match the big preview.
function partPreview(b, key, all) {
  const fb = previewBs(b, all);
  applyPart(fb.metadata, key, all[key]);
  loadBrainstormFonts(fb);
  const vars = styleVars(fb, { mode: S.mode });
  const t = fb.metadata.type;
  let inner = '';
  if (key === 'color') inner = `<div class="w-pswatch">${ROLES.map((r) => `<i style="background:${roleIn(fb, r)}"></i>`).join('')}</div>`;
  if (key === 'type') inner = `<div class="w-ptype"><span class="h">Aa</span><span><b>${esc(t.heading)}</b><small>${esc(t.body)}</small></span></div>`;
  if (key === 'buttons') inner = `<div class="scene-row"><span class="${btnCls(fb)}">Primary</span><span class="${btnCls(fb, 'sec')}">Other</span></div>`;
  if (key === 'components') inner = `<div class="w-pcomp"><div class="task">${checkbox(fb, true)}<span>Done</span></div>${progress(fb, 64)}</div>`;
  return `<div class="ds mode-${S.mode} w-pprev" style="${vars}">${inner}</div>`;
}

function partsHtml(b, p, s) {
  if (!p.ranked.length && !p.colors.length) {
    return `<div class="panel"><div class="panel-title">${icon('sparkle')}Suggestions</div><p class="dim small">Type a few words on the left and a type pair, colors, buttons and components that fit them show up here.</p></div>
      <a class="btn" href="#/b/${b.id}/type">Skip: I’ll pick everything myself${icon('right')}</a>`;
  }
  const locks = b.metadata.locks;
  const cards = DIMS.map(([k, label]) => {
    const part = s[k];
    if (!part) return '';
    const locked = !!locks[LOCK_OF[k]];
    const using = inUse(b, k, part);
    const mood = p.from[k];
    const why = k === 'color' && p.colors.length ? `${esc(p.colors[0][0])}${mood ? ` + ${esc(mood.name)}` : ''}` : mood ? esc(mood.name) : '';
    const alts = p.ranked.length > 1 ? `<div class="w-alts">${p.ranked.map((m) => `<button class="chip${m === mood ? ' on' : ''}" data-act="word-pick" data-key="${k}" data-mood="${m.key}">${esc(m.name)}</button>`).join('')}</div>` : '';
    const btn = locked ? `<span class="w-state">${icon('lock')}Locked</span>`
      : using ? `<span class="w-state on">${icon('check')}In use</span>`
        : `<button class="btn sm" data-act="word-use" data-key="${k}">Use</button>`;
    return `<div class="panel w-part${locked ? ' is-locked' : ''}">
      <div class="panel-title"><a href="#/b/${b.id}/${k}">${label}</a><span class="w-why">from ${why}</span><span class="grow"></span>${btn}</div>
      ${partPreview(b, k, s)}
      ${alts}
    </div>`;
  }).join('');
  const any = DIMS.some(([k]) => s[k] && !locks[LOCK_OF[k]] && !inUse(b, k, s[k]));
  return `<div class="w-actions">
      <button class="btn primary" data-act="word-use-all" ${any ? '' : 'disabled'}>${icon('sparkle')}Use all of these</button>
      <a class="btn" href="#/b/${b.id}/type">Skip${icon('right')}</a>
    </div>
    ${cards}
    <p class="hint small">The top two moods are blended. Click another mood on a part to switch it. Locked sections are left alone. You can still change everything afterwards.</p>`;
}

function wordsHtml(b) {
  const p = plan(b);
  const s = suggestion(p);
  return `<div class="ws-stage">
      <div class="w-box">
        <label class="w-label-big" for="w-input">What is it, and how should it feel?</label>
        <textarea id="w-input" data-act="words" rows="3" placeholder="A calm journal for my garden: warm, handmade, a bit retro" spellcheck="true">${esc(b.metadata.words || '')}</textarea>
        <div class="w-found-wrap">${foundHtml(p)}</div>
      </div>
      <div class="w-preview-wrap">${p.ranked.length || p.colors.length ? previewHtml(b, s) : ''}</div>
    </div>
    <aside class="ws-ctl w-ctl">${partsHtml(b, p, s)}</aside>`;
}

// Redraws everything but the text box, so typing keeps going.
function paintWords() {
  const b = cur();
  if (!b || S.section !== 'identity') return;
  const p = plan(b);
  const s = suggestion(p);
  const found = $('.w-found-wrap');
  if (found) found.innerHTML = foundHtml(p);
  const prev = $('.w-preview-wrap');
  if (prev) prev.innerHTML = p.ranked.length || p.colors.length ? previewHtml(b, s) : '';
  const ctl = $('.w-ctl');
  if (ctl) { const top = ctl.scrollTop; ctl.innerHTML = partsHtml(b, p, s); ctl.scrollTop = top; }
}

// ---------- Changes ----------

function useParts(keys) {
  const b = cur();
  if (!b) return;
  const p = plan(b);
  const s = suggestion(p);
  const done = [];
  for (const k of keys) {
    if (!s[k] || b.metadata.locks[LOCK_OF[k]]) continue;
    applyPart(b.metadata, k, s[k]);
    done.push(DIMS.find(([x]) => x === k)[1]);
  }
  if (!done.length) return;
  if (keys.includes('color') && s.color?.mode === 'dark' && S.mode !== 'dark') { S.mode = 'dark'; localStorage.setItem('lake-design.mode', 'dark'); }
  S.sel = null;
  touch(b);
  renderStudio();
  renderSide();
  toast(`${done.join(', ')} set from your words`);
}

let wordsTimer = null;
$('#studio').addEventListener('input', (e) => {
  if (e.target.dataset?.act !== 'words') return;
  const b = cur();
  if (!b) return;
  b.metadata.words = e.target.value;
  touch(b);
  clearTimeout(wordsTimer);
  wordsTimer = setTimeout(paintWords, 180);
});
$('#studio').addEventListener('click', (e) => {
  const el = e.target.closest('[data-act^="word-"]');
  const b = cur();
  if (!el || !b || S.top !== 'brainstorms') return;
  const act = el.dataset.act;
  if (act === 'word-add') {
    const box = $('#w-input');
    const cur0 = (b.metadata.words || '').trim();
    b.metadata.words = cur0 ? `${cur0.replace(/[,\s]+$/, '')}, ${el.dataset.word}` : el.dataset.word;
    touch(b);
    if (box) box.value = b.metadata.words;
    paintWords();
  }
  if (act === 'word-pick') {
    b.metadata.word_picks = { ...(b.metadata.word_picks || {}), [el.dataset.key]: el.dataset.mood };
    touch(b);
    paintWords();
  }
  if (act === 'word-use') useParts([el.dataset.key]);
  if (act === 'word-use-all') useParts(DIMS.map(([k]) => k));
});
