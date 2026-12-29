import {T,V,TAU} from './art.mjs';
import {islands,rim,clamp,ground,at,drums,bells} from './world.mjs';
const map=document.querySelector('#map'),ctx=map.getContext('2d');
const wrap=document.querySelector('#marks'),tags=[],vector=V();
const slotColor=['#ff8849','#52edce'];
function point(x,y,size,c){
  ctx.beginPath();ctx.arc(x,y,size,0,TAU);
  ctx.fillStyle=c;ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#153848';ctx.stroke();
}
function radar(state,self,targets,yaw){
  const x=self.x,d=-self.z,scale=self.mode==='fly'?4.4:5.82;
  ctx.clearRect(0,0,300,300);ctx.save();ctx.translate(150,150);ctx.rotate(yaw);
  ctx.strokeStyle='#d4fff436';ctx.lineWidth=1.7;
  for(let r=45;r<150;r+=47){ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.stroke()}
  ctx.save();ctx.scale(scale,scale);ctx.translate(-x,d);
  for(const i of islands){
    ctx.beginPath();
    for(let k=0;k<55;k++){
      const a=k*TAU/55,s=rim(i,a);
      ctx.lineTo(i.x+Math.cos(a)*i.w*s,-i.d-Math.sin(a)*i.l*s);
    }
    ctx.closePath();ctx.fillStyle='#509878';ctx.fill();ctx.lineWidth=.41;
    ctx.strokeStyle='#b1dea4';ctx.stroke();
  }
  ctx.fillStyle='#e4b77b';if(state.coop)ctx.fillRect(-1.98,-29,3.96,15);
  ctx.fillRect(-17,-43.46,7,2.92);
  ctx.fillStyle='#486e66';
  ctx.beginPath();ctx.arc(0,-40,3.7,0,TAU);ctx.fill();
  if(state.rescues)for(const [gx,gd] of state.goals.gates){
    ctx.strokeStyle='#ffe48c';ctx.beginPath();ctx.arc(gx,-gd,1.55,0,TAU);ctx.stroke();
  }
  if(!state.discoverer)point(-21,-42,.74,'#77fff8');
  if(!state.reply)point(8.65,-39.3,.74,'#77fff8');
  ctx.restore();
  for(const t of targets){
    const dx=t.x-x,dz=d-t.d;
    const k=Math.min(scale,130/Math.hypot(dx,dz));
    point(dx*k,dz*k,9,t.color==='sea'?'#7fffff':'#ffe08a');
  }
  for(const v of state.players){
    const dx=v.x-x,dz=d+v.z,k=Math.min(scale,126/Math.hypot(dx,dz));
    point(dx*k,dz*k,10,slotColor[v.seat]);
  }
  ctx.rotate(-yaw);
  ctx.beginPath();ctx.moveTo(150,124);ctx.lineTo(141,135);ctx.lineTo(159,135);ctx.fillStyle='#fff5cd';ctx.fill();
  ctx.strokeStyle='#183746';ctx.lineWidth=2;ctx.stroke();ctx.restore();
}
let last=-1;
export function paintMarkers(r,p,cam,byId,t,targets,yaw){
  if(t-last>.065){radar(r,p,targets,yaw);last=t;}
  let n=0;
  const W=innerWidth,H=innerHeight;
  function mark(x,y,z,text,color,edge){
    vector.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);
    const back=vector.z>0;
    if(back&&!edge)return;
    if(back){vector.z*=-1;vector.y=-Math.max(Math.abs(vector.y),2.4);}
    vector.applyMatrix4(cam.projectionMatrix);
    let sx=vector.x,sy=vector.y;
    let clipped=back||Math.abs(sx)>.83||Math.abs(sy)>.81;
    if(clipped&&!edge&&(Math.abs(sx)>1.06||Math.abs(sy)>1.14))return;
    if(clipped){
      const norm=Math.max(1,Math.abs(sx)/.83,Math.abs(sy)/.72);
      sx/=norm;sy/=norm;
      color+=' edge';
      if(edge){
        const d=Math.hypot(p.x-x,p.z-z);
        text=(back?'↓ ':sx<0?'← ':'→ ')+text+'  '+Math.ceil(d)+'m';
      }
    }
    let tag=tags[n++];
    if(!tag){
      tag=document.createElement('div');tag.innerHTML='<b></b><span></span>';wrap.appendChild(tag);tags.push(tag);
    }
    const px=clamp((sx*.5+.5)*W,Math.min(W*.22,99),W-Math.min(W*.22,99));
    const py=clamp((-sy*.5+.5)*H,67,H-71);
    tag.hidden=false;
    if(tag.lastChild.textContent!==text)tag.lastChild.textContent=text;
    if(tag.className!=='mark '+color)tag.className='mark '+color;
    tag.style.transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0) translate(-50%,-100%)';
  }
  for(const goal of targets){
    if(Math.abs(goal.d+p.z)>29&&goal.color==='sea')continue;
    const far=goal.color!=='sea'&&targets.length===1;
    mark(goal.x,goal.y,-goal.d-(r.danger?1.76:0),goal.text,goal.color,far||r.danger);
  }
  for(const q of r.players){
    if(q.id===p.id&&!q.call)continue;
    const pos=byId.get(q.id)?.position;
    if(!pos)continue;
    let text=q.name;
    if(q.call>0)text+=' · 这边！';
    else if(q.mode==='hang'||q.mode==='fall')text+=' · 救我！';
    else if(q.e)text+=' · 用力中';
    mark(pos.x,pos.y+(q.mode==='fly'?2.98:2.52),pos.z-(r.danger?1.55:0),text,'party'+q.seat,true);
  }
  while(n<tags.length)tags[n++].hidden=true;
}
