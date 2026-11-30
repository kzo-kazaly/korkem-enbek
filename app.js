{
/* ================= ЖИ ассистент — мұғалім кабинеті ================= */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = {
  get(k, d) { try { const v = localStorage.getItem('sh_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('sh_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};
let IMGS = {}, TESTS = {}, TASKS = {}, IDX = null, TEXT = {}, PLANS = null, grade = ls.get('grade', 6), topic = null, tab = 'kmzh', downloads = null, sIdx = 0;
const LABZ = { museum: 'Қазына', material: 'Материалдар', tools: 'Құралдар', workshop: 'Шеберхана', ornament: 'Өрнек', studio: 'Студия', gallery: 'Көрме' };
const fileSave = { save: async ({ filename, data }) => { const u = URL.createObjectURL(data), a = document.createElement('a'); a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); } };
downloads = fileSave;
(async () => { try { if (typeof claude !== 'undefined') downloads = await claude.use('downloads'); } catch (e) { downloads = fileSave; } })();

/* ---------- Markdown ---------- */
function inline(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<i>$2</i>').replace(/`([^`]+)`/g, '<code>$1</code>'); }
function parseMd(md) {
  const L = md.replace(/\r/g, '').split('\n'), B = []; let i = 0;
  const isRow = l => /^\s*\|.*\|\s*$/.test(l);
  while (i < L.length) {
    const l = L[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if ((m = l.match(/^(#{1,4})\s+(.*)/))) { B.push({ t: 'h', lv: m[1].length, s: m[2].replace(/#+\s*$/, '') }); i++; continue; }
    if (/^\s*(-{3,}|\*{3,})\s*$/.test(l)) { i++; continue; }
    if (isRow(l)) { const rows = []; while (i < L.length && isRow(L[i])) { const cells = L[i].trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim()); if (!cells.every(c => /^:?-{2,}:?$/.test(c))) rows.push(cells); i++; } B.push({ t: 'tbl', rows }); continue; }
    if ((m = l.match(/^\s*([-*•]|\d+[.)])\s+(.*)/))) { const ord = /\d/.test(m[1]); const items = []; while (i < L.length && (m = L[i].match(/^\s*([-*•]|\d+[.)])\s+(.*)/))) { items.push(m[2]); i++; } B.push({ t: ord ? 'ol' : 'ul', items }); continue; }
    const ps = [l]; i++; while (i < L.length && L[i].trim() && !/^(#{1,4}\s|\s*\||\s*([-*•]|\d+[.)])\s)/.test(L[i])) { ps.push(L[i]); i++; }
    B.push({ t: 'p', s: ps.join('\n') });
  }
  return B;
}
function mdHtml(md) {
  return parseMd(md).map(b => {
    if (b.t === 'h') return `<h${Math.min(b.lv + 0, 3)}>${inline(b.s)}</h${Math.min(b.lv + 0, 3)}>`;
    if (b.t === 'p') return `<p>${inline(b.s).replace(/\n/g, '<br>')}</p>`;
    if (b.t === 'ul' || b.t === 'ol') return `<${b.t}>${b.items.map(x => `<li>${inline(x)}</li>`).join('')}</${b.t}>`;
    if (b.t === 'tbl') { const head = b.rows.length > 1 && Math.max(...b.rows.map(r => r.length)) >= 3; const cell = c => inline(c).replace(/&lt;br\s*\/?&gt;/gi, '<br>'); return `<div class="tw"><table>${b.rows.map((r, k) => `<tr>${r.map((c, j) => (k === 0 && head) || (!head && j === 0) ? `<th>${cell(c)}</th>` : `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</table></div>`; }
  }).join('');
}

// Түзетілген HTML → Markdown (Word экспорты мен сақтау үшін)
function htmlToMd(root) {
  const txt = n => n.innerText.replace(/\s*\n\s*/g, ' <br> ').trim();
  const inl = n => { let s = ''; n.childNodes.forEach(c => { if (c.nodeType === 3) s += c.textContent; else if (c.nodeName === 'B' || c.nodeName === 'STRONG') s += '**' + c.textContent + '**'; else if (c.nodeName === 'I' || c.nodeName === 'EM') s += '*' + c.textContent + '*'; else if (c.nodeName === 'BR') s += '\n'; else s += inl(c); }); return s; };
  const out = [];
  root.childNodes.forEach(n => {
    if (n.nodeType === 3) { if (n.textContent.trim()) out.push(n.textContent.trim()); return; }
    const t = n.nodeName;
    if (/^H[1-4]$/.test(t)) out.push('#'.repeat(+t[1]) + ' ' + n.innerText.trim());
    else if (t === 'UL' || t === 'OL') out.push([...n.children].map((li, i) => (t === 'OL' ? (i + 1) + '. ' : '- ') + inl(li).trim()).join('\n'));
    else if (t === 'DIV' && n.querySelector('table') || t === 'TABLE') { const tb = n.querySelector ? (n.nodeName === 'TABLE' ? n : n.querySelector('table')) : n; const rows = [...tb.rows].map(r => '| ' + [...r.cells].map(c => txt(c).replace(/\|/g, '/')).join(' | ') + ' |'); if (rows.length) { const k = tb.rows[0].cells.length; rows.splice(1, 0, '|' + ' --- |'.repeat(k)); } out.push(rows.join('\n')); }
    else if (n.classList && n.classList.contains('think')) { }
    else out.push(inl(n).trim());
  });
  return out.filter(Boolean).join('\n\n');
}

/* ---------- Word (.docx) ---------- */
function xmlEsc(s) { return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); }
function runs(s, base = '') {
  const parts = []; const re = /\*\*(.+?)\*\*|\*([^*\n]+)\*/g; let last = 0, m;
  while ((m = re.exec(s))) { if (m.index > last) parts.push([s.slice(last, m.index), '']); parts.push([m[1] || m[2], m[1] ? '<w:b/>' : '<w:i/>']); last = re.lastIndex; }
  if (last < s.length) parts.push([s.slice(last), '']);
  return parts.map(([t, f]) => t.split(/\n|<br\s*\/?>/i).map((seg, k) => (k ? '<w:r><w:br/></w:r>' : '') + `<w:r><w:rPr>${base}${f}</w:rPr><w:t xml:space="preserve">${xmlEsc(seg)}</w:t></w:r>`).join('')).join('');
}
function para(s, o = {}) { return `<w:p><w:pPr>${o.style ? `<w:pStyle w:val="${o.style}"/>` : ''}${o.num ? `<w:numPr><w:ilvl w:val="0"/><w:numId w:val="${o.num}"/></w:numPr>` : ''}<w:spacing w:after="${o.after ?? 100}"/></w:pPr>${runs(s, o.rpr || '')}</w:p>`; }
function docxBody(md) {
  let x = '';
  parseMd(md).forEach(b => {
    if (b.t === 'h') x += para(b.s, { style: 'Heading' + Math.min(b.lv, 3) });
    else if (b.t === 'p') x += para(b.s);
    else if (b.t === 'ul' || b.t === 'ol') b.items.forEach(it => x += para(it, { num: b.t === 'ul' ? 1 : 2, after: 40 }));
    else if (b.t === 'tbl') {
      const n = Math.max(...b.rows.map(r => r.length)); const w = Math.floor(9600 / n); const head = b.rows.length > 1 && n >= 3;
      x += `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => `<w:${s} w:val="single" w:sz="4" w:color="8FA9A2"/>`).join('')}</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${('<w:gridCol w:w="' + w + '"/>').repeat(n)}</w:tblGrid>` +
        b.rows.map((r, ri) => `<w:tr>${Array.from({ length: n }, (_, ci) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${(head ? ri === 0 : ci === 0) ? '<w:shd w:val="clear" w:color="auto" w:fill="E3EEEA"/>' : ''}</w:tcPr>${para(r[ci] || '', { after: 0, rpr: (head ? ri === 0 : ci === 0) ? '<w:b/>' : '' })}</w:tc>`).join('')}</w:tr>`).join('') + `</w:tbl>` + para('', { after: 60 });
    }
  });
  return x;
}
async function makeDocx(md) {
  const zip = new JSZip();
  zip.file('[Content_Types].xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>`);
  zip.file('_rels/.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`);
  zip.file('word/_rels/document.xml.rels', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`);
  const font = '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>';
  zip.file('word/styles.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr>${font}<w:sz w:val="24"/><w:lang w:val="kk-KZ"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="100" w:line="264" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>` +
    [1, 2, 3].map(l => `<w:style w:type="paragraph" w:styleId="Heading${l}"><w:name w:val="heading ${l}"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="${l === 1 ? 120 : 220}" w:after="100"/><w:outlineLvl w:val="${l - 1}"/></w:pPr><w:rPr><w:b/><w:color w:val="0D4A41"/><w:sz w:val="${[32, 28, 25][l - 1]}"/></w:rPr></w:style>`).join('') + `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`);
  zip.file('word/numbering.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="567" w:hanging="283"/></w:pPr></w:lvl></w:abstractNum><w:abstractNum w:abstractNumId="1"><w:lvl w:ilvl="0"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="%1."/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="567" w:hanging="283"/></w:pPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num><w:num w:numId="2"><w:abstractNumId w:val="1"/></w:num></w:numbering>`);
  zip.file('word/document.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${docxBody(md)}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="850" w:bottom="1000" w:left="1300" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>`);
  return zip.generateAsync({ type: 'blob', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
/* ---------- деректер ---------- */
async function loadIdx() { IDX = await (await fetch('data/topics.json')).json(); PLANS = await (await fetch('data/plans.json')).json(); TASKS = await (await fetch('data/tasks.json')).json(); TESTS = await (await fetch('data/tests.json')).json(); IMGS = await (await fetch('data/images.json')).json();
  try { const bin = atob((await (await fetch('data/imgpack.json')).json()).b64), buf = Uint8Array.from(bin, c => c.charCodeAt(0)).buffer; for (const k in IMGS) IMGS[k].forEach(x => { x.f = URL.createObjectURL(new Blob([buf.slice(x.o, x.o + x.l)], { type: 'image/webp' })); }); } catch (e) { IMGS = {}; } }
async function loadText(g) { if (!TEXT[g]) TEXT[g] = await (await fetch(`data/text-${g}.json`)).json(); return TEXT[g]; }
const topicById = id => { for (const G of IDX.grades) { const t = G.topics.find(x => x.id === id); if (t) return { t, G }; } return null; };

function renderGrades() {
  $('#grades').innerHTML = [5, 6, 7, 8, 9].map(g => `<button class="${g === grade ? 'on' : ''}" data-g="${g}" aria-label="${g}-сынып">${g}</button>`).join('');
  $('#grades').querySelectorAll('button').forEach(b => b.onclick = () => { grade = +b.dataset.g; ls.set('grade', grade); renderGrades(); renderList(); });
}
function renderList() {
  const G = IDX.grades.find(x => x.grade === grade);
  let html = '', sec = null;
  G.topics.forEach(t => {
    if (t.section !== sec) { sec = t.section; html += `<div class="sec">${esc(sec)}</div>`; }
    html += `<button class="tp ${topic && topic.id === t.id ? 'on' : ''}" data-id="${t.id}"><b>§${t.n}</b><span>${esc(t.title)}${t.lab.length ? '<i class="gem" title="3D зертханамен байланысты"></i>' : ''}</span></button>`;
  });
  $('#tlist').innerHTML = html;
  $('#tlist').querySelectorAll('[data-id]').forEach(b => b.onclick = () => pick(b.dataset.id, true));
}
async function pick(id, user, forceTab) {
  const f = topicById(id); if (!f) return; const { t, G } = f;
  grade = G.grade; ls.set('grade', grade);
  const T = await loadText(grade);
  topic = { ...t, grade, book: G.book, text: T[id] || '' }; ls.set('topic', id);
  $('#tKicker').textContent = `${grade}-сынып · ${t.section}`;
  $('#tTitle').textContent = `§${t.n}. ${t.title}`;
  $('#tBook').textContent = `${G.book} · ${t.pages[0]}–${t.pages[1]}-беттер`;
  const lab = t.lab.length ? t.lab : ['studio', 'ornament'];
  $('#tLab').innerHTML = `<span class="note" style="margin:0 6px 0 0">${t.lab.length ? 'Зертханада:' : 'Зертханада (жалпы):'}</span>` + lab.map(z => `<button class="lchip" data-z="${z}">${LABZ[z]}</button>`).join('');
  $('#tLab').querySelectorAll('[data-z]').forEach(b => b.onclick = () => goLab(b.dataset.z));
  $('#labGoSub').textContent = LABZ[lab[0]] + ' бөлімі';
  renderGrades(); renderList(); sIdx = 0; setTab(forceTab || tab, true);
  if (user && innerWidth < 900) $('#tmain').scrollIntoView({ behavior: 'smooth' });
}

/* ---------- ҚМЖ ---------- */
const who = () => ({ name: ls.get('teacher', {}).name || '', school: ls.get('teacher', {}).school || '', date: ls.get('teacher', {}).date || new Date().toLocaleDateString('ru-RU') });
function kmzhMd() {
  const e = ls.get('edits', {})[topic.id]; if (e) return e;
  const w = who();
  return PLANS[topic.id].kmzh.replace('{{АТЫ}}', w.name || '___').replace('{{МЕКТЕП}}', w.school || '___').replace('{{КҮНІ}}', w.date || '___');
}
function showKmzh() {
  $('#out').innerHTML = mdHtml(kmzhMd());
  $('#st').textContent = ls.get('edits', {})[topic.id] ? 'Сіз түзеткен нұсқа ашылды.' : 'Дайын ҚМЖ. Мәтінді тікелей түзетуге болады — өзгерістер сақталады.';
}
let saveT;
$('#out').addEventListener('input', () => { clearTimeout(saveT); saveT = setTimeout(() => { if (tab !== 'kmzh' || !topic) return; const E = ls.get('edits', {}); E[topic.id] = htmlToMd($('#out')); ls.set('edits', E); $('#st').textContent = 'Өзгеріс сақталды.'; $('#bReset').hidden = false; }, 700); });
$('#bReset').onclick = () => { const E = ls.get('edits', {}); delete E[topic.id]; ls.set('edits', E); $('#bReset').hidden = true; showKmzh(); };
['oName', 'oSchool', 'oDate'].forEach(id => { const k = { oName: 'name', oSchool: 'school', oDate: 'date' }[id]; $('#' + id).value = ls.get('teacher', {})[k] || (k === 'date' ? new Date().toLocaleDateString('ru-RU') : ''); $('#' + id).oninput = e => { ls.set('teacher', { ...ls.get('teacher', {}), [k]: e.target.value.trim() }); if (tab === 'kmzh' && topic && !ls.get('edits', {})[topic.id]) showKmzh(); }; });
$('#bCopy').onclick = async () => { try { await navigator.clipboard.writeText($('#out').innerText); $('#st').textContent = 'Көшірілді.'; } catch (e) { const r = document.createRange(); r.selectNodeContents($('#out')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('#st').textContent = 'Мәтін белгіленді — Ctrl+C басыңыз.'; } };
$('#bWord').onclick = async () => {
  const md = htmlToMd($('#out')); if (!md.trim()) return;
  const name = `ҚМЖ ${topic.grade}-сынып §${topic.n}.docx`;
  try { const blob = await makeDocx(md); if (!downloads) { $('#st').textContent = 'Бұл көріністе жүктеу қолжетімсіз. «Көшіру» батырмасын пайдаланыңыз.'; return; } await downloads.save({ filename: name, data: blob }); $('#st').textContent = 'Word файлы жүктелді.'; }
  catch (e) { $('#st').textContent = e && e.code === 'declined' ? 'Жүктеу тоқтатылды.' : 'Жүктеу мүмкін болмады. «Көшіру» батырмасын пайдаланыңыз.'; }
};

/* ---------- Презентация ---------- */
const SL = () => {
  const S = PLANS[topic.id].slides.slice(), I = imgsOf(); if (!I.length) return S;
  const at = Math.max(1, S.findIndex(s => s.k === 'goals') + 1), out = [];
  for (let i = 0; i < Math.min(I.length, 8); i += 4) out.push({ k: 'img', title: 'Көрнекілік материал', imgs: I.slice(i, i + 4), src: `Оқулық, ${[...new Set(I.slice(i, i + 4).map(x => x.p))].join(', ')}-бет` });
  S.splice(at, 0, ...out); return S;
};
function slideHtml(s, i, n) {
  const li = a => `<ul>${(a || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const dots = '<svg class="sg" viewBox="0 0 120 120" aria-hidden="true"><path d="M60 8 L100 40 L60 112 L20 40Z" fill="#c09242" opacity=".9"/><path d="M60 8 L78 40 L60 112 L42 40Z" fill="#eed2a1"/><path d="M20 40H100" stroke="#1d130c" stroke-width="2"/></svg>';
  if (s.k === 'title') return `<div class="sl s-title">${dots}<small>${esc(s.meta || '')}</small><h2>${esc(s.title)}</h2><p>${esc(s.sub || '')}</p></div>`;
  if (s.k === 'end') return `<div class="sl s-title">${dots}<h2>${esc(s.title)}</h2><p>${esc(s.sub || '')}</p></div>`;
  if (s.k === 'img') return `<div class="sl s-img"><header><h3>${esc(s.title)}</h3><i>${i + 1}/${n}</i></header><div class="sgrid g${s.imgs.length}">${s.imgs.map(x => `<img src="${x.f}" alt="">`).join('')}</div><small class="ssrc">${esc(s.src)}</small></div>`;
  const extra = s.k === 'lab' ? `<button class="slbtn" data-lab="${esc(s.zone)}">Зертхананы ашу →</button>` : s.src ? `<small class="ssrc">${esc(s.src)}</small>` : s.sub ? `<small class="ssrc">${esc(s.sub)}</small>` : '';
  return `<div class="sl s-${s.k}"><header><h3>${esc(s.title)}</h3><i>${i + 1}/${n}</i></header>${li(s.items)}${extra}</div>`;
}
function showSlides() {
  const S = SL(); if (sIdx >= S.length) sIdx = S.length - 1; if (sIdx < 0) sIdx = 0;
  $('#stage').innerHTML = slideHtml(S[sIdx], sIdx, S.length);
  $('#thumbs').innerHTML = S.map((s, i) => `<button class="${i === sIdx ? 'on' : ''}" data-i="${i}"><b>${i + 1}</b>${esc(s.title.length > 34 ? s.title.slice(0, 34) + '…' : s.title)}</button>`).join('');
  $('#thumbs').querySelectorAll('[data-i]').forEach(b => b.onclick = () => { sIdx = +b.dataset.i; showSlides(); });
  $('#stage').querySelectorAll('[data-lab]').forEach(b => b.onclick = () => goLab(b.dataset.lab));
  $('#sNum').textContent = `${sIdx + 1} / ${S.length}`;
}
$('#sPrev').onclick = () => { sIdx--; showSlides(); }; $('#sNext').onclick = () => { sIdx++; showSlides(); };
$('#sFull').onclick = () => { $('#stageWrap').classList.toggle('full'); document.body.classList.toggle('nofs', $('#stageWrap').classList.contains('full')); $('#sFull').textContent = $('#stageWrap').classList.contains('full') ? 'Жабу (Esc)' : 'Толық экран'; };
addEventListener('keydown', e => { if (tab !== 'slides' || $('#teacher').classList.contains('hidden')) return; if (/INPUT|TEXTAREA/.test(document.activeElement.tagName) || document.activeElement.isContentEditable) return; if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); sIdx++; showSlides(); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { sIdx--; showSlides(); } if (e.key === 'Escape' && $('#stageWrap').classList.contains('full')) $('#sFull').click(); });
$('#sPptx').onclick = async () => {
  const st = $('#sSt'); try {
    if (!window.PptxGenJS) { st.textContent = 'PowerPoint кітапханасы жүктелмеді.'; return; }
    const S = SL().map(s => ({ ...s })), P = new PptxGenJS();
    for (const s of S) if (s.k === 'img') s.imgs = await Promise.all(s.imgs.map(async x => { const b = await (await fetch(x.f)).blob(); const data = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); return { ...x, data }; }));
     P.layout = 'LAYOUT_WIDE'; P.title = topic.title;
    const BG = '150D08', TX = 'F1E6D4', AC = 'D9A45B', GD = 'F0C98A', MU = 'B9A58A';
    S.forEach((s, i) => {
      const sl = P.addSlide(); sl.background = { color: BG };
      sl.addShape(P.ShapeType.rect, { x: 0, y: 0, w: 0.25, h: 7.5, fill: { color: AC }, line: { color: AC } });
      if (s.k === 'img') {
        sl.addText(s.title, { x: 0.7, y: 0.35, w: 11.2, h: 0.8, fontSize: 30, bold: true, color: 'FFFFFF', fontFace: 'Arial' });
        const n = s.imgs.length, cols = n === 1 ? 1 : 2, rows = Math.ceil(n / cols), cw = 11.9 / cols, ch = 5.3 / rows;
        s.imgs.forEach((x, j) => { const c = j % cols, r = Math.floor(j / cols), sc = Math.min((cw - 0.2) / x.w, (ch - 0.2) / x.h), w = x.w * sc, h = x.h * sc;
          sl.addImage({ data: x.data, x: 0.7 + c * cw + (cw - w) / 2, y: 1.3 + r * ch + (ch - h) / 2, w, h }); });
        sl.addText(s.src || '', { x: 0.7, y: 6.8, w: 9, h: 0.4, fontSize: 12, color: MU, fontFace: 'Arial' });
      } else if (s.k === 'title' || s.k === 'end') {
        sl.addShape(P.ShapeType.diamond, { x: 10.2, y: 1.2, w: 2.4, h: 3.4, fill: { color: AC }, line: { color: 'F0C98A', width: 2 } });
        if (s.meta) sl.addText(s.meta, { x: 0.9, y: 1.2, w: 9, h: 0.5, fontSize: 18, color: GD, fontFace: 'Arial' });
        sl.addText(s.title, { x: 0.9, y: 1.9, w: 9, h: 3, fontSize: s.title.length > 60 ? 32 : 42, bold: true, color: 'FFFFFF', fontFace: 'Arial', valign: 'top', fit: 'shrink' });
        sl.addText(s.sub || '', { x: 0.9, y: 5.3, w: 9, h: 0.8, fontSize: 18, color: MU, fontFace: 'Arial' });
      } else {
        sl.addText(s.title, { x: 0.7, y: 0.4, w: 11.2, h: 0.9, fontSize: 32, bold: true, color: 'FFFFFF', fontFace: 'Arial', fit: 'shrink' });
        sl.addShape(P.ShapeType.line, { x: 0.7, y: 1.35, w: 2, h: 0, line: { color: GD, width: 3 } });
        const n = (s.items || []).length, fs = n > 4 ? 20 : n > 2 ? 24 : 28;
        sl.addText((s.items || []).map(t => ({ text: t, options: { bullet: { code: '25C6' }, breakLine: true, paraSpaceAfter: 14 } })), { x: 0.7, y: 1.7, w: 11.9, h: 4.8, fontSize: fs, color: TX, fontFace: 'Arial', valign: 'top', fit: 'shrink' });
        const foot = s.src || s.sub || (s.k === 'lab' ? 'Сайттағы «Зергер зертханасы» бөлімін ашыңыз' : ''); if (foot) sl.addText(foot, { x: 0.7, y: 6.8, w: 9, h: 0.4, fontSize: 12, color: MU, fontFace: 'Arial' });
        sl.addText(`${i + 1} / ${S.length}`, { x: 11.3, y: 6.8, w: 1.6, h: 0.4, fontSize: 12, color: MU, align: 'right', fontFace: 'Arial' });
      }
    });
    const blob = await P.write({ outputType: 'blob' });
    if (!downloads) { st.textContent = 'Бұл көріністе жүктеу қолжетімсіз.'; return; }
    await downloads.save({ filename: `Презентация ${topic.grade}-сынып §${topic.n}.pptx`, data: blob }); st.textContent = 'PowerPoint файлы жүктелді.';
  } catch (e) { st.textContent = e && e.code === 'declined' ? 'Жүктеу тоқтатылды.' : 'Жүктеу мүмкін болмады.'; }
};

/* ---------- Тапсырмалар ---------- */
const tkOf = () => TASKS[topic.id] || [];
function lightbox(src) { const d = document.createElement('div'); d.className = 'lbx'; d.innerHTML = `<img src="${src}" alt="">`; d.onclick = () => d.remove(); document.body.appendChild(d); }
const imgsOf = () => IMGS[topic.id] || [];
function showTasks() {
  const L = tkOf(), I = imgsOf(), T = L.filter(x => !x.q), Q = L.filter(x => x.q);
  const pages = [...new Set([...L.map(x => x.p), ...I.map(x => x.p)])].filter(Boolean).sort((a, b) => a - b);
  let nt = 0, nq = 0, html = '';
  pages.forEach(p => {
    const im = I.filter(x => x.p === p), ts = L.filter(x => x.p === p);
    html += `<h3>${p}-бет</h3>`;
    if (im.length) html += '<div class="tkimgs">' + im.map(x => `<button class="tkimg" data-src="${x.f}" aria-label="Суретті үлкейту"><img loading="lazy" src="${x.f}" alt="Оқулық суреті, ${p}-бет"></button>`).join('') + '</div>';
    ts.forEach(x => { html += `<div class="tk"><b>${x.q ? 'С' + (++nq) : ++nt}</b><div>${esc(x.t)}</div><span class="p">${x.q ? 'сұрақ' : 'тапсырма'}</span></div>`; });
  });
  $('#tkList').innerHTML = html || '<p class="note">Бұл тақырыпта оқулық тапсырмалары танылмады. «Оқулық мәтіні» қойындысын қараңыз.</p>';
  $('#tkList').querySelectorAll('.tkimg').forEach(b => b.onclick = () => lightbox(b.dataset.src));
  $('#tkSt').textContent = `Оқулықтан: ${T.length} тапсырма, ${Q.length} сұрақ, ${I.length} сурет (${topic.book}).`;
}
function tkMd() {
  const L = tkOf(), T = L.filter(x => !x.q), Q = L.filter(x => x.q), w = who();
  const sec = (n, a) => a.length ? `## ${n}\n` + a.map((x, i) => `${i + 1}. ${x.t} (${x.p}-бет)`).join('\n') + '\n\n' : '';
  return `# Жұмыс парағы\n${topic.grade}-сынып · §${topic.n}. ${topic.title}\n\nОқушының аты-жөні: ______________________  Күні: ____________\n\n` + sec('Тапсырмалар', T) + sec('Сұрақтар', Q) + `Бағалау: ______ / ______\n`;
}
$('#tkCopy').onclick = async () => { try { await navigator.clipboard.writeText(tkMd().replace(/^#+ /gm, '')); $('#tkSt').textContent = 'Көшірілді.'; } catch (e) { $('#tkSt').textContent = 'Көшіру мүмкін болмады.'; } };
$('#tkWord').onclick = async () => {
  try { const blob = await makeDocx(tkMd()); if (!downloads) { $('#tkSt').textContent = 'Бұл көріністе жүктеу қолжетімсіз.'; return; } await downloads.save({ filename: `Жұмыс парағы ${topic.grade}-сынып §${topic.n}.docx`, data: blob }); $('#tkSt').textContent = 'Word файлы жүктелді.'; }
  catch (e) { $('#tkSt').textContent = e && e.code === 'declined' ? 'Жүктеу тоқтатылды.' : 'Жүктеу мүмкін болмады.'; }
};

/* ---------- Тест ---------- */
let tq = [], tqi = 0, tqScore = 0, tqWrong = [];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function tsInit() {
  const L = TESTS[topic.id] || [];
  tq = L.map(q => { if (q.o.length === 2) return { ...q }; const idx = shuf(q.o.map((_, i) => i)); return { ...q, o: idx.map(i => q.o[i]), a: idx.indexOf(q.a) }; });
  tqi = 0; tqScore = 0; tqWrong = [];
  const O = (TASKS[topic.id] || []).filter(x => x.q);
  $('#tsOpen').innerHTML = O.length ? '<h3>Ашық сұрақтар (жазбаша немесе ауызша)</h3>' + O.map((x, i) => `<div class="tk"><b>${i + 1}</b><div>${esc(x.t)}</div><span class="p">${x.p}-бет</span></div>`).join('') : '';
  tsShow();
}
function tsShow() {
  const box = $('#tsBox'); $('#tsSt').textContent = tq.length ? `${tq.length} сұрақ · оқулық мәтіні бойынша` : '';
  if (!tq.length) { box.innerHTML = '<p class="note">Бұл тақырыпқа тест жасалмады.</p>'; return; }
  if (tqi >= tq.length) {
    const pct = Math.round(tqScore / tq.length * 100);
    box.innerHTML = `<div class="tscore"><b>${tqScore} / ${tq.length}</b>${pct >= 80 ? 'Өте жақсы!' : pct >= 50 ? 'Жақсы, қайталап көріңіз.' : 'Тақырыпты қайта оқып шығыңыз.'}</div>` + (tqWrong.length ? '<h3 style="font-size:16px;margin:10px 0">Қателер</h3>' + tqWrong.map(q => `<div class="twrong">${esc(q.q)}<br><i>Дұрыс жауап: ${esc(q.o[q.a])}</i></div>`).join('') : '') + '<button class="btn" id="tsAgain" style="margin-top:14px">Қайта өту</button>';
    $('#tsAgain').onclick = tsInit; return;
  }
  const q = tq[tqi];
  box.innerHTML = `<div class="tcount">${tqi + 1} / ${tq.length}</div><div class="tbar"><i style="width:${tqi / tq.length * 100}%"></i></div><p class="tq">${esc(q.q)}</p>` + q.o.map((o, i) => `<button class="topt" data-i="${i}">${esc(o)}</button>`).join('') + '<div id="tsNext"></div>';
  box.querySelectorAll('.topt').forEach(b => b.onclick = () => {
    const i = +b.dataset.i; box.querySelectorAll('.topt').forEach((x, k) => { x.disabled = true; if (k === q.a) x.classList.add('right'); });
    if (i === q.a) tqScore++; else { b.classList.add('wrong'); tqWrong.push(q); }
    $('#tsNext').innerHTML = `<button class="btn" id="tsN" style="margin-top:12px">${tqi + 1 < tq.length ? 'Келесі →' : 'Нәтиже'}</button>` + (q.p ? `<div class="tnote">Оқулық, ${q.p}-бет</div>` : '');
    $('#tsN').onclick = () => { tqi++; tsShow(); };
  });
}
$('#tsStart').onclick = tsInit;
function testMd() {
  const L = TESTS[topic.id] || [], O = (TASKS[topic.id] || []).filter(x => x.q), K = 'АБВГ';
  let m = `# Тест\n${topic.grade}-сынып · §${topic.n}. ${topic.title}\n\nОқушының аты-жөні: ______________________  Күні: ____________\n\n## Сұрақтар\n`;
  L.forEach((q, i) => { m += `${i + 1}. ${q.q}\n`; q.o.forEach((o, k) => { m += `- ${q.o.length === 2 ? '' : K[k] + ') '}${o}\n`; }); });
  if (O.length) { m += '\n## Ашық сұрақтар\n' + O.map((x, i) => `${i + 1}. ${x.t}`).join('\n') + '\n'; }
  m += '\n## Кілт (мұғалімге)\n' + L.map((q, i) => `${i + 1}. ${q.o.length === 2 ? q.o[q.a] : K[q.a] + ') ' + q.o[q.a]}`).join('\n') + '\n';
  return m;
}
$('#tsWord').onclick = async () => {
  try { const blob = await makeDocx(testMd()); if (!downloads) { $('#tsSt').textContent = 'Жүктеу қолжетімсіз.'; return; } await downloads.save({ filename: `Тест ${topic.grade}-сынып §${topic.n}.docx`, data: blob }); $('#tsSt').textContent = 'Word файлы жүктелді.'; }
  catch (e) { $('#tsSt').textContent = e && e.code === 'declined' ? 'Жүктеу тоқтатылды.' : 'Жүктеу мүмкін болмады.'; }
};

/* ---------- Оқулық мәтіні және қойындылар ---------- */
function showBook(hl) {
  const el = $('#bookText'); const raw = topic.text || '';
  el.textContent = raw; if (hl) { const f = fold(raw); }
}
function setTab(t, silent) {
  tab = t; ls.set('tab', t);
  document.querySelectorAll('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  $('#pKmzh').classList.toggle('hidden', t !== 'kmzh'); $('#pSlides').classList.toggle('hidden', t !== 'slides'); $('#pBook').classList.toggle('hidden', t !== 'book'); $('#pTasks').classList.toggle('hidden', t !== 'tasks'); $('#pTest').classList.toggle('hidden', t !== 'test');
  if (t === 'kmzh') { showKmzh(); $('#bReset').hidden = !ls.get('edits', {})[topic.id]; } if (t === 'slides') showSlides(); if (t === 'tasks') showTasks(); if (t === 'test') tsInit(); if (t === 'book') $('#bookText').textContent = topic.text;
}
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => topic && setTab(b.dataset.t));

/* ---------- Іздеу ---------- */
const FOLD = { 'ә': 'а', 'ғ': 'г', 'қ': 'к', 'ң': 'н', 'ө': 'о', 'ұ': 'у', 'ү': 'у', 'һ': 'х', 'і': 'и', 'ё': 'е', 'ӛ': 'о', 'ы': 'и' };
const fold = s => String(s).toLowerCase().replace(/[әғқңөұүһіёӛы]/g, c => FOLD[c]);
let SIDX = null, sBuilding = null;
async function buildSearch() {
  if (SIDX) return SIDX; if (sBuilding) return sBuilding;
  sBuilding = (async () => {
    const rows = [];
    for (const G of IDX.grades) { const T = await loadText(G.grade); for (const t of G.topics) { const text = (T[t.id] || '').replace(/\[\d+-бет\]/g, ' ').replace(/\s+/g, ' '); rows.push({ id: t.id, grade: G.grade, n: t.n, title: t.title, sec: t.section, text, ft: fold(t.title), fx: fold(text), lab: t.lab }); } }
    return (SIDX = rows);
  })(); return sBuilding;
}
function snippet(r, words) {
  const low = r.fx; let pos = -1; for (const w of words) { const p = low.indexOf(w); if (p >= 0 && (pos < 0 || p < pos)) pos = p; }
  if (pos < 0) return ''; const a = Math.max(0, pos - 60), b = Math.min(r.text.length, pos + 120);
  let s = r.text.slice(a, b); if (a > 0) s = '…' + s.slice(s.indexOf(' ') + 1); if (b < r.text.length) s = s.slice(0, s.lastIndexOf(' ')) + '…'; return s;
}
function hiHtml(s, words) {
  const f = fold(s); const marks = new Array(s.length).fill(false);
  words.forEach(w => { let p = 0; while ((p = f.indexOf(w, p)) >= 0) { for (let k = p; k < p + w.length; k++) marks[k] = true; p += w.length; } });
  let out = '', open = false; for (let i = 0; i < s.length; i++) { if (marks[i] && !open) { out += '<mark>'; open = true; } if (!marks[i] && open) { out += '</mark>'; open = false; } out += esc(s[i]); } if (open) out += '</mark>'; return out;
}
let sTimer;
async function doSearch() {
  const q = $('#gq').value.trim(), box = $('#sres'); if (q.length < 2) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden'); box.innerHTML = '<div class="sr-empty">Іздеп жатыр…</div>';
  const R = await buildSearch(); const words = fold(q).split(/\s+/).filter(w => w.length >= 2);
  const scored = [];
  for (const r of R) {
    let sc = 0, ok = true;
    for (const w of words) { const inT = r.ft.includes(w); let c = 0, p = 0; while ((p = r.fx.indexOf(w, p)) >= 0 && c < 30) { c++; p += w.length; } if (!inT && !c) { ok = false; break; } sc += (inT ? 20 : 0) + c; }
    if (ok) scored.push([sc, r]);
  }
  scored.sort((a, b) => b[0] - a[0]);
  const top = scored.slice(0, 25);
  box.innerHTML = top.length ? `<div class="sr-h">${scored.length} тақырып табылды</div>` + top.map(([sc, r], i) => `<button class="sr" data-id="${r.id}"><b>${r.grade}-сынып · §${r.n}</b><span class="sr-t">${hiHtml(r.title, words)}</span><span class="sr-s">${hiHtml(snippet(r, words), words)}</span></button>`).join('') : '<div class="sr-empty">Ештеңе табылмады. Басқа сөзбен көріңіз (мысалы: зергер, мозаика, сым, жарықтандыру).</div>';
  box.querySelectorAll('[data-id]').forEach(b => b.onclick = async () => { box.classList.add('hidden'); location.hash = 'teacher'; await pick(b.dataset.id, true, tab); });
}
$('#gq').addEventListener('input', () => { clearTimeout(sTimer); sTimer = setTimeout(doSearch, 200); });
$('#gq').addEventListener('focus', () => { buildSearch(); if ($('#gq').value.trim().length >= 2) doSearch(); });
$('#gq').addEventListener('keydown', e => { if (e.key === 'Escape') { $('#sres').classList.add('hidden'); $('#gq').blur(); } });
document.addEventListener('click', e => { if (!e.target.closest('.search-wrap')) $('#sres').classList.add('hidden'); });
addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !document.activeElement.isContentEditable) { e.preventDefault(); $('#gq').focus(); } });

/* ---------- Навигация және зертхана ---------- */
let lab = null, labLoading = null;
const ZI = {
  museum: '<path d="M12 3 20 8H4Z M5 10h14v8H5Z M3 20h18" fill="none" stroke="currentColor" stroke-width="2"/>',
  material: '<path d="M4 15l4-6h8l4 6-8 5Z" fill="none" stroke="currentColor" stroke-width="2"/>',
  tools: '<path d="M4 20l9-9M14 4l6 6-3 3-6-6Z" fill="none" stroke="currentColor" stroke-width="2"/>',
  workshop: '<path d="M3 18h18M6 18v-4h12v4M9 14V9h6v5M12 9V4" fill="none" stroke="currentColor" stroke-width="2"/>',
  ornament: '<path d="M12 20V11M12 11c-5 0-6-7-2-7 3 0 2 4 0 3M12 11c5 0 6-7 2-7-3 0-2 4 0 3" fill="none" stroke="currentColor" stroke-width="2"/>',
  studio: '<circle cx="12" cy="13" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 5l3-3 3 3" fill="none" stroke="currentColor" stroke-width="2"/>',
  gallery: '<rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M6 16l4-5 3 3 2-2 3 4" fill="none" stroke="currentColor" stroke-width="2"/>',
};
let labZone = 'museum';
function renderZones() { $('#zones').innerHTML = Object.entries(LABZ).map(([k, v]) => `<button class="${k === labZone ? 'on' : ''}" data-z="${k}"><svg viewBox="0 0 24 24">${ZI[k]}</svg>${v}</button>`).join(''); $('#zones').querySelectorAll('[data-z]').forEach(b => b.onclick = () => { labZone = b.dataset.z; renderZones(); lab && lab.open(labZone); }); }
function onProgress(p, lv) { $('#xpLv').textContent = lv.name; $('#xpN').textContent = p.xp + ' ұпай'; const pct = lv.next ? (p.xp - lv.from) / (lv.next[0] - lv.from) * 100 : 100; $('#xpBar').style.width = Math.min(100, pct) + '%'; $('#xpWho').textContent = p.name ? '👤 ' + p.name : '👤'; }
async function ensureLab() {
  if (lab) return lab; if (labLoading) return labLoading;
  labLoading = (async () => {
    try { const m = await import('./lab.js'); lab = m.createLab($('#labRoot'), { onProgress, onZone: z => { labZone = z; renderZones(); } }); onProgress(lab.progress(), lab.progress().level); return lab; }
    catch (e) { console.error(e); $('#labRoot').innerHTML = '<div class="fallback">3D зертхана жүктелмеді. Браузер WebGL-ді қолдайтынын тексеріп, бетті қайта ашыңыз.</div>'; return null; }
  })();
  return labLoading;
}
function goLab(z) { labZone = z || (topic && topic.lab[0]) || 'museum'; location.hash = 'lab'; }
$('#labGo').onclick = () => goLab();
function renderHome() {
  $('#hfN').textContent = IDX.grades.reduce((n, G) => n + G.topics.length, 0);
  $('#hGrades').innerHTML = IDX.grades.map(G => `<a class="hg" href="#teacher" data-g="${G.grade}" style="text-decoration:none"><b>${G.grade}</b><span>сынып · ${G.topics.length} тақырып</span></a>`).join('');
  $('#hGrades').querySelectorAll('[data-g]').forEach(b => b.onclick = () => { grade = +b.dataset.g; ls.set('grade', grade); renderGrades(); renderList(); const G = IDX.grades.find(x => x.grade === grade); pick(G.topics[0].id); });
}
async function route() {
  const hs = location.hash.replace('#', ''), isLab = hs === 'lab', isT = hs === 'teacher';
  $('#home').classList.toggle('hidden', isLab || isT);
  $('#teacher').classList.toggle('hidden', !isT); $('#labsec').classList.toggle('hidden', !isLab);
  $('#navH').classList.toggle('on', !isLab && !isT); $('#navT').classList.toggle('on', isT); $('#navL').classList.toggle('on', isLab);
  window.scrollTo(0, 0);
  if (isLab) { renderZones(); const L = await ensureLab(); if (L) { L.pause(false); L.setContext(topic ? { title: (topic.n === '+' ? '' : '§' + topic.n + '. ') + topic.title, grade: topic.grade } : null); L.open(labZone); } }
  else if (lab) lab.pause(true);
}
addEventListener('hashchange', route);
$('#xpWho').onclick = () => { $('#whoName').value = lab ? lab.progress().name || '' : ''; $('#dlgWho').showModal(); };
$('#whoOk').onclick = () => { lab && lab.setName($('#whoName').value.trim()); lab && onProgress(lab.progress(), lab.progress().level); $('#dlgWho').close(); };
$('#whoReset').onclick = () => { lab && lab.resetProgress(); $('#dlgWho').close(); };

/* ---------- іске қосу ---------- */
(async () => {
  route();
  try { await loadIdx(); } catch (e) { $('#tlist').innerHTML = '<p class="note">Деректер жүктелмеді. Бетті жаңартыңыз.</p>'; return; }
  tab = ls.get('tab', 'kmzh'); renderGrades();
  const last = ls.get('topic', null);
  await pick(last && topicById(last) ? last : '6-12');
  renderHome(); route();
})();
window.__t = { mdHtml, htmlToMd, makeDocx };
}
