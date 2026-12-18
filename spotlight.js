'use strict';

let spotlight=null;
function hideSpotlight() {
  if(!spotlight)return;
  const {controller,observer,ring,el}=spotlight;
  controller.abort();
  observer.disconnect();
  el.classList.remove('spotlit');
  ring.remove();
  spotlight=null;
}
function showSpotlight(id) {
  hideSpotlight();
  const el=canvas?.find(id);
  if(!el)return;
  el.classList.remove('found');
  el.classList.add('spotlit');
  const ring=document.createElement('div');
  ring.className='spotlight-window';
  ring.innerHTML='<span>คลิกเพื่อเปิด · Esc เพื่อปิดไฮไลต์</span>';
  ring.setAttribute('role','status');
  document.body.append(ring);
  const controller=new AbortController();
  const observer=new ResizeObserver(position);
  spotlight={controller,observer,ring,el};
  function position() {
    if(!el.isConnected||spotlight?.el!==el)return;
    const {x,y,w,h}=canvas.bounds(el);
    const k=Math.min(1.1,(canvas.root.clientWidth-56)/w,(canvas.root.clientHeight-172)/h);
    canvas.anchor(canvas.midpoint(),{x:x+w/2,y:y+h/2},Math.max(.1,k));
    const rect=el.getBoundingClientRect();
    Object.assign(ring.style,{left:(rect.left-8)+'px',top:(rect.top-8)+'px',
      width:(rect.width+16)+'px',height:(rect.height+16)+'px'});
  }
  // The overlay has a transparent center. The real card stays interactive.
  position();
  observer.observe(el);
  observer.observe(canvas.root);
  for(const type of ['pointerdown','keydown','wheel']) {
    window.addEventListener(type,hideSpotlight,{capture:true,signal:controller.signal});
  }
}
