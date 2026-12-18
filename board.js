'use strict';

function boardView() {
  const tools = [['note','StickyNote','สร้างโน้ต'],['post','SquarePen','สร้างโพสต์'],['image','ImagePlus','เพิ่มรูปภาพ'],['resource','FilePlus2','เพิ่มไฟล์หรือลิงก์'],['collection','FolderPlus','สร้างคอลเลกชัน']];
  return `<div class="board">
    <div id="viewport" tabindex="0" aria-label="กระดาน ${esc(space(current).name)}"><div class="world"></div></div>
    <div class="selection-bar float" hidden></div>
    ${drawingControls()}
    <div class="toolbox float" role="toolbar" aria-label="เครื่องมือกระดาน">
      ${ib('tool','select','MousePointer2','เลือกและย้าย (V)','active',21)}
      ${ib('tool','pan','Hand','เลื่อนกระดาน (H)','',21)}
      ${ib('tool','draw','Pencil','วาดบนกระดาน (D)','',21)}
      <span class="vline"></span>
      ${tools.map(([type,i,title])=>ib('new',type,i,title,'',21)).join('')}
      ${ib('stickers','','Sticker','สติกเกอร์','',21)}
      ${ib('new-area','','Frame','สร้างพื้นที่หัวข้อ','',21)}
    </div>
    <div class="zoom-controls float" role="group" aria-label="ปรับมุมมอง">
      ${ib('zoom','out','Minus','ซูมออก','',17)}
      ${btn('zoom','reset','100%','percent','คืนค่ามุมมอง (0)')}
      ${ib('zoom','in','Plus','ซูมเข้า','',17)}
      <span class="vline"></span>
      ${ib('zoom','reset','RotateCcw','คืนค่ามุมมองเริ่มต้น','',17)}
      ${ib('zoom','fit','Maximize','แสดงทุกอย่างบนกระดาน','',17)}
    </div>
  </div>`;
}
function fileChip(o,index=0) {
  const f=o.attachments[index];
  const sample=!f.data&&!f.url;
  const ext = fileExt(f);
  const name = f.url || !f.name.includes('.') ? esc(f.name) :
    `<span class="truncate">${esc(f.name.slice(0,f.name.lastIndexOf('.')))}</span><span>${esc(f.name.slice(f.name.lastIndexOf('.')))}</span>`;
  return btn('attachment',o.id,`${icon(fileIcon(f)[0],16)}<span class="file-name" title="${esc(ext)}">${name}</span>
    ${sample?'<small>ตัวอย่าง</small>':icon(f.url?'ExternalLink':'Eye',14)}`,'file-chip',f.name,`data-index="${index}"`);
}
function cardMarkup(o) {
  const isNote=o.type==='note', isPost=o.type==='post';
  const reactionsCount=Object.keys(o.reactions).length;
  const mine=o.reactions[db.currentUser];
  const style = isNote?`background:${noteColors[o.color]}`:o.type==='image'?`width:${o.width||282}px`:'';
  const author = `${byline(o.author,24)}<time title="${dateText(o.created)}">${age(o.created)}</time>`;
  const file=o.attachments[0];
  return `<article class="object ${o.type}${canMove(o)?'':' locked'}" tabindex="0" data-id="${o.id}" data-open style="left:${o.x}px;top:${o.y}px;${style}" aria-label="${esc(o.title)}">
    ${o.image?`<div class="card-visual">${picture(o.image,o.title)}</div>`:''}
    <div class="card-content">
      ${isPost?`<div class="card-top">${author}${moveButton(o,true)}</div>`:''}
      <div class="card-title">${o.type==='resource'?itemIcon(o):''}<h3 class="clamp">${esc(o.title)}</h3>${isNote?'':bookmark(o.id)}</div>
      ${o.body&&o.type!=='image'?`<p class="card-text clamp">${esc(o.body.replace(/\n{2,}/g,'\n'))}</p>`:''}
      ${file?fileChip(o):''}
      ${isPost?`<div class="card-actions">
        ${btn('quick-react',o.id,icon(mine?reactions[mine][0]:'ThumbsUp',16)+reactionsCount,mine?'chosen':'',mine?'ยกเลิก'+reactions[mine][1]:'ถูกใจ')}
        ${btn('comment',o.id,icon('MessageCircle',16)+o.comments.length,'','ความคิดเห็น')}
        ${ib('membership',o.id,'FolderPlus','เพิ่มเข้าคอลเลกชัน','',16)}
      </div>`:`<div class="card-bottom">${author}${moveButton(o,true)}</div>`}
    </div>
  </article>`;
}
function collectionMarkup(c) {
  const list=c.items.map(item);
  return `<article class="object collection ${c.layout}${canMove(c)?'':' locked'}" style="left:${c.x}px;top:${c.y}px;--accent:${c.color}" tabindex="0" data-id="${c.id}" data-open aria-label="${esc(c.name)}">
    <div class="card-content">
      <div class="card-top">${folder(c)} คอลเลกชัน <span>${list.length} รายการ</span></div>
      <h3 class="clamp">${esc(c.name)}</h3>
      <div class="mini-list">${list.slice(0,c.layout==='stack'?1:3).map(o=>btn('detail',o.id,`${itemIcon(o)}<span class="truncate">${esc(o.title)}</span>`,'mini',o.title)).join('')||'<small>ยังไม่มีสื่อในคอลเลกชันนี้</small>'}</div>
      <div class="card-bottom">${byline(c.author,24,false)}${moveButton(c,true)}${btn('collection',c.id,'เปิด '+icon('ArrowRight',14),'text-btn')}</div>
    </div>
  </article>`;
}
function renderWorld() {
  const cards=db.items.filter(inSpace(current));
  const collections=db.collections.filter(inSpace(current));
  const stickers=db.stickers.filter(inSpace(current));
  const areas=areasOf(current);
  $('.world').innerHTML=areas.map(areaMarkup).join('')+cards.map(cardMarkup).join('')+
    collections.map(collectionMarkup).join('')+stickers.map(stickerMarkup).join('')+renderDrawing();
  $('.board-empty')?.remove();
  if(!cards.length&&!collections.length&&!stickers.length&&!areas.length&&!db.strokes.some(inSpace(current))) $('.board').insertAdjacentHTML('beforeend',
    `<div class="board-empty">${icon('Layers',38)}<h2>เริ่มแบ่งปันความรู้</h2><p>ใช้แถบเครื่องมือด้านล่างเพื่อเพิ่มสื่อลงบนกระดาน</p>
    ${btn('new','post',icon('Plus',17)+'สร้างโพสต์แรก','btn primary')}</div>`);
}
function mountCanvas() {
  renderWorld();
  const root=$('#viewport');
  const initialZoom=root.clientWidth<625?Math.min(1,root.clientWidth/378):Math.max(.81,Math.min(1,root.clientWidth/1056));
  canvas=new KSCanvas(root,{
    view:db.views[current]||{x:0,y:0,k:initialZoom},
    onView:v=>{
      db.views[current]=v;
      $('.percent').textContent=Math.round(v.k*100)+'%';
      queueSave();
    },
    canMove:id=>canMove(entity(id)),
    onBlocked:blockedMove,
    onDrag:previewDrag,
    onDragCancel:endPreview,
    onMove:commitMove,
    onSelect:selectObject,
    onOpen:openObject
  });
  checkOriginalLayout();
  root.addEventListener('focusin',e=>{
    const el=e.target.closest('.object');
    if(!el || !e.target.matches(':focus-visible'))return;
    selectObject(el.dataset.id);
    const a=el.getBoundingClientRect(), b=root.getBoundingClientRect();
    if(a.left<b.left||a.right>b.right||a.bottom>b.bottom-85||a.top<b.top)canvas.focus(el.dataset.id);
  });
}
function setCanvasTool(tool) {
  canvas.setTool(tool);
  drawingModeChanged(tool);
  $$('.toolbox [data-act="tool"]').forEach(b=>{
    b.classList.toggle('active',b.dataset.value===tool);
    b.setAttribute('aria-pressed',b.dataset.value===tool);
  });
  if(tool!=='select')selectObject(null);
  $('#viewport').focus({preventScroll:true});
}
function selectObject(id) {
  const o=entity(id);
  selection=o?id:null;
  $('.object.selected')?.classList.remove('selected');
  const bar=$('.selection-bar');
  bar.hidden=!o;
  if(!o)return;
  canvas.find(id)?.classList.add('selected');
  if(o.type==='sticker'){
    bar.innerHTML=stickerOptions(o);
    return;
  }
  bar.innerHTML=`${btn('open-object',id,icon('PanelRightOpen',16)+'เปิด','open-selection')}
    ${ib('focus',id,'Focus','จัดให้อยู่กึ่งกลาง')}
    ${moveButton(o,true)}
    ${canMove(o)&&needsArea(o)?ib('transfer-area',id,'Frame','ย้ายพื้นที่หัวข้อ'):''}
    ${o.type?ib('membership',id,'FolderPlus','จัดการคอลเลกชัน'):''}
    ${o.author===db.currentUser&&['post','note'].includes(o.type)?ib('edit',id,'Pencil','แก้ไข'):''}
    ${o.author===db.currentUser?ib('delete',id,'Trash2','ลบ'):''}
    <span class="vline"></span>${ib('deselect','','X','เลิกเลือก')}`;
}
function focusObject(id) {
  if(!canvas.focus(id))return;
  selectObject(id);
  const el=canvas.find(id);
  // Local images may not have contributed their height to the first layout yet.
  const img=$('img',el);
  const focusedView=canvas.view;
  if(img&&!img.complete) img.addEventListener('load',()=>{
    if(selection===id && canvas?.view===focusedView)canvas.focus(id);
  },{once:true});
  el.classList.add('found');
  setTimeout(()=>el.classList.remove('found'),1800);
}
function openObject(id) {
  if(entity(id)?.type==='sticker')return selectObject(id);
  if(group(id))openCollection(id);
  else openDetail(id);
}

