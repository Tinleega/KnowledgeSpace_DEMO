'use strict';

// Paths and pen widths use world units. They follow the board transform, not
// individual cards. Erasing or traversing history affects only the active author.
window.KSDrawing = (() => {
  const colors = [
    ['#1d2b45','ดำ'], ['#285fe9','น้ำเงิน'], ['#8750de','ม่วง'],
    ['#df3c57','แดง'], ['#089776','เขียว'], ['#ffc21f','เหลือง']
  ];
  const tools = {
    pen: { title:'ปากกา', widths:[2, 4, 8], color:1, size:1, icon:icon('Pencil',18) },
    marker: { title:'ปากกาไฮไลต์', widths:[10, 19, 30], color:5, size:1,
      icon:icon('Highlighter',18) },
    erase: { title:'ยางลบเส้นของฉัน', widths:[6, 11, 17], size:1,
      icon:icon('Eraser',18) }
  };
  let mode = 'pen';
  const strokes = () => (db.strokes || []).filter(inSpace(current));
  const mine = s => s.author === db.currentUser && s.ws === current;
  const round = x => Math.round(x * 10) / 10;
  const layer = () => $('.world .drawing-layer');

  // Key by the demo object so a reset never lets undo restore cleared strokes.
  const histories = new WeakMap();
  function history() {
    if (!histories.has(db)) histories.set(db, new Map());
    const entries = histories.get(db);
    const key = current + ':' + db.currentUser;
    if (!entries.has(key)) {
      const undo = strokes().filter(mine).map(s => ({ added:[s], removed:[] }));
      entries.set(key, { undo, redo:[] });
    }
    return entries.get(key);
  }

  function controls() {
    return '<div class="drawing-tools float" hidden role="toolbar" aria-label="เครื่องมือวาดภาพ"></div>';
  }
  function updatePanel() {
    const panel = $('.drawing-tools');
    if (!panel || panel.hidden) return;
    const state = history();
    const tool = tools[mode];
    const pressed = yes => `aria-pressed="${yes}"`;
    const button = (value, label, name, enabled) => btn('draw-history',value,icon(name,18),'square',label,enabled ? '' : 'disabled');
    panel.innerHTML = `<div class="brushes">
      ${Object.entries(tools).map(([id,t]) => btn('draw-mode',id,t.icon,'square',t.title,pressed(id===mode))).join('')}
    </div><span class="vline"></span><div class="swatches">
      ${colors.map(([color,name],i) => btn('draw-color',i,`<i style="--ink-color:${color}"></i>`,
        'ink-color','สี'+name,pressed(i===tool.color)+(mode==='erase' ? ' disabled' : ''))).join('')}
    </div><span class="vline"></span><div class="ink-widths">
      ${tool.widths.map((w,i) => btn('draw-width',i,`<i style="--ink-width:${[4,8,13][i]}px"></i>`,
        'ink-width',`ขนาด${['เล็ก','กลาง','ใหญ่'][i]} (${w} px)`,pressed(i===tool.size))).join('')}
    </div><span class="vline"></span><div class="ink-history">
      ${button('undo','เลิกทำ (Ctrl+Z)','Undo2',state.undo.length)}
      ${button('redo','ทำซ้ำ (Ctrl+Shift+Z)','Redo2',state.redo.length)}
      ${btn('tool','select',icon('Check',16)+'เสร็จ','ink-done','ออกจากโหมดวาด (Esc)')}
    </div>`;
    $('#viewport').classList.toggle('is-erasing', mode === 'erase');
  }
  function modeChanged(tool) {
    const panel = $('.drawing-tools');
    if (panel.hidden && tool === 'draw' && mode === 'erase') mode = 'pen';
    panel.hidden = tool !== 'draw';
    updatePanel();
  }

  // The SVG is unclipped so negative coordinates and distant paths remain visible.
  function pathData(points) {
    let path = 'M' + points[0] + ' ' + points[1];
    if (points.length === 2) return path + 'l0.01 0';
    for (let i = 2; i < points.length - 2; i += 2) {
      const x = points[i], y = points[i+1];
      path += `Q${x} ${y} ${round((x + points[i+2])/2)} ${round((y + points[i+3])/2)}`;
    }
    return path + 'L' + points.at(-2) + ' ' + points.at(-1);
  }
  function strokeMarkup(s) {
    return `<path data-stroke="${esc(s.id)}" data-author="${esc(s.author)}" stroke="${esc(s.color)}"
      stroke-width="${esc(s.width)}" opacity="${s.kind === 'marker' ? 0.4 : 1}" d="${esc(pathData(s.points))}"/>`;
  }
  function render() {
    return `<svg class="drawing-layer" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"
      fill="none" stroke-linecap="round" stroke-linejoin="round">${strokes().map(strokeMarkup).join('')}</svg>`;
  }
  function bounds(list = strokes()) {
    if (!list.length) return null;
    let x = Infinity, y = Infinity, right = -Infinity, bottom = -Infinity;
    for (const { width, points } of list) {
      for (let i = 0; i < points.length; i += 2) {
        x = Math.min(x, points[i] - width/2);
        y = Math.min(y, points[i+1] - width/2);
        right = Math.max(right, points[i] + width/2);
        bottom = Math.max(bottom, points[i+1] + width/2);
      }
    }
    return { x, y, w:right-x, h:bottom-y };
  }

  function apply(added, removed) {
    const ids = new Set(removed.filter(mine).map(s => s.id));
    db.strokes = (db.strokes || []).filter(s => !mine(s) || !ids.has(s.id));
    db.strokes.push(...added.filter(mine));
    db.strokes.sort((a,b) => a.created - b.created);
    layer().innerHTML = strokes().map(strokeMarkup).join('');
    updatePanel();
    queueSave();
  }
  function commit(added, removed, preview) {
    const state = history();
    state.undo.push({ added, removed });
    state.redo.length = 0;
    // Keep existing SVG nodes intact on the frequent append-only path.
    if (preview && preview === layer().lastElementChild && mine(added[0])) {
      preview.setAttribute('d', pathData(added[0].points));
      db.strokes.push(added[0]);
      updatePanel();
      queueSave();
      return;
    }
    apply(added, removed);
  }
  function traverse(direction) {
    if (canvas?.tool !== 'draw' || canvas.gesture) return;
    const state = history();
    const operation = state[direction].pop();
    if (!operation) return;
    const undo = direction === 'undo';
    state[undo ? 'redo' : 'undo'].push(operation);
    if (undo) apply(operation.removed, operation.added);
    else apply(operation.added, operation.removed);
  }

  function choose(key, value) {
    if (canvas?.tool !== 'draw' || canvas.gesture) return;
    if (key === 'mode') mode = value;
    else tools[mode][key] = Number(value);
    updatePanel();
    $('#viewport').focus({ preventScroll:true });
  }
  Object.assign(actions, {
    'draw-mode':id => choose('mode',id),
    'draw-color':id => choose('color',id),
    'draw-width':id => choose('size',id),
    'draw-history':traverse
  });
  document.addEventListener('keydown', e => {
    if (canvas?.tool !== 'draw' || $('dialog[open]') || e.defaultPrevented || e.altKey) return;
    if (e.target.closest('textarea, input, select, [contenteditable]')) return;
    if ((e.ctrlKey || e.metaKey) && ['KeyZ','KeyY'].includes(e.code)) {
      e.preventDefault();
      traverse(e.shiftKey || e.code === 'KeyY' ? 'redo' : 'undo');
    }
  });

  // Distance from an eraser sample to each segment, including one-point dots.
  function hits(stroke, point, radius) {
    const p = stroke.points;
    const limit = (radius + stroke.width / 2) ** 2;
    let x = p[0], y = p[1];
    if ((point.x-x)**2 + (point.y-y)**2 <= limit) return true;
    for (let i = 2; i < p.length; i += 2) {
      const dx = p[i]-x, dy = p[i+1]-y;
      const t = ((point.x-x)*dx + (point.y-y)*dy) / (dx*dx + dy*dy || 1);
      const fraction = Math.max(0, Math.min(1, t));
      if ((point.x-x-fraction*dx)**2 + (point.y-y-fraction*dy)**2 <= limit) return true;
      x = p[i];
      y = p[i+1];
    }
    return false;
  }
  function beginErase(origin, radius, scale) {
    const nodes = new Map($$('path[data-stroke]',layer()).map(node => [node.dataset.stroke,node]));
    const candidates = strokes().map(s => ({ stroke:s, box:bounds([s]), node:nodes.get(s.id) }));
    const removed = new Set();
    let previous = origin, blocked = false;
    const cursor = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    cursor.setAttribute('r',radius);
    cursor.setAttribute('stroke-width',1.4/scale);
    layer().append(cursor);

    function sample(point) {
      for (const { stroke, box, node } of candidates) {
        if (removed.has(stroke) || point.x < box.x-radius || point.x > box.x+box.w+radius ||
            point.y < box.y-radius || point.y > box.y+box.h+radius || !hits(stroke,point,radius)) continue;
        if (mine(stroke)) {
          removed.add(stroke);
          node.style.visibility = 'hidden';
        } else blocked = true;
      }
    }
    sample(origin);
    function move(point) {
      cursor.setAttribute('cx',point.x);
      cursor.setAttribute('cy',point.y);
      const dx = point.x - previous.x, dy = point.y - previous.y;
      // Interpolate fast sweeps so they do not skip thin lines between events.
      const steps = Math.ceil(Math.hypot(dx,dy) / radius);
      for (let i = 1; i <= steps; i++) {
        sample({ x:previous.x + dx*i/steps, y:previous.y + dy*i/steps });
      }
      previous = point;
    }
    move(origin);
    return {
      move,
      finish() {
        cursor.remove();
        if (removed.size) commit([], Array.from(removed));
        if (blocked) toast('ลบได้เฉพาะเส้นที่คุณวาดเอง');
      },
      cancel() {
        cursor.remove();
        for (const s of removed) nodes.get(s.id).style.visibility = '';
      }
    };
  }

  function begin(origin, scale) {
    const tool = tools[mode];
    const width = tool.widths[tool.size];
    if (mode === 'erase') return beginErase(origin, width/scale, scale);
    const points = [round(origin.x),round(origin.y)];
    const stroke = {
      id:uid(), ws:current, author:db.currentUser, created:Date.now(),
      kind:mode, color:colors[tool.color][0], width, points
    };
    layer().insertAdjacentHTML('beforeend',strokeMarkup(stroke));
    const preview = layer().lastElementChild;
    let frame;
    return {
      move(point) {
        if (Math.hypot(point.x-points.at(-2),point.y-points.at(-1)) * scale < 1.2) return;
        points.push(round(point.x),round(point.y));
        if (!frame) frame = requestAnimationFrame(() => {
          preview.setAttribute('d',pathData(points));
          frame = null;
        });
      },
      finish() {
        cancelAnimationFrame(frame);
        commit([stroke], [], preview);
      },
      cancel() {
        cancelAnimationFrame(frame);
        preview.remove();
      }
    };
  }
  return { begin, bounds, render, controls, modeChanged };
})();

const drawingControls = KSDrawing.controls;
const renderDrawing = KSDrawing.render;
const drawingModeChanged = KSDrawing.modeChanged;
