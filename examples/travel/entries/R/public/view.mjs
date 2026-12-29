import {T,V} from './art.mjs';
import {height,ground,soaring,clamp,mix,fade} from './world.mjs';
import {atmosphere} from './sky.mjs';
import {landscape} from './land.mjs';
import {devices} from './devices.mjs';
import {explorer} from './traveler.mjs';
import {postcard} from './postcard.mjs';
import {breeze} from './breeze.mjs';

const homeActors=[0,1].map(seat=>({
  id:'home'+seat,seat,x:seat?.89:-.89,y:height(0,0),z:seat?-.23:.13,speed:0,face:seat?-.24:.26,
  call:0,jump:0,mode:'walk',e:false,boost:0
}));
export const lobby={room:'',phase:'lobby',self:'',players:[],coop:0,discoveries:0,rescues:0,keepsakes:0,open:0,round:0};

export function cameraPlan(mode,pos,v,ratio,t,r,view,compact){
  const x=pos.x,y=pos.y,z=pos.z,d=-z,portrait=ratio<.94;
  const settings=(eye,focus,fov,ox=0,oy=0)=>({eye,focus,fov,ox,oy});
  if(mode==='lobby'){
    const narrow=compact&&ratio<1.24;
    const eye=V(.22+Math.sin(t*.18)*.57,2.39+.06*Math.sin(t*.53),narrow?8.93:6.67);
    return settings(eye,V(0,narrow?1.27:2.04,-.73),narrow?51:46,narrow?0:ratio<1.48?.22:.157,narrow?-.196:0);
  }
  if(mode==='won')return settings(V(.26,7.39,-116.66),V(0,6.97,-123),40);
  const distance=portrait?9.16:7.58;
  const angle=view.yaw,pitch=view.pitch;
  const eye=V(x+Math.sin(angle)*Math.cos(pitch)*distance,
    y-v.jump*.74+1.46+Math.sin(pitch)*distance,z+Math.cos(angle)*Math.cos(pitch)*distance);
  const focus=V(x-1.46*Math.sin(angle),y-v.jump*.8+1.55,z-1.46*Math.cos(angle));
  let fov=portrait?65:56;
  if(v.mode==='fly'){
    const future=Math.min(107,d+8.1);
    eye.set(x*.94,y+3.95,z+(portrait?10:8.21));
    focus.set(x*.84,mix(y,soaring(future),.66)+.54,z-5.5);
    fov=(portrait?73:63)+Math.min(1,v.boost*3)*8;
  }else if(r.danger){
    const a=fade(40,48,d);
    const e=V(0,portrait?21:18.7,-47.7);
    eye.lerp(e,a);
    focus.lerp(V(0,3.15,-53.75),a);fov=mix(fov,portrait?70:55,a);
    const jolt=Math.sin(35*r.danger.age)*(1-fade(.2,1.24,r.danger.age))*.19;
    eye.x+=jolt;focus.y+=jolt*.4;
  }else if(d<15.7&&d>4&&Math.abs(angle)<.82){
    // Give both windmills space on screen when the team fans out.
    const f=fade(4,9,d)*(1-fade(12,15.7,d))*(1-fade(.29,.82,Math.abs(angle)));
    eye.x-=x*.18*f;eye.z+=1.97*f;eye.y+=.55*f;focus.x-=x*.41*f;
  }else if(r.discoverer&&r.secretTime<9&&x< -12&&Math.abs(angle)<.92){
    const v=fade(0,1.38,r.secretTime)*(1-fade(5,9,r.secretTime))*fade(12,19,-x)*(1-fade(.15,.92,Math.abs(angle)));
    focus.x-=1.39*v;focus.y+=1.32*v;
  }
  return settings(eye,focus,fov);
}

export function startView({canvas,read,rotate,frame,view}){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.081,265);
  const sky=atmosphere(scene),world=landscape(scene),activity=devices(scene),wind=breeze(scene);
  const actors=[explorer(scene,0),explorer(scene,1)],byId=new Map();
  const looking=V(),eye=cam.position;
  const start=performance.now();
  let previous=start,past='',rendered='',level=1,then=start,samples=0,travel=0,stopped=false;
  let ww=0,hh=0;
  function resize(){
    ww=innerWidth;hh=innerHeight;
    const scale=Math.min(devicePixelRatio||1,1.64,Math.sqrt(1760000/(ww*hh)))*level;
    renderer.setSize(Math.max(1,Math.round(ww*scale)),Math.max(1,Math.round(hh*scale)),false);
  }
  resize();
  window.addEventListener('resize',()=>{rendered='';resize()});
  canvas.addEventListener('webglcontextlost',evt=>{evt.preventDefault();stopped=true;});
  canvas.addEventListener('webglcontextrestored',()=>{stopped=false;past='';});
  function update(now){
    requestAnimationFrame(update);
    if(stopped||document.hidden)return;
    if(now-previous<14&&previous!==start)return;
    const state=read(),home=state.phase==='lobby',won=state.phase==='won';
    const team=home?homeActors:state.players;
    const self=home?homeActors[0]:team.find(v=>v.id===state.self);
    if(!self)return;
    const key=state.room+'|'+state.round+'|'+state.phase;
    if(won&&rendered===key)return;
    const dt=clamp((now-previous)/1000,.001,.085),t=(now-start)/1000;
    previous=now;
    const cut=past!==key;past=key;
    if(!won&&!home)rotate(dt);
    byId.clear();
    for(const a of actors)a.root.visible=false;
    for(const p of team){
      const a=actors[p.seat];
      if(cut)a.restart();
      a.root.visible=true;byId.set(p.id,a.root);
      a.pose(t,dt,p,state,cut);
    }
    if(won){
      for(const q of state.party){
        if(byId.has(q.id))continue;
        const a=actors[q.seat];a.root.visible=true;
        a.pose(t,dt,{...homeActors[q.seat],x:q.seat?.77:-.77,y:ground(0,123),z:-123},state,true);
      }
    }
    const ratio=won?1368/748:ww/hh;
    const focus=byId.get(self.id).position;
    const s=cameraPlan(state.phase,focus,self,ratio,t,state,view,ww<=700);
    const follow=cut?1:1-Math.exp(-dt*(self.mode==='fly'?8:state.danger?6:13.6));
    eye.lerp(s.eye,follow);looking.lerp(s.focus,follow);
    cam.lookAt(looking);
    cam.fov=mix(cam.fov,s.fov,follow);
    cam.aspect=ratio;
    if(home)cam.setViewOffset(ww,hh,-ww*s.ox,-hh*s.oy,ww,hh);
    else if(cam.view?.enabled)cam.clearViewOffset();
    cam.updateProjectionMatrix();cam.updateMatrixWorld();
    travel=mix(travel,home?0:fade(46,115,-focus.z),cut?1:1-Math.exp(-dt*1.85));
    sky(t,cam,travel,state);world(t,eye,looking);activity(t,dt,state,self,byId);
    wind(state,self,byId,t,dt);
    if(won)renderer.setSize(1368,748,false);
    renderer.render(scene,cam);
    if(won){
      postcard(canvas,state);rendered=key;resize();
      cam.aspect=ww/hh;cam.updateProjectionMatrix();renderer.render(scene,cam);
    }else{
      frame(state,self,cam,byId,t);
      if(!home)rendered='';
    }
    samples++;
    if(now-then>2650){
      const fps=samples*1000/(now-then);samples=0;then=now;
      const next=clamp(level+(fps<23?-.16:fps>48?.09:0),.54,1);
      if(next!==level){level=next;resize()}
    }
  }
  requestAnimationFrame(update);
}
