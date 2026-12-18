'use strict';

function render() {
  hideSpotlight();
  endPreview();
  initSpatialData();
  closeMenu();
  closeAll();
  canvas?.destroy();
  canvas=null;
  selection=null;
  const [route,id] = location.hash.slice(1).split('/');
  page=['home','spaces','recent','saved','profile','materials','board'].includes(route) ? route : 'home';
  if((page==='board'&&!space(id))||(page==='profile'&&!person(id))) page='home';
  current=page==='board'?id:'';
  profileId=page==='profile'?id:'';
  const labels={home:'หน้าหลัก',spaces:'เวิร์กสเปซทั้งหมด',saved:'ที่บันทึกไว้',recent:'ดูล่าสุด',materials:'สื่อการเรียนรู้ทั้งหมด',
    profile:person(profileId)?.name,board:space(current)?.name};
  filters={ws:'',type:'',reverse:false};
  document.title=labels[page]+' · KnowledgeSpace';
  document.body.classList.remove('show-side');
  document.body.classList.toggle('workspace',!!current);
  if(!current)document.body.classList.remove('hide-side');
  if(current)db.recentSpaces=remember(db.recentSpaces,current);
  const content = current?boardView():page==='home'?home():page==='profile'?profilePage():page==='spaces'?spacesPage():feedSection(labels[page]);
  $('#app').innerHTML = `${header()}<button class="scrim" data-act="toggle-side" aria-label="ปิดเมนู"></button>
    <aside class="sidebar" aria-label="แถบนำทาง">${sidebar()}</aside>
    <main>${current?content:`<div class="dashboard">${content}</div>`}</main>`;
  window.scrollTo(0,0);
  if(current)mountCanvas();
  save();
}

// Route immediately so a search hit can focus its card after the world is mounted.
function navigate(path) {
  if(location.hash!=='#'+path) history.pushState({},'','#'+path);
  render();
}
function locate(id,spotlight=false) {
  const o=entity(id);
  if(!o)return;
  if(item(id)) db.recentItems=remember(db.recentItems,id);
  navigate('board/'+o.ws);
  focusObject(id);
  if(spotlight)showSpotlight(id);
}
function finishEditor(id) {
  if(space(id)) navigate('board/'+id);
  else locate(id);
  toast('บันทึกเรียบร้อยแล้ว');
}
function refreshViews() {
  if(canvas) {
    renderWorld();
    selectObject(selection);
  }
  if($('#feed'))updateFeed();
  $('.sidebar').innerHTML=sidebar();
  $$('dialog[open]').forEach(d=>d.refresh?.());
}