// Find a clear rectangle nearest to the viewport center, in world units.
function placeObject(ws) {
  const center=ws===current&&canvas?canvas.center():{x:196,y:180};
  const occupied=boardCards(ws).map(o=>{
    const el=ws===current&&canvas?canvas.find(o.id):null;
    return {x:o.x,y:o.y,w:el?.offsetWidth||o.width||282,h:el?.offsetHeight||420};
  });
  occupied.push(...areasOf(ws).map(a=>({...a,h:areaHeader})));
  const startX=Math.round(center.x-141), startY=Math.round(center.y-126);
  const open=(x,y)=>!occupied.some(r=>x<r.x+r.w+27 && x+310>r.x && y<r.y+r.h+28 && y+360>r.y);
  for(let radius=0;;radius++){
    for(let a=-radius;a<=radius;a++){
      for(const [col,row] of [[a,radius],[radius,a],[a,-radius],[-radius,a]]) {
        const x=startX+col*55,y=startY+row*55;
        if(open(x,y))return {x,y};
      }
    }
  }
}
function removeObject(id) {
  const o=entity(id);
  if(!o||o.author!==db.currentUser)return;
  confirmDialog('ยืนยันการลบ',group(id)?'ลบคอลเลกชันนี้หรือไม่ สื่อทุกชิ้นจะยังคงอยู่บนกระดาน':o.type==='sticker'?'ลบสติกเกอร์นี้ออกจากกระดานหรือไม่':`ลบ “${o.title}” ออกจากเวิร์กสเปซและคอลเลกชันทั้งหมดหรือไม่`,'ลบ',()=>{
    db.stickers=db.stickers.filter(v=>v.id!==id);
    db.items=db.items.filter(v=>v.id!==id);
    db.collections=db.collections.filter(c=>c.id!==id);
    db.collections.forEach(c=>c.items=c.items.filter(i=>i!==id));
    db.saved=db.saved.filter(i=>i!==id);
    db.recentItems=db.recentItems.filter(i=>i!==id);
    render();toast('ลบแล้ว');
  });
}
Object.assign(actions,{
  tool:setCanvasTool,focus:focusObject,'open-object':openObject,
  deselect:()=>selectObject(null),
  delete:removeObject,
  zoom:mode=>{
    if(mode==='fit')canvas.fit();
    else if(mode==='reset')canvas.reset();
    else canvas.zoomBy(mode==='in'?1.2:1/1.2);
  }
});
function stickerMarkup(s) {
  return `<article class="object sticker${canMove(s)?'':' locked'}" tabindex="0" data-id="${s.id}"
    aria-label="สติกเกอร์ ${esc(stickerName(s.key))} · ${esc(person(s.author).name)}"
    style="left:${s.x}px;top:${s.y}px;width:${s.size}px;height:${s.size}px">
    <div style="transform:rotate(${s.rotation}deg)">${stickerArt(s.key)}</div></article>`;
}
function addSticker(key) {
  setCanvasTool('select');
  const p=canvas.center();
  const shift=db.stickers.filter(inSpace(current)).length%5*14;
  const s={id:uid(),type:'sticker',ws:current,key,x:p.x-56+shift,y:p.y-56+shift,
    size:112,rotation:0,author:db.currentUser,created:Date.now()};
  db.stickers.push(s);
  renderWorld();
  selectObject(s.id);
  save();
}
function stickerOptions(s) {
  const can=canMove(s);
  return `${byline(s.author,24,false)}
    ${can?`${ib('sticker-size','-20','Minus','ย่อสติกเกอร์')}${ib('sticker-size','20','Plus','ขยายสติกเกอร์')}
    ${ib('sticker-rotate','','RotateCw','หมุนสติกเกอร์')}`:''}
    ${moveButton(s,true)}${s.author===db.currentUser?ib('delete',s.id,'Trash2','ลบสติกเกอร์'):''}
    ${ib('deselect','','X','เลิกเลือก')}`;
}
function transformSticker(delta) {
  const s=entity(selection);
  if(s?.type!=='sticker'||!canMove(s))return;
  if(delta){
    const size=Math.max(52,Math.min(232,s.size+delta));
    s.x+=(s.size-size)/2;s.y+=(s.size-size)/2;s.size=size;
  }else s.rotation=(s.rotation+30)%360;
  canvas.find(s.id).outerHTML=stickerMarkup(s);
  selectObject(s.id);
  save();
}
Object.assign(actions,{
  stickers:stickerPicker,
  'sticker-size':n=>transformSticker(Number(n)),
  'sticker-rotate':()=>transformSticker(0)
});

