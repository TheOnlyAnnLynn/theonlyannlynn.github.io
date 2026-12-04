// admin.js — loaded dynamically by index.html ONLY after a successful admin login.
// Keep this SOURCE file out of the public repo (add to .gitignore).
// Obfuscate it to a7f3k.js and commit only that file.
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

// ===== SEED VALUES =====
// Only used to pre-fill this form when a field was never saved. The public site has NO fixed text.
const ANN_MAX_TITLE = 200;
const ANN_MAX_TEXT = 5000;
const DOC_MAX_BYTES = 900000;   // Firestore limit is 1 MiB per document

const SEED_MUSIC = 'https://open.spotify.com/embed/track/6QqtrujZQLMtsHiyk9rKyA?utm_source=generator&theme=0';

const SEED_SITE = {
  siteName: 'ANNLYNN',
  tagline: 'sabrina carpenter · grand theft auto vi · daft punk',
  mascotUrl: 'AnnLynn%20Sabrina.png',
  footer: "LABELS' FAVORITE SINGER",
  about: '', contact: '', rules: []
};

const LABEL_FIELDS = [
  ['Navigation & sections', null],
  ['navHome', 'Home button', '◈ HOME'], ['navAbout', 'About button', '◈ ABOUT'], ['navContact', 'Contact button', '◈ CONTACT'], ['navAdmin', 'Admin button', '◈ ADMIN'],
  ['aboutTitle', 'About section title', '◈ ABOUT'], ['contactTitle', 'Contact section title', '◈ CONTACT'],
  ['Token card', null],
  ['caLabel', 'CA label', 'CA:'], ['copyBtn', 'Copy button', 'COPY'], ['copiedBtn', 'Copied message', 'COPIED'],
  ['tokenTitle', 'Token card title', 'TOKEN INFO'], ['supplyLabel', 'Supply label', 'Total Supply'], ['securityLabel', 'Security label', 'Security'],
  ['taxesLabel', 'Taxes label', 'Taxes'], ['buyLabel', 'Buy tax label', 'Buy:'], ['sellLabel', 'Sell tax label', 'Sell:'],
  ['Trade / announcements / content', null],
  ['tradeTitle', 'Trade card title', 'TRADE'], ['musicTitle', 'Music card title', 'MUSIC'], ['noMusic', 'No music text', 'No track yet.'], ['announcementsTitle', 'Announcements card title', 'ANNOUNCEMENTS'],
  ['noAnnouncements', 'No announcements text', 'No announcements yet.'], ['olderLabel', '"Older" word', 'older'],
  ['contentTitle', 'Content card title', 'CONTENT'], ['contentLinkLabel', 'Default content link text', '▸ steam page'],
  ['Poll', null],
  ['pollTitle', 'Poll card title', 'POLL'], ['pollLive', 'Live badge', '▸ LIVE'], ['endsIn', '"Ends in" (badge)', 'ENDS IN'],
  ['pollNotStarted', 'Not started badge', '▸ NOT STARTED'], ['pollEnded', 'Ended badge', '▸ ENDED'],
  ['endedWord', '"ended"', 'ended'], ['endsWord', '"ends"', 'ends'], ['voteSingular', 'Vote (singular)', 'vote'], ['votePlural', 'Votes (plural)', 'votes'],
  ['tieWord', '"tie"', 'tie'], ['wonWord', '"won"', 'won'], ['leadingWord', '"leading"', 'leading'],
  ['voteAt', '"Vote at:"', 'vote at:'], ['voteBtn', 'Vote button', 'VOTE'], ['votedBtn', 'Voted button', 'VOTED ✓'],
  ['votingEnded', 'Voting ended text', '▸ voting has ended'], ['votingNotOpen', 'Voting closed tooltip', 'Voting is not open'],
  ['rulesTitle', 'Voting rules title', '▸ HOW VOTING WORKS'],
  ['Status messages', null],
  ['statusOnline', 'Online status', 'system online'], ['voteError', 'Vote error', 'error while voting'], ['accessDenied', 'Access denied', 'access denied']
];

