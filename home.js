'use strict';

function header() {
  const u = person(db.currentUser);
  return `<header class="topbar">
    ${ib('toggle-side','','Menu','เมนูหลัก','toggle-side',22)}
    <a href="#home" class="brand" aria-label="KnowledgeSpace หน้าหลัก"><img src="assets/logo.svg" alt=""><span>KnowledgeSpace</span></a>
    <div class="top-content">
      ${current?`<div class="crumb">${ib('toggle-side','','PanelLeft','ซ่อนหรือแสดงแถบด้านข้าง','desktop-side')}${subject(space(current))}<h1 class="truncate">${esc(space(current).name)}</h1></div>`:''}
      ${btn('search','',icon('Search',19)+`<span class="truncate">ค้นหา${current?'ในเวิร์กสเปซ':'เวิร์กสเปซ โพสต์ และสื่อการเรียนรู้'}...</span><kbd>Ctrl K</kbd>`,'search-trigger','ค้นหา (Ctrl K)')}
      <div class="account">
        ${btn('alerts','',icon('Bell',21)+(db.read?'':'<i></i>'),'square bell','การแจ้งเตือน')}
        <span class="vline"></span>
        ${btn('profile',u.id,avatar(u.id,36),'my-avatar','โปรไฟล์ของฉัน')}
        ${btn('account','',`<span>${esc(u.name)}</span>${icon('ChevronDown',16)}`,'account-trigger','เมนูบัญชี')}
      </div>
    </div></header>`;
}

function sidebar() {
  const nav = (id,label,i) => `<a class="nav-link ${page===id?'active':''}" href="#${id}">${icon(i,20)}${label}</a>`;
  const spaces = db.workspaces.map(w => `<a href="#board/${w.id}" class="nav-link small ${current===w.id?'active':''}" title="${esc(w.name)}">${subject(w)}<span class="truncate">${esc(w.name)}</span></a>`).join('');
  const groups = db.collections.filter(c=>!current||c.ws===current);
  const recent = db.recentItems.map(item).filter(o=>o && o.ws===current).slice(0,4);
  return `<div class="side-scroll">
    <nav>
      ${nav('home','หน้าหลัก','House')}
      ${nav('spaces','เวิร์กสเปซทั้งหมด','LayoutGrid')}
      ${nav('recent','ดูล่าสุด','History')}
      ${nav('saved','ที่บันทึกไว้','Bookmark')}
    </nav>
    <div class="side-section">
      <div class="side-label">เวิร์กสเปซของฉัน ${ib('new-space','','Plus','สร้างเวิร์กสเปซ','',17)}</div>
      ${spaces}
    </div>
    ${current?areaNav():''}
    <div class="side-section">
      <div class="side-label">คอลเลกชัน ${ib('new','collection','Plus','สร้างคอลเลกชัน','',17)}</div>
      ${groups.slice(0,current?6:3).map(c=>btn('collection',c.id,folder(c)+`<span class="truncate">${esc(c.name)}</span>`,'nav-link small',c.name)).join('')}
      ${btn('groups','',`ดูทั้งหมด ${icon('ChevronRight',14)}`,'side-more')}
    </div>
    ${current && recent.length ? `<div class="side-section"><div class="side-label">ดูล่าสุดในวิชานี้</div>${recent.map(o=>btn('locate',o.id,icon('Clock',16)+`<span class="truncate">${esc(o.title)}</span>`,'nav-link small')).join('')}</div>`:''}
  </div>
  <div class="side-bottom">
    ${btn('help','',icon('CircleHelp',19)+'คู่มือการใช้งาน','nav-link small')}
    <div class="demo">${icon('Monitor',16)} โหมดสาธิต ${ib('reset-demo','','RotateCcw','รีเซ็ตข้อมูลสาธิต','',16)}</div>
  </div>`;
}

