/* FilRouge – logique du site (routage, langue FR/EN, panier et faux achats, animations). */
{
const D = window.FR_DATA;
const KEY = 'filrouge-v1';
const DEF = () => ({ lang: 'fr', fav: [], cert: {}, certName: '', cart: [], defi: null, webi: [] });
let S;
try { S = Object.assign(DEF(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { S = DEF(); }
['user', 'last', 'quotes', 'threads'].forEach(k => delete S[k]); /* restes des anciennes versions (comptes, devis, forum) */
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* stockage indisponible */ } };
let L = S.lang === 'en' ? 'en' : 'fr';
let view = 'accueil';

/* ---------- utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const t = o => o == null ? '' : typeof o === 'object' ? (o[L] ?? o.fr) : String(o);
const u = k => D.ui[L][k] ?? D.ui.fr[k] ?? k;
const loc = () => L === 'fr' ? 'fr-FR' : 'en-GB';
const colon = () => L === 'fr' ? ' : ' : ': ';
const eur = n => new Intl.NumberFormat(loc(), { style: 'currency', currency: 'EUR', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n);
const fdate = (d, o = { day: 'numeric', month: 'long', year: 'numeric' }) => new Intl.DateTimeFormat(loc(), o).format(d);
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dayDiff = (a, b) => Math.round((b - a) / 864e5);
const plur = (n, sg, p) => (L === 'fr' ? n > 1 : n !== 1) ? p : sg;
const ic = (n, c = '') => `<svg class="i ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const fill = (s, o) => s.replace(/\{(\w)\}/g, (_, k) => o[k] ?? '');
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const P = id => D.projects.find(p => p.id === id);
const PR = id => D.products.find(p => p.id === id);
const mins = l => l.mods.reduce((a, m) => a + m.m, 0);
const hrsN = m => { const h = Math.round(m / 30) / 2; return L === 'fr' ? String(h).replace('.', ',') : String(h); };
const hrs = m => hrsN(m) + ' h';
const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const faq = list => list.map(f => `<details class="faq"><summary>${esc(t(f.q))}</summary><p>${esc(t(f.a))}</p></details>`).join('');
const hexPts = (cx, cy, R) => [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 180 * (60 * i - 90); return (cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1); }).join(' ');
const cartTotal = () => S.cart.reduce((a, l) => a + PR(l.id).price * l.q, 0);

/* ---------- illustrations ---------- */
const rr = (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`;
const circ = (cx, cy, r) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
const gearPath = (cx, cy, R1, R2, n) => { let d = ''; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * Math.PI * 2; const r = (i % 4 < 2) ? R1 : R2; d += (i ? 'L' : 'M') + (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); } return d + 'Z'; };
const ART = {
  keyring: () => `<path fill-rule="evenodd" d="${rr(44, 48, 62, 40, 12)} ${circ(56, 68, 6)}"/><circle cx="40" cy="52" r="22.6" fill="none" stroke="var(--red)" stroke-width="5"/>`,
  stand: () => `<path d="M16 100H106V92H58L84 34 76 30 48 92H34V80H26V92H16Z"/><g transform="rotate(26.6 39 90)"><rect x="33" y="24" width="12" height="66" rx="3" fill="#1b2a6b"/><rect x="35" y="29" width="8" height="54" rx="1.5" fill="#5b6fc4"/></g>`,
  gear: () => `<path fill-rule="evenodd" d="${gearPath(60, 58, 44, 35, 12)} ${circ(60, 58, 12)}"/><circle cx="60" cy="58" r="21" fill="none" stroke="#9e1712" stroke-width="3" opacity=".55"/>`,
  bridge: () => `<path d="M14 72H106M25.5 46H94.5M14 72 25.5 46 37 72 48.5 46 60 72 71.5 46 83 72 94.5 46 106 72" fill="none" stroke="var(--red)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><rect x="8" y="72" width="14" height="30" rx="2"/><rect x="98" y="72" width="14" height="30" rx="2"/>`,
  rocket: () => `<path fill-rule="evenodd" d="M60 10C73 22 78 38 78 56V84L92 102H28L42 84V56C42 38 47 22 60 10Z ${circ(60, 50, 7)}"/>`,
  hand: () => `<rect x="38" y="58" width="46" height="44" rx="11"/><rect x="38" y="28" width="9.5" height="38" rx="4.75"/><rect x="50" y="18" width="9.5" height="48" rx="4.75"/><rect x="62" y="21" width="9.5" height="45" rx="4.75"/><rect x="74" y="32" width="9.5" height="34" rx="4.75"/><rect x="21" y="60" width="10" height="32" rx="5" transform="rotate(-38 26 76)"/><path d="M38 44h9.5M50 34h9.5M62 37h9.5M74 46h9.5M50 50h9.5M62 52h9.5" stroke="var(--tint)" stroke-width="2.5"/>`,
  arch: () => {
    let d = 'M10 64H110V102H10Z';
    [15.6, 39.2, 62.8, 86.4].forEach(x => { d += `M${x} 102V86A9 9 0 0 1 ${(x + 18).toFixed(1)} 86V102Z`; });
    d += 'M10 38H110V64H10Z';
    for (let i = 0; i < 6; i++) { const x = 14.86 + i * 15.857; d += `M${x.toFixed(2)} 64V53A5.5 5.5 0 0 1 ${(x + 11).toFixed(2)} 53V64Z`; }
    d += 'M10 26H110V38H10Z';
    for (let i = 0; i < 10; i++) { const x = 13 + i * 10; d += `M${x} 38V33A3 3 0 0 1 ${x + 6} 33V38Z`; }
    return `<path fill-rule="evenodd" d="${d}"/>`;
  },
  poly: () => `<path d="M60 14 100 37V83L60 106 20 83V37Z"/><path d="M60 40 80 74H40ZM60 40 20 37M60 40V14M60 40 100 37M40 74 20 37M40 74 20 83M40 74 60 106M80 74 100 37M80 74 100 83M80 74 60 106" fill="none" stroke="var(--tint)" stroke-width="2.5" stroke-linejoin="round"/>`,
  cell: () => `<rect x="14" y="20" width="92" height="82" rx="20"/><rect x="22" y="28" width="76" height="66" rx="14" fill="#fff" opacity=".2"/><circle cx="74" cy="52" r="14" fill="#1b2a6b"/><rect x="26" y="58" width="34" height="28" rx="12" fill="#fff" opacity=".5"/><ellipse cx="82" cy="82" rx="9" ry="5" fill="#9e1712"/><ellipse cx="44" cy="40" rx="9" ry="5" fill="#9e1712" transform="rotate(-20 44 40)"/>`,
  lamp: () => `<path d="M44 102C30 82 32 54 46 26H74C88 54 90 82 76 102Z"/><path d="M47 30 70 100M57 27 82 88M38 50 58 102M65 27 86 70" stroke="#fff" stroke-width="2" opacity=".35" fill="none"/><rect x="52" y="14" width="16" height="12" rx="3" fill="#1b2a6b"/>`,
  box: () => `<path d="M60 22 98 42 60 62 22 42Z" fill="#ff7a6e"/><path d="M22 42 60 62V102L22 82Z"/><path d="M60 62 98 42V82L60 102Z" fill="#a8201a"/><circle cx="34" cy="62" r="4" fill="#1b2a6b"/><circle cx="46" cy="68" r="4" fill="#1b2a6b"/><path d="M70 80 88 70" stroke="#1b2a6b" stroke-width="5" stroke-linecap="round"/>`,
  turbine: () => `<rect x="57" y="44" width="6" height="58"/><rect x="42" y="98" width="36" height="6" rx="2"/>${[0, 120, 240].map(a => `<path transform="rotate(${a} 60 44)" d="M60 44C54 30 54 16 60 6C66 16 66 30 60 44Z"/>`).join('')}<circle cx="60" cy="44" r="6" fill="#1b2a6b"/>`,
  grip: () => `<g transform="rotate(-20 42 80)"><rect x="14" y="66" width="56" height="28" rx="14"/><rect x="68" y="77" width="30" height="6" rx="3"/><ellipse cx="104" cy="80" rx="11" ry="8"/><path d="M26 68v24M36 67v26M46 67v26M56 68v24" stroke="#9e1712" stroke-width="2.5" opacity=".7"/></g>`,
  bolt: () => `<path d="M32 16H88L95 29 88 42H32L25 29Z"/><rect x="46" y="42" width="28" height="60" rx="3"/><path d="M46 54 74 48M46 62 74 56M46 70 74 64M46 78 74 72M46 86 74 80M46 94 74 88" stroke="#9e1712" stroke-width="2.5"/>`,
  terrain: () => `<path d="M8 102 26 72 38 80 56 36 70 56 82 46 112 102Z"/><path d="M50 48 56 36 63 46 58 45 54 51Z" fill="#fff" opacity=".85"/><path d="M30 102C44 92 50 86 62 84S84 76 98 64" fill="none" stroke="#1b2a6b" stroke-width="4" stroke-linecap="round"/>`,
  ring: () => {
    const dots = [0, 1, 2, 3, 4, 5, 6].map(i => { const a = Math.PI * (1.08 + i * 0.84 / 6); return `<circle cx="${(60 + 37 * Math.cos(a)).toFixed(1)}" cy="${(68 + 25 * Math.sin(a)).toFixed(1)}" r="4" fill="#9e1712"/>`; }).join('');
    return `<path fill-rule="evenodd" d="M60 36C86 36 104 50 104 68S86 100 60 100 16 86 16 68 34 36 60 36ZM60 48C42 48 30 56 30 66S42 86 60 86 90 78 90 66 78 48 60 48Z"/>${dots}`;
  }
};
const thumb = s => { const a = ART[s] ? ART[s]() : ''; return `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse class="sh" cx="60" cy="107" rx="42" ry="5"/><g class="pf">${a}</g><g fill="url(#lay)">${a}</g></svg>`; };

const layers = (cx, base, ws, h = 3.4) => ws.map((w, i) => `<rect x="${cx - w}" y="${(base - (i + 1) * h).toFixed(1)}" width="${2 * w}" height="${h - 0.8}" rx="1.3" fill="url(#lg)"/>`).join('');
const sh = (cx, rx) => `<ellipse class="sh" cx="${cx}" cy="110" rx="${rx}" ry="5"/>`;
const PART = {
  printer: () => `${sh(80, 48)}<rect x="38" y="12" width="84" height="94" rx="9" fill="#1b2a6b"/><rect x="46" y="22" width="68" height="60" rx="5" fill="#dfe5fb"/><rect x="46" y="28" width="68" height="5" fill="#c3cbef"/><rect x="73" y="26" width="14" height="14" rx="2" fill="#141832"/><path d="M77.5 40h5l-1.2 4h-2.6z" fill="#f2b33d"/>${layers(80, 78, [16, 15, 14, 12, 10, 8, 6])}<rect x="50" y="78" width="60" height="4" fill="#9aa5cc"/><rect x="46" y="88" width="26" height="10" rx="2" fill="#3a4c9e"/><circle cx="104" cy="93" r="4" fill="#e3322b"/>`,
  printerPro: () => `${sh(80, 64)}<rect x="20" y="8" width="120" height="98" rx="10" fill="#1b2a6b"/><rect x="28" y="18" width="104" height="64" rx="5" fill="#dfe5fb"/><rect x="28" y="24" width="104" height="5" fill="#c3cbef"/><rect x="62" y="22" width="26" height="14" rx="2" fill="#141832"/><path d="M66 36h5l-1.2 4h-2.6zM79 36h5l-1.2 4h-2.6z" fill="#f2b33d"/>${layers(56, 78, [14, 13, 12, 11, 10, 9, 8])}${layers(104, 78, [12, 12, 12, 12, 12, 12])}<rect x="32" y="78" width="96" height="4" fill="#9aa5cc"/><rect x="28" y="88" width="34" height="10" rx="2" fill="#3a4c9e"/><circle cx="124" cy="93" r="4" fill="#e3322b"/><circle cx="112" cy="93" r="4" fill="#4fc17a"/>`,
  spool: c => `${sh(80, 44)}<circle cx="80" cy="58" r="47" fill="#cfd6ee"/><circle cx="80" cy="58" r="41" fill="${c}"/>${[35, 29, 23].map(r => `<circle cx="80" cy="58" r="${r}" fill="none" stroke="#000" stroke-opacity=".13" stroke-width="1.3"/>`).join('')}<circle cx="80" cy="58" r="15" fill="#fff" stroke="#cfd6ee" stroke-width="3"/><circle cx="80" cy="58" r="6" fill="#1b2a6b"/>`,
  spools: () => `${sh(80, 64)}${[[44, '#2a3f9f'], [116, '#2f9e5b'], [80, '#e3322b']].map(([x, c]) => `<circle cx="${x}" cy="66" r="34" fill="#cfd6ee" stroke="#fff" stroke-width="2"/><circle cx="${x}" cy="66" r="29" fill="${c}"/><circle cx="${x}" cy="66" r="11" fill="#fff"/><circle cx="${x}" cy="66" r="4" fill="#1b2a6b"/>`).join('')}`,
  pack: () => `${sh(80, 50)}<path d="M80 14 128 38 80 62 32 38Z" fill="#3448a8"/><path d="M32 38 80 62V108L32 84Z" fill="#1b2a6b"/><path d="M80 62 128 38V84L80 108Z" fill="#14205a"/><path d="M32 56 80 80V90L32 66Z" fill="#e3322b"/><path d="M80 80 128 56V66L80 90Z" fill="#c4221c"/><path d="M56 26 104 50" stroke="#fff" stroke-opacity=".3" stroke-width="3"/>`,
  packBig: () => `<g transform="translate(-18 6) scale(.86)">${PART.pack()}</g><g transform="translate(62 30) scale(.62)">${PART.printer()}</g>`,
  kit: () => `<g transform="translate(-14 6) scale(.9)">${PART.pack()}</g><g transform="translate(66 -2) scale(.72)"><g class="pf">${ART.grip()}</g></g>`,
  plate: () => `${sh(84, 56)}<path d="M26 74 104 62 136 86 58 98Z" fill="#9aa5cc"/><path d="M22 60 100 48 132 72 54 84Z" fill="#dfe4f4" stroke="#b9c2e2"/><path d="M42 57 74 81M62 54 94 78M82 51 114 75M37 70 115 58M48 78 126 66" stroke="#b9c2e2" stroke-width="1.2"/>${layers(78, 70, [10, 9, 8, 7, 6], 3)}`,
  nozzle: () => `${sh(80, 30)}<path d="M62 18h36l8 14-8 14H62l-8-14z" fill="#f2b33d"/><path d="M62 18h36l4 7H58z" fill="#f8cf72"/><rect x="68" y="46" width="24" height="22" fill="#d99a24"/><path d="M68 50h24M68 56h24M68 62h24" stroke="#b37a12" stroke-width="2"/><path d="M68 68h24l-8 22h-8z" fill="#f2b33d"/><circle cx="80" cy="92" r="2.4" fill="#141832"/>`,
  tools: () => `${sh(80, 56)}<g transform="rotate(-22 80 60)"><rect x="18" y="52" width="58" height="16" rx="8" fill="#1b2a6b"/><path d="M76 54h40l16 6-16 6H76z" fill="#c9cfe3"/></g><g transform="rotate(18 90 76)"><path d="M60 72h46l8 6-8 6H60z" fill="#9aa5cc"/><rect x="34" y="72" width="28" height="12" rx="6" fill="#e3322b"/></g>`,
  svcSub: () => `<circle cx="80" cy="60" r="46" fill="var(--tint)"/><svg x="50" y="30" width="60" height="60" viewBox="0 0 24 24" class="i" style="color:var(--red-t)"><use href="#i-book"/></svg>`,
  svcInstall: () => `<circle cx="80" cy="60" r="46" fill="var(--tint)"/><svg x="50" y="30" width="60" height="60" viewBox="0 0 24 24" class="i" style="color:var(--red-t)"><use href="#i-tool"/></svg>`,
  svcTrain: () => `<circle cx="80" cy="60" r="46" fill="var(--tint)"/><svg x="50" y="30" width="60" height="60" viewBox="0 0 24 24" class="i" style="color:var(--red-t)"><use href="#i-badge"/></svg>`,
  svcMaint: () => `<circle cx="80" cy="60" r="46" fill="var(--tint)"/><svg x="50" y="30" width="60" height="60" viewBox="0 0 24 24" class="i" style="color:var(--red-t)"><use href="#i-clock"/></svg>`
};
const pArt = (p, c) => { const hex = (D.colors.find(x => x.id === c) || D.colors[0]).hex; return `<svg viewBox="0 0 160 120" aria-hidden="true">${PART[p.art] ? PART[p.art](hex) : ''}</svg>`; };
const THREAD = '<path d="M17 22h27a5 5 0 0 1 0 10H21a5 5 0 0 0 0 10h27" fill="none" stroke="#ff3b30" stroke-width="5.5" stroke-linecap="round"/><circle cx="48" cy="42" r="3" fill="#fff"/>';
const medal = () => `<path d="M92 168 68 266 98 250 116 276 134 184Z" fill="#fff"/><path d="M168 168 192 266 162 250 144 276 126 184Z" fill="#dfe4f6"/><polygon points="${hexPts(136, 118, 100)}" fill="#000" opacity=".18"/><polygon points="${hexPts(130, 110, 100)}" fill="#fff"/><polygon points="${hexPts(130, 110, 86)}" fill="#1b2a6b"/><polygon points="${hexPts(130, 110, 86)}" fill="url(#lay)"/><g transform="translate(27.6 7.6) scale(3.2)">${THREAD}</g>`;

/* ---------- cartes projet ---------- */
const card = p => {
  const on = S.fav.includes(p.id);
  return `<article class="pc"><div class="art">${thumb(p.shape)}</div><div class="pc-b"><div class="chips">${p.lv.map(l => `<span class="chip">${esc(t(D.levels[l].s))}</span>`).join('')}${p.free ? `<span class="chip free">${u('free')}</span>` : ''}</div><h3><button type="button" class="stretch" data-act="proj" data-id="${p.id}">${esc(t(p.t))}</button></h3><p>${esc(t(p.d))}</p><div class="meta"><span>${ic('clock')} ${p.h} h</span><span>${esc(p.sw)}</span><span>${esc(t(D.subjects[p.sub]))}</span></div></div><button type="button" class="fav${on ? ' on' : ''}" data-act="fav" data-id="${p.id}" aria-pressed="${on}" aria-label="${esc(on ? u('unfav') : u('fav'))}">${ic('heart')}</button></article>`;
};

/* ---------- accueil ---------- */
function defiState() {
  const td = today();
  const st = D.defi.stages.map(s => Object.assign({}, s, { date: pd(s.d) }));
  return { st, td, next: st.find(s => s.date >= td) };
}
function renderHome() {
  $('#feat').innerHTML = D.featured.map(id => card(P(id))).join('');
  $$('.nproj').forEach(e => { e.textContent = D.projects.length; });
  $$('.nterms').forEach(e => { e.textContent = D.glossary.length; });
  const g = P('engrenages');
  $('#vocTitle').textContent = t(g.t);
  $('#vocSample').innerHTML = `<thead><tr><th>${u('fr')}</th><th>${u('en')}</th></tr></thead><tbody>${g.voc.map(v => `<tr><td>${esc(v[0])}</td><td>${esc(v[1])}</td></tr>`).join('')}</tbody>`;
  const hd = [u('level'), u('progLbl'), u('count')];
  $('#lvlTable').innerHTML = `<thead><tr><th>${hd[0]}</th><th>${hd[1]}</th><th class="n">${hd[2]}</th><th></th></tr></thead><tbody>${Object.entries(D.levels).map(([k, l]) => {
    const c = D.projects.filter(p => p.lv.includes(k)).length;
    return `<tr><td data-l="${hd[0]}"><b>${esc(t(l))}</b></td><td data-l="${hd[1]}" class="muted">${esc(t(l.prog))}</td><td data-l="${hd[2]}" class="n">${c}</td><td data-l=""><button type="button" class="link" data-act="lvlgo" data-l="${k}">${u('seeProj')} →</button></td></tr>`;
  }).join('')}</tbody>`;
  $('#certTeaser').innerHTML = D.cert.map((l, i) => `<li>${ic('check')}<span><b>${u('level')} ${i + 1} · ${esc(t(l.t))}</b>${colon()}${l.mods.length} ${u('modules')}, ≈ ${hrs(mins(l))}</span></li>`).join('');
  $$('.medal').forEach(s => { if (!s.innerHTML.trim()) s.innerHTML = medal(); });
}

/* ---------- bibliothèque ---------- */
const F = { q: '', lv: '', sub: '', sw: '', dur: '', free: false, fav: false };
function renderFilters() {
  const o = (v, l, s) => `<option value="${v}"${s === v ? ' selected' : ''}>${esc(l)}</option>`;
  const all = k => `${u(k)} · ${u('all').toLowerCase()}`;
  $('#filters').innerHTML =
    `<select class="inp" id="fLv" aria-label="${u('level')}">${o('', all('level'), F.lv)}${Object.keys(D.levels).map(k => o(k, t(D.levels[k]), F.lv)).join('')}</select>` +
    `<select class="inp" id="fSub" aria-label="${u('subject')}">${o('', all('subject'), F.sub)}${Object.keys(D.subjects).map(k => o(k, t(D.subjects[k]), F.sub)).join('')}</select>` +
    `<select class="inp" id="fSw" aria-label="${u('software')}">${o('', all('software'), F.sw)}${D.software.map(k => o(k, k, F.sw)).join('')}</select>` +
    `<select class="inp" id="fDur" aria-label="${u('duration')}">${o('', all('duration'), F.dur)}${o('s', u('durS'), F.dur)}${o('m', u('durM'), F.dur)}${o('l', u('durL'), F.dur)}</select>` +
    `<label class="tg"><input type="checkbox" id="fFree"${F.free ? ' checked' : ''}> ${u('freeOnly')}</label><label class="tg"><input type="checkbox" id="fFav"${F.fav ? ' checked' : ''}> ${u('favOnly')}</label><button type="button" class="link" data-act="reset">${u('reset')}</button>`;
}
function readFilters() { F.lv = $('#fLv').value; F.sub = $('#fSub').value; F.sw = $('#fSw').value; F.dur = $('#fDur').value; F.free = $('#fFree').checked; F.fav = $('#fFav').checked; }
function renderLib() {
  const q = norm(F.q.trim());
  const list = D.projects.filter(p => (!F.lv || p.lv.includes(F.lv)) && (!F.sub || p.sub === F.sub) && (!F.sw || p.sw === F.sw) &&
    (!F.dur || (F.dur === 's' ? p.h <= 3 : F.dur === 'm' ? p.h >= 4 && p.h <= 6 : p.h > 6)) && (!F.free || p.free) && (!F.fav || S.fav.includes(p.id)) &&
    (!q || norm([p.t.fr, p.t.en, p.d.fr, p.d.en, p.sw, D.subjects[p.sub].fr, D.subjects[p.sub].en, ...p.voc.flat()].join(' ')).includes(q)));
  $('#count').textContent = `${list.length} ${plur(list.length, u('projSg'), u('projPl'))}`;
  $('#lib').innerHTML = list.length ? list.map(card).join('') : `<div class="empty" style="grid-column:1/-1">${u('noRes')}<br><button type="button" class="link" data-act="reset" style="margin-top:10px">${u('reset')}</button></div>`;
}

/* ---------- fenêtre modale ---------- */
let lastFocus = null, modalRe = null;
function modal(html, label, small, re) {
  const m = $('#modal');
  if (m.hidden) lastFocus = document.activeElement;
  $('#mbody').innerHTML = html;
  $('#mbox').className = 'mbox' + (small ? ' sm' : '');
  $('#mbox').setAttribute('aria-label', label || 'FilRouge');
  m.hidden = false;
  document.body.style.overflow = 'hidden';
  modalRe = re || null;
  setTimeout(() => { const f = $('#mbody input:not([type=hidden]), #mbody select, #mbody textarea') || $('#mbox .mx'); if (f) f.focus({ preventScroll: true }); }, 30);
}
function closeModal() {
  $('#modal').hidden = true;
  document.body.style.overflow = '';
  modalRe = null;
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
}

function openProject(id) {
  const p = P(id); if (!p) return;
  const on = S.fav.includes(id);
  const ns = p.seq.length;
  modal(`<div class="pm"><div class="art">${thumb(p.shape)}</div><div>
    <div class="chips">${p.lv.map(l => `<span class="chip">${esc(t(D.levels[l]))}</span>`).join('')}${p.free ? `<span class="chip free">${u('free')}</span>` : ''}</div>
    <h2>${esc(t(p.t))}</h2><p class="muted">${esc(t(p.d))}</p>
    <dl class="dl"><div><dt>${u('duration')}</dt><dd>${p.h} h · ${ns} ${plur(ns, u('sessions'), u('sessions') + 's')}</dd></div><div><dt>${u('software')}</dt><dd>${esc(p.sw)}</dd></div><div><dt>${u('subject')}</dt><dd>${esc(t(D.subjects[p.sub]))}</dd></div><div><dt>${u('langs')}</dt><dd>FR · EN</dd></div></dl>
    <div class="row"><button type="button" class="btn" data-act="dl" data-id="${id}">${ic('download')} ${u('dlFiche')}</button><button type="button" class="btn ghost" data-act="fav" data-id="${id}" aria-pressed="${on}">${ic('heart')} ${on ? u('unfav') : u('fav')}</button></div>
  </div>
  <div class="pmb">
    <div><h3>${u('objectives')}</h3><ul>${p.obj.map(o => `<li>${esc(t(o))}</li>`).join('')}</ul></div>
    <div><h3>${u('sequence')}</h3><ol>${p.seq.map(s => `<li>${esc(t(s))}</li>`).join('')}</ol></div>
    <div><h3>${u('vocab')} FR · EN</h3><table class="voc"><tbody>${p.voc.map(v => `<tr><td>${esc(v[0])}</td><td>${esc(v[1])}</td></tr>`).join('')}</tbody></table></div>
    <div style="grid-column:1/-1"><h3>${u('resources')}</h3><ul class="res" style="display:flex;flex-wrap:wrap;gap:10px 26px">${u('resList').map(r => `<li>${ic('check')}${esc(r)}</li>`).join('')}</ul></div>
  </div></div>`, t(p.t), false, () => openProject(id));
}

/* ---------- favoris, téléchargements (gardés dans ce navigateur, sans compte) ---------- */
function toggleFav(id) {
  const i = S.fav.indexOf(id);
  if (i < 0) { S.fav.push(id); toast(u('favAdded')); } else { S.fav.splice(i, 1); toast(u('favRm')); }
  save(); renderHome(); renderLib();
  if (!$('#modal').hidden && modalRe) modalRe();
}
function download(name, content, type) {
  try {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type }));
    a.download = name;
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  } catch (e) { /* téléchargement refusé par le navigateur */ }
}
const RUB = { fr: { t: 'Grille d\'évaluation', crit: 'Critère', lv: ['Insuffisant', 'Fragile', 'Satisfaisant', 'Très bon'], x: ['Démarche et itérations', 'Présentation orale (FR ou EN)'] },
  en: { t: 'Assessment rubric', crit: 'Criterion', lv: ['Insufficient', 'Developing', 'Secure', 'Excellent'], x: ['Process and iterations', 'Oral presentation (FR or EN)'] } };
