'use strict';

// A topic area is spatial. Collection membership remains independent, many-to-many.
const needsArea = o => o?.type==='post' || o?.type==='resource';
const areaById = id => db.areas.find(a=>a.id===id);
const areasOf = ws => db.areas.filter(inSpace(ws));
const boardCards = ws => [...db.items,...db.collections].filter(inSpace(ws));
const areaCount = id => db.items.filter(o=>o.area===id).length;
const areaHeader = 68;
const areaGap = 16;
const cardGap = 12;

function initSpatialData() {
  db.strokes ||= [];
  db.stickers ||= [];
  if(db.areas)return;
  db.areas=[];
  const seed={
    calculus:['เทคนิคการอินทิเกรต','การประยุกต์และเตรียมสอบ',950],
    programming:['Java และการเขียนโปรแกรมเชิงวัตถุ','แบบฝึกหัดและการทดสอบ',1200],
    physics:['ไฟฟ้า แม่เหล็ก และคลื่น'],
    circuits:['การวิเคราะห์วงจรไฟฟ้า'],
    math:['เมทริกซ์และเวกเตอร์']
  };
  // Fresh demo boards use adjacent topic frames. When upgrading an existing
  // board, wrap the saved positions in one area without discarding its data.
  for(const w of db.workspaces) {
    const cards=boardCards(w.id);
    if(!cards.some(needsArea))continue;
    const [title,second,cut]=seed[w.id]||[w.name];
    const extra=db.freshBoard&&second ? cards.filter(o=>o.y>=cut) : [];
    const sets=[cards.filter(o=>!extra.includes(o)),extra];
    sets.forEach((list,i)=>{
      if(!list.length)return;
      if(db.freshBoard) {
        const dy=106-Math.min(...list.map(o=>o.y));
        for(const o of list){o.x+=i*1084;o.y+=dy}
      }
      const x=Math.min(...list.map(o=>o.x))-33;
      const y=Math.min(...list.map(o=>o.y))-84;
      const right=Math.max(...list.map(o=>o.x+(o.width||282)));
      const bottom=Math.max(...list.map(o=>o.y+({image:275,note:218,post:o.image?355:300,resource:220}[o.type]||284)));
      const a={id:uid(),ws:w.id,name:i?second:title,author:w.author||'u1',x,y,
        w:Math.max(1012,right-x+33),h:Math.max(710,bottom-y+36),color:colorChoices[i]};
      db.areas.push(a);
      for(const o of list)if(needsArea(o))o.area=a.id;
    });
    if(!db.freshBoard) {
      const view=db.views[w.id];
      if(!view || (view.x===0&&view.y===0))db.views[w.id]={x:0,y:52,k:view?.k||1};
    }
    w.checkPlacement=true;
  }
  delete db.freshBoard;
}

