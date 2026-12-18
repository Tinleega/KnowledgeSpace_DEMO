'use strict';

function openEditor(type, { ws = current || db.recentSpaces[0], collectionId = '', includeItem = '', editId = '', areaId = '' } = {}) {
  const original = item(editId);
  if(editId&&original?.author!==db.currentUser)return;
  const included = item(includeItem);
  ws = original?.ws || included?.ws || group(collectionId)?.ws || ws;
  const isSpace = type === 'space';
  const isGroup = type === 'collection';
  const isPost = type === 'post';
  const isNote = type === 'note';
  const isImage = type === 'image';
  const isResource = type === 'resource';
  const requiresArea = isPost || isResource;
  const pickSpace = !isSpace && !current && !original && !included && !collectionId;
  const titleLabel = {
    space: 'ชื่อเวิร์กสเปซ', collection: 'ชื่อคอลเลกชัน', post: 'ชื่อโพสต์',
    note: 'หัวข้อโน้ต', image: 'ชื่อรูปภาพ', resource: 'ชื่อสื่อการเรียนรู้'
  }[type];
  const heading = original ? 'แก้ไข' + types[type] : {
    space: 'สร้างเวิร์กสเปซ', collection: 'สร้างคอลเลกชัน', post: 'สร้างโพสต์',
    note: 'สร้างโน้ต', image: 'เพิ่มรูปภาพ', resource: 'เพิ่มไฟล์หรือลิงก์'
  }[type];
  const submitText = original ? 'บันทึกการแก้ไข' : isPost ? 'เผยแพร่โพสต์' : isResource ? 'เพิ่มสื่อ' : heading;

  const field = (label, input) => `<label class="editor-field"><span>${label}</span>${input}</label>`;
  const textField = (name, label, value, placeholder, limit, attrs = '') =>
    field(label, `<input name="${name}" value="${esc(value)}" placeholder="${placeholder}" maxlength="${limit}" ${attrs}>`);
  function choices(name, label, choices, selected, style) {
    return `<fieldset><legend>${label}</legend><div class="editor-choices ${style}">
      ${choices.map(([id, caption, content]) => `<label title="${caption}">
        <input type="radio" name="${name}" value="${id}" aria-label="${caption}" ${id === selected ? 'checked' : ''}>
        <span>${content}</span></label>`).join('')}
    </div></fieldset>`;
  }
  function colors() {
    const palette = isNote ? Object.entries(noteColors) : colorChoices.map(color => [color, color]);
    const names = ['น้ำเงิน', 'ม่วง', 'เขียว', 'ส้ม', 'ชมพู'];
    return choices('color', isNote ? 'สีพื้นหลัง' : 'สีคอลเลกชัน', palette.map(([value, color], i) =>
      [value, labels[value] || names[i], `<i style="background:${color}">${icon('Check',16)}</i>`]),
    original?.color || palette[0][0], isNote ? 'editor-colors' : 'editor-colors bold-colors');
  }
  function covers() {
    const names = ['แคลคูลัส', 'การเขียนโปรแกรม', 'ฟิสิกส์', 'วงจรไฟฟ้า', 'คณิตศาสตร์'];
    const choicesHtml = choices('cover', 'ภาพปก', Object.keys(themes).map((key, i) =>
      [key, names[i], KSCovers.render(key)]), 'calculus', 'editor-covers');
    return choicesHtml + `<div class="editor-cover cover">${KSCovers.render('calculus')}</div>`;
  }
  function picker(image) {
    const label = image ? (isImage ? 'เลือกรูปภาพ' : 'เพิ่มภาพปก') : 'แนบไฟล์';
    const hint = image ? 'PNG, JPG, WebP, GIF · ไม่เกิน 12 MB' : 'PDF, Office, โค้ด, รูปภาพ · รวม 1 MB';
    return `<label class="editor-picker">${icon(image ? 'ImagePlus' : 'Paperclip', 18)}
      <span>${label}</span><small>${hint}</small>
      <input type="file" name="${image ? 'picture' : 'files'}" ${image ? 'accept=".png,.jpg,.jpeg,.gif,.webp"' : 'multiple'} aria-label="${label}">
    </label>`;
  }
  function destinations(selected = '') {
    const groups = db.collections.filter(inSpace(ws));
    return opt('', groups.length ? 'ไม่เพิ่มในคอลเลกชัน' : 'ยังไม่มีคอลเลกชันในวิชานี้', selected) +
      groups.map(c => opt(c.id, c.name, selected)).join('');
  }

  const required = !isResource && !isImage;
  const titleHint = isResource ? 'หากเว้นว่างจะใช้ชื่อไฟล์หรือเว็บไซต์' : isImage ? 'หากเว้นว่างจะใช้ชื่อไฟล์' : titleLabel;
  const bodyLabel = isNote ? 'เนื้อหาโน้ต' : isImage ? 'คำบรรยายภาพ' : 'คำอธิบาย';
  const bodyHint = isPost ? 'แบ่งปันเนื้อหาหรือสรุปบทเรียน...' : isNote ? 'จดสิ่งที่อยากจำ...' : 'เพิ่มรายละเอียด (ถ้ามี)';
  const fields = [
    pickSpace ? field('เวิร์กสเปซ', `<select name="ws">${wsOptions(ws)}</select>`) : '',
    requiresArea ? field('พื้นที่หัวข้อ <b aria-hidden="true">*</b>',
      `<select name="area" required>${areaOptions(ws,original?.area||areaId||preferredArea(ws)?.id)}</select>`) +
      textField('areaTitle','ชื่อพื้นที่หัวข้อใหม่ <b aria-hidden="true">*</b>','','เช่น เทคนิคการอินทิเกรต',80) : '',
    textField('title', titleLabel + (required ? ' <b aria-hidden="true">*</b>' : ''), original?.title, titleHint, 140,
      required ? 'required autofocus' : 'autofocus'),
    field(bodyLabel, `<textarea name="body" rows="${isNote || isPost ? 4 : 2}" maxlength="${isNote ? 600 : 10000}" placeholder="${bodyHint}">${esc(original?.body)}</textarea>`)
  ];
  if (isSpace) fields.push(covers());
  if (isNote || isGroup) fields.push(colors());
  if (isGroup) {
    fields.push(choices('layout', 'รูปแบบการแสดงผล', Object.entries(layouts).map(
      ([key, [symbol, label]]) => [key, label, icon(symbol,16) + label]), 'stack', 'editor-layouts'));
    if (included) fields.push(`<div class="editor-file">${itemIcon(included)}<span class="truncate">เพิ่ม ${esc(included.title)} ในคอลเลกชันนี้</span></div>`);
  }
  if (isPost) {
    fields.push(`<div class="editor-pair">
      ${textField('subject', 'วิชา', original?.subject || space(ws).name, 'ชื่อวิชา', 140)}
      ${textField('topic', 'บทหรือหัวข้อ', original?.topic, 'เช่น บทที่ 2', 140)}</div>`,
    textField('tags', 'แท็ก', original?.tags.join(', '), 'คั่นด้วยจุลภาค เช่น สรุป, แบบฝึกหัด', 300));
  }
  if (isResource) fields.push(textField('url', 'ลิงก์เว็บไซต์ หรือเลือกไฟล์ด้านล่าง', '', 'https://...', 2048, 'type="url"'));
  if (isPost || isImage || isResource) {
    fields.push(`<div class="editor-pair">${!isResource ? picker(true) : ''}${!isImage ? picker(false) : ''}</div>
      <div class="editor-files" aria-live="polite"></div>`);
  }
  if (!isSpace && !isGroup && !original) {
    fields.push(field('คอลเลกชัน', `<select name="destination">${destinations(collectionId)}</select>`));
  }

  const errorId = uid();
  const dialog = modal(heading, `<form class="ks-editor-form" novalidate>
    <div class="dialog-body">${fields.join('')}</div>
    <div id="${errorId}" class="editor-error" role="alert"></div>
    <footer>${btn('close','','ยกเลิก','btn')}<button class="btn primary" type="submit">${submitText}</button></footer>
  </form>`, 'ks-editor');
  const form = $('form', dialog);
  const control = name => form.elements.namedItem(name);
  const value = name => control(name)?.value.trim() || '';
  const submit = $('[type="submit"]', form);
  const alert = $('.editor-error', form);
  function clearError() {
    alert.textContent = '';
    for (const input of $$('[aria-invalid]', form)) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }
  function invalid(message, name) {
    alert.textContent = message;
    const input = control(name);
    if (input) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', errorId);
      input.focus();
    }
  }
  form.oninput = clearError;
  function toggleAreaTitle() {
    const input=control('areaTitle');
    if(!input)return;
    input.required=value('area')==='new';
    input.closest('label').hidden=!input.required;
  }
  if(requiresArea) {
    toggleAreaTitle();
    control('area').onchange=toggleAreaTitle;
  }
  if (pickSpace) control('ws').onchange = () => {
    const previous = space(ws);
    ws = value('ws');
    if (isPost && value('subject') === previous.name) control('subject').value = space(ws).name;
    if (!isGroup) control('destination').innerHTML = destinations();
    if(requiresArea) {
      control('area').innerHTML=areaOptions(ws,preferredArea(ws)?.id);
      toggleAreaTitle();
    }
  };
  if (isNote) control('body').style.background = noteColors[value('color')];
  form.onchange = e => {
    if (isNote && e.target.name === 'color') control('body').style.background = noteColors[value('color')];
    if (e.target.name === 'cover') $('.editor-cover', form).innerHTML = KSCovers.render(value('cover'));
  };

  // Keep the original post attachments intact. New selections can be removed
  // individually without making the user re-enter any other fields.
  let pending = [];
  let image = original?.image || '';
  let imageName = '';
  const filesPanel = $('.editor-files', form);
  function showFiles() {
    const row = (name, symbol, key) => `<div class="editor-file">${symbol}
      <span class="truncate grow">${esc(name)}</span>
      ${key === undefined ? '' : `<button type="button" class="square" data-remove="${key}" aria-label="นำ ${esc(name)} ออก">${icon('X',16)}</button>`}</div>`;
    filesPanel.innerHTML = (image ? row(imageName || 'ภาพปก', picture(image), 'image') : '') +
      (original?.attachments || []).map(file => row(file.name, icon('Paperclip',16))).join('') +
      pending.map((file, index) => row(file.name, icon('Paperclip',16), index)).join('');
  }
  if (filesPanel) {
    showFiles();
    filesPanel.onclick = event => {
      const remove = event.target.closest('[data-remove]');
      if (!remove) return;
      if (remove.dataset.remove === 'image') image = imageName = '';
      else pending.splice(Number(remove.dataset.remove), 1);
      clearError();
      showFiles();
    };
  }
  if (control('files')) control('files').onchange = e => {
    pending.push(...e.target.files);
    e.target.value = '';
    showFiles();
  };
  if (control('picture')) control('picture').onchange = async e => {
    const file = e.target.files[0];
    if (!file) return;
    e.target.value = '';
    e.target.disabled = submit.disabled = true;
    submit.textContent = 'กำลังย่อรูป…';
    try {
      image = await KSFiles.readImage(file);
      imageName = file.name;
      showFiles();
    } catch (err) {
      e.target.disabled = false;
      invalid(err.message, 'picture');
    } finally {
      e.target.disabled = submit.disabled = false;
      submit.textContent = submitText;
    }
  };

  function record(title, attachments) {
    const body = value('body');
    const created = { id: uid(), created: Date.now(), author: db.currentUser };
    if (isSpace) return { ...created, name:title, description:body, members:1, cover:value('cover') };
    const position = original || { ...created, ws, ...(requiresArea?{}:placeObject(ws)) };
    if (isGroup) return {
      ...position, name:title, description:body, color:value('color'),
      layout:value('layout'), items: included ? [included.id] : []
    };
    const data = {
      subject:space(ws).name, tags:[], comments:[], reactions:{}, ...position,
      type, title, body, attachments
    };
    if (isImage || isPost) data.image = image;
    if (isNote) data.color = value('color');
    if (isPost) {
      data.subject = value('subject') || space(ws).name;
      data.topic = value('topic');
      data.tags = [...new Set(value('tags').split(/[,，#]/).map(s => s.trim()).filter(Boolean))];
    }
    return data;
  }

  function commit(next) {
    const records = isSpace ? db.workspaces : isGroup ? db.collections : db.items;
    const destination = group(value('destination'));
    const hasUploads = pending.length || imageName;
    // Estimate UTF-16 storage and leave room for the next viewport update.
    if (hasUploads) {
      const size = JSON.stringify(db).length + JSON.stringify(next).length - (original ? JSON.stringify(original).length : 0);
      if (size * 2 > 5 * 1024 * 1024 - 16384) {
        return invalid('พื้นที่จัดเก็บในเบราว์เซอร์ไม่พอ กรุณาใช้รูปหรือไฟล์ที่เล็กลง');
      }
    }
    let area,oldHeight;
    if(requiresArea){
      area=areaById(value('area'));
      if(value('area')==='new'){
        area=makeArea(ws,value('areaTitle'));
        db.areas.push(area);
      }
      if(!area||area.ws!==ws)return invalid('กรุณาเลือกพื้นที่หัวข้อ','area');
      oldHeight=area.h;
      placeInArea(next,area,original?.area===area.id);
    }
    const index = original ? records.indexOf(original) : records.length;
    records[index] = next;
    if (destination) destination.items.push(next.id);
    // Browser quotas vary. Roll back rejected uploads, keeping the draft open.
    if (!save() && hasUploads) {
      if (original) records[index] = original;
      else records.pop();
      if (destination) destination.items.pop();
      if(area)area.h=oldHeight;
      if(requiresArea&&value('area')==='new')db.areas.pop();
      return invalid('บันทึกไฟล์ไม่ได้ กรุณาตรวจสอบพื้นที่จัดเก็บในเบราว์เซอร์ หรือนำไฟล์ออกแล้วลองอีกครั้ง');
    }
    finishEditor(next.id);
  }

  form.onsubmit = async event => {
    event.preventDefault();
    if (submit.disabled) return;
    clearError();
    const title = value('title');
    if (required && !title) return invalid('กรุณากรอก' + titleLabel, 'title');
    if(requiresArea&&value('area')==='new'&&!value('areaTitle'))return invalid('กรุณาตั้งชื่อพื้นที่หัวข้อก่อนเผยแพร่','areaTitle');
    if (isImage && !image) return invalid('กรุณาเลือกรูปภาพที่ต้องการเพิ่ม', 'picture');
    const attachments = [...(original?.attachments || [])];
    if (isResource && value('url')) {
      try {
        const url = new URL(value('url'));
        if (!/^https?:$/.test(url.protocol) || url.username || url.password) throw new Error();
        attachments.push({ name:url.hostname, url:url.href });
      } catch {
        return invalid('กรุณากรอกลิงก์เว็บไซต์ที่ขึ้นต้นด้วย https:// หรือ http://', 'url');
      }
    }
    if (isResource && !pending.length && !attachments.length) return invalid('กรุณาเลือกไฟล์หรือใส่ลิงก์เว็บไซต์', 'url');
    if (pending.length) {
      const body = $('.dialog-body', form);
      body.inert = submit.disabled = true;
      submit.textContent = 'กำลังอ่านไฟล์…';
      try {
        attachments.push(...await KSFiles.read(pending));
      } catch (err) {
        body.inert = false;
        return invalid(err.message, 'files');
      } finally {
        body.inert = submit.disabled = false;
        submit.textContent = submitText;
      }
    }
    if (dialog.open) commit(record(title || imageName || attachments[0]?.name, attachments));
  };
}

actions.new = type => openEditor(type);
actions['new-space'] = () => openEditor('space');
actions.edit = id => {
  const o=item(id);
  if(o?.author===db.currentUser&&['post','note'].includes(o.type))openEditor(o.type,{ws:o.ws,editId:id});
};