const docCss = 'body{font:16px/1.55 Arial,sans-serif;color:#141832;max-width:780px;margin:40px auto;padding:0 20px}h1{color:#1b2a6b;margin:4px 0}h2{color:#c4221c;border-bottom:2px solid #e3322b;padding-bottom:4px;margin-top:32px}table{border-collapse:collapse;width:100%}td,th{border:1px solid #d5d9e8;padding:8px;text-align:left;vertical-align:top}th{background:#eef1fb}.m{color:#525876}';
function ficheHtml(p) {
  const r = RUB[L];
  return `<!DOCTYPE html><html lang="${L}"><head><meta charset="utf-8"><title>${esc(t(p.t))} · FilRouge</title><style>${docCss}</style></head><body>
<p class="m">FilRouge · ${esc(u('dlFiche'))}</p><h1>${esc(t(p.t))}</h1>
<p class="m">${esc(p.lv.map(l => t(D.levels[l])).join(', '))} · ${esc(t(D.subjects[p.sub]))} · ${esc(p.sw)} · ${p.h} h</p><p>${esc(t(p.d))}</p>
<h2>${esc(u('objectives'))}</h2><ul>${p.obj.map(o => `<li>${esc(t(o))}</li>`).join('')}</ul>
<h2>${esc(u('sequence'))}</h2><table><tr><th>${esc(u('session'))}</th><th></th></tr>${p.seq.map((s, i) => `<tr><td>${i + 1}</td><td>${esc(t(s))}</td></tr>`).join('')}</table>
<h2>${esc(u('vocab'))} FR · EN</h2><table><tr><th>Français</th><th>English</th></tr>${p.voc.map(v => `<tr><td>${esc(v[0])}</td><td>${esc(v[1])}</td></tr>`).join('')}</table>
<h2>${r.t}</h2><table><tr><th>${r.crit}</th>${r.lv.map(x => `<th>${x}</th>`).join('')}</tr>${[...p.obj.map(o => t(o)), ...r.x].map(c => `<tr><td>${esc(c)}</td><td></td><td></td><td></td><td></td></tr>`).join('')}</table>
</body></html>`;
}
function dlFiche(id) {
  const p = P(id);
  download(`filrouge-${p.id}-${L}.html`, ficheHtml(p), 'text/html');
  toast(u('dlDone'));
}
function dlGuide() {
  const html = `<!DOCTYPE html><html lang="${L}"><head><meta charset="utf-8"><title>FilRouge · ${esc(u('dlGuide'))}</title><style>${docCss}</style></head><body><p class="m">FilRouge</p><h1>${esc(L === 'fr' ? 'Guide de l\'enseignant' : 'Teacher\'s guide')}</h1>${D.guide.map((c, i) => `<h2>${i + 1}. ${esc(t(c.t))}</h2>${c.p.map(x => `<p>${esc(t(x))}</p>`).join('')}<ul>${c.tips.map(x => `<li>${esc(t(x))}</li>`).join('')}</ul>`).join('')}</body></html>`;
  download(`filrouge-guide-${L}.html`, html, 'text/html');
  toast(u('dlGuide'));
}

