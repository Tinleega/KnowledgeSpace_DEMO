'use strict';

function openAttachment(id,b) {
  const f=item(id).attachments[Number(b.dataset.index)];
  const info=`<div class="file-info">${icon(fileIcon(f)[0],24)} ${esc(fileExt(f))}${f.size?' · '+Math.ceil(f.size/1024)+' KB':''}</div>`;
  let content='<p>ไฟล์ตัวอย่างสำหรับสาธิต ไม่มีไฟล์จริงให้เปิดหรือดาวน์โหลด</p>', extra='';
  if(f.url) {
    content=`<p class="full-text">${esc(f.url)}</p>`;
    extra=`<a class="btn primary" rel="noopener noreferrer" href="${esc(f.url)}" target="_blank">${icon('ExternalLink',17)} เปิดลิงก์ในแท็บใหม่</a>`;
  } else if(f.data) {
    content=KSFiles.preview(f);
    extra=`<a class="btn primary" href="${esc(f.data)}" download="${esc(f.name)}">${icon('Download',17)} ดาวน์โหลดไฟล์</a>`;
  }
  const d=modal(f.name,`<div class="dialog-body">${info}${content}</div><footer>${btn('close','','ปิด','btn')}${extra}</footer>`,f.data?'file-dialog':'compact');
  if(f.data)d.addEventListener('close',KSFiles.cleanup,{once:true});
}

