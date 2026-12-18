'use strict';

// Existing objects without an explicit grant belong to their creator alone.
// These rules apply to moving a canvas object, independently of content edits.
function canMove(o) {
  if (!o || !o.author) return false;
  return o.author === db.currentUser || o.moveAccess === 'everyone' ||
    (o.moveAccess === 'selected' && Array.isArray(o.moveUsers) && o.moveUsers.includes(db.currentUser));
}

function blockedMove(id) {
  const o = entity(id);
  if (!o || canMove(o)) return;
  toast('ยังย้ายไม่ได้ ต้องได้รับสิทธิ์จาก ' + person(o.author).name);
}

function moveButton(o, compact = false) {
  const owner = o.author === db.currentUser;
  const allowed = canMove(o);
  const label = owner ? 'ตั้งค่าสิทธิ์การย้าย' : allowed ? 'คุณย้ายได้' : 'ล็อกการย้าย';
  const title = owner ? label : 'ดูสิทธิ์การย้าย · ' + label;
  const symbol = icon(owner ? 'UserRoundCog' : allowed ? 'LockOpen' : 'Lock', 17);
  return btn('move-access', o.id, symbol + (compact ? '' : label),
    compact ? 'square move-button' : 'move-button move-label', title, 'aria-haspopup="dialog"');
}

actions['move-access'] = id => {
  const o = entity(id);
  if (!o) return;
  const title = o.type === 'sticker' ? stickerName(o.key) : o.title || o.name;
  const intro = `<h3 class="move-title">${esc(title)}</h3>
    <div class="move-owner">เจ้าของ ${byline(o.author, 25)}</div>`;
  const selected = db.users.filter(u => u.id !== o.author && o.moveUsers?.includes(u.id));
  if (o.author !== db.currentUser) {
    const summary = o.moveAccess === 'everyone' ? 'ทุกคนในเวิร์กสเปซย้ายได้' :
      o.moveAccess === 'selected' && selected.length ?
        'เจ้าของอนุญาตให้ ' + selected.map(u => u.name).join(', ') + ' ย้ายรายการนี้ได้' :
        'เฉพาะเจ้าของเท่านั้นที่ย้ายได้';
    const allowed = canMove(o);
    modal('สิทธิ์การย้าย', `<div class="dialog-body">
      ${intro}<div class="move-status">${icon(allowed ? 'Move' : 'Info', 18)}
        ${allowed ? 'คุณย้ายรายการนี้ได้' : 'คุณยังไม่มีสิทธิ์ย้ายรายการนี้'}
      </div>
      <p>${esc(summary)}</p>
      <p class="move-help">${allowed ? 'เฉพาะเจ้าของเท่านั้นที่เปลี่ยนสิทธิ์ได้' :
        'ขอให้เจ้าของเพิ่มชื่อคุณในรายการผู้มีสิทธิ์ย้ายได้ ในโหมดสาธิต ลองสลับไปใช้บัญชีเจ้าของแล้วเลือก “ตั้งค่าสิทธิ์การย้าย”'}</p>
    </div><footer>${btn('close', '', 'ปิด', 'btn')}</footer>`, 'move-dialog');
    return;
  }

  const access = ['selected', 'everyone'].includes(o.moveAccess) ? o.moveAccess : 'owner';
  const radio = (value, label) => `<label class="move-option">
    <input type="radio" name="access" value="${value}" ${access === value ? 'checked' : ''}>${label}
  </label>`;
  const users = db.users.filter(u => u.id !== o.author).map(u =>
    `<label class="check-row">${avatar(u.id, 26)}<span class="grow">${esc(u.name)}</span>
      <input type="checkbox" name="members" value="${esc(u.id)}" ${selected.includes(u) ? 'checked' : ''}>
    </label>`).join('');
  const d = modal('ตั้งค่าสิทธิ์การย้าย', `<form class="move-form">
    <div class="dialog-body">
      ${intro}
      <fieldset><legend>ใครย้ายรายการนี้บนกระดานได้บ้าง</legend>
        ${radio('owner', 'เฉพาะฉัน')}
        ${radio('selected', 'ฉันและคนที่เลือก')}
        <div class="move-members" ${access === 'selected' ? '' : 'hidden'}>
          ${users}<p role="alert"></p>
        </div>
        ${radio('everyone', 'ทุกคนในเวิร์กสเปซ')}
      </fieldset>
      <p class="move-help">การตั้งค่านี้ใช้กับการย้ายตำแหน่ง${o.type === 'image' ? 'และปรับขนาดรูปภาพ' : ''}บนกระดาน สิทธิ์การอ่านและแก้ไขเนื้อหายังคงเดิม</p>
    </div>
    <footer>${btn('close', '', 'ยกเลิก', 'btn')}<button type="submit" class="btn primary">บันทึกสิทธิ์</button></footer>
  </form>`, 'move-dialog');
  const form = $('form', d);
  const members = $('.move-members', d);
  const error = $('[role="alert"]', d);
  form.onchange = () => {
    members.hidden = form.elements.access.value !== 'selected';
    error.textContent = '';
  };
  form.onsubmit = event => {
    event.preventDefault();
    if (entity(id) !== o || o.author !== db.currentUser) return;
    const mode = form.elements.access.value;
    const grants = mode === 'selected' ? $$('input:checked', members).map(input => input.value) : [];
    if (mode === 'selected' && !grants.length) {
      error.textContent = 'กรุณาเลือกอย่างน้อย 1 คน หรือเลือกเฉพาะฉัน';
      $('input', members).focus();
      return;
    }
    o.moveAccess = mode;
    o.moveUsers = grants;
    d.close();
    save();
    toast('บันทึกสิทธิ์การย้ายแล้ว');
  };
};

actions['switch-user'] = () => {
  const rows = db.users.map(u => {
    const active = u.id === db.currentUser;
    return btn('use-demo-user', u.id, `${avatar(u.id, 38)}<span class="grow">${esc(u.name)}</span>
      ${active ? '<small>กำลังใช้งาน</small>' + icon('Check', 18) : icon('ChevronRight', 17)}`,
      'demo-account', '', active ? 'aria-current="true" disabled' : '');
  }).join('');
  modal('สลับบัญชีสาธิต', `<div class="dialog-body">
    <p>เลือกบัญชีสมมติเพื่อดูและใช้งานกระดานในมุมของสมาชิกคนอื่น</p>
    <div class="demo-accounts">${rows}</div>
  </div>`, 'move-dialog');
};

actions['use-demo-user'] = id => {
  const user = person(id);
  if (!user || id === db.currentUser) return;

  // Keep the active user's lists at the top level for compatibility with old saves.
  // Workspaces, cards and viewport positions stay shared between accounts.
  db.userStates ||= {};
  const { saved, recentItems, recentSpaces, read } = db;
  db.userStates[db.currentUser] = { saved, recentItems, recentSpaces, read };
  const state = db.userStates[id];
  db.currentUser = id;
  db.saved = (state?.saved || []).filter(item);
  db.recentItems = (state?.recentItems || []).filter(item);
  db.recentSpaces = (state?.recentSpaces || ['calculus', 'programming', 'physics']).filter(space);
  db.read = !!state?.read;
  delete db.userStates[id];
  render();
  toast('กำลังใช้บัญชี ' + user.name);
};