/* ---------- panier et devis ---------- */
const colorSel = {};
function addCart(id, c) {
  const line = S.cart.find(l => l.id === id && (l.c || '') === (c || ''));
  if (line) line.q++; else S.cart.push({ id, c: c || '', q: 1 });
  save(); renderCart();
  toast(u('added') + colon() + t(PR(id).t));
}
function renderCart() {
  const n = S.cart.reduce((a, l) => a + l.q, 0);
  const b = $('#cartN'); b.textContent = n || ''; b.dataset.n = n;
  const sub = cartTotal();
  $('#cartBody').innerHTML = S.cart.length ? S.cart.map((l, i) => {
    const p = PR(l.id), col = l.c ? D.colors.find(c => c.id === l.c) : null;
    return `<div class="cl"><div class="art">${pArt(p, l.c)}</div><div><b>${esc(t(p.t))}</b>${col ? `<span class="fine">${u('color')}${colon()}${esc(t(col.t))}</span>` : ''}<div class="qty"><button type="button" data-act="qty" data-i="${i}" data-d="-1" aria-label="−1">−</button><span>${l.q}</span><button type="button" data-act="qty" data-i="${i}" data-d="1" aria-label="+1">+</button></div></div><div style="text-align:right;display:grid;gap:4px;justify-items:end"><b style="white-space:nowrap">${eur(p.price * l.q)}</b><button type="button" class="link" style="font-size:14px" data-act="rm" data-i="${i}">${u('remove')}</button></div></div>`;
  }).join('') : `<div class="empty" style="margin-top:20px">${u('cartEmpty')}<br><a href="#boutique" class="link" data-act="closecart" style="display:inline-block;margin-top:10px">${u('toShop')}</a></div>`;
  $('#cartFoot').innerHTML = S.cart.length ? `<div class="tot"><span>${u('subtotal')}</span><span>${eur(sub)}</span></div><div class="tot"><span>${u('vat')}</span><span>${eur(sub * 0.2)}</span></div><div class="tot g"><span>${u('total')}</span><span>${eur(sub * 1.2)}</span></div><button type="button" class="btn wide" data-act="buy">${ic('cart')} ${u('buy')}</button><p class="fine" style="margin:4px 0 0;text-align:center">${u('buyNote')}</p>` : '';
}
function openCart() { $('#cart').classList.add('open'); $('#scrim').hidden = false; setTimeout(() => $('#cart .mx').focus(), 60); }
function closeCart() { $('#cart').classList.remove('open'); $('#scrim').hidden = true; }
/* faux achat : aucune information demandée, rien n'est payé ni livré */
function buy() {
  if (!S.cart.length) return;
  const lines = S.cart.map(l => ({ q: l.q, t: t(PR(l.id).t), p: PR(l.id).price * l.q }));
  const total = cartTotal() * 1.2, no = `FR-${today().getFullYear()}-${String(1000 + Math.floor(Math.random() * 9000))}`;
  S.cart = []; save(); renderCart(); closeCart();
  const show = () => modal(`<div class="done">${ic('check')}<div><h2 style="font-size:32px;margin:0 0 6px">${u('orderT')}</h2><p style="margin:0">${esc(fill(u('orderP'), { n: no }))}</p></div></div>
    <ul class="order">${lines.map(l => `<li><span>${l.q} × ${esc(l.t)}</span><b>${eur(l.p)}</b></li>`).join('')}<li><b>${u('total')}</b><b>${eur(total)}</b></li></ul>
    <p class="fine">${u('buyNote')}</p><div class="row"><button type="button" class="btn" data-act="close">${u('keepShop')}</button></div>`, u('orderT'), true, show);
  show();
  document.dispatchEvent(new CustomEvent('filrouge:fete'));
}