function commentList(o) {
  return o.comments.map(c=>`<div class="comment"><div class="comment-by">${byline(c.author,27)}<time title="${dateText(c.created)}">${age(c.created)}</time></div><p class="full-text">${esc(c.body)}</p></div>`).join('') ||
    '<p class="no-comments">ยังไม่มีความคิดเห็น</p>';
}
function reactionBar(o) {
  const mine=o.reactions[db.currentUser];
  const votes=Object.values(o.reactions);
  return Object.entries(reactions).map(([key,[i,label]])=>{
    const count=votes.filter(v=>v===key).length;
    return btn('react',o.id,`${icon(i,16)}${label}${count?` <b>${count}</b>`:''}`,
      'react'+(key===mine?' chosen':''),label,`data-key="${key}" aria-pressed="${mine===key}"`);
  }).join('');
}
function react(id,key) {
  const r=item(id).reactions;
  if(r[db.currentUser]===key)delete r[db.currentUser];
  else r[db.currentUser]=key;
  save();
  if(canvas) {
    const node=canvas.find(id);
    if(node) {
      node.outerHTML=cardMarkup(item(id));
      selectObject(selection);
    }
  }
  const bar=$(`.react-bar[data-post="${id}"]`);
  if(bar) {
    bar.innerHTML=reactionBar(item(id));
    $(`[data-key="${key}"]`,bar)?.focus({preventScroll:true});
  }
}
function openDetail(id,comment=false) {
  const o=item(id);
  if(!o||revealDialog(id))return;
  db.recentItems=remember(db.recentItems,id);
  save();
  $('.sidebar').innerHTML=sidebar();
  const own=o.author===db.currentUser;
  const canEdit=own && ['post','note'].includes(o.type);
  const social=o.type==='post';
  const w=space(o.ws);
  const d=modal(types[o.type],`<div class="dialog-body">
    <div class="detail-space">${subject(w)}<span class="truncate">${esc(w.name)}</span></div>
    <h2 class="detail-title">${esc(o.title)}</h2>
    <div class="detail-by">${byline(o.author,34)}<time title="${dateText(o.created)}">${dateText(o.created)}</time></div>
    <div class="card-rights">${moveButton(o)}
      ${needsArea(o)?btn('area-focus',o.area,icon('Frame',15)+`<span class="truncate">${esc(areaById(o.area).name)}</span>`,'area-link','ดูพื้นที่หัวข้อ'):''}
      ${needsArea(o)&&canMove(o)?ib('transfer-area',o.id,'ArrowLeftRight','ย้ายพื้นที่หัวข้อ','',16):''}</div>
    ${o.image?`<div class="detail-image">${picture(o.image,o.title)}</div>`:''}
    ${o.type==='image'&&canMove(o)?`<label class="size-field">ขนาดบนกระดาน<input type="range" min="180" max="560" step="2" value="${o.width||282}" aria-label="ขนาดรูปภาพบนกระดาน"><output>${o.width||282} px</output></label>`:''}
    ${o.body?`<p class="full-text detail-text" ${o.type==='note'?`style="background:${noteColors[o.color]};padding:19px;border-radius:8px"`:''}>${esc(o.body)}</p>`:''}
    ${(o.topic||o.subject!==w.name)?`<div class="topic">${esc(o.subject)}${o.topic?' · '+esc(o.topic):''}</div>`:''}
    ${o.tags.length?`<div class="tags">${o.tags.map(t=>btn('tag',t,'#'+esc(t),'tag')).join('')}</div>`:''}
    ${o.attachments.length?`<div class="attachments"><h4>ไฟล์และลิงก์ (${o.attachments.length})</h4>${o.attachments.map((f,i)=>fileChip(o,i)).join('')}</div>`:''}
    <div class="memberships"></div>
    ${social?`<div class="react-bar" data-post="${o.id}">${reactionBar(o)}</div>
      <h4 class="comment-total">ความคิดเห็น (${o.comments.length})</h4>
      <div class="thread">${commentList(o)}</div>`:''}
  </div>
  ${social?`<form class="reply">${avatar(db.currentUser,32)}<input name="reply" autocomplete="off" required maxlength="1500" placeholder="เขียนความคิดเห็น..." aria-label="ความคิดเห็น"><button type="submit" class="square" title="ส่งความคิดเห็น" aria-label="ส่งความคิดเห็น">${icon('Send',18)}</button></form>`:''}
  <footer>
    ${own?ib('delete',id,'Trash2','ลบ'):''}
    ${canEdit?ib('edit',id,'Pencil','แก้ไข'):''}
    <div class="grow"></div>
    ${btn('membership',id,icon('FolderPlus',17)+'คอลเลกชัน','btn')}
    ${btn('locate',id,icon('Focus',17)+'ดูบนกระดาน','btn primary')}
  </footer>`,'detail-panel',bookmark(id));
  d.dataset.object=id;
  d.refresh=()=>{
    const list=belongs(id);
    $('.memberships',d).innerHTML=list.map(c=>btn('collection',c.id,folder(c)+`<span class="truncate">${esc(c.name)}</span>`,'group-link')).join('');
  };
  d.refresh();
  if(o.type==='image'&&canMove(o)){
    const blocks=obstacles(o);
    $('input',d).oninput=e=>{
      if(!canMove(o))return;
      const width=Number(e.target.value);
      const rect=cardBounds({...o,width},true);
      if(invalidPlacement(o,rect,blocks)){
        e.target.value=o.width||282;
        toast('พื้นที่ไม่พอสำหรับขนาดนี้ ลองย้ายรูปภาพไปยังที่ว่าง');
        return;
      }
      o.width=width;
      $('output',d).textContent=o.width+' px';
      const el=canvas?.find(id);
      if(el)el.style.width=o.width+'px';
      queueSave();
    };
  }
  if(social){
    const reply=$('.reply input',d);
    $('.reply',d).onsubmit=e=>{
      e.preventDefault();
      if(!reply.value.trim()) {reply.focus();return}
      o.comments.push({author:db.currentUser,body:reply.value.trim(),created:Date.now()});
      save();
      reply.value='';
      $('.thread',d).innerHTML=commentList(o);
      $('.comment-total',d).textContent=`ความคิดเห็น (${o.comments.length})`;
      const body=$('.dialog-body',d);
      body.scrollTop=body.scrollHeight;
      reply.focus();
      if(canvas){renderWorld();selectObject(selection)}
    };
    if(comment){
      reply.focus();
      $('.dialog-body',d).scrollTop=$('.dialog-body',d).scrollHeight;
    }
  }
}

