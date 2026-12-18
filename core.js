'use strict';

// Classic deferred scripts also work when the app is opened using file://.
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[c]);
const uid = () => 'id-' + Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const today = () => new Date().toLocaleDateString('th-TH', {dateStyle:'full'});
const dateText = t => new Date(t).toLocaleDateString('th-TH', {day:'numeric',month:'short',year:'numeric'});
function age(t) {
  const minutes = Math.floor((Date.now() - t) / 60000);
  if (minutes < 1) return 'เมื่อสักครู่';
  if (minutes < 60) return `${minutes} นาทีที่แล้ว`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} ชั่วโมงที่แล้ว`;
  if (minutes < 10080) return `${Math.floor(minutes / 1440)} วันที่แล้ว`;
  return dateText(t);
}
const storageKey = 'knowledge-space.demo.1';
let db;
try { db = JSON.parse(localStorage.getItem(storageKey)); } catch {}
db ||= createDemoData();

const person = id => db.users.find(u => u.id === id);
const space = id => db.workspaces.find(w => w.id === id);
const item = id => db.items.find(o => o.id === id);
const group = id => db.collections.find(c => c.id === id);
const entity = id => item(id) || group(id) || db.stickers.find(s=>s.id===id);
const inSpace = id => o => o.ws === id;
const latest = (a,b) => b.created - a.created;
const belongs = id => db.collections.filter(c => c.items.includes(id));
const remember = (list,id) => [id,...list.filter(i => i !== id)];
let current = '', page = '', profileId = '', canvas = null, selection = null;
let filters = {}, menu = null, toastTimer, saveTimer, storageWarning = false;
const actions = {};
const themes = {
  calculus:['SquareFunction','#306ff6','#e7f0ff'],
  programming:['CodeXml','#8553e8','#f1eaff'],
  physics:['Atom','#059f87','#dbf8f0'],
  circuits:['Zap','#e68522','#fff0db'],
  math:['Sigma','#de508c','#ffe7f2']
};
const types = {post:'โพสต์',note:'โน้ต',image:'รูปภาพ',resource:'ไฟล์และลิงก์',collection:'คอลเลกชัน'};
const layouts = {vertical:['Rows3','แนวตั้ง'],horizontal:['Columns3','แนวนอน'],stack:['Layers','ซ้อนกัน']};
const reactions = {like:['ThumbsUp','ถูกใจ'],helpful:['Lightbulb','มีประโยชน์'],interesting:['Sparkles','น่าสนใจ'],thanks:['Heart','ขอบคุณ']};
const noteColors = {yellow:'#fff2b5',green:'#ccf6dc',blue:'#d8eaff',purple:'#e9dfff',pink:'#ffdee6'};
const labels = {yellow:'เหลือง',green:'เขียว',blue:'ฟ้า',purple:'ม่วง',pink:'ชมพู'};
const colorChoices = ['#376cf1','#9257df','#16a88e','#df802d','#dc518f'];

function toast(text, error=false) {
  if(storageWarning&&!error)return;
  const el = $('#toast');
  const host = $$('dialog[open]').at(-1) || document.body;
  host.append(el);
  el.textContent = text;
  el.className = error ? 'visible warning' : 'visible';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.className='', error ? 5500 : 2400);
}
function save() {
  clearTimeout(saveTimer);
  saveTimer=null;
  try {
    localStorage.setItem(storageKey, JSON.stringify(db));
    if(storageWarning)$('#toast').className='';
    storageWarning=false;
    return true;
  } catch {
    storageWarning=true;
    toast('พื้นที่จัดเก็บไม่พอหรือถูกปิดอยู่ การเปลี่ยนแปลงล่าสุดจะอยู่ในหน้านี้ชั่วคราว',true);
    return false;
  }
}
function queueSave() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(save, 240);
}
window.addEventListener('pagehide',()=>{if(saveTimer)save()});
function icon(name, size=19, filled=false) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name]}</svg>`;
}
function btn(action,id,content,cls='',title='',attrs='') {
  return `<button type="button" class="${cls}" data-act="${action}" data-value="${esc(id)}" ${title?`title="${esc(title)}" aria-label="${esc(title)}"`:''} ${attrs}>${content}</button>`;
}
const ib = (action,id,i,title,cls='',size=19) => btn(action,id,icon(i,size),'square '+cls,title);
const opt = (value,text,selected) => `<option value="${esc(value)}" ${selected===value?'selected':''}>${esc(text)}</option>`;
const wsOptions = (id,all='') => (all ? opt('',all,id) : '') + db.workspaces.map(w=>opt(w.id,w.name,id)).join('');
const typeOptions = (id,withGroups=false) => opt('','ทุกประเภท',id) + Object.entries(types).filter(([t])=>withGroups || t!=='collection').map(([t,label])=>opt(t,label,id)).join('');
const blank = (text,ic='FolderOpen') => `<div class="empty">${icon(ic,32)}${esc(text)}</div>`;
function avatar(id,size=30) {
  return `<span class="avatar ${id}" aria-hidden="true" style="--size:${size}px"></span>`;
}
function byline(id,size=26,full=true) {
  const name = person(id).name;
  return btn('profile',id,`${avatar(id,size)}<span class="truncate">${esc(full?name:name.split(' ')[0])}</span>`,'byline',name);
}
function subject(w,dot=false) {
  const [i,c,bg] = themes[w.cover];
  if(dot) return `<span class="dot" style="background:${c}"></span>`;
  return `<span class="subject" style="color:${c};background:${bg}">${icon(i,17)}</span>`;
}
function folder(c) {
  return `<span class="folder" style="color:${c.color}">${icon('Folder',19)}</span>`;
}
function picture(src,alt='') {
  const url=window.demoDiagrams?.[src] || src;
  return src.startsWith('art:') ? `<div class="illustration" role="img" aria-label="${esc(alt)}">${KSCovers.render(src.slice(4))}</div>` :
    `<img draggable="false" alt="${esc(alt)}" ${src.startsWith('assets/diagrams/')?'class="diagram"':''} src="${esc(url)}">`;
}
function fileExt(f) {
  return f.url ? 'LINK' : (f.name.includes('.')? f.name.split('.').pop().toUpperCase().slice(0,7) : 'FILE');
}
function fileIcon(f) {
  const ext = fileExt(f);
  if (ext==='LINK') return ['Link2','green'];
  if (/^PPT/.test(ext)) return ['Presentation','orange'];
  if (ext==='PDF') return ['FileText','red'];
  if (/^(JAVA|JS|TS|HTML|CSS|CPP|C|PY|KT|JSON|SQL|CS|GO|RB)$/.test(ext)) return ['FileCode2','purple'];
  return ['FileText','blue'];
}
function itemIcon(o) {
  const [i,theme] = o.type === 'resource' ? fileIcon(o.attachments[0]) :
    ({note:['StickyNote','yellow'],image:['Image','green'],post:['FileText','blue']})[o.type];
  return `<span class="kind ${theme}">${icon(i,20)}</span>`;
}
function bookmark(id) {
  const on = db.saved.includes(id);
  return btn('bookmark',id,icon('Bookmark',18,on),'square bookmark'+(on?' active':''),on?'นำออกจากที่บันทึกไว้':'บันทึกไว้',`aria-pressed="${on}"`);
}
function showMenu(anchor,content) {
  const old = menu?.anchor;
  closeMenu();
  if(old===anchor)return;
  const host = anchor.closest('dialog') || document.body;
  menu = document.createElement('div');
  menu.className = 'popup';
  menu.anchor = anchor;
  menu.innerHTML = content;
  host.append(menu);
  const r = anchor.getBoundingClientRect();
  menu.style.left = Math.max(10,Math.min(innerWidth-menu.offsetWidth-10,r.right-menu.offsetWidth))+'px';
  menu.style.top = (innerHeight - r.bottom > menu.offsetHeight+10 ? r.bottom+7 : Math.max(8,r.top-menu.offsetHeight-7))+'px';
  $('button',menu)?.focus({preventScroll:true});
}
function closeMenu() { menu?.remove(); menu=null; }
const menuRow = (action,id,i,label,cls='') => btn(action,id,icon(i,17)+label,'menu-row '+cls);
function modal(title,content,cls='',extra='') {
  closeMenu();
  const d = document.createElement('dialog');
  d.className = cls;
  d.setAttribute('aria-label',title);
  d.innerHTML = `<div class="dialog-head"><h2 class="truncate">${esc(title)}</h2>${extra}${ib('close','','X','ปิด')}</div>${content}`;
  document.body.append(d);
  d.addEventListener('close',()=>{
    if($('#toast',d)) document.body.append($('#toast',d));
    d.remove();
  },{once:true});
  d.addEventListener('pointerdown',e=>{if(e.target===d && !inside(e,d)) d.dismiss=true});
  d.addEventListener('click',e=>{
    if(d.dismiss && e.target===d && !inside(e,d)) d.close();
    d.dismiss=false;
  });
  d.showModal();
  return d;
}
function inside(e,d) {
  const r = d.getBoundingClientRect();
  return e.clientX>=r.left && e.clientX<=r.right && e.clientY>=r.top && e.clientY<=r.bottom;
}
const closeAll = () => $$('dialog[open]').reverse().forEach(d=>d.close());
// Revisit an already open detail without creating an unbounded chain of dialogs.
function revealDialog(id) {
  const dialogs=$$('dialog[open]');
  const index=dialogs.findIndex(d=>d.dataset.object===id);
  if(index<0)return false;
  dialogs.slice(index+1).reverse().forEach(d=>d.close());
  return true;
}
function confirmDialog(title,text,action,onConfirm) {
  const d = modal(title,`<div class="dialog-body"><p>${esc(text)}</p></div>
    <footer>${btn('close','','ยกเลิก','btn')}<button class="btn danger" type="button">${action}</button></footer>`,'compact');
  $('.danger',d).onclick = ()=>{ d.close(); onConfirm() };
}