function spaceCard(w) {
  const n = db.items.filter(inSpace(w.id)).length;
  return `<article class="space-card">
    <a href="#board/${w.id}" aria-label="เปิด ${esc(w.name)}">
      <div class="cover">${KSCovers.render(w.cover)}</div>
      <div class="space-info">
        <h3>${esc(w.name)}</h3>
        <p class="truncate">${esc(w.description)}</p>
        <div class="counts"><span>${icon('UsersRound',16)}${w.members} สมาชิก</span><span>${icon('Files',16)}${n} สื่อการเรียนรู้</span></div>
      </div>
    </a>
    ${ib('space-menu',w.id,'Ellipsis','ตัวเลือก '+w.name,'space-more',19)}
  </article>`;
}
function newSpaceBtn() {
  return btn('new-space','',icon('Plus',19)+'สร้างเวิร์กสเปซ','btn primary');
}
function home() {
  return `<div class="title-line">
    <div><h1>สวัสดี, ${esc(person(db.currentUser).name.split(' ')[0])} <span class="wave">👋</span></h1><p>${today()}</p></div>${newSpaceBtn()}
  </div>
  <section>
    <div class="section-title"><h2>เวิร์กสเปซล่าสุด</h2><a href="#spaces" class="text-btn">ดูทั้งหมด ${icon('ArrowRight',17)}</a></div>
    <div class="space-grid recent-spaces">${db.recentSpaces.slice(0,3).map(id=>spaceCard(space(id))).join('')}</div>
  </section>
  ${feedSection('สื่อการเรียนรู้ล่าสุด')}`;
}
function spacesPage() {
  return `<div class="title-line"><h1>เวิร์กสเปซทั้งหมด</h1>${newSpaceBtn()}</div>
    <label class="input-icon">${icon('Search')}<input id="space-query" type="search" placeholder="ค้นหาเวิร์กสเปซ" aria-label="ค้นหาเวิร์กสเปซ"></label>
    <div class="space-grid" id="spaces">${db.workspaces.map(spaceCard).join('')}</div>`;
}
function filterSpaces(value) {
  const matches = db.workspaces.filter(w=>(w.name+' '+w.description).toLowerCase().includes(value.trim().toLowerCase()));
  $('#spaces').innerHTML = matches.map(spaceCard).join('') || blank('ไม่พบเวิร์กสเปซที่ค้นหา','Search');
}
function groupCard(c) {
  return btn('collection',c.id,`${folder(c)}<div class="grow"><strong class="truncate">${esc(c.name)}</strong><small class="truncate">${esc(space(c.ws).name)} · ${c.items.length} รายการ</small></div>${icon('ChevronRight',17)}`,'group-card');
}
function profilePage() {
  const u=person(profileId);
  const contributions = db.items.filter(o=>o.author===profileId);
  const groups = db.collections.filter(c=>c.author===profileId);
  return `<div class="profile-hero">${avatar(u.id,84)}<div><h1>${esc(u.name)}</h1><p>${esc(u.bio)}</p>
    <div class="counts"><span>${icon('Files',17)}แชร์สื่อ ${contributions.length} รายการ</span><span>${icon('Folder',17)}${groups.length} คอลเลกชัน</span></div>
  </div></div>
  <section><div class="section-title"><h2>คอลเลกชันที่สร้าง</h2></div>
    <div class="group-grid">${groups.map(groupCard).join('')||blank('ยังไม่ได้สร้างคอลเลกชัน')}</div>
  </section>
  ${feedSection('ประวัติการแบ่งปัน')}`;
}
function feedSection(title) {
  return `<section class="feed-section">
    <div class="section-title">
      <h2>${title}</h2>
      <div class="filter-bar">
        ${page!=='home'?`<select id="feed-type" aria-label="กรองตามประเภท">${typeOptions(filters.type)}</select>`:''}
        <label class="workspace-filter">${icon('SlidersHorizontal',16)}<select id="feed-ws" aria-label="กรองตามเวิร์กสเปซ">${wsOptions(filters.ws,'ทุกเวิร์กสเปซ')}</select>${icon('ChevronDown',15)}</label>
        <div class="segmented">
          ${ib('feed-layout','list','List','รายการ',db.grid?'':'active',18)}
          ${ib('feed-layout','grid','LayoutGrid','ตาราง',db.grid?'active':'',17)}
        </div>
      </div>
    </div>
    <div id="feed">${feed()}</div></section>`;
}
function feed() {
  let list = [...db.items].sort(latest);
  if(page==='profile') list=list.filter(o=>o.author===profileId);
  if(page==='recent') list=db.recentItems.map(item).filter(Boolean);
  if(page==='saved') list=list.filter(o=>db.saved.includes(o.id));
  list=list.filter(o=>(!filters.ws||filters.ws===o.ws)&&(!filters.type||filters.type===o.type));
  const limit = page==='home'?8:Infinity;
  if(!list.length)return blank(page==='saved'&&!db.saved.length?'กดไอคอนบุ๊กมาร์กเพื่อเก็บสื่อไว้อ่านภายหลัง':'ไม่พบสื่อการเรียนรู้');
  const visible=list.slice(0,limit);
  if(filters.reverse)visible.reverse();
  const rows=visible.map(o=>{
    const w=space(o.ws);
    const title = btn('detail',o.id,`${itemIcon(o)}<span class="truncate">${esc(o.title)}</span>`,'material-name',o.title);
    const ws = `<a href="#board/${w.id}" class="ws-link" title="${esc(w.name)}">${subject(w,true)}<span class="truncate">${esc(w.name)}</span></a>`;
    const time = `<time datetime="${new Date(o.created).toISOString()}" title="${dateText(o.created)}">${age(o.created)}</time>`;
    if(db.grid) return `<article class="feed-card"><div>${title}${bookmark(o.id)}</div>${ws}<p class="clamp">${esc(o.body||o.attachments[0]?.name||types[o.type])}</p><div>${byline(o.author,24,false)}${time}</div></article>`;
    return `<div class="feed-row">${title}${ws}${byline(o.author,26)}${time}${bookmark(o.id)}</div>`;
  }).join('');
  const dateHeading = page==='recent'?'เวลาที่แชร์':btn('sort-feed','',`เวลาที่แชร์ ${icon(filters.reverse?'ArrowUp':'ArrowDown',14)}`,'sort-btn');
  return (db.grid ? `<div class="group-grid">${rows}</div>` : `<div class="feed-list">
    <div class="feed-row feed-head"><span>ชื่อสื่อการเรียนรู้</span><span>เวิร์กสเปซ</span><span>ผู้แชร์</span><span>${dateHeading}</span><span></span></div>${rows}</div>`) +
    (list.length>limit?`<a class="center-link" href="#materials">ดูสื่อการเรียนรู้ทั้งหมด ${icon('ArrowRight',16)}</a>`:'');
}

