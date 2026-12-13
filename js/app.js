/* App: router, views and interactions. Reads everything from js/data.js. */
(function () {
const PJ = window.PJ || {};
const app = document.getElementById('app');
if (!PJ.data || !PJ.md || !PJ.icon) {
  app.innerHTML = `<div class="ctr"><div class="box blank" style="margin:48px 0"><h3>Couldn't load the journal</h3><p>One of the site's script files failed to load. Refresh the page; if it keeps happening, check that the js folder was uploaded with the site.</p></div></div>`;
  return;
}
const D = PJ.data, M = PJ.md, esc = M.esc, I = PJ.icon, B = PJ.brand;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const isoOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmt = s => parseD(s).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const fmtLong = s => parseD(s).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const monthKey = s => s.slice(0, 7);
const monthName = k => parseD(k + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

/* ---------- journal index ---------- */
const files = [], byPath = {}, byId = {};
(function walk(node, parent) {
  node.parent = parent || null;
  node.path = parent ? (parent.path ? parent.path + '/' : '') + node.name : '';
  node.id = node.path.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  byPath[node.path] = node; byId[node.id] = node;
  if (node.type === 'dir') {
    node.children.sort((a, b) => (a.type === b.type ? a.name.localeCompare(b.name) : a.type === 'dir' ? -1 : 1));
    node.children.forEach(c => walk(c, node));
  } else files.push(node);
})(D.JOURNAL, null);

const hrefOf = node => node.path ? '#journal--' + node.id : '#journal';
function metaOf(f) {
  if (f.meta) return f.meta;
  let p = f.parent, base = {};
  while (p) { const r = p.children.find(c => c.name === 'README.md' && c.meta); if (r) { base = r.meta; break; } p = p.parent; }
  const ph = f.photo && D.PHOTOS[f.photo];
  return { title: ph ? ph.cap : f.name, date: base.date, subject: base.subject, category: 'Photo', term: base.term };
}
const imgOf = f => f.cert ? { src: D.CERT.src, cap: D.CERT.cap, tag: D.CERT.tag, desc: D.CERT.desc } : D.PHOTOS[f.photo];
const entryCount = files.filter(f => f.kind === 'md').length;

/* ---------- small components ---------- */
const LANG = { HTML: '#e34c26', CSS: '#663399', JavaScript: '#f1e05a', Markdown: '#083fa1' };
const langs = ls => ls.map(l => `<span><i class="dot" style="background:${LANG[l] || '#8b949e'}"></i>${esc(l)}</span>`).join('');
const blank = (ic, h, p, extra = '') => `<div class="blank">${I(ic)}<h3>${h}</h3><p>${p}</p>${extra}</div>`;
const select = (id, label, opts, val) => `<label class="sr" for="${id}">${label}</label><select class="sel" id="${id}"><option value="">${label}: All</option>${opts.map(o => `<option${o === val ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
const uniq = a => [...new Set(a.filter(Boolean))].sort();
const fileIcon = n => n.type === 'dir' ? I('file-directory-fill', 'ico-dir') : n.kind === 'img' ? I('file-media', 'ico-file') : I('file', 'ico-file');

function repoCard(r) {
  return `<div class="box rc"><div class="t">${I(r.icon || 'repo')}<a href="${r.href}">${esc(r.name)}</a><span class="lbl">${esc(r.status)}</span></div><p>${esc(r.desc)}</p><div class="ft">${langs(r.langs)}<span>${I('history')}Updated ${fmt(r.updated)}</span></div></div>`;
}

/* skills marquee, AI tools and commit list: custom Markdown blocks */
function skillsBlock() {
  const card = (s, dup) => `<li class="tc${dup ? ' d" aria-hidden="true' : ''}"><i class="devicon-${s.i} colored" aria-hidden="true"></i><span><b>${esc(s.n)}</b><small>${esc(s.k)}</small></span></li>`;
  const row = (arr, cls, label) => { const h = arr.concat(arr); return `<div class="row ${cls}" role="group" aria-label="${label}"><ul>${h.map((s, k) => card(s, k >= arr.length)).join('')}</ul><ul aria-hidden="true">${h.map(s => card(s)).join('')}</ul></div>`; };
  return `<div class="mq">${row(D.SKILLS.languages, 'lt', 'Languages')}${row(D.SKILLS.tools, 'rt', 'Tools and databases')}</div>
<p><strong>Learned from the educational tour</strong></p><div class="tourtags">${D.SKILLS.tour.map(s => `<span class="topic">${I(s.i)}${esc(s.n)}</span>`).join('')}</div>`;
}
function aiBlock() {
  return `<div class="ai-grid">${D.AI_TOOLS.map(a => `<div class="box ai ${a.cls}"><div class="t"><span class="lg">${B(a.logo)}</span><div><b>${esc(a.n)}</b><a href="${a.url}" target="_blank" rel="noopener">${esc(a.host)}${I('link-external')}</a></div></div><p>${esc(a.help)}</p></div>`).join('')}</div>
<blockquote><p>I use AI as a study partner: to understand, check and improve my own work, not to replace it.</p></blockquote>`;
}
function commitsBlock(p) {
  return `<div class="box commits">${p.commits.slice().reverse().map(([sha, d, m]) => `<div class="box-row">${I('git-commit', 'mute')}<span>${esc(m)}</span><code>${sha}</code></div>`).join('')}</div>`;
}
const mdOpts = extra => ({
  img: k => ({ src: D.PHOTOS[k] ? D.PHOTOS[k].src : 'photos/' + k }),
  block: n => n === 'skills' ? skillsBlock() : n === 'ai' ? aiBlock() : extra && extra[n] ? extra[n]() : ''
});

/* ---------- sidebar ---------- */
function sidebar(nameTag = 'h1') {
  const P = D.PROFILE, all = D.SKILLS.languages.concat(D.SKILLS.tools);
  return `<div class="head"><div class="av"><img id="avatar" src="${P.avatar}" alt="Portrait of ${esc(P.name)}"><span class="stat">${I('check-circle-fill')}${esc(P.status)}</span></div>
<div><${nameTag} class="nm">${esc(P.name)}</${nameTag}><p class="sub">${esc(P.subtitle)}</p></div></div>
<p class="bio">${esc(P.bio)}</p>
<a class="btn btn-block" href="#journal">${I('repo')}Browse my journal</a>
<div class="nums"><a href="#journal">${I('file')}<b>${entryCount}</b> entries</a><a href="#activities">${I('pulse')}<b>${D.ACTIVITIES.length}</b> activities</a><a href="#certificates">${I('trophy')}<b>1</b> certificate</a></div>
<ul class="vcard">${P.details.map(d => `<li>${I(d.icon)}<span>${esc(d.text)}</span></li>`).join('')}</ul>
<div class="more">
<section><h2>Achievements</h2><div class="ach"><button type="button" data-cert aria-label="View certificate of completion"><img src="${D.CERT.src}" alt=""></button></div></section>
<section><h2>Skills</h2><div class="mini">${all.map(s => `<span title="${esc(s.n)}"><i class="devicon-${s.i} colored" aria-hidden="true"></i><b class="sr">${esc(s.n)}</b></span>`).join('')}</div></section>
<section><h2>Interests</h2><div class="tags">${P.interests.map(t => `<span class="topic">${esc(t)}</span>`).join('')}</div></section>
<section><h2>Quick links</h2><ul class="lk">
<li><a href="#journal--educational-tour-2026">${I('file-directory-fill')}educational-tour-2026</a></li>
<li><a href="#journal--educational-tour-2026-reflection-md">${I('pencil')}Final reflection</a></li>
${P.links.map(l => `<li><a href="${l.href}" target="_blank" rel="noopener">${I(l.icon)}${esc(l.text)}</a></li>`).join('')}
</ul></section></div>`;
}
const profile = (main, nameTag) => `<div class="ctr prof"><aside class="side" aria-label="Profile">${sidebar(nameTag)}</aside><main class="main">${main}</main></div>`;

/* ---------- contribution graph ---------- */
const counts = {};
D.ACTIVITIES.forEach(a => { (counts[a.date] = counts[a.date] || []).push(a); });
const level = n => !n ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 4 ? 3 : 4;
function streaks(today) {
  const days = Object.keys(counts).sort();
  let longest = 0, run = 0, prev = null;
  days.forEach(d => { const dt = parseD(d); run = prev && (dt - prev) / 864e5 === 1 ? run + 1 : 1; longest = Math.max(longest, run); prev = dt; });
  let cur = 0; const t = new Date(today);
  while (counts[isoOf(t)]) { cur++; t.setDate(t.getDate() - 1); }
  return { cur, longest };
}
function heatmap() {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const start = new Date(today); start.setDate(start.getDate() - 364 - today.getDay());
  let cells = '', months = '', lastLabel = -9, total = 0;
  for (let w = 0; w < 53; w++) {
    for (let d = 0; d < 7; d++) {
      const dt = new Date(start); dt.setDate(start.getDate() + w * 7 + d);
      if (dt > today) continue;
      const iso = isoOf(dt), list = counts[iso] || [], n = list.length; total += n;
      const pos = `style="grid-column:${w + 2};grid-row:${d + 2}"`;
      const label = `${n ? n : 'No'} ${n === 1 ? 'activity' : 'activities'} on ${fmtLong(iso)}`;
      cells += n ? `<button type="button" class="c" data-l="${level(n)}" data-date="${iso}" ${pos} aria-label="${label}"></button>` : `<span class="c" data-l="0" data-date="${iso}" ${pos}></span>`;
      if (dt.getDate() === 1 && w - lastLabel >= 3 && w < 52) { months += `<span class="m" style="grid-column:${w + 2}/span 4">${dt.toLocaleDateString('en-US', { month: 'short' })}</span>`; lastLabel = w; }
    }
  }
  const days = ['Mon', 'Wed', 'Fri'].map((t, i) => `<span class="d" style="grid-row:${i * 2 + 3}">${t}</span>`).join('');
  const st = streaks(today);
  const byMonth = {}; D.ACTIVITIES.forEach(a => { byMonth[monthKey(a.date)] = (byMonth[monthKey(a.date)] || 0) + 1; });
  const top = Object.entries(byMonth).sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))[0];
  const legend = [0, 1, 2, 3, 4].map(l => `<i style="background:var(--c${l})"></i>`).join('');
  return { total, html: `<div class="cg"><div class="cg-scroll"><div class="cg-grid" id="cg">${months}${days}${cells}</div></div>
<div class="cg-ft"><span>Each square is one day. Counts come from the activity records in my journal.</span><span class="legend">Less ${legend} More</span></div></div>
<div class="cg-stats"><div><b>${D.ACTIVITIES.length}</b><span>Total activities</span></div><div><b>${st.cur} ${st.cur === 1 ? 'day' : 'days'}</b><span>Current streak</span></div><div><b>${st.longest} ${st.longest === 1 ? 'day' : 'days'}</b><span>Longest streak</span></div><div><b>${top ? monthName(top[0]) : '—'}</b><span>Most active month${top ? ` (${top[1]})` : ''}</span></div></div>` };
}

/* ---------- activity timeline ---------- */
const actLink = a => a.project ? '#project--' + a.project : byPath[a.entry] ? hrefOf(byPath[a.entry]) : '#activities';
function timeline(list) {
  if (!list.length) return `<div class="box">${blank('filter', 'No activities match', 'Try a different semester, subject or type, or clear the filters.', '<p style="margin-top:12px"><button type="button" class="btn" data-clear>Clear filters</button></p>')}</div>`;
  const sorted = list.slice().sort((a, b) => b.date.localeCompare(a.date));
  let out = '', month = '';
  const groups = {};
  sorted.forEach(a => (groups[a.date] = groups[a.date] || []).push(a));
  Object.keys(groups).sort().reverse().forEach(d => {
    if (monthKey(d) !== month) { month = monthKey(d); out += `<div class="tl-month">${monthName(month)}</div>`; }
    out += `<div class="tl-day">${I('git-commit')}<h3>${groups[d].length} ${groups[d].length === 1 ? 'activity' : 'activities'} on ${fmt(d)}</h3><div class="box">${groups[d].map(a => `<div class="box-row act"><div><a class="ti" href="${actLink(a)}">${esc(a.title)}</a><p>${esc(a.desc)}</p><div class="lbls"><span class="lbl">${esc(a.subject)}</span><span class="lbl lbl-acc">${esc(a.type)}</span></div></div><div class="rt"><span class="lbl lbl-ok">${I('check')}${esc(a.status)}</span><a href="${actLink(a)}">${a.project ? 'View project' : 'View entry'}</a></div></div>`).join('')}</div></div>`;
  });
  return out;
}

/* ---------- views ---------- */
const S = { act: { q: '', term: '', subject: '', type: '' }, jr: { q: '', term: '', subject: '', category: '' }, pr: { q: '', lang: '' }, open: new Set(['educational-tour-2026']), view: 'preview' };

/* Overview hero. The 3D scene mounts into #hero3d (js/hero3d.js); the SVG is its static fallback. */
const HERO_FALLBACK = '<svg class="hero-fb" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="M100 30 160.6 65v70L100 170 39.4 135V65Z"/><path d="M100 58 136 121H64Z"/><path d="M100 30v28M160.6 65 136 121M160.6 135 136 121M100 170 136 121M100 170 64 121M39.4 135 64 121M39.4 65 64 121M39.4 65 100 58M160.6 65 100 58" opacity=".55"/></g><ellipse cx="100" cy="100" rx="92" ry="30" fill="none" stroke="currentColor" stroke-width=".8" opacity=".3" transform="rotate(-20 100 100)"/></svg>';
function hero() {
  const P = D.PROFILE, sp = P.name.lastIndexOf(' ');
  const lines = [P.name.slice(0, sp), P.name.slice(sp + 1)];
  return `<section class="hero" aria-labelledby="heroT"><div class="hero-bg" aria-hidden="true"><i></i></div>
<div class="ctr hero-in"><div class="hero-tx">
<p class="eyebrow rv" style="--i:0">BS Information Technology · 3rd year · Holy Cross of Davao College</p>
<h1 id="heroT">${lines.map((l, i) => `<span class="ln"><span style="--i:${i + 1}">${esc(l)}</span></span>`).join(' ')}</h1>
<p class="lede rv" style="--i:3">${esc(P.bio)}</p>
<div class="cta rv" style="--i:4"><a class="btn btn-lg btn-ink mag" href="#journal">${I('repo')}Browse my journal</a><a class="btn btn-lg mag" href="#projects">${I('table')}View projects</a></div>
<ul class="hero-stats rv" style="--i:5"><li><b>${files.length}</b>journal files</li><li><b>${D.ACTIVITIES.length}</b>activities</li><li><b>1</b>certificate</li></ul>
</div><div class="hero-3d" id="hero3d">${HERO_FALLBACK}</div></div></section>`;
}

function viewOverview() {
  const hm = heatmap();
  const pins = [
    { name: 'portfolio-journal', href: '#journal', status: 'Journal', desc: 'Notes, photos, reflections and certificates from my BSIT academic activities.', langs: ['Markdown'], updated: D.JOURNAL.updated, icon: 'book' },
    ...D.PROJECTS.map(p => ({ name: p.name, href: '#project--' + p.name, status: p.status, desc: p.desc, langs: p.langs, updated: p.updated }))
  ];
  const recent = D.ACTIVITIES.slice().sort((a, b) => b.date.localeCompare(a.date));
  return hero() + profile(`<section class="box readme"><div class="box-hd"><b>${esc(D.PROFILE.name)}</b>/ README.md</div><div class="bd md">${M.render(D.ABOUT_MD, mdOpts())}</div></section>
<section><div class="sh"><h2>Pinned</h2></div><div class="pins">${pins.map(repoCard).join('')}</div></section>
<section><div class="sh"><h2>${hm.total} ${hm.total === 1 ? 'activity' : 'activities'} in the last year</h2></div><div class="box">${hm.html}</div></section>
<section><div class="sh"><h2>Contribution activity</h2><a href="#activities">View all</a></div>${timeline(recent)}</section>`, 'h2');
}

function viewActivities() {
  const A = D.ACTIVITIES, f = S.act;
  return profile(`<section><div class="sh"><h2>Activities</h2></div>
<div class="filters"><div class="inp-icon">${I('search')}<label class="sr" for="aq">Search activities</label><input class="inp" id="aq" placeholder="Find an activity…" value="${esc(f.q)}"></div>
${select('aterm', 'Semester', uniq(A.map(a => a.term)), f.term)}${select('asub', 'Subject', uniq(A.map(a => a.subject)), f.subject)}${select('atype', 'Type', uniq(A.map(a => a.type)), f.type)}<span class="count" id="acount"></span></div>
<div id="alist"></div></section>`);
}
function fillActivities() {
  const f = S.act, q = f.q.toLowerCase();
  const list = D.ACTIVITIES.filter(a => (!q || (a.title + ' ' + a.desc).toLowerCase().includes(q)) && (!f.term || a.term === f.term) && (!f.subject || a.subject === f.subject) && (!f.type || a.type === f.type));
  $('#alist').innerHTML = timeline(list);
  $('#acount').textContent = `${list.length} of ${D.ACTIVITIES.length}`;
}

function viewCertificates() {
  const C = D.CERT, f = byPath['certificates/certificate-of-completion.jpg'];
  return profile(`<section><div class="sh"><h2>Certificates and achievements</h2><span class="mute">1 certificate</span></div>
<div class="box"><div class="cert"><button type="button" class="pv" data-cert aria-label="View certificate"><img src="${C.src}" alt="${esc(C.title)}"></button>
<div><h3>${esc(C.title)}</h3><dl><dt>Issued by</dt><dd>${esc(C.issuer)}</dd><dt>Received</dt><dd>${fmtLong(C.date)}</dd><dt>Awarded to</dt><dd>${esc(D.PROFILE.name)}</dd></dl>
<p>${esc(C.desc)}</p><div class="acts"><button type="button" class="btn btn-pri" data-cert>${I('screen-full')}View certificate</button><a class="btn" href="${hrefOf(f)}">${I('file-media')}Open in journal</a></div></div></div></div></section>`);
}

function viewReflections() {
  const list = files.filter(f => f.kind === 'md' && (metaOf(f).category === 'Reflection' || /## My reflection/.test(f.md)))
    .sort((a, b) => (metaOf(a).category === 'Reflection' ? -1 : 0) - (metaOf(b).category === 'Reflection' ? -1 : 0));
  return profile(`<section><div class="sh"><h2>Reflections</h2><span class="mute">${list.length} entries</span></div>
${list.map(f => { const m = metaOf(f), whole = m.category === 'Reflection';
    const body = whole ? f.md.replace(/^# .*\n+/, '') : M.section(f.md, 'My reflection');
    return `<article class="box refl"><div class="box-hd"><span>${esc(f.path)}</span><span>${fmt(m.date)}</span></div><div class="bd"><h3 style="font-size:20px;margin-bottom:12px">${esc(m.title)}</h3><div class="md">${M.render(body, mdOpts())}</div><a href="${hrefOf(f)}">Read the full entry</a></div></article>`; }).join('') || `<div class="box">${blank('pencil', 'No reflections yet', 'Reflections appear here when a journal entry has one.')}</div>`}</section>`);
}

function viewProjects() {
  const f = S.pr;
  return profile(`<section><div class="filters"><div class="inp-icon">${I('search')}<label class="sr" for="pq">Find a project</label><input class="inp" id="pq" placeholder="Find a project…" value="${esc(f.q)}"></div>${select('plang', 'Language', uniq(D.PROJECTS.flatMap(p => p.langs)), f.lang)}</div><div class="pl" id="plist"></div></section>`);
}
function fillProjects() {
  const f = S.pr, q = f.q.toLowerCase();
  const list = D.PROJECTS.filter(p => (!q || (p.name + ' ' + p.desc).toLowerCase().includes(q)) && (!f.lang || p.langs.includes(f.lang)));
  $('#plist').innerHTML = list.length ? list.map(p => `<div class="row"><div><h3><a href="#project--${p.name}">${esc(p.name)}</a><span class="lbl">${esc(p.status)}</span></h3><p>${esc(p.desc)}</p><div class="meta">${langs(p.langs)}<span>${I('git-commit')}${p.commits.length} commits</span><span>Updated on ${fmt(p.updated)}</span></div></div><a class="shot" href="#project--${p.name}" aria-label="Open ${esc(p.name)}"><img src="${p.shot}" alt="Screenshot of ${esc(p.name)}" loading="lazy"></a></div>`).join('')
    : `<div class="box">${blank('repo', D.PROJECTS.length ? 'No projects match' : 'No projects yet', D.PROJECTS.length ? 'Try another name or language.' : 'Projects will be listed here once they are added.')}</div>`;
}

function viewProject(name) {
  const p = D.PROJECTS.find(x => x.name === name);
  if (!p) return view404();
  return `<div class="repo-hd"><div class="ctr"><div class="nm">${I('repo')}<a href="#overview">${esc(D.PROFILE.name)}</a><span class="mute">/</span><strong><a href="#project--${p.name}">${esc(p.name)}</a></strong></div><span class="lbl">Public</span></div></div>
<div class="ctr repo solo"><main><section class="box readme"><div class="box-hd">${I('book')}<b>README.md</b></div><div class="bd md">${M.render(p.md, mdOpts({ commits: () => commitsBlock(p) }))}</div></section></main>
<aside class="about"><h2>About</h2><p>${esc(p.desc)}</p>
<div class="tags">${p.langs.map(l => `<span class="topic">${esc(l.toLowerCase())}</span>`).join('')}<span class="topic">portfolio</span></div>
<ul><li>${I('pulse')}<span><b>${esc(p.status)}</b> development</span></li><li>${I('git-commit')}<span><b>${p.commits.length}</b> commits</span></li><li>${I('history')}<span>Updated ${fmt(p.updated)}</span></li></ul>
<section><h2>Languages</h2><div class="rc" style="padding:0"><div class="ft">${langs(p.langs)}</div></div></section></aside></div>`;
}

/* Journal (repository view) */
function tree(node, lvl, cur) {
  return `<ul${lvl ? '' : ' role="tree" aria-label="Journal files"'}>${node.children.map(c => {
    const open = S.open.has(c.path), active = cur === c.path ? ' aria-current="page"' : '';
    const pad = `style="padding-left:${lvl * 16 + 4}px"`;
    if (c.type === 'dir') return `<li role="treeitem" aria-expanded="${open}"><div class="row"${active} ${pad}><button type="button" class="tw" data-tog="${esc(c.path)}" aria-label="${open ? 'Collapse' : 'Expand'} ${esc(c.name)}">${I('chevron-down')}</button>${fileIcon(c)}<a class="nm" href="${hrefOf(c)}" style="flex:1;color:inherit">${esc(c.name)}</a></div>${open ? tree(c, lvl + 1, cur) : ''}</li>`;
    return `<li role="treeitem"><div class="row"${active} ${pad}><span class="sp"></span>${fileIcon(c)}<a class="nm" href="${hrefOf(c)}" style="flex:1;color:inherit">${esc(c.name)}</a></div></li>`;
  }).join('')}</ul>`;
}
function crumbs(node) {
  const parts = []; let n = node;
  while (n) { parts.unshift(n); n = n.parent; }
  return `<nav class="crumbs" aria-label="Breadcrumb">${parts.map((p, i) => i === parts.length - 1 ? `<span class="cur" aria-current="page">${esc(p.name)}</span>` : `<a href="${hrefOf(p)}">${esc(p.name)}</a><span class="sep">/</span>`).join('')}</nav>`;
}
const commitHd = (msg, date, created) => `<div class="box-hd commit"><img src="${D.PROFILE.avatar}" alt=""><b>${esc(D.PROFILE.name)}</b><span class="msg">${esc(msg)}</span><span class="when">${created ? `Created <time datetime="${created}">${fmt(created)}</time> · Updated ` : ''}<time datetime="${date}">${fmt(date)}</time></span></div>`;

function viewJournal(node) {
  for (let p = node.parent; p; p = p.parent) if (p.path) S.open.add(p.path);
  if (node.type === 'dir' && node.path) S.open.add(node.path);
  const hd = `<div class="repo-hd"><div class="ctr"><div class="nm">${I('repo')}<a href="#overview">${esc(D.PROFILE.name)}</a><span class="mute">/</span><strong><a href="#journal">portfolio-journal</a></strong></div><span class="lbl">Journal</span><p>Notes, photos, reflections and certificates from my BSIT academic activities.</p></div></div>`;
  const body = node.type === 'dir' ? dirView(node) : fileView(node);
  return `${hd}<div class="ctr repo"><aside class="box tree" id="tree" aria-label="Files">${tree(D.JOURNAL, 0, node.path)}</aside><main id="jmain">${body}</main></div>`;
}
function dirView(node) {
  const f = S.jr, metas = files.map(metaOf);
  return `<div class="bar">${crumbs(node)}<div class="inp-icon">${I('search')}<label class="sr" for="jq">Go to file</label><input class="inp" id="jq" placeholder="Go to file" value="${esc(f.q)}"></div></div>
<div class="filters">${select('jterm', 'Semester', uniq(metas.map(m => m.term)), f.term)}${select('jsub', 'Subject', uniq(metas.map(m => m.subject)), f.subject)}${select('jcat', 'Category', uniq(metas.map(m => m.category)), f.category)}<span class="count" id="jcount"></span></div>
<div id="jlist" data-dir="${esc(node.path)}"></div>`;
}
function fillDir() {
  const host = $('#jlist'); if (!host) return;
  const node = byPath[host.dataset.dir], f = S.jr, q = f.q.toLowerCase();
  const filtering = q || f.term || f.subject || f.category;
  if (filtering) {
    const hits = files.filter(x => { const m = metaOf(x); return (!q || (x.path + ' ' + m.title + ' ' + (x.md || '')).toLowerCase().includes(q)) && (!f.term || m.term === f.term) && (!f.subject || m.subject === f.subject) && (!f.category || m.category === f.category); });
    $('#jcount').textContent = `${hits.length} of ${files.length} files`;
    host.innerHTML = hits.length ? `<div class="box"><div class="box-hd"><b>${hits.length} matching ${hits.length === 1 ? 'file' : 'files'}</b></div><table class="fl"><tbody>${hits.map(x => `<tr><td class="n"><a href="${hrefOf(x)}">${fileIcon(x)}${esc(x.name)}</a><span class="p">${esc(x.path)}</span></td><td class="m">${esc(metaOf(x).title)}</td><td class="t">${metaOf(x).date ? fmt(metaOf(x).date) : ''}</td></tr>`).join('')}</tbody></table></div>`
      : `<div class="box">${blank('search', 'No files match', 'Try another file name, word or filter.', '<p style="margin-top:12px"><button type="button" class="btn" data-clearj>Clear filters</button></p>')}</div>`;
    return;
  }
  $('#jcount').textContent = '';
  const up = node.parent ? `<tr><td class="n" colspan="3"><a href="${hrefOf(node.parent)}" aria-label="Up to ${esc(node.parent.name)}">${I('file-directory-fill', 'ico-dir')}..</a></td></tr>` : '';
  const rows = node.children.map(c => `<tr><td class="n"><a href="${hrefOf(c)}">${fileIcon(c)}${esc(c.name)}</a></td><td class="m">${esc(c.msg)}</td><td class="t">${fmt(c.updated)}</td></tr>`).join('');
  const readme = node.children.find(c => c.name === 'README.md');
  host.innerHTML = `<div class="box">${commitHd(node.msg, node.updated)}<table class="fl"><tbody>${up}${rows || `<tr><td colspan="3">${blank('file-directory-fill', 'This folder is empty', 'Entries will appear here once they are added.')}</td></tr>`}</tbody></table></div>
${readme ? `<section class="box readme" style="margin-top:24px"><div class="box-hd">${I('book')}<b>README.md</b></div><div class="bd md">${M.render(readme.md, mdOpts())}</div></section>` : ''}`;
}
function fileView(f) {
  const m = metaOf(f);
  let inner;
  if (f.kind === 'img') {
    const im = imgOf(f);
    inner = `<div class="box-hd fv-hd"><span class="fv-meta">${I('file-media')}Image</span><button type="button" class="btn" data-open-img>${I('screen-full')}Open viewer</button></div>
<div class="fv-img"><button type="button" data-open-img aria-label="Open ${esc(im.cap)} in viewer"><img src="${im.src}" alt="${esc(im.cap)}"></button></div>
<div class="fv-bd md"><h2>${esc(im.cap)}</h2><p>${esc(im.desc)}</p></div>`;
  } else {
    const lines = f.md.split('\n');
    const fm = `<div class="md-table fm"><table><thead><tr><th>Field</th><th>Value</th></tr></thead><tbody>${[['Title', esc(m.title)], ['Created', fmtLong(m.date)], ['Subject', esc(m.subject)], ['Category', esc(m.category)], ['Semester', esc(m.term)]].map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</tbody></table></div>`;
    inner = `<div class="box-hd fv-hd"><div class="seg" role="group" aria-label="View"><button type="button" data-view="preview" aria-pressed="${S.view === 'preview'}">Preview</button><button type="button" data-view="code" aria-pressed="${S.view === 'code'}">Code</button></div><span class="fv-meta">${lines.length} lines · ${(new Blob([f.md]).size / 1024).toFixed(1)} KB<button type="button" class="btn btn-icon btn-inv" data-copy aria-label="Copy raw content" title="Copy raw content">${I('copy')}</button></span></div>
${S.view === 'code' ? `<div class="code"><table><tbody>${lines.map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="fv-bd md">${fm}${M.render(f.md, mdOpts())}</div>`}`;
  }
  return `<div class="bar">${crumbs(f)}</div><div class="box" style="margin-bottom:16px">${commitHd(f.msg, f.updated, m.date)}</div><div class="box" id="fv">${inner}</div>`;
}

function view404() {
  return `<div class="ctr" style="padding-top:48px;padding-bottom:48px"><div class="box">${blank('alert', 'This page could not be found', 'The link may be old, or the entry may have moved.', '<p style="margin-top:12px"><a class="btn" href="#overview">Back to overview</a> <a class="btn" href="#journal">Browse the journal</a></p>')}</div></div>`;
}

/* ---------- router ---------- */
const TABS = [
  { id: 'overview', label: 'Overview', icon: 'book' },
  { id: 'journal', label: 'Portfolio Journal', icon: 'repo', n: files.length },
  { id: 'projects', label: 'Projects', icon: 'table', n: D.PROJECTS.length },
  { id: 'activities', label: 'Activities', icon: 'pulse', n: D.ACTIVITIES.length },
  { id: 'certificates', label: 'Certificates', icon: 'trophy', n: 1 },
  { id: 'reflections', label: 'Reflections', icon: 'pencil', n: files.filter(f => f.kind === 'md' && (metaOf(f).category === 'Reflection' || /## My reflection/.test(f.md))).length }
];
const tabHtml = cls => TABS.map(t => `<li><a href="#${t.id}" data-tab="${t.id}"><span>${I(t.icon)}${t.label}${t.n != null ? `<span class="cnt">${t.n}</span>` : ''}</span></a></li>`).join('');
$('#tabs').innerHTML = tabHtml();
$('#dtabs').innerHTML = tabHtml();

let lastRoute = null;
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  let html, tab, title;
  if (!h || h === 'overview') { tab = 'overview'; html = viewOverview(); title = 'Overview'; }
  else if (h === 'journal' || h.startsWith('journal--')) {
    const node = h === 'journal' ? D.JOURNAL : byId[h.slice(9)];
    tab = 'journal'; html = node ? viewJournal(node) : view404(); title = node ? (node.path || 'portfolio-journal') : 'Not found';
  }
  else if (h === 'projects') { tab = 'projects'; html = viewProjects(); title = 'Projects'; }
  else if (h.startsWith('project--')) { tab = 'projects'; html = viewProject(h.slice(9)); title = h.slice(9); }
  else if (h === 'activities') { tab = 'activities'; html = viewActivities(); title = 'Activities'; }
  else if (h === 'certificates') { tab = 'certificates'; html = viewCertificates(); title = 'Certificates'; }
  else if (h === 'reflections') { tab = 'reflections'; html = viewReflections(); title = 'Reflections'; }
  else { html = view404(); title = 'Not found'; }
  app.innerHTML = html;
  $$('[data-tab]').forEach(a => a.dataset.tab === tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  document.title = `${title} · ${D.PROFILE.name}`;
  if ($('#alist')) fillActivities();
  if ($('#plist')) fillProjects();
  if ($('#jlist')) fillDir();
  const cgs = $('.cg-scroll'); if (cgs) cgs.scrollLeft = cgs.scrollWidth;
  if (PJ.hero) { const h3 = $('#hero3d'); h3 ? PJ.hero.mount(h3, D.ACTIVITIES.length) : PJ.hero.unmount(); }
  if (lastRoute !== null) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
  lastRoute = h;
  closeDrawer();
}
addEventListener('hashchange', () => { S.view = 'preview'; route(); });

/* ---------- interactions inside the app ---------- */
function currentNode() { const h = decodeURIComponent(location.hash.slice(1)); return h === 'journal' ? D.JOURNAL : h.startsWith('journal--') ? byId[h.slice(9)] : null; }
app.addEventListener('input', e => {
  const id = e.target.id, v = e.target.value;
  if (id === 'aq') { S.act.q = v; fillActivities(); }
  if (id === 'pq') { S.pr.q = v; fillProjects(); }
  if (id === 'jq') { S.jr.q = v; fillDir(); }
});
app.addEventListener('change', e => {
  const id = e.target.id, v = e.target.value;
  const map = { aterm: [S.act, 'term', fillActivities], asub: [S.act, 'subject', fillActivities], atype: [S.act, 'type', fillActivities], plang: [S.pr, 'lang', fillProjects], jterm: [S.jr, 'term', fillDir], jsub: [S.jr, 'subject', fillDir], jcat: [S.jr, 'category', fillDir] };
  if (map[id]) { map[id][0][map[id][1]] = v; map[id][2](); }
});
app.addEventListener('click', async e => {
  const t = e.target.closest('button,[data-cert]');
  if (!t) return;
  if (t.dataset.tog != null) { const p = t.dataset.tog; S.open.has(p) ? S.open.delete(p) : S.open.add(p); const cur = currentNode(); $('#tree').innerHTML = tree(D.JOURNAL, 0, cur ? cur.path : null); const nb = $(`#tree [data-tog="${CSS.escape(p)}"]`); if (nb) nb.focus(); return; }
  if (t.dataset.view) { S.view = t.dataset.view; const node = currentNode(); if (node) { $('#jmain').innerHTML = fileView(node); const nb = $(`[data-view="${S.view}"]`); if (nb) nb.focus(); } return; }
  if (t.hasAttribute('data-copy')) {
    const node = currentNode();
    try { await navigator.clipboard.writeText(node.md); t.innerHTML = I('check'); setTimeout(() => (t.innerHTML = I('copy')), 1500); }
    catch (x) { t.setAttribute('title', 'Copy is not available here'); }
    return;
  }
  if (t.hasAttribute('data-clear')) { Object.assign(S.act, { q: '', term: '', subject: '', type: '' }); route(); return; }
  if (t.hasAttribute('data-clearj')) { Object.assign(S.jr, { q: '', term: '', subject: '', category: '' }); route(); return; }
  if (t.hasAttribute('data-cert')) { openLb([{ src: D.CERT.src, cap: D.CERT.cap, tag: D.CERT.tag, desc: D.CERT.desc }], 0); return; }
  if (t.hasAttribute('data-open-img')) { openLb([imgOf(currentNode())], 0); return; }
  if (t.classList.contains('md-img')) {
    const box = t.closest('.md'), btns = $$('.md-img', box);
    const list = btns.map(b => D.PHOTOS[b.dataset.key] || { src: b.dataset.src, cap: $('img', b).alt, desc: '' });
    openLb(list, btns.indexOf(t));
  }
});
app.addEventListener('click', e => { if (e.target.id === 'avatar') openLb([{ src: D.PROFILE.avatar, cap: D.PROFILE.name, tag: D.PROFILE.subtitle, desc: D.PROFILE.bio }], 0); });

/* hero: cursor spotlight on the dot grid, and magnetic buttons (fine pointers only) */
const finePtr = matchMedia('(pointer: fine)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
let ptrRaf = 0, ptrEv = null;
app.addEventListener('pointermove', e => {
  if (!finePtr.matches || calm.matches) return;
  ptrEv = e;
  if (ptrRaf) return;
  ptrRaf = requestAnimationFrame(() => {
    ptrRaf = 0; const ev = ptrEv, hs = ev.target.closest && ev.target.closest('.hero');
    if (hs) { const r = hs.getBoundingClientRect(); hs.style.setProperty('--mx', (ev.clientX - r.left) + 'px'); hs.style.setProperty('--my', (ev.clientY - r.top) + 'px'); }
    const m = ev.target.closest && ev.target.closest('.mag');
    $('.mag', app).forEach(b => { if (b !== m) b.style.transform = ''; });
    if (m) { const r = m.getBoundingClientRect(); m.style.transform = `translate(${((ev.clientX - r.left) / r.width - .5) * 8}px,${((ev.clientY - r.top) / r.height - .5) * 6}px)`; }
  });
});
app.addEventListener('pointerleave', () => $('.mag', app).forEach(b => (b.style.transform = '')));

/* broken images get a visible fallback */
document.addEventListener('error', e => {
  const im = e.target;
  if (im.tagName !== 'IMG' || im.dataset.broken) return;
  im.dataset.broken = 1;
  im.replaceWith(Object.assign(document.createElement('span'), { className: 'blank', textContent: 'Image unavailable: ' + (im.alt || im.getAttribute('src')) }));
}, true);

/* contribution tooltip */
const tip = $('#tip');
function showTip(c) {
  const iso = c.dataset.date, list = counts[iso] || [];
  tip.innerHTML = `<b>${list.length ? list.length : 'No'} ${list.length === 1 ? 'activity' : 'activities'} on ${fmtLong(iso)}</b>${list.length ? `<ul>${list.map(a => `<li>${esc(a.title)}</li>`).join('')}</ul>` : ''}`;
  const r = c.getBoundingClientRect();
  tip.classList.add('on');
  const w = tip.offsetWidth;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  tip.style.top = (r.top - tip.offsetHeight - 8) + 'px';
}
app.addEventListener('mouseover', e => { const c = e.target.closest('#cg .c'); if (c) showTip(c); else tip.classList.remove('on'); });
app.addEventListener('focusin', e => { const c = e.target.closest('#cg .c'); if (c) showTip(c); });
app.addEventListener('focusout', () => tip.classList.remove('on'));
app.addEventListener('click', e => { const c = e.target.closest('#cg button.c'); if (c) { S.act = { q: '', term: '', subject: '', type: '' }; location.hash = 'activities'; } });
addEventListener('scroll', () => tip.classList.remove('on'), { passive: true });

/* ---------- header search ---------- */
const srch = $('#srch'), q = $('#q'), res = $('#sres');
let hits = [], sel = -1;
function search() {
  const s = q.value.trim().toLowerCase();
  if (!s) { srch.classList.remove('open'); q.setAttribute('aria-expanded', 'false'); return; }
  hits = files.map(f => ({ f, m: metaOf(f) })).filter(({ f, m }) => (f.path + ' ' + m.title + ' ' + (f.md || '')).toLowerCase().includes(s)).slice(0, 8);
  sel = hits.length ? 0 : -1;
  res.innerHTML = hits.length ? hits.map(({ f, m }, i) => `<a href="${hrefOf(f)}" role="option" id="sr${i}"${i === sel ? ' class="act" aria-selected="true"' : ''}>${fileIcon(f)}<span><b>${esc(m.title)}</b><small>${esc(f.path)}</small></span></a>`).join('')
    : `<div class="none">No journal entries match “${esc(q.value)}”</div>`;
  srch.classList.add('open'); q.setAttribute('aria-expanded', 'true');
}
function mark() { $$('a', res).forEach((a, i) => { a.classList.toggle('act', i === sel); i === sel ? a.setAttribute('aria-selected', 'true') : a.removeAttribute('aria-selected'); }); q.setAttribute('aria-activedescendant', sel >= 0 ? 'sr' + sel : ''); }
q.addEventListener('input', search);
q.addEventListener('focus', () => q.value && search());
q.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' && hits.length) { sel = (sel + 1) % hits.length; mark(); e.preventDefault(); }
  else if (e.key === 'ArrowUp' && hits.length) { sel = (sel - 1 + hits.length) % hits.length; mark(); e.preventDefault(); }
  else if (e.key === 'Enter' && sel >= 0) { location.hash = hrefOf(hits[sel].f).slice(1); q.value = ''; srch.classList.remove('open'); q.blur(); }
  else if (e.key === 'Escape') { q.value = ''; srch.classList.remove('open'); q.blur(); }
});
res.addEventListener('click', () => { q.value = ''; srch.classList.remove('open'); });
document.addEventListener('click', e => { if (!srch.contains(e.target)) srch.classList.remove('open'); });
document.addEventListener('keydown', e => {
  if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); q.focus(); }
});

/* ---------- theme toggle ---------- */
const root = document.documentElement, hostTheme = root.getAttribute('data-theme');
const THEMES = { auto: ['device-desktop', 'Theme: match device'], light: ['sun', 'Theme: light'], dark: ['moon', 'Theme: dark'] };
let theme = 'auto';
try { theme = localStorage.getItem('pj-theme') || 'auto'; } catch (x) {}
function applyTheme() {
  if (theme === 'auto') { hostTheme ? root.setAttribute('data-theme', hostTheme) : root.removeAttribute('data-theme'); }
  else root.setAttribute('data-theme', theme);
  const b = $('#theme'); b.innerHTML = I(THEMES[theme][0]); b.setAttribute('aria-label', THEMES[theme][1] + '. Click to change.'); b.title = THEMES[theme][1];
}
$('#theme').addEventListener('click', () => {
  theme = theme === 'auto' ? 'light' : theme === 'light' ? 'dark' : 'auto';
  try { localStorage.setItem('pj-theme', theme); } catch (x) {}
  applyTheme();
});
applyTheme();

/* ---------- mobile drawer ---------- */
const drawer = $('#drawer'), scrim = $('#scrim');
function closeDrawer() { drawer.classList.remove('on'); scrim.classList.remove('on'); $('#menuBtn').setAttribute('aria-expanded', 'false'); }
$('#menuBtn').addEventListener('click', () => { drawer.classList.add('on'); scrim.classList.add('on'); $('#menuBtn').setAttribute('aria-expanded', 'true'); $('#dclose').focus(); });
$('#dclose').addEventListener('click', closeDrawer);
scrim.addEventListener('click', closeDrawer);
addEventListener('keydown', e => { if (e.key === 'Escape' && drawer.classList.contains('on')) { closeDrawer(); $('#menuBtn').focus(); } });

/* ---------- lightbox ---------- */
let zoom = 1, list = [], idx = 0, back = null;
const lb = $('#lb'), li = $('#lbImg'), stage = $('#stage');
function fit() { const nw = li.naturalWidth || 1, nh = li.naturalHeight || 1; return Math.min((stage.clientWidth - 24) / nw, (stage.clientHeight - 24) / nh, 1.5); }
function setZ(cx, cy) {
  const f = fit(), w = li.naturalWidth * f * zoom, h = li.naturalHeight * f * zoom;
  const rx = cx == null ? .5 : (stage.scrollLeft + cx) / Math.max(stage.scrollWidth, 1), ry = cy == null ? .5 : (stage.scrollTop + cy) / Math.max(stage.scrollHeight, 1);
  li.style.width = w + 'px'; li.style.height = h + 'px'; lb.classList.toggle('z', zoom > 1); $('#zv').textContent = zoom === 1 ? 'Fit' : Math.round(zoom * 100) + '%';
  stage.scrollLeft = rx * stage.scrollWidth - (cx == null ? stage.clientWidth / 2 : cx); stage.scrollTop = ry * stage.scrollHeight - (cy == null ? stage.clientHeight / 2 : cy);
}
function show() {
  const it = list[idx]; zoom = 1; li.classList.add('ld');
  li.onload = () => { setZ(); li.classList.remove('ld'); };
  li.src = it.src; li.alt = it.cap;
  $('#lbT').textContent = it.cap; $('#lbD').textContent = it.desc || ''; $('#lbTag').textContent = it.tag || ''; $('#lbTag').style.display = it.tag ? '' : 'none';
  const multi = list.length > 1; $('#lbCnt').textContent = multi ? `Image ${idx + 1} of ${list.length}` : '';
  ['#lbP', '#lbN', '#aP', '#aN'].forEach(s => ($(s).style.display = multi ? '' : 'none'));
  if (li.complete && li.naturalWidth) { setZ(); li.classList.remove('ld'); }
}
function openLb(l, i) { list = l; idx = Math.max(0, i); back = document.activeElement; lb.classList.add('on'); document.body.style.overflow = 'hidden'; show(); $('#lbX').focus(); }
function closeLb() { lb.classList.remove('on'); document.body.style.overflow = ''; if (back) back.focus(); }
const step = d => { idx = (idx + d + list.length) % list.length; show(); };
['#lbP', '#aP'].forEach(s => $(s).addEventListener('click', () => step(-1)));
['#lbN', '#aN'].forEach(s => $(s).addEventListener('click', () => step(1)));
$('#zi').addEventListener('click', () => { zoom = Math.min(4, zoom + .5); setZ(); });
$('#zo').addEventListener('click', () => { zoom = Math.max(1, zoom - .5); setZ(); });
$('#zf').addEventListener('click', () => { zoom = 1; setZ(); });
li.addEventListener('click', e => { const r = stage.getBoundingClientRect(); zoom = zoom > 1 ? 1 : 2.5; setZ(e.clientX - r.left, e.clientY - r.top); });
$('#lbX').addEventListener('click', closeLb);
stage.addEventListener('click', e => { if (e.target === stage) closeLb(); });
addEventListener('resize', () => { if (lb.classList.contains('on')) setZ(); });
addEventListener('keydown', e => {
  if (!lb.classList.contains('on')) return;
  if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
  else if (e.key === '+' || e.key === '=') { zoom = Math.min(4, zoom + .5); setZ(); } else if (e.key === '-') { zoom = Math.max(1, zoom - .5); setZ(); }
});
let tx = null;
stage.addEventListener('touchstart', e => { tx = e.touches.length === 1 ? e.touches[0].clientX : null; }, { passive: true });
stage.addEventListener('touchend', e => { if (tx == null || zoom !== 1) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); tx = null; });

route();
})();
