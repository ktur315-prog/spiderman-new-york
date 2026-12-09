export class MobileControls {
  constructor(){this.axis={x:0,y:0};this.handlers=()=>{};this._bindStick();document.querySelectorAll('[data-action]').forEach(b=>{
    const name=b.dataset.action;
    const down=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);this.handlers(name,true);};
    const up=e=>{e.preventDefault();this.handlers(name,false);};
    b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
  });}
  onAction(fn){this.handlers=fn;}
  _bindStick(){
    const zone=document.querySelector('#stick-zone'),knob=document.querySelector('#stick');
    let active=null;
    const update=e=>{const r=zone.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
      const dx=e.clientX-cx,dy=e.clientY-cy,max=43,len=Math.hypot(dx,dy),s=Math.min(1,max/Math.max(len,1));
      this.axis={x:dx*s/max,y:dy*s/max};knob.style.transform=`translate(${dx*s}px,${dy*s}px)`;};
    zone.addEventListener('pointerdown',e=>{active=e.pointerId;zone.setPointerCapture(active);update(e);});
    zone.addEventListener('pointermove',e=>{if(e.pointerId===active)update(e);});
    const end=e=>{if(e.pointerId!==active)return;active=null;this.axis={x:0,y:0};knob.style.transform='translate(0,0)';};
    zone.addEventListener('pointerup',end);zone.addEventListener('pointercancel',end);
  }
}