const THEME_FIELDS = [
  ['bg', 'Background', '#0d0507'], ['card', 'Cards', '#2b0a12'], ['inner', 'Inner boxes', '#1a060b'], ['border', 'Borders', '#6b1d2b'],
  ['neon', 'Main accent', '#e5384f'], ['green', 'Secondary accent', '#a9d3ee'], ['red', 'Error / delete', '#ff6b6b'],
  ['text', 'Text', '#d6bfae'], ['text-bright', 'Bright text', '#fbf1dc'], ['text-dim', 'Dim text', '#a08a7c'],
  ['text-dark', 'Darkest text (footer)', '#6e5a52'], ['amber', 'Notice color', '#f2dfb0']
];

const ADMIN_CSS = `
.admin-modal-overlay { position: fixed; inset: 0; background: rgba(13,5,7,0.85); z-index: 10000; display: flex; align-items: center; justify-content: center; padding: 16px; }
.admin-modal { background: var(--card); border: 1px solid var(--neon); max-width: 640px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 20px; box-shadow: 0 0 30px var(--neon-glow); }
.admin-head { position: sticky; top: -20px; z-index: 5; margin: -20px -20px 14px; padding: 12px 20px; background: var(--card); border-bottom: 1px solid var(--border); }
.admin-head-row { display: flex; align-items: center; gap: 8px; }
.admin-head h2 { flex: 1; margin: 0; color: var(--neon); font-size: 1.05em; letter-spacing: 2px; text-transform: uppercase; text-shadow: 0 0 10px var(--neon-glow); }
.admin-head .btn { padding: 6px 14px; }
.admin-x { background: transparent; border: 1px solid var(--text-dim); color: var(--text-bright); width: 34px; height: 34px; font-size: 1.3em; line-height: 1; cursor: pointer; font-family: inherit; }
.admin-x:hover { border-color: var(--red); color: var(--red); }
.admin-field { margin-bottom: 12px; }
.admin-field label { display: block; font-size: 0.72em; color: var(--text-dim); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 4px; }
.admin-field input[type=text], .admin-field input[type=number], .admin-field input[type=datetime-local], .admin-field textarea, .admin-field select { width: 100%; background: var(--inner); border: 1px solid var(--border); color: var(--text-bright); font-family: inherit; padding: 8px; font-size: 0.85em; }
.admin-field textarea { min-height: 70px; resize: vertical; }
.admin-actions { display: flex; gap: 8px; margin-top: 16px; flex-wrap: wrap; }
.admin-close { background: transparent; border: 1px solid var(--text-dim); color: var(--text-dim); }
.admin-opt-row { display: flex; gap: 6px; margin-bottom: 6px; align-items: center; }
.admin-opt-row input { flex: 1; min-width: 0; }
.admin-opt-row .opt-remove { flex: 0 0 auto; width: 34px; padding: 8px 0; border: 1px solid var(--red); color: var(--red); background: transparent; cursor: pointer; font-family: inherit; }
.admin-opt-add { margin-bottom: 14px; }
.admin-row-2 { display: flex; gap: 10px; flex-wrap: wrap; }
.admin-row-2 > div { flex: 1; min-width: 160px; }
.admin-section { border-top: 1px solid var(--border); margin-top: 18px; padding-top: 14px; }
.admin-section h3 { color: var(--green); font-size: 0.9em; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 10px; }
.admin-section h3 small { color: var(--text-dim); font-size: 0.8em; letter-spacing: 0; text-transform: none; }
.admin-info { font-size: 0.82em; color: var(--text-bright); margin: 4px 0; word-break: break-word; }
.admin-ann-row { display: flex; gap: 8px; align-items: center; justify-content: space-between; border: 1px solid var(--border); padding: 6px 8px; margin-bottom: 6px; font-size: 0.8em; }
.admin-ann-row span { flex: 1; min-width: 0; word-break: break-word; }
.admin-ann-row button { flex: 0 0 auto; padding: 5px 10px; border: 1px solid var(--red); color: var(--red); background: transparent; cursor: pointer; font-family: inherit; font-size: 0.85em; text-transform: uppercase; }
.admin-ann-row button.edit { border-color: var(--green); color: var(--green); }
.admin-notice { border: 1px solid var(--amber); color: var(--amber); background: rgba(242,223,176,0.06); padding: 10px 12px; font-size: 0.8em; line-height: 1.6; margin-bottom: 14px; }
.admin-notice strong { color: var(--text-bright); }
.admin-details { border: 1px solid var(--border); margin-bottom: 12px; }
.admin-details summary { cursor: pointer; padding: 8px 10px; color: var(--green); font-size: 0.82em; letter-spacing: 1px; text-transform: uppercase; }
.admin-details > div { padding: 10px; border-top: 1px solid var(--border); }
.admin-label-group { color: var(--neon); font-size: 0.75em; letter-spacing: 1px; text-transform: uppercase; margin: 10px 0 6px; }
.admin-label-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 10px; }
.admin-label-grid .admin-field { margin-bottom: 0; }
.admin-theme-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 10px; }
.admin-theme-item { display: flex; align-items: center; gap: 8px; font-size: 0.78em; color: var(--text-dim); }
.admin-theme-item input[type=color] { width: 42px; height: 28px; padding: 0; border: 1px solid var(--border); background: transparent; cursor: pointer; }
@media (max-width: 520px) { .admin-label-grid, .admin-theme-grid { grid-template-columns: 1fr; } }
`;