/* ---------- boutique ---------- */
let shopCat = 'all';
function renderShop() {
  $('#shopCats').setAttribute('aria-label', u('toShop'));
  $('#shopCats').innerHTML = D.shopCats.map(c => `<button type="button" data-act="shopcat" data-c="${c.id}" aria-pressed="${c.id === shopCat}">${esc(t(c.t))}</button>`).join('');
  $('#shop').innerHTML = D.products.filter(p => shopCat === 'all' || p.cat === shopCat).map(p => {
    const col = colorSel[p.id] || 'rouge';
    return `<article class="pc prod"><div class="art">${pArt(p, p.colors ? col : '')}</div><div class="pc-b"><h3>${esc(t(p.t))}</h3><p>${esc(t(p.d))}</p>${p.colors ? `<div class="swatch" role="group" aria-label="${u('color')}">${D.colors.map(c => `<button type="button" data-act="color" data-id="${p.id}" data-c="${c.id}" style="background:${c.hex}" aria-pressed="${c.id === col}" aria-label="${esc(t(c.t))}" title="${esc(t(c.t))}"></button>`).join('')}</div>` : ''}<div class="pfoot"><span class="price">${eur(p.price)} <small>${u('ht')}</small></span><button type="button" class="btn sm" data-act="add" data-id="${p.id}">${ic('cart')} ${u('addCart')}</button></div></div></article>`;
  }).join('');
}