Object.assign(actions,{
  close:(_,b)=>b.closest('dialog')?.close(),
  'toggle-side':()=>{
    document.body.classList.toggle(matchMedia('(max-width:1000px)').matches?'show-side':'hide-side');
  },
  board:id=>navigate('board/'+id),
  profile:id=>navigate('profile/'+id),
  locate:id=>locate(id),
  'search-hit':id=>locate(id,true),
  bookmark:id=>{
    const saved=db.saved.includes(id);
    db.saved=saved?db.saved.filter(v=>v!==id):[id,...db.saved];
    $$('[data-act="bookmark"]').filter(b=>b.dataset.value===id).forEach(b=>b.outerHTML=bookmark(id));
    if(page==='saved')updateFeed();
    save();
  },
  'reset-demo':()=>confirmDialog('รีเซ็ตข้อมูลสาธิต','เวิร์กสเปซ สื่อที่เพิ่ม ข้อความ และการจัดวางของคุณในเบราว์เซอร์นี้จะหายไป และกลับไปเป็นข้อมูลตัวอย่างเริ่มต้น','รีเซ็ตข้อมูล',()=>{
    db=createDemoData();navigate('home');toast('คืนค่าข้อมูลสาธิตแล้ว');
  }),
  help:()=>modal('คู่มือการใช้งาน',`<div class="dialog-body help">
    <h3>สำรวจเวิร์กสเปซ</h3><p>เปิดวิชาจากหน้าหลัก ลากพื้นที่ว่างเพื่อเลื่อนกระดาน หมุนล้อเมาส์หรือใช้สองนิ้วเพื่อซูม กดปุ่มรูปมือหรือกด Space ค้างไว้เพื่อเลื่อนผ่านการ์ด</p>
    <h3>จัดระเบียบเนื้อหา</h3><p>เลือกเครื่องมือลูกศรแล้วลากการ์ดเพื่อย้าย คลิกเพื่ออ่าน แสดงความคิดเห็น หรือเพิ่มเข้าคอลเลกชัน ใช้แถบเครื่องมือด้านล่างเพื่อเพิ่มสื่อ</p>
    <h3>วาดและตกแต่ง</h3><p>กด D หรือเลือกดินสอเพื่อวาด เลือกสี ความหนา ปากกา ไฮไลต์ หรือยางลบได้ กด V เพื่อกลับมาเลือกการ์ด กดไอคอนสติกเกอร์เพื่อเลือกรูปแล้วลากไปวางได้ทุกที่</p>
    <h3>พื้นที่หัวข้อ</h3><p>เลือกไอคอนกรอบเพื่อสร้างพื้นที่พร้อมชื่อเรื่อง วางโพสต์และไฟล์ในกรอบโดยเว้นที่ว่างระหว่างการ์ด โน้ตวางทับการ์ดได้ รูปภาพวางนอกกรอบได้</p>
    <h3>สิทธิ์การย้าย</h3><p>เจ้าของเป็นผู้ย้ายรายการได้ในตอนแรก เปิดรายละเอียดแล้วกด “ตั้งค่าสิทธิ์การย้าย” เพื่ออนุญาตเพื่อนบางคนหรือทั้งกลุ่ม ลองสลับบัญชีสาธิตจากเมนูบัญชีมุมขวาบน</p>
    <h3>ค้นหาและบันทึก</h3><p>กด <kbd>Ctrl K</kbd> หรือ <kbd>⌘ K</kbd> แล้วเลือกผลลัพธ์เพื่อส่องเน้นเฉพาะการ์ดนั้น กด Esc เพื่อกลับสู่กระดาน กดไอคอนบุ๊กมาร์กเพื่อเก็บสื่อไว้อ่านทีหลัง</p>
    <h3>เกี่ยวกับโหมดสาธิต</h3><p>บัญชี บุคคล และเนื้อหาทั้งหมดเป็นข้อมูลสมมติสำหรับสาธิต ไฟล์ตัวอย่างไม่มีไฟล์จริง การแก้ไขจะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น โปรดใช้ข้อมูลสมมติและไม่แนบข้อมูลส่วนตัว</p>
    </div><footer>${btn('reset-demo','',icon('RotateCcw',16)+'รีเซ็ตข้อมูลสาธิต','btn')}</footer>`)
});

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]');
  if(menu && b!==menu.anchor)closeMenu();
  if(e.target.closest('a[href^="#"]')) document.body.classList.remove('show-side');
  if(!b||b.disabled)return;
  const {act,value=''}=b.dataset;
  if(b.closest('.sidebar')&&act!=='toggle-side')document.body.classList.remove('show-side');
  actions[act]?.(value,b,e);
});
document.addEventListener('input',e=>{
  if(e.target.id==='space-query')filterSpaces(e.target.value);
});
document.addEventListener('change',e=>{
  if(e.target.id==='feed-ws'||e.target.id==='feed-type'){
    filters[e.target.id.slice(5)]=e.target.value;
    updateFeed();
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu) {
    e.preventDefault();menu.anchor.focus();closeMenu();return;
  }
  if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){
    e.preventDefault();
    if(!$('dialog[open]'))openSearch();
    return;
  }
  if($('dialog[open]'))return;
  if(e.key==='Escape') {
    if(canvas){selectObject(null);setCanvasTool('select')}
    document.body.classList.remove('show-side');
  }
  if(!canvas || e.target.closest('input,textarea,select,button,a,[contenteditable]') || e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key==='Enter' && e.target.matches('.object')) openObject(e.target.dataset.id);
  if(e.code==='KeyV')setCanvasTool('select');
  if(e.code==='KeyH')setCanvasTool('pan');
  if(e.code==='KeyD')setCanvasTool('draw');
  if(e.key==='+'||e.key==='=')canvas.zoomBy(1.2);
  if(e.key==='-')canvas.zoomBy(1/1.2);
  if(e.key==='0')canvas.reset();
});
window.addEventListener('hashchange',render);
window.addEventListener('resize',closeMenu);
render();
