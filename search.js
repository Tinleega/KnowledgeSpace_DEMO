'use strict';

// Take a fresh snapshot on each open. Keep file contents and image data out of the index.
function searchIndex() {
  return [...db.items, ...db.collections, ...db.workspaces].map(o => {
    const type = o.type || (o.items ? 'collection' : 'workspace');
    const ws = o.ws || o.id;
    const workspace = space(ws).name;
    const title = o.title || o.name;
    const course = o.subject || workspace;
    const author = o.author ? person(o.author).name : '';
    const files = (o.attachments || []).map(f => f.name);
    const details = [
      o.topic, ...(o.tags || []).map(tag => '#' + tag), course, areaById(o.area)?.name,
      ...belongs(o.id).map(c => c.name), o.body, o.description,
      ...(o.attachments || []).map(f => f.url), ...(o.comments || []).map(c => c.body)
    ].filter(Boolean);
    const fields = [title, ...files, author, workspace, types[type], ...details];
    return { o, type, ws, workspace, title, course, author, files, details,
      text: fields.join(' ').normalize().toLowerCase() };
  });
}

function searchMatches(index, { query, ws, type, author, course, days }) {
  const terms = query.split(/\s+/).filter(Boolean);
  const since = new Date();
  since.setHours(0, 0, 0, 0);
  since.setDate(since.getDate() - Number(days) + 1);
  const matches = index.filter(row =>
    (!ws || ws === row.ws) && (!type || row.type === type) &&
    (!author || row.o.author === author) && (!course || row.course === course) &&
    (!days || row.o.created >= since.getTime()) &&
    (query || type || row.type !== 'workspace') &&
    terms.every(term => row.text.includes(term)));

  // Prefer the object itself over records that simply mention it.
  const rank = row => {
    if (!query) return 0;
    const title = row.title.normalize().toLowerCase();
    if (title === query) return 4;
    if (title.includes(query)) return 3;
    if (row.files.some(f => f.toLowerCase().includes(query))) return 2;
    return terms.some(word => title.includes(word)) ? 1 : 0;
  };
  return matches.sort((a,b) => rank(b) - rank(a) || (b.o.created || 0) - (a.o.created || 0));
}

function searchRow({ o, type, title, workspace, author, files, details }, query) {
  const isSpace = type === 'workspace';
  const symbol = isSpace ? subject(o) : type === 'collection' ? folder(o) : itemIcon(o);
  const filename = query && files.find(f => f.toLowerCase().includes(query));
  const subtitle = (isSpace ? ['เวิร์กสเปซ', o.description] :
    [filename || types[type], workspace, author]).filter(Boolean).join(' · ');
  const excerpt = query && ![title, subtitle].some(s => s.toLowerCase().includes(query)) &&
    details.find(s => s.toLowerCase().includes(query));
  const start = excerpt ? Math.max(0, excerpt.toLowerCase().indexOf(query) - 24) : 0;
  const highlight = text => {
    const at = text.toLowerCase().indexOf(query);
    if (!query || at < 0) return esc(text);
    const end = at + query.length;
    return esc(text.slice(0,at)) + '<mark>' + esc(text.slice(at,end)) + '</mark>' + esc(text.slice(end));
  };
  return btn(isSpace ? 'board' : 'search-hit', o.id, `
    ${symbol}
    <span class="grow">
      <strong class="truncate">${highlight(title)}</strong>
      <small class="truncate">${highlight(subtitle)}</small>
      ${excerpt ? `<small class="truncate">${start ? '…' : ''}${highlight(excerpt.slice(start, start + query.length + 88))}</small>` : ''}
    </span>
    ${o.created ? `<time title="${dateText(o.created)}">${age(o.created)}</time>` : ''}
    ${icon('ChevronRight',16)}`, 'search-row');
}

function openSearch(scope = current, initial = '') {
  const index = searchIndex();
  const subjects = [...new Set(index.map(row => row.course))];
  const d = modal('ค้นหา', `
    <div class="dialog-body">
      <div class="search-tools">
        <label class="search-field">${icon('Search',21)}
          <input type="search" aria-label="ค้นหาเนื้อหา" placeholder="ค้นหาชื่อเรื่อง แท็ก ไฟล์ หรือผู้แชร์" value="${esc(initial)}" autocomplete="off" autofocus>
        </label>
        <select name="ws" aria-label="ค้นหาในเวิร์กสเปซ">${wsOptions(scope, 'ทุกเวิร์กสเปซ')}</select>
        <select name="type" aria-label="ประเภทเนื้อหา">${typeOptions('',true)}${opt('workspace','เวิร์กสเปซ')}</select>
        <select name="author" aria-label="ผู้แชร์">${opt('','ผู้แชร์ทุกคน')}${db.users.map(u => opt(u.id,u.name)).join('')}</select>
        <select name="course" aria-label="วิชา">${opt('','ทุกวิชา')}${subjects.map(s => opt(s,s)).join('')}</select>
        <select name="days" aria-label="วันที่เผยแพร่">
          <option value="">ทุกช่วงเวลา</option><option value="1">วันนี้</option>
          <option value="7">7 วันล่าสุด</option><option value="30">30 วันล่าสุด</option>
        </select>
      </div>
      <div class="search-summary">
        <span role="status" aria-live="polite"></span>
        <button type="button" class="text-btn" hidden>ล้างตัวกรอง</button>
      </div>
      <div class="search-results" role="group" aria-label="ผลการค้นหา"></div>
    </div>`, 'search-dialog');

  const input = $('input',d);
  const selects = $$('select',d);
  const clear = $('.search-summary button',d);
  const results = $('.search-results',d);
  function update() {
    const query = input.value.trim().normalize().toLowerCase().replace(/(^|\s)#/g,'$1');
    const criteria = Object.fromEntries(selects.map(s => [s.name,s.value]));
    const rows = searchMatches(index, {query, ...criteria});
    clear.hidden = selects.every(s => !s.value);
    $('[role="status"]',d).textContent = query || !clear.hidden ? `พบ ${rows.length} รายการ` : 'แชร์ล่าสุด';
    results.innerHTML = rows.map(row => searchRow(row,query)).join('') ||
      blank('ไม่พบผลลัพธ์ ลองเปลี่ยนคำค้นหาหรือตัวกรอง','Search');
    results.scrollTop = 0;
  }
  input.oninput = update;
  selects.forEach(s => s.onchange = update);
  clear.onclick = () => {
    selects.forEach(s => s.value = '');
    update();
    input.focus();
  };
  d.addEventListener('keydown', e => {
    if (e.isComposing || e.altKey || e.ctrlKey || e.metaKey) return;
    const first = results.firstElementChild;
    if (!first?.matches('button')) return;
    if (e.target === input) {
      if (e.key === 'Enter') first.click();
      else if (e.key === 'ArrowDown') first.focus();
      else return;
    } else if (results.contains(e.target)) {
      if (e.key === 'ArrowUp') (e.target.previousElementSibling || input).focus();
      else if (e.key === 'ArrowDown') e.target.nextElementSibling?.focus();
      else return;
    } else return;
    e.preventDefault();
  });
  update();
  input.focus();
}

actions.search = () => openSearch();
actions['space-search'] = id => openSearch(id);
