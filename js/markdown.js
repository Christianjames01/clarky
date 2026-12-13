/* Minimal GitHub-flavoured Markdown renderer for journal entries.
   Supports headings, paragraphs, lists, tables, blockquotes, images, links,
   bold, italics, inline code, rules, and :::name custom blocks.
   All text is escaped before formatting. */
(function () {
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const slug = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, '').replace(/[^a-z0-9 -]/g, '').trim().replace(/\s+/g, '-');

function inline(s) {
  s = esc(s);
  s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => {
    const ext = /^https?:/.test(u);
    return `<a href="${u}"${ext ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`;
  });
  return s;
}

/* opts.img(src) maps an image path to a real URL and photo record;
   opts.block(name) returns HTML for :::name blocks. */
function render(src, opts = {}) {
  const lines = src.replace(/\r/g, '').split('\n');
  let out = '', i = 0;
  const para = [];
  const flush = () => { if (para.length) { out += `<p>${inline(para.join(' '))}</p>`; para.length = 0; } };
  while (i < lines.length) {
    const ln = lines[i];
    let m;
    if (!ln.trim()) { flush(); i++; continue; }
    if ((m = ln.match(/^:::(\w+)/))) { flush(); out += opts.block ? opts.block(m[1]) : ''; i++; continue; }
    if ((m = ln.match(/^(#{1,4})\s+(.*)$/))) {
      flush();
      const lv = m[1].length, id = slug(m[2]);
      out += `<h${lv} id="${id}">${inline(m[2])}</h${lv}>`; i++; continue;
    }
    if (/^---+$/.test(ln.trim())) { flush(); out += '<hr>'; i++; continue; }
    if ((m = ln.match(/^!\[([^\]]*)\]\(([^)\s]+)\)\s*$/))) {
      flush();
      const r = opts.img ? opts.img(m[2]) : { src: m[2] };
      out += `<p><button type="button" class="md-img" data-src="${esc(r.src)}" data-key="${esc(m[2])}" aria-label="View image: ${esc(m[1])}"><img src="${esc(r.src)}" alt="${esc(m[1])}" loading="lazy"></button></p>`;
      i++; continue;
    }
    if (ln.startsWith('>')) {
      flush(); const q = [];
      while (i < lines.length && lines[i].startsWith('>')) q.push(lines[i++].replace(/^>\s?/, ''));
      out += `<blockquote><p>${inline(q.join(' '))}</p></blockquote>`; continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(ln)) {
      flush();
      const ordered = /^\s*\d+\./.test(ln), tag = ordered ? 'ol' : 'ul', items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) items.push(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ''));
      out += `<${tag}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${tag}>`; continue;
    }
    if (ln.trim().startsWith('|')) {
      flush(); const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) rows.push(lines[i++]);
      const cells = r => r.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const head = cells(rows[0]), body = rows.slice(2).map(cells);
      const blankHead = head.every(c => !c);
      out += `<div class="md-table"><table>${blankHead ? '' : `<thead><tr>${head.map(c => `<th>${inline(c)}</th>`).join('')}</tr></thead>`}<tbody>${body.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      continue;
    }
    para.push(ln.trim()); i++;
  }
  flush();
  return out;
}

/* Pull the first paragraph under a heading, for excerpts. */
function section(src, heading) {
  const re = new RegExp('^##\\s+' + heading + '\\s*$', 'm');
  const m = src.match(re);
  if (!m) return '';
  const rest = src.slice(m.index + m[0].length).trim();
  return rest.split(/\n\s*\n/)[0].replace(/^>\s?/gm, '').trim();
}

window.PJ = window.PJ || {};
window.PJ.md = { render, inline, esc, section, slug };
})();