function updateFeed() {
  $('#feed').innerHTML=feed();
  $$('[data-act="feed-layout"]').forEach(b=>b.classList.toggle('active',b.dataset.value===(db.grid?'grid':'list')));
}
Object.assign(actions,{
  'feed-layout':id=>{db.grid=id==='grid';save();updateFeed()},
  'sort-feed':()=>{filters.reverse=!filters.reverse;updateFeed()},
  'space-menu':(id,b)=>showMenu(b,menuRow('board',id,'LayoutDashboard','เปิดเวิร์กสเปซ')+menuRow('space-details',id,'Info','รายละเอียด')+menuRow('space-search',id,'Search','ค้นหาสื่อในวิชานี้')),
  'space-details':id=>{
    const w=space(id);
    modal(w.name,`<div class="dialog-body"><div class="cover">${KSCovers.render(w.cover)}</div><p>${esc(w.description)}</p><p>${w.members} สมาชิก · ${db.items.filter(inSpace(id)).length} สื่อการเรียนรู้</p></div>
    <footer>${btn('board',id,'เปิดเวิร์กสเปซ','btn primary')}</footer>`);
  },
  account:(_,b)=>showMenu(b,menuRow('profile',db.currentUser,'UserRound','โปรไฟล์ของฉัน')+menuRow('switch-user','','UsersRound','สลับบัญชีสาธิต')+menuRow('help','','CircleHelp','คู่มือการใช้งาน')+menuRow('reset-demo','','RotateCcw','รีเซ็ตข้อมูลสาธิต')),
  alerts:()=>{
    db.read=true;save();$('.bell i')?.remove();
    const list=db.items.filter(o=>o.author!==db.currentUser).sort(latest).slice(0,6);
    modal('การแจ้งเตือน',`<div class="dialog-body">${list.map(o=>btn('detail',o.id,`${avatar(o.author,34)}<div class="grow"><strong>${esc(person(o.author).name)}</strong> แชร์${types[o.type]}<div class="truncate">${esc(o.title)}</div><small>${esc(space(o.ws).name)} · ${age(o.created)}</small></div>`,'result')).join('')}</div>`);
  },
  groups:()=>{
    const list=db.collections.filter(c=>!current||c.ws===current);
    modal('คอลเลกชัน',`<div class="dialog-body group-list">${list.map(groupCard).join('')||blank('ยังไม่มีคอลเลกชัน')}</div><footer>${btn('new','collection',icon('Plus',17)+'สร้างคอลเลกชัน','btn primary')}</footer>`);
  }
});