/* ---------- certification ---------- */
let lvSel = 'n1';
function renderCert() {
  $('#levels').innerHTML = D.cert.map((l, i) => `<button type="button" class="lvl" data-act="lvl" data-l="${l.id}" aria-pressed="${l.id === lvSel}"><span class="tagn">${u('level')} ${i + 1}</span><b>${esc(t(l.t))}</b><span class="muted" style="font-size:15.5px">${esc(t(l.d))}</span><span class="meta"><span>${l.mods.length} ${u('modules')}</span><span>≈ ${hrs(mins(l))}</span><span>${eur(l.price)}</span></span><span class="fine">${esc(t(l.pre))}</span></button>`).join('');
  const l = D.cert.find(x => x.id === lvSel), idx = D.cert.indexOf(l) + 1, done = S.cert[l.id] || [], n = done.length, tot = l.mods.length;
  $('#modTitle').textContent = `${u('level')} ${idx} · ${t(l.t)}`;
  $('#modProg').innerHTML = `<div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="${tot}" aria-valuenow="${n}"><i style="width:${n / tot * 100}%"></i></div><p class="fine">${u('progress')}${colon()}${n} ${u('of')} ${tot} ${u('modules')}</p>`;
  $('#mods').innerHTML = l.mods.map((m, i) => `<li><input type="checkbox" id="m-${l.id}-${i}" data-act="mod" data-l="${l.id}" data-i="${i}"${done.includes(i) ? ' checked' : ''}><label class="t" for="m-${l.id}-${i}">${esc(t(m.t))}</label><span class="m">${m.m} ${u('minutes')}</span></li>`).join('');
  $('#modCta').innerHTML = `<button type="button" class="btn" data-act="certget" data-l="${l.id}"${n === tot ? '' : ' disabled'}>${ic('badge')} ${u('getCert')}</button>`;
  $('#certFaq').innerHTML = faq(D.certFaq);
}
function certSvg(id) {
  const l = D.cert.find(x => x.id === id), idx = D.cert.indexOf(l) + 1, nm = String(S.certName || '').trim();
  const code = `FR-N${idx}-${hash(nm + id).toString(36).toUpperCase().slice(0, 6)}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 660" style="display:block;width:100%;height:auto" font-family="Archivo, Arial, sans-serif"><defs><pattern id="layc" width="8" height="5" patternUnits="userSpaceOnUse"><rect width="8" height="1.3" fill="#fff" opacity=".22"/></pattern></defs>
<rect width="1000" height="660" fill="#fff"/><rect width="1000" height="12" fill="#1b2a6b"/><rect y="648" width="1000" height="12" fill="#e3322b"/><rect x="24" y="36" width="952" height="588" fill="none" stroke="#dfe4f6" stroke-width="2"/>
<g transform="translate(64 64) scale(.9)"><path d="M32 4 56.2 18v28L32 60 7.8 46V18Z" fill="#1b2a6b" stroke="#1b2a6b" stroke-width="6" stroke-linejoin="round"/>${THREAD}</g>
<text x="138" y="108" font-size="34" font-weight="800" fill="#141832">fil<tspan fill="#e3322b">rouge</tspan></text>
<text x="64" y="220" font-size="64" font-weight="800" fill="#141832" letter-spacing="-1.5">${esc(u('certTitle'))}</text>
<text x="64" y="282" font-size="24" fill="#4f5574">FilRouge ${esc(u('certBody'))}</text>
<text x="64" y="356" font-size="50" font-weight="800" fill="#c4221c">${esc(nm)}</text>
<text x="64" y="418" font-size="24" fill="#141832">${esc(u('certHas'))} ${idx} · ${esc(t(l.t))}</text>
<text x="64" y="452" font-size="24" fill="#141832">${esc(u('certOf'))}</text>
<text x="64" y="486" font-size="20" fill="#4f5574">≈ ${hrsN(mins(l))} ${esc(u('certHours'))} · ${l.mods.length} ${esc(u('modules'))}</text>
<text x="64" y="580" font-size="18" fill="#4f5574">${esc(fdate(today()))} · ${code}</text>
<g transform="translate(700 150) scale(1.05)"><path d="M92 168 68 266 98 250 116 276 134 184Z" fill="#e3322b"/><path d="M168 168 192 266 162 250 144 276 126 184Z" fill="#c4221c"/><polygon points="${hexPts(130, 110, 100)}" fill="#dfe4f6"/><polygon points="${hexPts(130, 110, 86)}" fill="#1b2a6b"/><polygon points="${hexPts(130, 110, 86)}" fill="url(#layc)"/><g transform="translate(27.6 7.6) scale(3.2)">${THREAD}</g></g></svg>`;
}
function openCert(id) {
  modal(`<h2 style="font-size:30px">${u('certDone')}</h2><div class="f" style="max-width:420px;margin-top:14px"><label for="certName">${u('certName')}</label><input class="inp" id="certName" autocomplete="name" maxlength="40" value="${esc(S.certName || '')}"></div><div id="certPrev" data-l="${id}" style="border-radius:12px;overflow:hidden;border:1px solid var(--line);margin:16px 0">${certSvg(id)}</div><div class="row"><button type="button" class="btn" data-act="dlcert" data-l="${id}">${ic('download')} ${u('certDl')}</button></div>`, u('certTitle'), false, () => openCert(id));
}

/* ---------- défi ---------- */
function renderDefi() {
  const { st, td, next } = defiState();
  const key = st.find(s => s.key);
  let n = 0, lbl = '', date = st[st.length - 1].date;
  if (td <= key.date) { n = dayDiff(td, key.date); lbl = u('dLeftLbl'); date = key.date; }
  else if (next) { n = dayDiff(td, next.date); lbl = `${u('dLeftNext')} ${t(next.t).toLowerCase()}`; date = next.date; }
  const dw = plur(n, u('daysLeft').slice(0, -1), u('daysLeft'));
  ['', '2'].forEach(k => { $('#dLeft' + k).textContent = n; $('#dLabel' + k).textContent = `${dw} ${lbl}`; $('#dDate' + k).textContent = fdate(date); });
  const li = s => `<li class="${s.date < td ? 'past' : s === next ? 'now' : ''}"><span class="d">${fdate(s.date)}</span><span class="dot"></span><div><b>${esc(t(s.t))}</b><p>${esc(t(s.p))}</p></div></li>`;
  $('#tl').innerHTML = st.map(li).join('');
  const i = Math.max(0, st.indexOf(next));
  $('#tlMini').innerHTML = st.slice(i, i + 3).map(li).join('');
  const h = [u('category'), u('age'), u('prize')];
  $('#cats').innerHTML = `<thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${D.defi.cats.map(c => `<tr><td data-l="${h[0]}"><b>${esc(t(c.c))}</b></td><td data-l="${h[1]}" style="white-space:nowrap">${esc(t(c.a))}</td><td data-l="${h[2]}">${esc(t(c.p))}</td></tr>`).join('')}</tbody>`;
  $('#prizes').innerHTML = D.defi.prizes.map(p => `<li>${ic('check')}<span>${esc(t(p))}</span></li>`).join('');
  $('#ideas').innerHTML = D.defi.ideas.map(x => `<div class="pc"><div class="art">${thumb(x.shape)}</div><div class="pc-b"><h3>${esc(t(x.t))}</h3><p>${esc(t(x.d))}</p></div></div>`).join('');
  $('#defiBox').innerHTML = S.defi
    ? `<div class="done">${ic('check')}<div><h3>${u('defiDone')}</h3><p>${u('defiDoneP')}</p><button type="button" class="link" data-act="deficancel">${u('defiCancel')}</button></div></div>`
    : `<h3>${u('defiReg')}</h3><p class="muted">${u('defiOne')}</p><button type="button" class="btn wide" data-act="defireg">${ic('trophy')} ${u('register')}</button>`;
}

