import {clamp} from './world.mjs';
import {unlock} from './sound.mjs';
export const view={yaw:0,pitch:.33};
const defaults=()=>{view.yaw=0;view.pitch=.33;};
export function controls({canvas,send,read,modal,close,again}){
  const keys=new Set(),pad=document.querySelector('#pad'),knob=pad.firstElementChild;
  const allowed=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Space','KeyE','KeyF','KeyC','KeyQ','KeyR']);
  const buttons=[...document.querySelectorAll('[data-key]')];
  let drag=null,stick=null,ax=0,az=0;
  function working(){return read().phase==='playing'&&modal.hidden;}
  function transmit(code){
    if(!working())return;
    const r=read(),p=r.players.find(v=>v.id===r.self);
    if(!p)return;
    const key=(a,b)=>keys.has(a)||keys.has(b)?1:0;
    const dx=clamp(ax+key('KeyD','ArrowRight')-key('KeyA','ArrowLeft'),-1,1);
    const dz=clamp(az+key('KeyS','ArrowDown')-key('KeyW','ArrowUp'),-1,1);
    const yaw=p.mode==='walk'?view.yaw:0,c=Math.cos(yaw),s=Math.sin(yaw);
    send({type:'input',x:c*dx+s*dz,z:-s*dx+c*dz,e:keys.has('KeyE'),
      run:!!key('ShiftLeft','ShiftRight')||Math.hypot(ax,az)>.917,
      jump:code==='Space',call:code==='KeyF'});
  }
  function press(code,on){
    if(keys.has(code)===on)return;
    if(on)keys.add(code);else keys.delete(code);
    if(code==='KeyC'&&on)defaults();
    for(const btn of buttons)btn.classList.toggle('pressed',keys.has(btn.dataset.key));
    transmit(on?code:'');
  }
  function pause(){
    keys.clear();drag=null;stick=null;ax=az=0;knob.style.transform='';
    for(const btn of buttons)btn.classList.remove('pressed');
    if(read().phase==='playing')send({type:'input',x:0,z:0,e:false,run:false});
  }
  function reset(){pause();defaults()}
  window.addEventListener('keydown',e=>{
    if(e.code==='Escape'&&!modal.hidden){close();return;}
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    if(read().phase==='won'&&e.code==='KeyR'){again();return;}
    if(!working()||!allowed.has(e.code))return;
    e.preventDefault();unlock();press(e.code,true);
  });
  window.addEventListener('keyup',e=>{
    if(!keys.has(e.code))return;
    e.preventDefault();press(e.code,false);
  });
  window.addEventListener('blur',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();else transmit()});
  for(const btn of buttons){
    btn.addEventListener('pointerdown',e=>{
      if(!working())return;e.preventDefault();unlock();btn.setPointerCapture(e.pointerId);press(btn.dataset.key,true);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])btn.addEventListener(type,()=>press(btn.dataset.key,false));
  }
  document.querySelector('#resetCam').onclick=()=>{defaults();transmit()};
  function pan(e){
    if(stick!==e.pointerId)return;
    const b=pad.getBoundingClientRect();
    const x=(e.clientX-b.left-b.width/2)/(.365*b.width),z=(e.clientY-b.top-b.height/2)/(.365*b.height);
    const norm=Math.max(1,Math.hypot(x,z));
    ax=Math.abs(x)<.11?0:x/norm;az=Math.abs(z)<.11?0:z/norm;
    knob.style.transform='translate('+ax*36+'px,'+az*36+'px)';transmit();
  }
  pad.addEventListener('pointerdown',e=>{
    if(!working())return;unlock();stick=e.pointerId;pad.setPointerCapture(stick);pan(e);
  });
  pad.addEventListener('pointermove',pan);
  pad.addEventListener('lostpointercapture',e=>{
    if(e.pointerId!==stick)return;
    stick=null;knob.style.transform='';ax=az=0;transmit();
  });
  canvas.addEventListener('pointerdown',e=>{
    if(!working()||drag)return;
    unlock();canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};
  });
  canvas.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId)return;
    view.yaw-=(e.clientX-drag.x)*.0062;
    view.pitch=clamp(view.pitch+(e.clientY-drag.y)*.004,-.016,1.19);
    drag.x=e.clientX;drag.y=e.clientY;
    if(keys.size||stick!==null)transmit();
  });
  canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null});
  function rotate(dt){
    const r=read(),p=r.players.find(v=>v.id===r.self);
    if(p?.mode==='fly'||r.danger&&p?.z< -42){
      if(Math.abs(view.yaw)>.001){defaults();transmit()}
      return;
    }
    if(keys.has('KeyQ')||keys.has('KeyR')){
      view.yaw+=dt*1.82*(Number(keys.has('KeyQ'))-Number(keys.has('KeyR')));transmit();
    }
  }
  setInterval(()=>{if(working()&&(keys.size||stick!==null))transmit()},240);
  return {pause,reset,rotate};
}