// Items are referenced by ID. No layout operation touches a canvas position.
function membershipPicker(id) {
  const o=item(id);
  const c=group(id);
  const choices=o?db.collections.filter(inSpace(o.ws)):db.items.filter(inSpace(c.ws)).sort(latest);
  const rows=choices.map(v=>{
    const selected=o?v.items.includes(o.id):c.items.includes(v.id);
    return `<label class="check-row">${o?folder(v):itemIcon(v)}<span class="grow">${esc(v.name||v.title)}</span>
      <input value="${v.id}" type="checkbox" ${selected?'checked':''}></label>`;
  });
  const d=modal(o?'จัดการคอลเลกชัน':'เพิ่มหรือนำสื่อออก',`<div class="dialog-body">
    <p class="picker-info">${esc(o?o.title:c.name)} · ${esc(space((c||o).ws).name)}</p>
    ${rows.join('')||blank(o?'ยังไม่มีคอลเลกชันในวิชานี้':'ยังไม่มีสื่อในวิชานี้')}
  </div><footer>
    ${o?btn('create-from',o.id,icon('Plus',16)+'สร้างคอลเลกชัน','text-btn'):btn('post-in',c.id,icon('Plus',16)+'สร้างโพสต์','text-btn')}
    <div class="grow"></div>${btn('close','','เสร็จสิ้น','btn primary')}
  </footer>`,'picker');
  d.onchange=e=>{
    const target=c||group(e.target.value);
    const itemId=o?.id||e.target.value;
    if(e.target.checked)target.items.push(itemId);
    else target.items=target.items.filter(i=>i!==itemId);
    save();
    refreshViews();
  };
}
function groupEntry(c,o,n) {
  return `<article class="entry">
    <div class="entry-meta"><span>${n+1} / ${c.items.length}</span>
      ${byline(o.author,22,false)}
      <div class="grow"></div>
      ${btn('move-item',c.id,icon(c.layout==='horizontal'?'ArrowLeft':'ArrowUp',16),'square','เลื่อนขึ้น',`data-index="${n}" data-dir="-1" ${n?'':'disabled'}`)}
      ${btn('move-item',c.id,icon(c.layout==='horizontal'?'ArrowRight':'ArrowDown',16),'square','เลื่อนลง',`data-index="${n}" data-dir="1" ${n<c.items.length-1?'':'disabled'}`)}
      ${btn('detach',c.id,icon('X',16),'square','นำออกจากคอลเลกชัน',`data-index="${n}"`)}
    </div>
    ${btn('detail',o.id,`${itemIcon(o)}<span class="grow"><strong>${esc(o.title)}</strong><span class="clamp">${esc(o.body||o.attachments[0]?.name||types[o.type])}</span></span>`,'open-entry')}
  </article>`;
}
function openCollection(id) {
  const c=group(id);
  if(!c||revealDialog(id))return;
  const d=modal('คอลเลกชัน',`<div class="dialog-body">
    <div class="collection-heading">${folder(c)}<h2>${esc(c.name)}</h2></div>
    ${c.description?`<p class="collection-description">${esc(c.description)}</p>`:''}
    <div class="detail-by">${byline(c.author,27)}<span class="truncate">${esc(space(c.ws).name)}</span></div>
    <div class="layout-tools"></div><div class="entries"></div>
    <div class="page-entries" hidden>${ib('scroll-entries','-1','ChevronLeft','ดูรายการก่อนหน้า')}
      <small></small>${ib('scroll-entries','1','ChevronRight','ดูรายการถัดไป')}</div></div>
    <footer>${btn('locate',c.id,icon('Focus',17)+'ดูบนกระดาน','text-btn')}<div class="grow"></div>
    ${btn('post-in',c.id,icon('SquarePen',17)+'สร้างโพสต์','btn')}
    ${btn('membership',c.id,icon('Plus',17)+'จัดการสื่อ','btn primary')}</footer>`,'collection-dialog',
    moveButton(c,true)+(c.author===db.currentUser?ib('delete',id,'Trash2','ลบคอลเลกชัน'):''));
  d.dataset.object=id;
  d.expanded=false;
  const entries=$('.entries',d);
  const pager=$('.page-entries',d);
  function showPage() {
    const overflow=entries.scrollWidth-entries.clientWidth;
    pager.hidden=c.layout!=='horizontal'||overflow<2;
    if(pager.hidden)return;
    $('button:first-child',pager).disabled=entries.scrollLeft<2;
    $('button:last-child',pager).disabled=entries.scrollLeft>overflow-2;
    const bounds=entries.getBoundingClientRect();
    const visible=$$('.entry',entries).flatMap((el,i)=>{
      const r=el.getBoundingClientRect();
      return r.left<bounds.right-15&&r.right>bounds.left+15?[i+1]:[];
    });
    $('small',pager).textContent=(visible.length===1?visible[0]:visible[0]+'–'+visible.at(-1))+' / '+c.items.length;
  }
  entries.onscroll=showPage;
  const observer=new ResizeObserver(showPage);
  observer.observe(entries);
  d.addEventListener('close',()=>observer.disconnect(),{once:true});
  d.refresh=()=>{
    const tools=$('.layout-tools',d);
    tools.innerHTML=`<strong>${c.items.length} รายการ</strong><div class="layout-options">${Object.entries(layouts).map(([key,[i,title]])=>
      btn('layout',id,icon(i,16)+`<span>${title}</span>`,c.layout===key?'active':'',title,`data-layout="${key}" aria-pressed="${key===c.layout}"`)).join('')}</div>`;
    const compact=c.layout==='stack'&&!d.expanded;
    entries.className='entries '+(compact?'compact-stack':c.layout==='horizontal'?'horizontal':'vertical');
    if(!c.items.length) {
      entries.innerHTML=blank('คอลเลกชันว่างอยู่ กดจัดการสื่อเพื่อเพิ่มเนื้อหา');
      pager.hidden=true;
      return;
    }
    const cards=c.items.slice(0,compact?1:undefined).map((itemId,i)=>groupEntry(c,item(itemId),i)).join('');
    entries.innerHTML=cards+(c.layout==='stack'?btn('expand',id,icon(compact?'ChevronDown':'ChevronUp',17)+(compact?`แสดงทั้งหมด ${c.items.length} รายการ`:'ย่อรายการ'),'expand-stack text-btn'):'');
    showPage();
  };
  d.refresh();
}
function changeOrder(id,b,remove=false) {
  const c=group(id);
  const i=Number(b.dataset.index);
  const target=i+Number(b.dataset.dir||0);
  if(remove)c.items.splice(i,1);
  else if(target>=0 && target<c.items.length)[c.items[i],c.items[target]]=[c.items[target],c.items[i]];
  const d=b.closest('dialog');
  save();
  refreshViews();
  if(!remove)$$('.entry',d)[target]?.scrollIntoView({block:'nearest',inline:'nearest'});
}
Object.assign(actions,{
  detail:id=>openDetail(id),comment:id=>openDetail(id,true),
  react:(id,b)=>react(id,b.dataset.key),
  'quick-react':id=>react(id,item(id).reactions[db.currentUser]||'like'),
  attachment:openAttachment,
  tag:tag=>openSearch('',tag),
  membership:membershipPicker,
  'create-from':id=>openEditor('collection',{ws:item(id).ws,includeItem:id}),
  'post-in':id=>openEditor('post',{ws:group(id).ws,collectionId:id}),
  collection:openCollection,
  'scroll-entries':(dir,b)=>{
    const row=$('.entries',b.closest('dialog'));
    const step=$('.entry',row).offsetWidth+12;
    row.scrollBy({left:step*Number(dir),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  },
  layout:(id,b)=>{
    group(id).layout=b.dataset.layout;
    b.closest('dialog').expanded=false;
    save();
    refreshViews();
  },
  expand:(_,b)=>{
    const d=b.closest('dialog');
    d.expanded=!d.expanded;
    d.refresh();
  },
  'move-item':(id,b)=>changeOrder(id,b),
  detach:(id,b)=>changeOrder(id,b,true)
});