function makeArea(ws,name) {
  const list=areasOf(ws);
  const center=current===ws && canvas ? canvas.center() : {x:528,y:377};
  let x=Math.round(center.x-506),y=Math.round(center.y-355);
  // Areas grow downward, so keep separate columns for their entire lifespan.
  if(list.length) {
    x=Math.max(...list.map(a=>a.x+a.w))+72;
    y=list[0].y;
  } else if(!boardCards(ws).length) {
    x=22;y=22;
  }
  const free=boardCards(ws).filter(o=>!needsArea(o));
  for(const o of free)if(o.x+ (o.width||282)>x&&o.x<x+1012&&o.y<y+84)y=Math.min(y,o.y-90);
  return {id:uid(),ws,name,author:db.currentUser,x,y,w:1012,h:710,color:colorChoices[list.length%colorChoices.length]};
}
function preferredArea(ws) {
  const list=areasOf(ws);
  if(!canvas||ws!==current)return list[0];
  const p=canvas.center();
  const distance=a=>Math.abs(a.x+a.w/2-p.x);
  return list.sort((a,b)=>distance(a)-distance(b))[0];
}
function areaOptions(ws,selected) {
  return areasOf(ws).map(a=>opt(a.id,a.name,selected)).join('')+opt('new','＋ สร้างพื้นที่หัวข้อใหม่',selected);
}
function areaMarkup(a) {
  const count=areaCount(a.id);
  return `<section data-area="${a.id}" class="area-frame" style="--area-color:${a.color};left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px" aria-label="${esc(a.name)}">
    <div class="area-heading">
      ${btn('area-focus',a.id,icon('Frame',21)+`<span class="truncate">${esc(a.name)}</span>`,'area-title',a.name)}
      <span class="area-count">${count} รายการ</span>
      ${btn('area-post',a.id,icon('Plus',16)+'โพสต์','area-post','สร้างโพสต์ในพื้นที่นี้')}
      ${ib('area-file',a.id,'FilePlus2','เพิ่มไฟล์หรือลิงก์ในพื้นที่นี้')}
      ${a.author===db.currentUser?ib('area-edit',a.id,'Pencil','แก้ไขพื้นที่หัวข้อ','',17):''}
    </div>
  </section>`;
}
function areaNav() {
  const areas=areasOf(current);
  return `<div class="side-section">
    <div class="side-label">พื้นที่หัวข้อ ${ib('new-area','','Plus','สร้างพื้นที่หัวข้อ','',17)}</div>
    ${areas.map(a=>btn('area-focus',a.id,`<span style="color:${a.color}">${icon('Frame',17)}</span><span class="truncate">${esc(a.name)}</span>`,'nav-link small',a.name)).join('')||
    btn('new-area','','สร้างพื้นที่แรก','side-more')}
  </div>`;
}
function focusArea(id) {
  const a=areaById(id);
  if(!a)return;
  if(a.ws!==current)navigate('board/'+a.ws);
  closeAll();
  setCanvasTool('select');
  selectObject(null);
  const width=canvas.root.clientWidth, height=canvas.root.clientHeight;
  const k=width<600?Math.min(1,width/380):Math.min(1,(width-42)/a.w);
  canvas.paint((width<600?12:(width-a.w*k)/2)-a.x*k,Math.max(18,(height-88-a.h*k)/2)-a.y*k,k);
  const frame=$(`[data-area="${id}"]`);
  frame.classList.add('target-area');
  setTimeout(()=>frame.classList.remove('target-area'),1200);
}
function editArea(id='') {
  const a=areaById(id);
  if(a&&a.author!==db.currentUser)return;
  const d=modal(a?'แก้ไขพื้นที่หัวข้อ':'สร้างพื้นที่หัวข้อ',`<form>
    <div class="dialog-body">
      <label class="editor-field"><strong>ชื่อหัวข้อ</strong><input name="name" maxlength="80" value="${esc(a?.name)}" required autofocus placeholder="เช่น บทที่ 3 การหาปริพันธ์"></label>
      <p class="area-explain">โพสต์และไฟล์ต้องอยู่ภายในพื้นที่หัวข้อ ส่วนโน้ต รูปภาพ และสติกเกอร์วางได้ทั่วกระดาน</p>
      ${a?`<small>สร้างโดย ${esc(person(a.author).name)} · ${areaCount(id)} รายการ</small>`:''}
    </div><footer>
      ${a&&!areaCount(id)?ib('remove-area',id,'Trash2','ลบพื้นที่ว่าง'):''}
      <div class="grow"></div>${btn('close','','ยกเลิก','btn')}
      <button type="submit" class="btn primary">${a?'บันทึก':'สร้างพื้นที่'}</button>
    </footer></form>`,'compact');
  $('form',d).onsubmit=e=>{
    e.preventDefault();
    const field=$('input',d),name=field.value.trim();
    if(!name) {field.value='';field.reportValidity();return}
    const next=a||makeArea(current,name);
    if(a)a.name=name;
    else db.areas.push(next);
    d.close();
    refreshViews();
    focusArea(next.id);
    save();
  };
}