function buildLabelsHtml() {
  let html = '<div class="admin-label-grid">';
  LABEL_FIELDS.forEach(f => {
    if (f[1] === null) { html += '</div><div class="admin-label-group">' + f[0] + '</div><div class="admin-label-grid">'; return; }
    html += '<div class="admin-field"><label>' + f[1] + '</label><input type="text" data-label="' + f[0] + '"></div>';
  });
  return html + '</div>';
}
function buildThemeHtml() {
  return '<div class="admin-theme-grid">' + THEME_FIELDS.map(f =>
    '<label class="admin-theme-item"><input type="color" data-theme="' + f[0] + '"> ' + f[1] + '</label>').join('') + '</div>';
}

const ADMIN_HTML = `
<div class="admin-modal-overlay hidden" id="admin-overlay">
<div class="admin-modal" role="dialog" aria-modal="true">
<div class="admin-head">
<div class="admin-head-row">
<h2>◈ ADMIN PANEL</h2>
<button class="btn" id="admin-save-top" type="button">SAVE</button>
<button class="admin-x" id="admin-x" type="button" aria-label="Close" title="Close (Esc)">×</button>
</div>
<div id="admin-save-status" style="font-size: 0.8em; margin-top: 6px; min-height: 1.2em;"></div>
</div>
<div class="admin-notice">⚠ <strong>ENGLISH ONLY:</strong> everything entered here must be written in English, since the whole site is in English. <span id="admin-first-save-note"></span></div>

<div class="admin-section" style="border-top:0;margin-top:0;padding-top:0;">
<h3>◈ Site</h3>
<div class="admin-row-2">
<div class="admin-field"><label>Site name (big title + browser tab)</label><input type="text" id="admin-site-name"></div>
<div class="admin-field"><label>Mascot / favicon image (URL or file name)</label><input type="text" id="admin-mascot"></div>
</div>
<div class="admin-field"><label>Tagline</label><input type="text" id="admin-tagline"></div>
<div class="admin-field"><label>Footer text</label><input type="text" id="admin-footer"></div>
</div>

<div class="admin-section">
<h3>◈ About page <small>(one paragraph per line · links are clickable)</small></h3>
<div class="admin-field"><textarea id="admin-about" style="min-height:130px;"></textarea></div>
</div>

<div class="admin-section">
<h3>◈ Contact page <small>(one paragraph per line · URLs and e-mails become links)</small></h3>
<div class="admin-field"><textarea id="admin-contact" style="min-height:110px;"></textarea></div>
</div>

<div class="admin-section">
<h3>◈ Token</h3>
<div class="admin-field"><label>CA (token info)</label><input type="text" id="admin-ca"></div>
<div class="admin-field"><label>Total Supply</label><input type="text" id="admin-supply"></div>
<div class="admin-field"><label>Security (one per line)</label><textarea id="admin-security"></textarea></div>
<div class="admin-row-2">
<div class="admin-field"><label>Buy Tax</label><input type="text" id="admin-buytax"></div>
<div class="admin-field"><label>Sell Tax</label><input type="text" id="admin-selltax"></div>
</div>
<div class="admin-field"><label>Trade links (Name|URL, one per line)</label><textarea id="admin-trade"></textarea></div>
</div>

<div class="admin-section">
<h3>◈ Music <small>(Spotify track · paste the link or the embed code · empty = hidden message)</small></h3>
<div class="admin-field"><label>Spotify link or embed code</label><input type="text" id="admin-music" placeholder="https://open.spotify.com/track/..."></div>
<div class="admin-info" id="admin-music-info"></div>
</div>

<div class="admin-section">
<h3>◈ Content</h3>
<div class="admin-field"><label>Items (Title|URL|Link text — link text is optional, one per line)</label><textarea id="admin-content" style="min-height:110px;"></textarea></div>
</div>

<div class="admin-section">
<h3>◈ Poll</h3>
<div class="admin-field"><label>Poll — title</label><input type="text" id="admin-poll-title"></div>
<div class="admin-field">
<label>Poll options</label>
<div id="admin-poll-options"></div>
<button class="btn admin-opt-add" id="admin-poll-add-option" type="button">+ ADD OPTION</button>
</div>
<div class="admin-row-2">
<div class="admin-field"><label>Ends at (date/time/second)</label><input type="datetime-local" step="1" id="admin-poll-endsat"></div>
<div class="admin-field">
<label>Mode</label>
<select id="admin-poll-override">
<option value="auto">Automatic (follows the timer)</option>
<option value="live">Force LIVE</option>
<option value="ended">Force ENDED</option>
</select>
</div>
</div>
<div class="admin-field">
<button class="btn" id="admin-poll-start" type="button">START POLL (starts now)</button>
<span id="admin-poll-started-info" style="font-size: 0.78em; color: var(--text-dim); margin-left: 8px;"></span>
</div>
<div class="admin-field"><label>"How voting works" rules (one per line)</label><textarea id="admin-rules"></textarea></div>
</div>

<details class="admin-details"><summary>◈ Interface texts (buttons, titles, labels)</summary><div>${buildLabelsHtml()}</div></details>
<details class="admin-details"><summary>◈ Colors</summary><div>${buildThemeHtml()}
<div class="admin-actions" style="margin-top:10px;"><button class="btn admin-close" id="admin-theme-reset" type="button">RESET COLORS TO DEFAULT</button></div></div></details>

<div class="admin-actions">
<button class="btn" id="admin-save" type="button">SAVE</button>
<button class="btn admin-close" id="admin-cancel-2" type="button">CLOSE</button>
</div>

<div class="admin-section">
<h3>◈ Adjust poll votes <small>(applies immediately)</small></h3>
<div class="admin-row-2">
<div class="admin-field"><label>Option (save the poll first if you just added one)</label><select id="admin-vote-option"></select></div>
<div class="admin-field"><label>Amount</label><input type="number" min="1" step="1" value="1" id="admin-vote-amount"></div>
</div>
<div class="admin-info" id="admin-vote-info"></div>
<div class="admin-actions" style="margin-top: 8px;">
<button class="btn" id="admin-vote-add" type="button">+ ADD VOTES</button>
<button class="btn" id="admin-vote-remove" type="button">− REMOVE VOTES</button>
<button class="btn admin-close" id="admin-vote-reset" type="button">RESET ADJUSTMENT</button>
</div>
<div id="admin-vote-status" style="font-size: 0.8em; margin-top: 8px;"></div>
</div>

<div class="admin-section">
<h3>◈ Announcements <small>(applies immediately · English only)</small></h3>
<div class="admin-field"><label>Title</label><input type="text" id="admin-ann-title"></div>
<div class="admin-field"><label>Text</label><textarea id="admin-ann-text" style="min-height:90px;"></textarea></div>
<div class="admin-field"><label>Post date/time (leave empty = now)</label><input type="datetime-local" step="1" id="admin-ann-date"></div>
<div class="admin-actions" style="margin-top: 8px;">
<button class="btn" id="admin-ann-publish" type="button">PUBLISH ANNOUNCEMENT</button>
<button class="btn admin-close hidden" id="admin-ann-cancel" type="button">CANCEL EDIT</button>
</div>
<div id="admin-ann-status" style="font-size: 0.8em; margin: 8px 0;"></div>
<div class="admin-field"><label>Published (newest first)</label><div id="admin-ann-list"></div></div>
</div>
</div>
</div>
`;

