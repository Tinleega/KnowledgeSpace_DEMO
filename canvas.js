// World coordinates are in unscaled CSS pixels. Only the viewport owns a transform.
(() => {
  const controls = [
    'button', 'input', 'select', 'option', 'textarea', 'label', 'a', 'summary',
    'audio', 'video', 'iframe', '[contenteditable]', '[data-interactive]',
  ].join(',');
  const card = '.object[data-id]';
  const tools = ['select', 'pan', 'draw'];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  class KSCanvas {
    constructor(root, options = {}) {
      this.root = root;
      this.world = root.querySelector('.world');
      this.options = options;
      this.tool = tools.includes(options.tool) ? options.tool : 'select';
      this.pointers = new Map();
      this.controller = new AbortController();
      this.oldTouchAction = root.style.touchAction;
      root.style.touchAction = 'none';
      root.classList.toggle('is-pan', this.tool === 'pan');
      root.classList.toggle('is-drawing', this.tool === 'draw');

      const listen = (target, event, handler) => target.addEventListener(event, handler, {
        signal: this.controller.signal, passive: false,
      });
      listen(root, 'pointerdown', e => this.start(e));
      listen(root, 'pointermove', e => this.move(e));
      listen(root, 'pointerup', e => this.end(e, false));
      listen(root, 'pointercancel', e => this.end(e, true));
      listen(root, 'lostpointercapture', e => this.end(e, true));
      listen(root, 'wheel', e => {
        if (this.tool !== 'draw' && e.target.closest(controls) && !e.ctrlKey) return;
        e.preventDefault();
        if (this.pointers.size || !e.deltaY) return;
        const unit = [1, 16, root.clientHeight][e.deltaMode] || 1;
        const speed = e.ctrlKey ? 0.01 : 0.002;
        this.zoomAt(Math.exp(clamp(-e.deltaY * unit * speed, -0.5, 0.5)), this.point(e));
      });
      listen(window, 'keydown', e => {
        if (e.code !== 'Space' || e.defaultPrevented || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return;
        if (e.target !== document.body && (!root.contains(e.target) || e.target.closest(controls))) return;
        e.preventDefault();
        this.setSpace(true);
      });
      listen(window, 'keyup', e => {
        if (e.code === 'Space') this.setSpace(false);
      });
      listen(window, 'blur', () => {
        this.setSpace(false);
        this.cancel();
      });

      const { x = 0, y = 0, k = 1 } = options.view || {};
      this.paint(x, y, k);
    }

    paint(x, y, k) {
      k = clamp(k, 0.05, 4);
      this.view = { x, y, k };
      this.world.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
      // Draw only every second, fourth, etc. dot at distant zoom levels.
      let step = k * 22;
      while (step < 8) step *= 2;
      this.root.style.backgroundSize = `${step}px ${step}px`;
      this.root.style.backgroundPosition = `${x}px ${y}px`;
      this.options.onView?.({ ...this.view });
    }

    point(event) {
      const rect = this.root.getBoundingClientRect();
      return {
        x: event.clientX - rect.left - this.root.clientLeft,
        y: event.clientY - rect.top - this.root.clientTop,
      };
    }

    worldPoint(point) {
      const { x, y, k } = this.view;
      return { x: (point.x - x) / k, y: (point.y - y) / k };
    }

    midpoint() {
      return { x: this.root.clientWidth / 2, y: this.root.clientHeight / 2 };
    }

    center() {
      return this.worldPoint(this.midpoint());
    }

    // Keep a fixed world point under the pointer, pinch midpoint or viewport center.
    anchor(point, world, scale) {
      const k = clamp(scale, 0.05, 4);
      this.paint(point.x - world.x * k, point.y - world.y * k, k);
    }

    zoomAt(factor, point) {
      this.anchor(point, this.worldPoint(point), this.view.k * factor);
    }

    zoomBy(factor) {
      this.zoomAt(factor, this.midpoint());
    }

    reset() {
      this.paint(0, 0, 1);
    }

    find(id) {
      return Array.from(this.world.querySelectorAll(card)).find(el => el.dataset.id === String(id));
    }

    bounds(el) {
      return {
        x: parseFloat(el.style.left) || 0, y: parseFloat(el.style.top) || 0,
        w: el.offsetWidth, h: el.offsetHeight,
      };
    }

    focus(id) {
      const el = this.find(id);
      if (!el) return false;
      const { x, y, w, h } = this.bounds(el);
      this.anchor(this.midpoint(), { x: x + w / 2, y: y + h / 2 }, 1);
      return true;
    }

    fit() {
      const all = Array.from(this.world.querySelectorAll(card + ', .area-frame'), el => this.bounds(el));
      const ink = window.KSDrawing?.bounds();
      if (ink) all.push(ink);
      if (!all.length) return this.reset();
      const left = Math.min(...all.map(b => b.x));
      const right = Math.max(...all.map(b => b.x + b.w));
      const top = Math.min(...all.map(b => b.y));
      const bottom = Math.max(...all.map(b => b.y + b.h));
      // Keep the outermost objects above the floating tools even on phones.
      const width = Math.max(1, this.root.clientWidth - 60);
      const panel = this.root.parentElement?.querySelector('.drawing-tools');
      const padding = Math.max(38, (panel?.offsetHeight || 0) + 30);
      const controls = this.root.clientWidth <= 930 ? 145 : 100;
      const height = Math.max(1, this.root.clientHeight - padding - controls);
      const k = Math.min(width / (right - left), height / (bottom - top), 1);
      this.anchor({ x: this.midpoint().x, y: padding + height / 2 }, { x: (left + right) / 2, y: (top + bottom) / 2 }, k);
    }

    setTool(tool) {
      if (tool === this.tool || !tools.includes(tool)) return;
      if (this.gesture) this.cancel();
      this.tool = tool;
      this.root.classList.toggle('is-pan', this.space || tool === 'pan');
      this.root.classList.toggle('is-drawing', tool === 'draw');
      this.options.onTool?.(tool);
    }

    setSpace(active) {
      this.space = active;
      if (active && this.gesture?.kind === 'draw') {
        this.gesture.stroke.finish();
        const [origin] = this.pointers.values();
        this.gesture = { kind:'pan', origin, view:this.view, pan:true, moved:true };
        this.root.classList.add('is-panning');
      }
      this.root.classList.toggle('is-pan', active || this.tool === 'pan');
    }

    start(e) {
      if (e.button !== 0 && e.button !== 1) return;
      if (this.tool !== 'draw' && e.target.closest(controls)) return;
      if (e.defaultPrevented || this.pointers.size >= 2) return;
      e.preventDefault();
      const origin = this.point(e);
      this.root.setPointerCapture(e.pointerId);
      this.pointers.set(e.pointerId, origin);

      if (this.pointers.size === 2) {
        // A second finger takes precedence over dragging. Do not publish a partial move.
        this.restoreGesture();
        const pinch = this.pinch();
        this.gesture = {
          kind: 'pinch', world: this.worldPoint(pinch.mid),
          initial: pinch.length, scale: this.view.k,
        };
        this.lastClick = null;
        this.root.classList.add('is-panning');
        return;
      }

      const pan = this.tool === 'pan' || this.space || e.button === 1;
      if (!pan && this.tool === 'draw') {
        this.root.focus?.({ preventScroll:true });
        const stroke = window.KSDrawing.begin(this.worldPoint(origin), this.view.k);
        this.gesture = { kind:'draw', stroke };
        this.lastClick = null;
        return;
      }
      const el = pan ? null : e.target.closest(card);
      this.gesture = {
        kind: el ? 'card' : 'pan', origin, view: this.view, pan, el,
        id: el?.dataset.id, bounds: el && this.bounds(el),
        threshold: e.pointerType === 'touch' ? 7 : 4,
      };
    }

    pinch() {
      const [a, b] = this.pointers.values();
      return {
        mid: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 },
        length: Math.max(1, distance(a, b)),
      };
    }

    move(e) {
      if (!this.pointers.has(e.pointerId)) return;
      const g = this.gesture;
      const point = this.point(e);
      this.pointers.set(e.pointerId, point);
      if (g.kind === 'blocked') return;
      if (g.kind === 'draw') {
        // Preserve fine pen input on browsers which group several samples per frame.
        const samples = e.getCoalescedEvents?.() || [];
        for (const sample of samples) g.stroke.move(this.worldPoint(this.point(sample)));
        g.stroke.move(this.worldPoint(point));
        return;
      }
      if (g.kind === 'pinch') {
        const { mid, length } = this.pinch();
        this.anchor(mid, g.world, g.scale * length / g.initial);
        return;
      }
      if (!g.moved) {
        if (distance(point, g.origin) < g.threshold) return;
        g.moved = true;
        this.lastClick = null;
        if (g.kind === 'pan') {
          this.root.classList.add('is-panning');
        } else {
          if (this.options.canMove?.(g.id) === false) {
            g.kind = 'blocked';
            this.options.onBlocked?.(g.id);
            return;
          }
          this.options.onSelect?.(g.id);
          // Selection may have replaced the card or torn down the viewport.
          if (this.gesture !== g) return;
          g.el = this.find(g.id);
          g.el?.classList.add('is-dragging');
        }
      }
      const dx = point.x - g.origin.x;
      const dy = point.y - g.origin.y;
      if (g.kind === 'pan') {
        this.paint(g.view.x + dx, g.view.y + dy, g.view.k);
      } else if (g.el) {
        const x = g.bounds.x + dx / g.view.k;
        const y = g.bounds.y + dy / g.view.k;
        const position = this.options.onDrag?.(g.id, x, y);
        g.x = position?.x ?? x;
        g.y = position?.y ?? y;
        g.el.style.left = `${g.x}px`;
        g.el.style.top = `${g.y}px`;
      }
    }

    end(e, cancelled) {
      if (!this.pointers.has(e.pointerId)) return;
      if (!cancelled && this.pointers.size === 1) this.move(e);
      const g = this.gesture;
      if (!g) return;
      this.pointers.delete(e.pointerId);
      if (this.pointers.size) {
        // The remaining finger can continue panning, but cannot trigger a click.
        const [origin] = this.pointers.values();
        this.gesture = { kind: 'pan', origin, view: this.view, pan: true, moved: true };
        return;
      }
      if (cancelled) return this.cancel();
      this.gesture = null;
      this.root.classList.remove('is-panning');
      if (g.kind === 'blocked') return;
      if (g.kind === 'draw') return g.stroke.finish();
      g.el?.classList.remove('is-dragging');
      if (g.moved) {
        if (g.el) this.options.onMove?.(g.id, g.x, g.y);
      } else if (!g.pan) {
        this.select(g);
      }
    }

    select(g) {
      const now = performance.now();
      const last = this.lastClick;
      const open = g.el && (g.el.hasAttribute('data-open') ||
        (last?.id === g.id && now - last.time < 400 && distance(last.point, g.origin) < 10));
      this.lastClick = open || !g.el ? null : { id: g.id, time: now, point: g.origin };
      this.options.onSelect?.(g.id ?? null);
      if (open && !this.controller.signal.aborted) this.options.onOpen?.(g.id);
    }

    restoreGesture() {
      const g = this.gesture;
      if (g?.kind === 'draw') return g.stroke.cancel();
      if (g?.kind !== 'card' || !g.moved) return;
      this.options.onDragCancel?.(g.id);
      if (!g.el) return;
      g.el.classList.remove('is-dragging');
      g.el.style.left = `${g.bounds.x}px`;
      g.el.style.top = `${g.bounds.y}px`;
    }

    cancel() {
      this.restoreGesture();
      this.gesture = null;
      this.lastClick = null;
      for (const id of this.pointers.keys()) {
        if (this.root.hasPointerCapture(id)) this.root.releasePointerCapture(id);
      }
      this.pointers.clear();
      this.root.classList.remove('is-panning');
    }

    destroy() {
      this.controller.abort();
      this.cancel();
      this.root.classList.remove('is-pan', 'is-drawing');
      this.root.style.touchAction = this.oldTouchAction;
    }
  }

  window.KSCanvas = KSCanvas;
})();