/* ---------- réseau ---------- */
let regSel = 'ara';
function renderMap() {
  const R = 44, w = Math.sqrt(3) * R, pad = 18;
  const pos = r => [pad + w / 2 + r.c * w + (r.r % 2 ? w / 2 : 0), pad + R + r.r * 66];
  const dr = D.regions.find(r => r.id === 'drom'), [dx, dy] = pos(dr);
  let s = `<rect class="dline" x="${(dx - w / 2 - 10).toFixed(1)}" y="${dy - R - 10}" width="${(w + 20).toFixed(1)}" height="${2 * R + 20}" rx="16"/>`;
  s += D.regions.map(r => {
    const [x, y] = pos(r), nm = t(r.n);
    return `<g class="hx${r.id === regSel ? ' on' : ''}" data-act="region" data-r="${r.id}" tabindex="0" role="button" aria-pressed="${r.id === regSel}" aria-label="${esc(nm)}"><polygon points="${hexPts(x, y, R - 2.5)}"/><text x="${x.toFixed(1)}" y="${(y + (r.hq ? -6 : 0)).toFixed(1)}">${r.ab}</text>${r.hq ? `<circle class="hq" cx="${x.toFixed(1)}" cy="${(y + 14).toFixed(1)}" r="4.5"/>` : ''}</g>`;
  }).join('');
  const m = $('#hexmap'); m.setAttribute('viewBox', '0 0 460 456'); m.setAttribute('aria-label', u('region')); m.innerHTML = s;
  const r = D.regions.find(x => x.id === regSel);
  $('#region').innerHTML = `<p class="fine" style="margin:0 0 6px">${esc(t(r.n))}</p><h2 style="font-size:clamp(28px,3vw,36px)">${esc(r.p)}</h2>
    <p class="muted" style="display:flex;gap:8px;align-items:center;margin:0">${ic('pin')} ${esc(r.city)}${r.hq ? ` · ${u('hq')}` : ''}</p>
    <div class="chips" style="margin:16px 0 18px">${r.sv.map(k => `<span class="chip">${esc(t(D.services[k]))}</span>`).join('')}</div>
    <dl class="dl" style="grid-template-columns:minmax(0,1fr);margin-top:0"><div><dt>${u('delay')}</dt><dd>${r.dl} h</dd></div></dl>${r.remote ? `<p class="fine">${u('remote')}</p>` : ''}
    <p class="fine" style="margin:16px 0 0">${u('regionHint')}</p>`;
}