// Get layout in unscaled pixels even when the target workspace is not mounted.
function cardBounds(o,measureNew=false) {
  const node=!measureNew&&canvas&&current===o.ws?canvas.find(o.id):null;
  if(node)return {x:o.x,y:o.y,w:node.offsetWidth,h:node.offsetHeight};
  const probe=document.createElement('div');
  probe.className='measure-card';
  probe.innerHTML=o.type?cardMarkup(o):collectionMarkup(o);
  document.body.append(probe);
  const el=probe.firstElementChild;
  const rect={x:o.x,y:o.y,w:el.offsetWidth,h:el.offsetHeight};
  probe.remove();
  return rect;
}
const overlap=(r,t,gap=cardGap)=>r.x<t.x+t.w+gap && r.x+r.w+gap>t.x && r.y<t.y+t.h+gap && r.y+r.h+gap>t.y;
function obstacles(o,includeNotes=false) {
  return boardCards(o.ws).filter(v=>o.id!==v.id&&(includeNotes||v.type!=='note')).map(v=>{
    const r=cardBounds(v);
    // Reserve enough height for all three collection preview layouts.
    if(!v.type)r.h=Math.max(284,r.h);
    return r;
  });
}
function fitsArea(r,a) {
  return a&&r.x>=a.x+areaGap&&r.y>=a.y+areaHeader&&
    r.x+r.w<=a.x+a.w-areaGap&&r.y+r.h<=a.y+a.h-areaGap;
}
function findAreaSpot(a,r,blocks) {
  const xs=[a.x+33,a.x+365,a.x+697];
  const ys=[a.y+84,...blocks.filter(b=>b.x<a.x+a.w&&b.x+b.w>a.x&&b.y+b.h>=a.y+52)
    .map(b=>b.y+b.h+32)].sort((a,b)=>a-b);
  for(const y of ys)for(const x of xs) {
    const spot={...r,x,y};
    if(blocks.some(b=>overlap(spot,b,22)))continue;
    a.h=Math.max(a.h,Math.ceil(y+r.h+36-a.y));
    return {x,y};
  }
}
function placeInArea(o,a,keep=false) {
  const r=cardBounds(o,true);
  const blocks=obstacles(o,true);
  if(!keep||!fitsArea(r,a)||obstacles(o).some(b=>overlap(r,b))) {
    Object.assign(o,findAreaSpot(a,r,blocks));
  }
  o.area=a.id;
}

function checkOriginalLayout() {
  const w=space(current);
  if(!w.checkPlacement)return;
  for(const o of db.items.filter(inSpace(current)).filter(needsArea)) {
    const a=areaById(o.area),r=cardBounds(o);
    if(fitsArea(r,a)&&!obstacles(o).some(b=>overlap(r,b)))continue;
    placeInArea(o,a);
    const el=canvas.find(o.id);
    el.style.left=o.x+'px';el.style.top=o.y+'px';
    $(`[data-area="${a.id}"]`).style.height=a.h+'px';
  }
  delete w.checkPlacement;
}

function invalidPlacement(o,r,blocks) {
  if(o.type==='sticker'||o.type==='note')return '';
  if(needsArea(o)&&!areasOf(o.ws).some(a=>fitsArea(r,a)))return 'วางโพสต์และไฟล์ภายในพื้นที่หัวข้อเท่านั้น';
  if(!needsArea(o)&&areasOf(o.ws).some(a=>overlap(r,{...a,h:areaHeader},0)))return 'เว้นช่องสำหรับชื่อหัวข้อ';
  if(blocks.some(b=>overlap(r,b)))return 'วางทับการ์ดอื่นไม่ได้ ย้ายไปยังที่ว่าง';
  return '';
}