let ctx = null;
let built = false;
let draftOptions = [];
let draftStartedAt = null;
let editingAnnId = null;

const $ = id => document.getElementById(id);
const pad2 = n => String(n).padStart(2, '0');
const pick = (v, d) => (v === undefined || v === null) ? d : v;

function toDatetimeLocal(ms) {
  if (!ms) return '';
  const d = new Date(ms);
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
}

function parseLines(txt, keys) {
  return txt.split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const p = l.split('|'); const o = {};
    keys.forEach((k, i) => { o[k] = (p[i] || '').trim(); });
    if (!o[keys[1]]) o[keys[1]] = '#';
    keys.slice(2).forEach(k => { if (!o[k]) delete o[k]; });
    return o;
  });
}

function closeAdmin() { $('admin-overlay').classList.add('hidden'); }

function setStatus(msg, color) {
  const el = $('admin-save-status');
  el.style.color = color || 'var(--text-dim)'; el.textContent = msg;
}

// ===== FORM =====
function renderAdminOptions() {
  const box = $('admin-poll-options');
  box.innerHTML = '';
  draftOptions.forEach((o, i) => {
    const row = document.createElement('div'); row.className = 'admin-opt-row';
    const n = document.createElement('input'); n.type = 'text'; n.placeholder = 'Name'; n.value = o.name || '';
    n.oninput = () => { draftOptions[i].name = n.value; };
    const u = document.createElement('input'); u.type = 'text'; u.placeholder = 'URL'; u.value = o.url || '';
    u.oninput = () => { draftOptions[i].url = u.value; };
    const r = document.createElement('button'); r.type = 'button'; r.className = 'opt-remove'; r.textContent = '×';
    r.onclick = () => { draftOptions.splice(i, 1); renderAdminOptions(); };
    row.appendChild(n); row.appendChild(u); row.appendChild(r); box.appendChild(row);
  });
}