/* ---------- ressources ---------- */
let resTab = 'guide', chap = 0, glq = '';
function glossList() { const q = norm(glq.trim()); return D.glossary.filter(g => !q || norm(g[0] + ' ' + g[1] + ' ' + g[2].fr + ' ' + g[2].en).includes(q)); }
function renderGloss() {
  const l = glossList(), h = [u('fr'), u('en'), u('def')];
  $('#glc').textContent = `${l.length} ${u('terms')}`;
  $('#glt').innerHTML = `<thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${l.map(g => `<tr><td data-l="${h[0]}"><b>${esc(g[0])}</b></td><td data-l="${h[1]}">${esc(g[1])}</td><td data-l="${h[2]}" class="muted">${esc(t(g[2]))}</td></tr>`).join('')}</tbody>`;
}
function toggleWebi(d) {
  const i = S.webi.indexOf(d);
  if (i < 0) { S.webi.push(d); toast(u('registeredW') + colon() + t(D.webinars.find(w => w.d === d).t)); } else S.webi.splice(i, 1);
  save(); renderRes();
}
function renderRes() {
  $$('#resTabs [role=tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === resTab));
  const el = $('#resPanel');
  if (resTab === 'guide') {
    const g = D.guide[chap];
    el.innerHTML = `<div class="guide"><ol class="toc">${D.guide.map((c, i) => `<li><button type="button" data-act="chap" data-i="${i}" aria-current="${i === chap}"><span>${i + 1}. ${esc(t(c.t))}</span></button></li>`).join('')}</ol>
    <article class="chap"><p class="fine" style="margin:0 0 6px">${u('chapter')} ${chap + 1} / ${D.guide.length}</p><h3>${esc(t(g.t))}</h3>
    ${g.p.map(x => `<p>${esc(t(x))}</p>`).join('')}<div class="panel" style="margin:22px 0"><h3 style="font-size:18px">${u('tips')}</h3><ul class="ck">${g.tips.map(x => `<li>${ic('check')}<span>${esc(t(x))}</span></li>`).join('')}</ul></div>
    <div class="row">${chap > 0 ? `<button type="button" class="btn ghost sm" data-act="chap" data-i="${chap - 1}">← ${u('chapter')} ${chap}</button>` : ''}${chap < D.guide.length - 1 ? `<button type="button" class="btn sm" data-act="chap" data-i="${chap + 1}">${u('chapter')} ${chap + 2} →</button>` : ''}<button type="button" class="link" data-act="dlguide">${u('dlGuide')}</button></div>
    </article></div>`;
  } else if (resTab === 'gloss') {
    el.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:8px"><div class="search" style="margin:0;flex:1 1 300px;max-width:560px"><svg class="i" aria-hidden="true"><use href="#i-search"/></svg><input class="inp" id="glq" type="search" autocomplete="off" value="${esc(glq)}" placeholder="${esc(u('glq'))}" aria-label="${esc(u('glq'))}" style="border-color:color-mix(in srgb,var(--ink) 22%,transparent)"></div><button type="button" class="btn ghost sm" data-act="copygloss">${ic('copy')} ${u('copy')}</button></div><p class="count" id="glc" aria-live="polite" style="margin-top:14px"></p><div class="scroll"><table class="stack" id="glt"></table></div>`;
    renderGloss();
  } else if (resTab === 'webi') {
    const td = today(), up = D.webinars.filter(w => pd(w.d) >= td), past = D.webinars.filter(w => pd(w.d) < td).reverse();
    const row = (w, isPast) => {
      const d = pd(w.d), on = S.webi.includes(w.d);
      return `<li><div class="dd">${d.getDate()}<small>${fdate(d, { month: 'short', year: 'numeric' })}</small></div><div><b>${esc(t(w.t))}</b><span class="fine">${fdate(d, { weekday: 'long' })} · ${u('at')} · ${esc(t(w.who))}</span></div>${isPast ? `<button type="button" class="btn ghost sm" data-act="replay">${ic('play')} ${u('watch')}</button>` : `<button type="button" class="btn sm${on ? ' ghost' : ''}" data-act="webi" data-d="${w.d}" aria-pressed="${on}">${on ? ic('check') + ' ' + u('registeredW') : u('registerW')}</button>`}</li>`;
    };
    el.innerHTML = `<div class="split" style="align-items:start"><div><h3 style="font-size:26px">${u('upcoming')}</h3><ul class="wl">${up.map(w => row(w, false)).join('')}</ul></div><div><h3 style="font-size:26px">${u('replays')}</h3><ul class="wl">${past.map(w => row(w, true)).join('')}</ul></div></div>`;
  } else {
    el.innerHTML = `<ul class="forum" style="list-style:none;padding:0;margin:0">${D.forum.map(x => `<li><div><span class="chip" style="display:inline-block;margin-bottom:6px">${esc(t(D.forumCats[x.c]))}</span><b>${esc(t(x.t))}</b></div><span class="n">${x.n} ${u('replies')}</span></li>`).join('')}</ul>`;
  }
}
async function copyGloss() {
  const txt = glossList().map(g => `${g[0]}\t${g[1]}\t${t(g[2])}`).join('\n');
  try { await navigator.clipboard.writeText(txt); toast(u('copied')); } catch (e) { toast(u('copyFail')); }
}

/* ---------- tarifs ---------- */
function renderPlans() {
  $('#plans').innerHTML = D.plans.map(p => `<div class="plan${p.hot ? ' hot' : ''}">${p.hot ? `<span class="tagp">${u('popular')}</span>` : ''}<h3>${esc(t(p.t))}</h3><p class="muted" style="margin:0">${esc(t(p.d))}</p><div><span class="price">${p.price == null ? u('onQuote') : eur(p.price)}</span>${p.price != null ? ` <span class="fine" style="white-space:nowrap">${esc(t(p.per))}</span>` : ''}</div><ul class="ck">${p.f.map(f => `<li>${ic('check')}<span>${esc(t(f))}</span></li>`).join('')}</ul>${p.href ? `<a class="btn${p.hot ? '' : ' ghost'}" href="${p.href}">${esc(t(p.cta))}</a>` : `<button type="button" class="btn${p.hot ? '' : ' ghost'}" data-act="${p.act}"${p.pid ? ` data-id="${p.pid}"` : ''}>${esc(t(p.cta))}</button>`}</div>`).join('');
  const cell = v => v === 1 ? `${ic('check')}<span style="position:absolute;left:-9999px">✓</span>` : v === 0 ? '<span class="muted">—</span>' : v === 'all' ? u('allP') : v === 'inf' ? u('unl') : esc(v);
  $('#cmp').innerHTML = `<thead><tr><th>${u('cmpFeat')}</th>${D.plans.map(p => `<th>${esc(t(p.t))}</th>`).join('')}</tr></thead><tbody>${D.cmp.map(r => `<tr><td>${esc(t(r.t))}</td>${r.v.map(v => `<td>${cell(v)}</td>`).join('')}</tr>`).join('')}</tbody>`;
  $('#certPrices').innerHTML = `<thead><tr><th>${u('level')}</th><th class="n">${u('duration')}</th><th class="n">${u('price')}</th></tr></thead><tbody>${D.cert.map((l, i) => `<tr><td><b>${i + 1} · ${esc(t(l.t))}</b><br><span class="fine">${l.mods.length} ${u('modules')}</span></td><td class="n">≈ ${hrs(mins(l))}</td><td class="n"><b>${eur(l.price)}</b></td></tr>`).join('')}</tbody>`;
  $('#priceFaq').innerHTML = faq(D.priceFaq);
}

/* ---------- remise à zéro (clic sur le logo) ---------- */
function resetSite() {
  try { localStorage.removeItem(KEY); } catch (e) { /* stockage indisponible */ }
  S = Object.assign(DEF(), { lang: L }); save();
  Object.assign(F, { q: '', lv: '', sub: '', sw: '', dur: '', free: false, fav: false });
  const q = $('#q'); if (q) q.value = '';
  Object.keys(colorSel).forEach(k => delete colorSel[k]);
  shopCat = 'all'; regSel = 'ara'; lvSel = 'n1'; resTab = 'guide'; chap = 0; glq = '';
  if (!$('#modal').hidden) closeModal();
  closeCart(); renderAll();
  if (location.hash && location.hash !== '#accueil') location.hash = '#accueil'; else route();
  toast(u('resetDone'));
}

/* ---------- langue, routage ---------- */
function renderAll() {
  renderHome(); renderFilters(); renderLib(); renderCert(); renderDefi(); renderShop(); renderCart();
  renderMap(); renderRes(); renderPlans();
}
const VIEWS = ['accueil', 'projets', 'certification', 'defi', 'boutique', 'reseau', 'ressources', 'tarifs', 'apropos'];
function setTitle() { document.title = view === 'accueil' ? (L === 'fr' ? 'FilRouge · Impression 3D à l\'école' : 'FilRouge · 3D printing in schools') : `${t(D.titles[view])} · FilRouge`; }
function closeMenu() { $('#nav').classList.remove('open'); $('#burger').setAttribute('aria-expanded', 'false'); }
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  view = VIEWS.includes(h) ? h : 'accueil';
  $$('.view').forEach(s => { s.hidden = s.dataset.view !== view; });
  $$('.nav a').forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + view));
  if (view === 'ressources') renderRes();
  setTitle(); closeMenu(); closeCart();
  window.scrollTo(0, 0);
}
function setLang(l) {
  L = l; S.lang = l; save();
  document.documentElement.lang = l;
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
  $$('[data-ph-fr]').forEach(e => { e.placeholder = e.dataset[l === 'fr' ? 'phFr' : 'phEn']; });
  $$('[data-al-fr]').forEach(e => { e.setAttribute('aria-label', e.dataset[l === 'fr' ? 'alFr' : 'alEn']); });
  const sc = $('#scene'); if (sc) sc.setAttribute('aria-label', l === 'fr' ? 'Imprimante 3D en train d\'imprimer une fusée couche par couche' : 'A 3D printer printing a rocket layer by layer');
  renderAll(); setTitle();
  if (!$('#modal').hidden && modalRe) modalRe();
}
let tt;
function toast(msg) {
  const el = $('#toast');
  el.innerHTML = ic('check') + `<span>${esc(msg)}</span>`;
  el.classList.add('show');
  clearTimeout(tt); tt = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ---------- événements ---------- */
document.addEventListener('click', e => {
  const lb = e.target.closest('.lang button');
  if (lb) { setLang(lb.dataset.l); return; }
  if (e.target.closest('.brand')) { e.preventDefault(); resetSite(); return; }
  if (e.target.closest('#burger')) { const o = $('#nav').classList.toggle('open'); $('#burger').setAttribute('aria-expanded', String(o)); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act, id = el.dataset.id;
  switch (a) {
    case 'proj': openProject(id); break;
    case 'fav': toggleFav(id); break;
    case 'dl': dlFiche(id); break;
    case 'add': addCart(id, PR(id).colors ? (colorSel[id] || 'rouge') : ''); if (el.closest('.plan')) openCart(); break;
    case 'color': colorSel[id] = el.dataset.c; renderShop(); { const b = $(`[data-act=color][data-id="${id}"][data-c="${el.dataset.c}"]`); if (b) b.focus(); } break;
    case 'shopcat': shopCat = el.dataset.c; renderShop(); break;
    case 'cart': openCart(); break;
    case 'closecart': closeCart(); break;
    case 'qty': { const i = +el.dataset.i, l = S.cart[i]; if (l) { l.q += +el.dataset.d; if (l.q < 1) S.cart.splice(i, 1); save(); renderCart(); } break; }
    case 'rm': S.cart.splice(+el.dataset.i, 1); save(); renderCart(); break;
    case 'buy': buy(); break;
    case 'close': closeModal(); break;
    case 'lvl': lvSel = el.dataset.l; renderCert(); break;
    case 'certgo': lvSel = el.dataset.l; renderCert(); location.hash = '#certification'; break;
    case 'certget': openCert(el.dataset.l); break;
    case 'dlcert': download(`certificat-filrouge-${el.dataset.l}.svg`, certSvg(el.dataset.l), 'image/svg+xml'); toast(u('certDl')); break;
    case 'lvlgo': Object.assign(F, { q: '', lv: el.dataset.l, sub: '', sw: '', dur: '', free: false, fav: false }); $('#q').value = ''; renderFilters(); renderLib(); location.hash = '#projets'; break;
    case 'reset': Object.assign(F, { q: '', lv: '', sub: '', sw: '', dur: '', free: false, fav: false }); $('#q').value = ''; renderFilters(); renderLib(); break;
    case 'region': regSel = el.dataset.r; renderMap(); { const g = $(`.hx[data-r="${regSel}"]`); if (g) g.focus({ preventScroll: true }); } if (window.innerWidth < 860) $('#region').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); break;
    case 'restab': resTab = el.dataset.tab; renderRes(); break;
    case 'chap': chap = +el.dataset.i; renderRes(); if (window.innerWidth < 860) $('#resPanel').scrollIntoView({ block: 'start' }); break;
    case 'copygloss': copyGloss(); break;
    case 'webi': toggleWebi(el.dataset.d); break;
    case 'replay': toast(u('replayDemo')); break;
    case 'dlguide': dlGuide(); break;
    case 'scroll': { const tg = $('#' + el.dataset.to); if (tg) tg.scrollIntoView({ behavior: 'smooth' }); break; }
    case 'defireg': S.defi = { d: ymd(today()) }; save(); renderDefi(); toast(u('defiDone')); document.dispatchEvent(new CustomEvent('filrouge:fete')); break;
    case 'deficancel': S.defi = null; save(); renderDefi(); break;
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('#modal').hidden) closeModal(); else if ($('#cart').classList.contains('open')) closeCart(); else closeMenu(); return; }
  const g = e.target.closest && e.target.closest('.hx');
  if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); g.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('change', e => {
  const el = e.target;
  if (el.dataset.act === 'mod') {
    const k = el.dataset.l, i = +el.dataset.i, arr = S.cert[k] || (S.cert[k] = []), j = arr.indexOf(i);
    if (el.checked && j < 0) arr.push(i);
    if (!el.checked && j >= 0) arr.splice(j, 1);
    save(); renderCert();
    const f = $(`#m-${k}-${i}`); if (f) f.focus();
    if (arr.length === D.cert.find(x => x.id === k).mods.length) toast(u('certDone'));
    return;
  }
  if (el.closest('#filters')) { readFilters(); renderLib(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q') { F.q = e.target.value; renderLib(); }
  if (e.target.id === 'glq') { glq = e.target.value; renderGloss(); }
  if (e.target.id === 'certName') { S.certName = e.target.value; save(); const b = $('#certPrev'); if (b) b.innerHTML = certSvg(b.dataset.l); }
});
document.addEventListener('submit', e => e.preventDefault()); /* plus aucun formulaire à envoyer */

/* ---------- scène animée de l'accueil ---------- */
function initScene() {
  const svg = $('#scene'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg', base = 318, lh = 7, gap = 1.6;
  const prof = {
    vase: x => .45 + .4 * Math.sin(Math.PI * Math.min(x * 1.05, 1)) + (x > .88 ? (x - .88) * 1.8 : 0),
    rook: x => x < .1 ? 1 : x < .8 ? .7 : .94,
    rocket: x => x < .16 ? .6 + .4 * (1 - x / .16) : x < .66 ? .6 : .6 * Math.pow(Math.max(0, 1 - (x - .66) / .34), .65) + .04,
    tiers: x => x < .34 ? 1 : x < .67 ? .74 : .48,
    pyr: x => Math.max(.1, 1 - .9 * x)
  };
  const objs = [{ x: 150, h: 168, w: 52, p: 'vase' }, { x: 345, h: 210, w: 40, p: 'rook' }, { x: 590, h: 210, w: 46, p: 'rocket', live: 1 }, { x: 820, h: 126, w: 64, p: 'tiers' }, { x: 1010, h: 154, w: 80, p: 'pyr' }];
  objs.forEach(o => { o.N = Math.round(o.h / lh); });
  const lay = (o, i) => { const hw = o.w * prof[o.p]((i + .5) / o.N); return { x: o.x - hw, w: 2 * hw, y: base - (i + 1) * lh }; };
  const rect = r => `<rect x="${(r.x + 1).toFixed(1)}" y="${r.y - 1}" width="${(r.w - 2).toFixed(1)}" height="${lh + 1}" fill="#6e0f0b"/><rect x="${r.x.toFixed(1)}" y="${r.y}" width="${r.w.toFixed(1)}" height="${lh - gap}" rx="${(lh - gap) / 2}" fill="url(#lg)"/>`;
  let s = `<rect x="-300" y="${base + 30}" width="1800" height="200" fill="#16225b"/>`;
  s += `<g><line x1="1110" y1="-20" x2="1110" y2="40" stroke="#8d98c9" stroke-width="4"/><circle cx="1110" cy="76" r="46" fill="#33449a"/><circle cx="1110" cy="76" r="39" fill="url(#lg)"/>${[33, 27, 21].map(r => `<circle cx="1110" cy="76" r="${r}" fill="none" stroke="#000" stroke-opacity=".14" stroke-width="1.2"/>`).join('')}<circle cx="1110" cy="76" r="13" fill="#e4e8f6"/><circle cx="1110" cy="76" r="5" fill="#1b2a6b"/></g>`;
  s += `<rect id="rail" x="-300" y="0" width="1800" height="10" rx="5" fill="#aab4e0"/><rect id="rail2" x="-300" y="0" width="1800" height="3" fill="#fff" opacity=".55"/>`;
  s += `<rect x="40" y="${base + 22}" width="1120" height="10" rx="4" fill="#0b1240" opacity=".6"/><rect x="40" y="${base - 2}" width="1120" height="12" rx="3" fill="#e4e8f6"/><rect x="40" y="${base + 10}" width="1120" height="14" rx="3" fill="#9aa5d0"/>`;
  objs.forEach(o => { s += `<ellipse cx="${o.x + 10}" cy="${base + 3}" rx="${(o.w * prof[o.p](0) + 12).toFixed(1)}" ry="4" fill="#000" opacity=".16"/>`; });
  objs.forEach(o => { if (o.live) { s += '<g id="pl"></g>'; return; } for (let i = 0; i < o.N; i++) s += rect(lay(o, i)); });
  s += `<rect id="cur" height="${lh - gap}" rx="${(lh - gap) / 2}" fill="#ff9a90"/><path id="thr" fill="none" stroke="#ff3b30" stroke-width="3.5" stroke-linecap="round"/>`;
  s += `<g id="head"><rect x="-30" y="-66" width="60" height="46" rx="7" fill="#0e1330" stroke="#3c4a8c" stroke-width="2"/><circle cx="0" cy="-43" r="13" fill="none" stroke="#5f6fb3" stroke-width="2"/><path d="M0 -54v22M-11 -43h22" stroke="#5f6fb3" stroke-width="2"/><rect x="-12" y="-20" width="24" height="11" rx="2" fill="#c9ced9"/><path d="M-6 -9h12l-3.5 8h-5z" fill="#f2b33d"/><circle cx="0" cy="0" r="3.5" fill="#ffb199"/></g>`;
  svg.innerHTML = s;
  const o = objs.find(x => x.live), pl = $('#pl'), cur = $('#cur'), head = $('#head'), rail = $('#rail'), rail2 = $('#rail2'), thr = $('#thr');
  const n0 = 10;
  let n = n0, prog = 0, dir = 1, hold = 0, last = 0, raf = 0, vis = true;
  const addLayer = i => { const g = document.createElementNS(NS, 'g'); g.innerHTML = rect(lay(o, i)); pl.appendChild(g); };
  const reset = () => { pl.innerHTML = ''; for (let i = 0; i < n0; i++) addLayer(i); n = n0; prog = 0; dir = 1; };
  const draw = () => {
    const done = n >= o.N, r = lay(o, Math.min(n, o.N - 1));
    const tipY = done ? base - o.N * lh - 6 : r.y;
    let hx = o.x;
    if (done) cur.setAttribute('width', 0);
    else {
      hx = dir > 0 ? r.x + r.w * prog : r.x + r.w * (1 - prog);
      cur.setAttribute('x', (dir > 0 ? r.x : hx).toFixed(1)); cur.setAttribute('y', r.y); cur.setAttribute('width', (r.w * prog).toFixed(1));
    }
    head.setAttribute('transform', `translate(${hx.toFixed(1)} ${tipY})`);
    rail.setAttribute('y', tipY - 58); rail2.setAttribute('y', tipY - 58);
    thr.setAttribute('d', `M1110 122C1110 ${Math.min(200, tipY - 90)} ${hx.toFixed(1)} ${tipY - 200} ${hx.toFixed(1)} ${tipY - 66}`);
  };
  reset();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const k = Math.round(o.N * .7); for (let i = n0; i < k; i++) addLayer(i); n = k; prog = .45; draw(); return;
  }
  const step = ts => {
    raf = 0;
    if (!vis || document.hidden) { last = 0; return; }
    const dt = last ? Math.min(64, ts - last) : 16; last = ts;
    if (hold > 0) { hold -= dt; if (hold <= 0) reset(); }
    else if (n >= o.N) hold = 2200;
    else { const r = lay(o, n); prog += dt / (260 + r.w * 13); if (prog >= 1) { addLayer(n); n++; prog = 0; dir = -dir; } }
    draw();
    raf = requestAnimationFrame(step);
  };
  const start = () => { if (!raf && vis && !document.hidden) raf = requestAnimationFrame(step); };
  draw();
  const sceneIO = new IntersectionObserver(es => { vis = es[0].isIntersecting; start(); });
  sceneIO.observe(svg);
  document.addEventListener('visibilitychange', start);
}

/* ---------- démarrage ---------- */
S.cart = (S.cart || []).filter(l => PR(l.id));
setLang(L);
initScene();
route();
window.addEventListener('hashchange', route);
}