let dragState=null;
function previewDrag(id,x,y) {
  const o=entity(id);
  if(o.type==='sticker'||o.type==='note')return {x,y};
  if(!dragState||dragState.id!==id){
    const r=cardBounds(o);
    if(!o.type)r.h=Math.max(284,r.h);
    dragState={id,r,blocks:obstacles(o)};
  }
  const r={...dragState.r,x,y};
  const reason=invalidPlacement(o,r,dragState.blocks);
  dragState.reason=reason;
  const to=needsArea(o)&&areasOf(o.ws).find(a=>fitsArea(r,a));
  $$('.area-frame').forEach(el=>el.classList.toggle('drop-area',to?.id===el.dataset.area));
  let ghost=$('.invalid-drop');
  if(!reason) {
    ghost?.remove();
    return {x,y};
  }
  if(!ghost){
    ghost=document.createElement('div');
    ghost.className='invalid-drop';$('.world').append(ghost);
  }
  Object.assign(ghost.style,{left:x+'px',top:y+'px',width:r.w+'px',height:r.h+'px'});
  ghost.textContent=reason;
  // Do not paint or commit an illegal card position, even for a single frame.
  return {x:o.x,y:o.y};
}
function endPreview() {
  dragState=null;
  $('.invalid-drop')?.remove();
  $$('.drop-area').forEach(el=>el.classList.remove('drop-area'));
}
function commitMove(id,x,y) {
  const o=entity(id);
  const reason=dragState?.reason;
  endPreview();
  if(!o||!canMove(o)||reason) {
    if(reason)toast(reason);
    if(o)Object.assign(canvas.find(id).style,{left:o.x+'px',top:o.y+'px'});
    return;
  }
  if(needsArea(o)) {
    const a=areasOf(o.ws).find(a=>fitsArea({...cardBounds(o),x,y},a));
    if(!a)return;
    o.area=a.id;
    $$('.area-frame').forEach(el=>$('.area-count',el).textContent=areaCount(el.dataset.area)+' รายการ');
  }
  Object.assign(o,{x,y});
  save();
}

function transferArea(id) {
  const o=item(id);
  if(!needsArea(o)||!canMove(o))return;
  const d=modal('ย้ายพื้นที่หัวข้อ',`<form>
    <div class="dialog-body">
    <label class="editor-field"><strong>พื้นที่ปลายทาง</strong><select name="area">${areaOptions(o.ws,o.area)}</select></label>
    <input name="name" maxlength="80" placeholder="ชื่อพื้นที่หัวข้อใหม่" aria-label="ชื่อพื้นที่หัวข้อใหม่" hidden></div>
    <footer>${btn('close','','ยกเลิก','btn')}<button class="btn primary">ย้าย</button></footer></form>`,'compact');
  const field=$('input',d), select=$('select',d);
  select.onchange=()=>{field.hidden=select.value!=='new';field.required=!field.hidden;if(!field.hidden)field.focus()};
  $('form',d).onsubmit=e=>{
    e.preventDefault();
    if(!canMove(o))return;
    let a=areaById(select.value);
    if(!a) {
      if(!field.value.trim()){field.value='';field.reportValidity();return}
      a=makeArea(o.ws,field.value.trim());db.areas.push(a);
    }
    if(o.area!==a.id)placeInArea(o,a);
    locate(id);
  };
}
Object.assign(actions,{
  'area-focus':focusArea,
  'area-post':id=>openEditor('post',{areaId:id}),
  'area-file':id=>openEditor('resource',{areaId:id}),
  'new-area':()=>editArea(),
  'area-edit':editArea,
  'transfer-area':transferArea,
  'remove-area':id=>{
    const a=areaById(id);
    if(a?.author!==db.currentUser||areaCount(id))return;
    confirmDialog('ลบพื้นที่ว่าง',`ลบพื้นที่ “${a.name}” ออกจากกระดานหรือไม่`,'ลบ',()=>{
      db.areas=db.areas.filter(v=>v.id!==id);
      closeAll();refreshViews();save();
    });
  }
});
