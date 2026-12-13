/* App: router, views and interactions. Reads everything from js/data.js.
   Motion (reveals, tilt, transitions) lives in js/motion.js; the 3D hero in js/hero3d.js. */
(function () {
const PJ = window.PJ || {};
const app = document.getElementById('app');
if (!PJ.data || !PJ.md || !PJ.icon) {
  app.innerHTML = `<div class="ctr pg"><div class="box blank" style="margin:48px 0"><h3>Couldn't load the journal</h3><p>One of the site's script files failed to load. Refresh the page; if it keeps happening, check that the js folder was uploaded with the site.</p></div></div>`;
  return;
}
const D = PJ.data, M = PJ.md, esc = M.esc, I = PJ.icon, B = PJ.brand;
const MO = PJ.motion || { refresh() {}, swap: f => f(), nav() {} };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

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
const isRefl = f => f.kind === 'md' && (metaOf(f).category === 'Reflection' || /## My reflection/.test(f.md));

/* ---------- small components ---------- */
const blank = (ic, h, p, extra = '') => `<div class="blank">${I(ic)}<h3>${h}</h3><p>${p}</p>${extra}</div>`;
const select = (id, label, opts, val) => `<label class="sr" for="${id}">${label}</label><select class="sel" id="${id}"><option value="">${label}: All</option>${opts.map(o => `<option${o === val ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
const uniq = a => [...new Set(a.filter(Boolean))].sort();
const fileIcon = n => n.type === 'dir' ? I('file-directory-fill', 'ico-dir') : n.kind === 'img' ? I('file-media', 'ico-file') : I('file', 'ico-file');
const chips = ts => `<div class="chips">${ts.map((t, i) => `<span class="chip" style="--i:${i}">${esc(t)}</span>`).join('')}</div>`;
const vtName = s => 'shot-' + s.replace(/[^a-z0-9-]/gi, '');

/* Page header: a big title that rises in line by line */
const lines = t => t.split('\n').map((l, i) => `<span class="ln"><span style="--i:${i + 1}">${esc(l)}</span></span>`).join(' ');
const pageHd = (eyebrow, title, intro = '', extra = '', cls = '') =>
  `<header class="ph ${cls}"><div class="ctr"><p class="eyebrow rv" style="--i:0">${eyebrow}</p><h1>${lines(title)}</h1>${intro ? `<p class="lede rv" style="--i:2">${intro}</p>` : ''}${extra}</div></header>`;
const secHd = (n, title, sub = '', more = '') =>
  `<header class="sec-hd" data-rv><span class="idx">${n}</span><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}${more}</header>`;
const moreLink = (href, text) => `<a class="more mag" href="${href}">${text}${I('arrow-up', 'ne')}</a>`;

/* Work card: projects, and the journal on the home page */
function workCard(w, i) {
  return `<div class="wk-w" data-rv style="--i:${i}"><a class="wk tilt" href="${w.href}">
<div class="wk-media"><img src="${w.img}" alt="${esc(w.alt)}" loading="lazy"${w.vt ? ` style="view-transition-name:${w.vt}"` : ''}></div>
<div class="wk-bd"><div class="wk-top"><span class="eyebrow">${esc(w.kind)}</span><span class="wk-go">${I('arrow-up', 'ne')}</span></div>
<h3>${esc(w.name)}</h3><p>${esc(w.desc)}</p>${chips(w.tags)}</div></a></div>`;
}
const projectWork = p => ({ href: '#project--' + p.name, img: p.shot, alt: 'Screenshot of ' + p.name, vt: vtName(p.name), kind: `Project · ${p.status}`, name: p.name, desc: p.desc, tags: p.langs.concat(`${p.commits.length} commits`) });

/* skills, AI tools and commit list: custom Markdown blocks */
function skillsBlock() {
  const card = (s, dup) => `<li class="tc${dup ? ' d" aria-hidden="true' : ''}"><i class="devicon-${s.i} colored" aria-hidden="true"></i><span><b>${esc(s.n)}</b><small>${esc(s.k)}</small></span></li>`;
  const row = (arr, cls, label) => { const h = arr.concat(arr); return `<div class="row ${cls}" role="group" aria-label="${label}"><ul>${h.map((s, k) => card(s, k >= arr.length)).join('')}</ul><ul aria-hidden="true">${h.map(s => card(s)).join('')}</ul></div>`; };
  return `<div class="mq">${row(D.SKILLS.languages, 'lt', 'Languages')}${row(D.SKILLS.tools, 'rt', 'Tools and databases')}</div>
<p class="sub-hd">Learned from the educational tour</p><div class="tour">${D.SKILLS.tour.map((s, i) => `<div class="tour-c" data-rv style="--i:${i}"><span class="ic">${I(s.i)}</span><span>${esc(s.n)}</span></div>`).join('')}</div>`;
}
function aiBlock() {
  return `<div class="ai-grid">${D.AI_TOOLS.map((a, i) => `<div data-rv style="--i:${i}"><div class="box ai tilt ${a.cls}"><div class="t"><span class="lg">${B(a.logo)}</span><div><b>${esc(a.n)}</b><a href="${a.url}" target="_blank" rel="noopener">${esc(a.host)}${I('link-external')}</a></div></div><p>${esc(a.help)}</p></div></div>`).join('')}</div>
<blockquote class="pull" data-rv><p>I use AI as a study partner: to understand, check and improve my own work, not to replace it.</p></blockquote>`;
}
function commitsBlock(p) {
  return `<ol class="commits">${p.commits.slice().reverse().map(([sha, d, m]) => `<li><span class="node"></span><span class="m">${esc(m)}</span><code>${sha}</code></li>`).join('')}</ol>`;
}
const mdOpts = extra => ({
  img: k => ({ src: D.PHOTOS[k] ? D.PHOTOS[k].src : 'photos/' + k }),
  block: n => n === 'skills' ? skillsBlock() : n === 'ai' ? aiBlock() : extra && extra[n] ? extra[n]() : ''
});

/* ---------- activity graph ---------- */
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
      const pos = `style="grid-column:${w + 2};grid-row:${d + 2};--w:${w}"`;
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
  return { total, html: `<div class="cg-stats"><div><b>${D.ACTIVITIES.length}</b><span>Total activities</span></div><div><b>${st.cur} ${st.cur === 1 ? 'day' : 'days'}</b><span>Current streak</span></div><div><b>${st.longest} ${st.longest === 1 ? 'day' : 'days'}</b><span>Longest streak</span></div><div><b>${top ? monthName(top[0]) : '—'}</b><span>Most active month${top ? ` (${top[1]})` : ''}</span></div></div>
<div class="cg"><div class="cg-scroll"><div class="cg-grid" id="cg">${months}${days}${cells}</div></div>
<div class="cg-ft"><span>Each square is one day. Counts come from the activity records in my journal.</span><span class="legend">Less ${legend} More</span></div></div>` };
}

/* ---------- activity timeline ---------- */
const actLink = a => a.project ? '#project--' + a.project : byPath[a.entry] ? hrefOf(byPath[a.entry]) : '#activities';
function timeline(list) {
  if (!list.length) return `<div class="box">${blank('filter', 'No activities match', 'Try a different semester, subject or type, or clear the filters.', '<p style="margin-top:12px"><button type="button" class="btn" data-clear>Clear filters</button></p>')}</div>`;
  const groups = {};
  list.slice().sort((a, b) => b.date.localeCompare(a.date)).forEach(a => (groups[a.date] = groups[a.date] || []).push(a));
  let out = '', month = '';
  Object.keys(groups).sort().reverse().forEach(d => {
    if (monthKey(d) !== month) { month = monthKey(d); out += `<div class="tl-month">${monthName(month)}</div>`; }
    out += `<div class="tl-day" data-rv><div class="tl-date"><b>${parseD(d).getDate()}</b><span>${parseD(d).toLocaleDateString('en-US', { month: 'short', weekday: 'short' })}</span></div><div class="tl-list">${groups[d].map(a => `<a class="act" href="${actLink(a)}"><div><span class="ti">${esc(a.title)}</span><p>${esc(a.desc)}</p><div class="lbls"><span class="lbl">${esc(a.type)}</span><span class="lbl">${esc(a.subject)}</span></div></div><span class="go">${a.project ? 'View project' : 'View entry'}${I('arrow-up', 'ne')}</span></a>`).join('')}</div></div>`;
  });
  return `<div class="tl">${out}</div>`;
}

/* ---------- views ---------- */
const S = { act: { q: '', term: '', subject: '', type: '' }, jr: { q: '', term: '', subject: '', category: '' }, pr: { q: '', lang: '' }, open: new Set(['educational-tour-2026']), view: 'preview' };

/* Home hero. The 3D scene mounts into #hero3d (js/hero3d.js); the SVG is its static fallback. */
const HERO_FALLBACK = '<svg class="hero-fb" viewBox="0 0 200 200" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="M100 30 160.6 65v70L100 170 39.4 135V65Z"/><path d="M100 58 136 121H64Z"/><path d="M100 30v28M160.6 65 136 121M160.6 135 136 121M100 170 136 121M100 170 64 121M39.4 135 64 121M39.4 65 64 121M39.4 65 100 58M160.6 65 100 58" opacity=".55"/></g><ellipse cx="100" cy="100" rx="92" ry="30" fill="none" stroke="currentColor" stroke-width=".8" opacity=".3" transform="rotate(-20 100 100)"/></svg>';
function hero() {
  const P = D.PROFILE, sp = P.name.lastIndexOf(' ');
  return `<section class="hero" aria-labelledby="heroT"><div class="hero-bg" aria-hidden="true"><i></i></div>
<div class="ctr hero-in"><div class="hero-tx">
<p class="eyebrow rv" style="--i:0"><span class="live"></span>BS Information Technology · 3rd year · Holy Cross of Davao College</p>
<h1 id="heroT">${lines(P.name.slice(0, sp) + '\n' + P.name.slice(sp + 1))}</h1>
<p class="lede rv" style="--i:3">${esc(P.bio)}</p>
<div class="cta rv" style="--i:4"><a class="btn btn-lg btn-ink mag" href="#journal">Browse my journal${I('arrow-up', 'ne')}</a><a class="btn btn-lg mag" href="#projects">View projects</a></div>
<ul class="hero-stats rv" style="--i:5"><li><b>${files.length}</b>journal files</li><li><b>${D.ACTIVITIES.length}</b>activities</li><li><b>1</b>certificate</li></ul>
</div><div class="hero-3d" id="hero3d">${HERO_FALLBACK}</div></div>
<a class="cue" href="#overview" data-scroll="about" aria-label="Scroll to About"><span>Scroll</span><i></i></a></section>`;
}

function profileCard() {
  const P = D.PROFILE;
  return `<div class="pcard tilt">
<button type="button" class="pc-av" id="avatarBtn" aria-label="View portrait of ${esc(P.name)}"><img src="${P.avatar}" alt="Portrait of ${esc(P.name)}"></button>
<div class="pc-bd"><div class="pc-nm"><h3>${esc(P.name)}</h3><span class="lbl">${I('check-circle-fill')}${esc(P.status)}</span></div><p class="mute">${esc(P.subtitle)}</p>
<ul class="vcard">${P.details.map(d => `<li>${I(d.icon)}<span>${esc(d.text)}</span></li>`).join('')}</ul>
<p class="sub-hd">Interests</p>${chips(P.interests)}
<div class="pc-ft"><button type="button" class="pc-cert" data-cert aria-label="View certificate of completion"><img src="${D.CERT.src}" alt=""></button><div><b>Certificate of completion</b><a href="#journal--educational-tour-2026-reflection-md">Read my final reflection</a></div></div></div></div>`;
}

function viewOverview() {
  const hm = heatmap();
  const aboutMd = D.ABOUT_MD.split('## Skills and technologies')[0].replace(/^## About me\n+/, '');
  const work = [
    { href: '#journal', img: 'photos/innolab.jpg', alt: 'The tour group at PLDT InnoLab', kind: 'Journal', name: 'Portfolio journal', desc: 'Notes, photos, reflections and certificates from my BSIT academic activities.', tags: [`${files.length} files`, 'Markdown', 'Photos'] },
    ...D.PROJECTS.map(projectWork)
  ];
  const recent = D.ACTIVITIES.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);
  return hero() + `
<section class="sec" id="about"><div class="ctr">${secHd('01', 'About', 'Who I am, what I study and where I want to go.')}
<div class="about-grid"><div data-rv>${profileCard()}</div><div class="md prose" data-rv style="--i:1">${M.render(aboutMd, mdOpts())}</div></div></div></section>
<section class="sec"><div class="ctr">${secHd('02', 'Skills and technologies', 'The languages and tools I work with. Hover a row to pause it.')}<div data-rv>${skillsBlock()}</div></div></section>
<section class="sec"><div class="ctr">${secHd('03', 'AI tools that helped me', 'What each one is good for in my studies.')}${aiBlock()}</div></section>
<section class="sec"><div class="ctr">${secHd('04', 'Selected work', '', moreLink('#projects', 'All projects'))}<div class="work">${work.map(workCard).join('')}</div></div></section>
<section class="sec"><div class="ctr">${secHd('05', 'Activity', `${hm.total} ${hm.total === 1 ? 'activity' : 'activities'} recorded in the last year.`, moreLink('#activities', 'All activities'))}
<div class="box cg-box" data-rv>${hm.html}</div><div class="tl-wrap">${timeline(recent)}</div></div></section>`;
}

function viewActivities() {
  const A = D.ACTIVITIES, f = S.act;
  return pageHd('Activity', 'Activities', 'Every activity in my journal, newest first. Filter by semester, subject or type.') + `<div class="ctr pg">
<div class="filters" data-rv><div class="inp-icon">${I('search')}<label class="sr" for="aq">Search activities</label><input class="inp" id="aq" placeholder="Find an activity…" value="${esc(f.q)}"></div>
${select('aterm', 'Semester', uniq(A.map(a => a.term)), f.term)}${select('asub', 'Subject', uniq(A.map(a => a.subject)), f.subject)}${select('atype', 'Type', uniq(A.map(a => a.type)), f.type)}<span class="count" id="acount"></span></div>
<div id="alist"></div></div>`;
}
function fillActivities() {
  const f = S.act, q = f.q.toLowerCase();
  const list = D.ACTIVITIES.filter(a => (!q || (a.title + ' ' + a.desc).toLowerCase().includes(q)) && (!f.term || a.term === f.term) && (!f.subject || a.subject === f.subject) && (!f.type || a.type === f.type));
  $('#alist').innerHTML = timeline(list);
  $('#acount').textContent = `${list.length} of ${D.ACTIVITIES.length}`;
  MO.refresh($('#alist'));
}

function viewCertificates() {
  const C = D.CERT, f = byPath['certificates/certificate-of-completion.jpg'];
  return pageHd('Achievements', 'Certificates', 'Certificates I have received, with the details of each.') + `<div class="ctr pg"><div data-rv><div class="cert">
<button type="button" class="pv tilt" data-cert aria-label="View certificate"><img src="${C.src}" alt="${esc(C.title)}"></button>
<div class="cert-bd"><p class="eyebrow">${fmtLong(C.date)}</p><h2>${esc(C.title)}</h2><dl><dt>Issued by</dt><dd>${esc(C.issuer)}</dd><dt>Received</dt><dd>${fmtLong(C.date)}</dd><dt>Awarded to</dt><dd>${esc(D.PROFILE.name)}</dd></dl>
<p>${esc(C.desc)}</p><div class="acts"><button type="button" class="btn btn-ink mag" data-cert>${I('screen-full')}View certificate</button><a class="btn mag" href="${hrefOf(f)}">${I('file-media')}Open in journal</a></div></div></div></div></div>`;
}

function viewReflections() {
  const list = files.filter(isRefl).sort((a, b) => (metaOf(a).category === 'Reflection' ? -1 : 0) - (metaOf(b).category === 'Reflection' ? -1 : 0));
  return pageHd('Writing', 'Reflections', 'What each activity taught me, in my own words.') + `<div class="ctr pg refl-list">
${list.map((f, i) => { const m = metaOf(f), whole = m.category === 'Reflection';
    const body = whole ? f.md.replace(/^# .*\n+/, '') : M.section(f.md, 'My reflection');
    return `<article class="refl" data-rv><div class="refl-meta"><span class="idx">${pad(i + 1)}</span><span>${fmt(m.date)}</span><span class="mono">${esc(f.path)}</span></div><div><h2>${esc(m.title)}</h2><div class="md">${M.render(body, mdOpts())}</div><a class="more" href="${hrefOf(f)}">Read the full entry${I('arrow-up', 'ne')}</a></div></article>`; }).join('') || `<div class="box">${blank('pencil', 'No reflections yet', 'Reflections appear here when a journal entry has one.')}</div>`}</div>`;
}

function viewProjects() {
  const f = S.pr;
  return pageHd('Work', 'Projects', 'Things I have built, each with its own case study.') + `<div class="ctr pg"><div class="filters" data-rv><div class="inp-icon">${I('search')}<label class="sr" for="pq">Find a project</label><input class="inp" id="pq" placeholder="Find a project…" value="${esc(f.q)}"></div>${select('plang', 'Language', uniq(D.PROJECTS.flatMap(p => p.langs)), f.lang)}</div><div id="plist"></div></div>`;
}
function fillProjects() {
  const f = S.pr, q = f.q.toLowerCase();
  const list = D.PROJECTS.filter(p => (!q || (p.name + ' ' + p.desc).toLowerCase().includes(q)) && (!f.lang || p.langs.includes(f.lang)));
  $('#plist').innerHTML = list.length ? `<div class="work">${list.map(projectWork).map(workCard).join('')}</div>`
    : `<div class="box">${blank('repo', D.PROJECTS.length ? 'No projects match' : 'No projects yet', D.PROJECTS.length ? 'Try another name or language.' : 'Projects will be listed here once they are added.')}</div>`;
  MO.refresh($('#plist'));
}

function viewProject(name) {
  const p = D.PROJECTS.find(x => x.name === name);
  if (!p) return view404();
  const body = p.md.replace(/^# .*\n+[^\n]*\n+/, '').replace(/^!\[[^\]]*\]\([^)]*\)\n+/m, '');
  const facts = [['Status', p.status], ['Built with', p.langs.join(', ')], ['Commits', String(p.commits.length)], ['Updated', fmt(p.updated)]];
  return `<article class="cs">${pageHd(`<a class="back" href="#projects">${I('arrow-left')}All projects</a>`, p.name, esc(p.desc),
    `<dl class="facts rv" style="--i:3">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`, 'cs-hd')}
<div class="ctr"><figure class="cs-shot"><img src="${p.shot}" alt="Screenshot of ${esc(p.name)}" style="view-transition-name:${vtName(p.name)}"></figure></div>
<div class="ctr pg cs-body"><div class="md prose" data-rv>${M.render(body, mdOpts({ commits: () => commitsBlock(p) }))}</div></div></article>`;
}

/* Journal: file tree + folder listing / file viewer */
function tree(node, lvl, cur) {
  return `<ul${lvl ? '' : ' role="tree" aria-label="Journal files"'}>${node.children.map(c => {
    const open = S.open.has(c.path), active = cur === c.path ? ' aria-current="page"' : '';
    const pd = `style="padding-left:${lvl * 16 + 4}px"`;
    if (c.type === 'dir') return `<li role="treeitem" aria-expanded="${open}"><div class="row"${active} ${pd}><button type="button" class="tw" data-tog="${esc(c.path)}" aria-label="${open ? 'Collapse' : 'Expand'} ${esc(c.name)}">${I('chevron-down')}</button>${fileIcon(c)}<a class="nm" href="${hrefOf(c)}">${esc(c.name)}</a></div>${open ? tree(c, lvl + 1, cur) : ''}</li>`;
    return `<li role="treeitem"><div class="row"${active} ${pd}><span class="sp"></span>${fileIcon(c)}<a class="nm" href="${hrefOf(c)}">${esc(c.name)}</a></div></li>`;
  }).join('')}</ul>`;
}
function crumbs(node) {
  const parts = []; let n = node;
  while (n) { parts.unshift(n); n = n.parent; }
  return `<nav class="crumbs" aria-label="Breadcrumb">${parts.map((p, i) => i === parts.length - 1 ? `<span class="cur" aria-current="page">${esc(p.name)}</span>` : `<a href="${hrefOf(p)}">${esc(p.name)}</a><span class="sep">/</span>`).join('')}</nav>`;
}
const metaRow = (msg, date, created) => `<div class="mrow">${I('history')}<span class="msg">${esc(msg)}</span><span class="when">${created ? `Created <time datetime="${created}">${fmt(created)}</time> · Updated ` : 'Updated '}<time datetime="${date}">${fmt(date)}</time></span></div>`;

function viewJournal(node) {
  for (let p = node.parent; p; p = p.parent) if (p.path) S.open.add(p.path);
  if (node.type === 'dir' && node.path) S.open.add(node.path);
  const body = node.type === 'dir' ? dirView(node) : fileView(node);
  return pageHd('Portfolio journal', 'Journal', 'Notes, photos, reflections and certificates from my BSIT academic activities.', '', 'sm') +
    `<div class="ctr repo pg"><aside class="tree" id="tree" aria-label="Files">${tree(D.JOURNAL, 0, node.path)}</aside><main id="jmain">${body}</main></div>`;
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
  host.innerHTML = `<div class="box">${metaRow(node.msg, node.updated)}<table class="fl"><tbody>${up}${rows || `<tr><td colspan="3">${blank('file-directory-fill', 'This folder is empty', 'Entries will appear here once they are added.')}</td></tr>`}</tbody></table></div>
${readme ? `<section class="box readme"><div class="box-hd">${I('book')}<b>README.md</b></div><div class="bd md">${M.render(readme.md, mdOpts())}</div></section>` : ''}`;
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
    const ls = f.md.split('\n');
    const fm = `<div class="md-table fm"><table><thead><tr><th>Field</th><th>Value</th></tr></thead><tbody>${[['Title', esc(m.title)], ['Created', fmtLong(m.date)], ['Subject', esc(m.subject)], ['Category', esc(m.category)], ['Semester', esc(m.term)]].map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}</tbody></table></div>`;
    inner = `<div class="box-hd fv-hd"><div class="seg" role="group" aria-label="View"><button type="button" data-view="preview" aria-pressed="${S.view === 'preview'}">Preview</button><button type="button" data-view="code" aria-pressed="${S.view === 'code'}">Code</button></div><span class="fv-meta">${ls.length} lines · ${(new Blob([f.md]).size / 1024).toFixed(1)} KB<button type="button" class="btn btn-icon btn-inv" data-copy aria-label="Copy raw content" title="Copy raw content">${I('copy')}</button></span></div>
${S.view === 'code' ? `<div class="code"><table><tbody>${ls.map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="fv-bd md">${fm}${M.render(f.md, mdOpts())}</div>`}`;
  }
  return `<div class="bar">${crumbs(f)}</div><div class="box mbox">${metaRow(f.msg, f.updated, m.date)}</div><div class="box" id="fv">${inner}</div>`;
}

function view404() {
  return pageHd('Error 404', 'Page not found', 'The link may be old, or the entry may have moved.', `<p class="cta rv" style="--i:3"><a class="btn btn-lg btn-ink mag" href="#overview">Back home</a><a class="btn btn-lg mag" href="#journal">Browse the journal</a></p>`) + '<div class="pg"></div>';
}

/* ---------- router ---------- */
const TABS = [
  { id: 'overview', label: 'Home', icon: 'book' },
  { id: 'journal', label: 'Journal', icon: 'repo', n: files.length },
  { id: 'projects', label: 'Projects', icon: 'table', n: D.PROJECTS.length },
  { id: 'activities', label: 'Activities', icon: 'pulse', n: D.ACTIVITIES.length },
  { id: 'certificates', label: 'Certificates', icon: 'trophy', n: 1 },
  { id: 'reflections', label: 'Reflections', icon: 'pencil', n: files.filter(isRefl).length }
];
const tabHtml = () => TABS.map(t => `<li><a href="#${t.id}" data-tab="${t.id}"><span>${I(t.icon)}${t.label}${t.n != null ? `<span class="cnt">${t.n}</span>` : ''}</span></a></li>`).join('');
$('#tabs').innerHTML = tabHtml();
$('#dtabs').innerHTML = tabHtml();

let lastRoute = null, lastTab;
function resolve() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h || h === 'overview') return { h, tab: 'overview', view: viewOverview, title: 'Home' };
  if (h === 'journal' || h.startsWith('journal--')) {
    const node = h === 'journal' ? D.JOURNAL : byId[h.slice(9)];
    return { h, tab: 'journal', view: () => node ? viewJournal(node) : view404(), title: node ? (node.path || 'Journal') : 'Not found' };
  }
  if (h === 'projects') return { h, tab: 'projects', view: viewProjects, title: 'Projects' };
  if (h.startsWith('project--')) return { h, tab: 'projects', view: () => viewProject(h.slice(9)), title: h.slice(9), detail: true };
  if (h === 'activities') return { h, tab: 'activities', view: viewActivities, title: 'Activities' };
  if (h === 'certificates') return { h, tab: 'certificates', view: viewCertificates, title: 'Certificates' };
  if (h === 'reflections') return { h, tab: 'reflections', view: viewReflections, title: 'Reflections' };
  return { h, tab: null, view: view404, title: 'Not found' };
}
function route() {
  const r = resolve();
  // Moving inside the journal only swaps the content; everything else gets a page transition.
  const same = lastRoute !== null && lastTab === r.tab && r.tab === 'journal';
  const first = lastRoute === null;
  const render = () => {
    app.innerHTML = r.view();
    app.dataset.same = same;
    $$('[data-tab]').forEach(a => a.dataset.tab === r.tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    document.title = `${r.title} · ${D.PROFILE.name}`;
    if ($('#alist')) fillActivities();
    if ($('#plist')) fillProjects();
    if ($('#jlist')) fillDir();
    const cgs = $('.cg-scroll'); if (cgs) cgs.scrollLeft = cgs.scrollWidth;
    if (!first && !same) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
    if (PJ.hero) { const h3 = $('#hero3d'); h3 ? PJ.hero.mount(h3, D.ACTIVITIES.length) : PJ.hero.unmount(); }
    MO.refresh(app); MO.nav();
  };
  first || same ? render() : MO.swap(render);
  lastRoute = r.h; lastTab = r.tab;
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
  const sc = e.target.closest('[data-scroll]');
  if (sc) { e.preventDefault(); const el = document.getElementById(sc.dataset.scroll); if (el) el.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' }); return; }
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
  if (t.id === 'avatarBtn') { openLb([{ src: D.PROFILE.avatar, cap: D.PROFILE.name, tag: D.PROFILE.subtitle, desc: D.PROFILE.bio }], 0); return; }
  if (t.classList.contains('md-img')) {
    const box = t.closest('.md'), btns = $$('.md-img', box);
    const list = btns.map(b => D.PHOTOS[b.dataset.key] || { src: b.dataset.src, cap: $('img', b).alt, desc: '' });
    openLb(list, btns.indexOf(t));
  }
});

/* broken images get a visible fallback */
document.addEventListener('error', e => {
  const im = e.target;
  if (im.tagName !== 'IMG' || im.dataset.broken) return;
  im.dataset.broken = 1;
  im.replaceWith(Object.assign(document.createElement('span'), { className: 'blank', textContent: 'Image unavailable: ' + (im.alt || im.getAttribute('src')) }));
}, true);

/* activity graph tooltip */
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

/* ---------- footer ---------- */
$('#toTop').addEventListener('click', () => scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' }));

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