function updateMusicInfo() {
  const raw = $('admin-music').value.trim();
  const info = $('admin-music-info');
  if (!raw) { info.style.color = ''; info.textContent = 'No track set: visitors see the "no music" text.'; return; }
  const ok = ctx.spotifyEmbedUrl(raw);
  info.style.color = ok ? 'var(--green)' : 'var(--red)';
  info.textContent = ok ? 'Valid Spotify link ✓' : 'Not a valid Spotify link.';
}

function updateStartedInfo() {
  $('admin-poll-started-info').textContent = draftStartedAt ? ('started on ' + ctx.fmtDateTime(draftStartedAt)) : 'not started yet';
}

function fillAdminForm() {
  const state = ctx.state;
  const site = state.site || {};
  const has = ctx.hasSite();
  $('admin-first-save-note').textContent = has ? '' : 'Site texts were never saved yet: the public site shows no text until you press SAVE once.';

  $('admin-site-name').value = pick(site.siteName, SEED_SITE.siteName);
  $('admin-mascot').value = pick(site.mascotUrl, SEED_SITE.mascotUrl);
  $('admin-tagline').value = pick(site.tagline, SEED_SITE.tagline);
  $('admin-footer').value = pick(site.footer, SEED_SITE.footer);
  $('admin-about').value = pick(site.about, SEED_SITE.about);
  $('admin-contact').value = pick(site.contact, SEED_SITE.contact);
  $('admin-rules').value = (pick(site.rules, SEED_SITE.rules) || []).join('\n');
  document.querySelectorAll('[data-label]').forEach(inp => {
    const f = LABEL_FIELDS.find(x => x[0] === inp.dataset.label);
    inp.value = pick(site.labels && site.labels[inp.dataset.label], f ? f[2] : '');
  });
  document.querySelectorAll('[data-theme]').forEach(inp => {
    const f = THEME_FIELDS.find(x => x[0] === inp.dataset.theme);
    inp.value = pick(site.theme && site.theme[inp.dataset.theme], f ? f[2] : '#000000');
  });

  $('admin-ca').value = state.token.ca || '';
  $('admin-supply').value = state.token.supply || '';
  $('admin-security').value = (state.token.security || []).join('\n');
  $('admin-buytax').value = state.token.buyTax || '';
  $('admin-selltax').value = state.token.sellTax || '';
  $('admin-trade').value = (state.token.trade || []).map(t => t.label + '|' + t.url).join('\n');
  $('admin-music').value = state.token.musicUrl || SEED_MUSIC;
  updateMusicInfo();
  $('admin-content').value = (state.content || []).map(c => c.title + '|' + c.url + (c.label ? '|' + c.label : '')).join('\n');
  $('admin-poll-title').value = state.poll.title || '';
  draftOptions = (state.poll.options || []).map(o => Object.assign({}, o));
  renderAdminOptions();
  $('admin-poll-endsat').value = toDatetimeLocal(state.poll.endsAt);
  $('admin-poll-override').value = state.poll.override || 'auto';
  draftStartedAt = state.poll.startedAt || null;
  updateStartedInfo();
  renderAdminVotes();
  resetAnnForm();
  renderAdminAnnouncements();
}

async function saveAll() {
  const state = ctx.state;
  setStatus('Saving...');
  const labels = {};
  document.querySelectorAll('[data-label]').forEach(inp => { labels[inp.dataset.label] = inp.value.trim(); });
  const theme = {};
  document.querySelectorAll('[data-theme]').forEach(inp => { theme[inp.dataset.theme] = inp.value; });
  const newSite = {
    siteName: $('admin-site-name').value.trim(),
    tagline: $('admin-tagline').value.trim(),
    mascotUrl: $('admin-mascot').value.trim(),
    footer: $('admin-footer').value.trim(),
    about: $('admin-about').value,
    contact: $('admin-contact').value,
    rules: $('admin-rules').value.split('\n').map(s => s.trim()).filter(Boolean),
    labels: labels,
    theme: theme
  };
  const musicRaw = $('admin-music').value.trim();
  const musicEmbed = musicRaw ? ctx.spotifyEmbedUrl(musicRaw) : '';
  if (musicRaw && !musicEmbed) {
    setStatus('Invalid Spotify link. Use a link like https://open.spotify.com/track/... or the embed code.', 'var(--red)');
    return;
  }
  const musicToStore = musicEmbed;
  const newToken = {
    ca: $('admin-ca').value,
    supply: $('admin-supply').value,
    security: $('admin-security').value.split('\n').map(s => s.trim()).filter(Boolean),
    buyTax: $('admin-buytax').value,
    sellTax: $('admin-selltax').value,
    trade: parseLines($('admin-trade').value, ['label', 'url']),
    musicUrl: musicToStore
  };
  const newContent = parseLines($('admin-content').value, ['title', 'url', 'label']);
  const endsVal = $('admin-poll-endsat').value;
  const newPoll = {
    title: $('admin-poll-title').value,
    options: draftOptions.filter(o => (o.name || '').trim()).map(o => ({
      id: o.id || ('opt_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5)),
      name: o.name.trim(), url: (o.url || '#').trim() || '#'
    })),
    startedAt: draftStartedAt || null,
    endsAt: endsVal ? new Date(endsVal).getTime() : null,
    override: $('admin-poll-override').value
  };
  newPoll.adjust = {};
  newPoll.options.forEach(o => { if (state.poll.adjust && state.poll.adjust[o.id]) newPoll.adjust[o.id] = state.poll.adjust[o.id]; });
  try {
    await setDoc(doc(ctx.db, 'site', 'config'), newSite);
    await setDoc(doc(ctx.db, 'token', 'info'), newToken);
    await setDoc(doc(ctx.db, 'content', 'list'), { items: newContent, announcements: ctx.getAnnouncements() });
    await setDoc(doc(ctx.db, 'poll', 'config'), newPoll);
    state.site = newSite; state.token = newToken; state.content = newContent; state.poll = newPoll;
    ctx.markSiteSaved();
    $('admin-first-save-note').textContent = '';
    ctx.renderAll(); renderAdminVotes();
    setStatus('Saved!', 'var(--green)');
  } catch (e) {
    setStatus('Error saving (admin only). If it is the first save, add the Firestore rule for "site/{doc}".', 'var(--red)');
  }
}

// ===== ANNOUNCEMENTS =====
function resetAnnForm() {
  editingAnnId = null;
  $('admin-ann-title').value = ''; $('admin-ann-text').value = ''; $('admin-ann-date').value = '';
  $('admin-ann-publish').textContent = 'PUBLISH ANNOUNCEMENT';
  $('admin-ann-cancel').classList.add('hidden');
}

function renderAdminAnnouncements() {
  const box = $('admin-ann-list');
  box.innerHTML = '';
  const list = ctx.sortedAnnouncements();
  if (!list.length) { box.textContent = 'No announcements published.'; return; }
  list.forEach(a => {
    const row = document.createElement('div'); row.className = 'admin-ann-row';
    const info = document.createElement('span');
    info.textContent = ctx.fmtAnnDate(a.createdAt || 0) + ' — ' + (a.title || '(no title)');
    const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'edit'; edit.textContent = 'Edit';
    edit.onclick = () => {
      editingAnnId = a.id;
      $('admin-ann-title').value = a.title || '';
      $('admin-ann-text').value = a.text || '';
      $('admin-ann-date').value = toDatetimeLocal(a.createdAt);
      $('admin-ann-publish').textContent = 'UPDATE ANNOUNCEMENT';
      $('admin-ann-cancel').classList.remove('hidden');
      $('admin-ann-title').scrollIntoView({ block: 'center' });
    };
    const del = document.createElement('button'); del.type = 'button'; del.textContent = 'Delete';
    del.onclick = () => {
      if (!confirm('Delete this announcement?')) return;
      if (editingAnnId === a.id) resetAnnForm();
      persistAnnouncements(ctx.getAnnouncements().filter(x => x.id !== a.id), 'Deleted!');
    };
    row.appendChild(info); row.appendChild(edit); row.appendChild(del); box.appendChild(row);
  });
}

async function persistAnnouncements(next, okMsg) {
  const st = $('admin-ann-status');
  st.style.color = 'var(--text-dim)'; st.textContent = 'Saving...';
  const size = new Blob([JSON.stringify({ items: ctx.state.content, announcements: next })]).size;
  if (size > DOC_MAX_BYTES) {
    st.style.color = 'var(--red)';
    st.textContent = 'Too much data (' + Math.round(size / 1024) + ' KB). Delete old announcements first.';
    return false;
  }
  try {
    await setDoc(doc(ctx.db, 'content', 'list'), { items: ctx.state.content, announcements: next });
    ctx.setAnnouncements(next);
    ctx.renderAnnouncements(); renderAdminAnnouncements();
    st.style.color = 'var(--green)'; st.textContent = okMsg;
    return true;
  } catch (e) {
    st.style.color = 'var(--red)'; st.textContent = 'Error saving: ' + (e.code || e.message || 'unknown');
    return false;
  }
}

async function publishAnnouncement() {
  const st = $('admin-ann-status');
  const title = $('admin-ann-title').value.trim();
  const text = $('admin-ann-text').value.trim();
  if (!title && !text) { st.style.color = 'var(--red)'; st.textContent = 'Write a title or some text first.'; return; }
  if (title.length > ANN_MAX_TITLE || text.length > ANN_MAX_TEXT) {
    st.style.color = 'var(--red)';
    st.textContent = 'Too long: title max ' + ANN_MAX_TITLE + ' chars (now ' + title.length + '), text max ' + ANN_MAX_TEXT + ' chars (now ' + text.length + ').';
    return;
  }
  const dateVal = $('admin-ann-date').value;
  let when = dateVal ? new Date(dateVal).getTime() : Date.now();
  if (!Number.isFinite(when)) when = Date.now();
  const current = (ctx.getAnnouncements() || []).filter(x => x && typeof x === 'object');
  let next, msg;
  if (editingAnnId) {
    next = current.map(x => x.id === editingAnnId ? Object.assign({}, x, { title: title, text: text, createdAt: when }) : x);
    msg = 'Updated!';
  } else {
    const post = { id: 'a_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), title: title, text: text, createdAt: when };
    next = current.concat([post]);
    msg = 'Published!';
  }
  const ok = await persistAnnouncements(next, msg);
  if (ok) resetAnnForm();
}

// ===== POLL VOTE ADJUSTMENT =====
function renderAdminVotes() {
  const sel = $('admin-vote-option');
  const prev = sel.value;
  sel.innerHTML = '';
  (ctx.state.poll.options || []).forEach(o => {
    const opt = document.createElement('option'); opt.value = o.id; opt.textContent = o.name; sel.appendChild(opt);
  });
  if (prev && (ctx.state.poll.options || []).some(o => o.id === prev)) sel.value = prev;
  updateAdminVoteInfo();
}

function updateAdminVoteInfo() {
  const id = $('admin-vote-option').value;
  const info = $('admin-vote-info');
  if (!id) { info.textContent = 'No saved options yet.'; return; }
  const adj = ctx.adjOf(id);
  info.textContent = 'Real votes: ' + ctx.realVotes(id) + ' · Adjustment: ' + (adj > 0 ? '+' : '') + adj + ' · Shown: ' + ctx.shownVotes(id);
}

async function adjustVotes(mode) {
  const st = $('admin-vote-status');
  const id = $('admin-vote-option').value;
  if (!id) return;
  const n = Math.floor(Number($('admin-vote-amount').value));
  if (mode !== 'reset' && (!Number.isFinite(n) || n <= 0)) { st.style.color = 'var(--red)'; st.textContent = 'Enter a positive number.'; return; }
  let a = ctx.adjOf(id);
  if (mode === 'add') a += n; else if (mode === 'remove') a -= n; else a = 0;
  if (ctx.realVotes(id) + a < 0) a = -ctx.realVotes(id);
  const adjust = Object.assign({}, ctx.state.poll.adjust || {});
  adjust[id] = a;
  st.style.color = 'var(--text-dim)'; st.textContent = 'Saving...';
  try {
    await setDoc(doc(ctx.db, 'poll', 'config'), { adjust: adjust }, { merge: true });
    ctx.state.poll.adjust = adjust;
    ctx.renderPoll(); updateAdminVoteInfo();
    st.style.color = 'var(--green)'; st.textContent = 'Saved!';
  } catch (e) {
    st.style.color = 'var(--red)'; st.textContent = 'Error saving (admin only).';
  }
}

// ===== BUILD (runs once) =====
function build() {
  const style = document.createElement('style');
  style.textContent = ADMIN_CSS;
  document.head.appendChild(style);
  document.body.insertAdjacentHTML('beforeend', ADMIN_HTML);

  $('admin-x').onclick = closeAdmin;
  $('admin-cancel-2').onclick = closeAdmin;
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('admin-overlay').classList.contains('hidden')) closeAdmin();
  });
  $('admin-poll-add-option').onclick = () => {
    draftOptions.push({ id: 'opt_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: '', url: '' });
    renderAdminOptions();
  };
  $('admin-poll-start').onclick = () => {
    draftStartedAt = Date.now();
    $('admin-poll-override').value = 'auto';
    updateStartedInfo();
    saveAll();
  };
  $('admin-theme-reset').onclick = () => {
    document.querySelectorAll('[data-theme]').forEach(inp => {
      const f = THEME_FIELDS.find(x => x[0] === inp.dataset.theme);
      if (f) inp.value = f[2];
    });
  };
  $('admin-save').onclick = saveAll;
  $('admin-save-top').onclick = saveAll;
  $('admin-ann-publish').onclick = publishAnnouncement;
  $('admin-ann-cancel').onclick = resetAnnForm;
  $('admin-vote-add').onclick = () => adjustVotes('add');
  $('admin-vote-remove').onclick = () => adjustVotes('remove');
  $('admin-vote-reset').onclick = () => adjustVotes('reset');
  $('admin-vote-option').onchange = updateAdminVoteInfo;
  $('admin-music').oninput = updateMusicInfo;
  built = true;
}

// ===== ENTRY POINT =====
// Methods the admin panel needs from index.html. If index.html and this file are out of sync
// (e.g. one was uploaded and the other was not), fail with a clear message instead of "x is not a function".
const REQUIRED = ['loadAll', 'renderAll', 'renderPoll', 'renderAnnouncements', 'realVotes', 'shownVotes', 'adjOf',
  'sortedAnnouncements', 'fmtDateTime', 'fmtAnnDate', 'getAnnouncements', 'setAnnouncements', 'spotifyEmbedUrl'];

export async function openAdmin(c) {
  const missing = REQUIRED.filter(k => typeof c[k] !== 'function');
  if (!c.db || !c.state) missing.push('db/state');
  if (missing.length) throw new Error('index.html is outdated or out of sync with the admin file (missing: ' + missing.join(', ') + '). Upload both again and hard-refresh.');
  // optional helpers: safe fallbacks so older index.html versions do not crash
  if (typeof c.hasSite !== 'function') c.hasSite = () => !!(c.state.site && c.state.site.siteName);
  if (typeof c.markSiteSaved !== 'function') c.markSiteSaved = () => {};
  ctx = c;
  if (!built) build();
  await ctx.loadAll();          // refresh data before editing
  fillAdminForm();
  setStatus('');
  $('admin-overlay').classList.remove('hidden');
}
