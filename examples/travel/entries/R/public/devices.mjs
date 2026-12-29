import {T,V,TAU,group,mesh,box,tube,rod,hoop,blob,rock,triangles,line,faceMesh,merge,glow,paint,milk,coral,amber,navy,pine,brass,bark,wood,shade,rng} from './art.mjs';
import {mix,clamp,fade,bells,drums,lens,gates,shell,post,ground,height,bridge,soaring,at,dist} from './world.mjs';
const sun=0xffdd79,green=0x7bffe7;
function circle(g,y,r,w,color){
  const m=hoop(g,color,0,y,0,r,w,40);m.rotation.x=-Math.PI*.5;return m;
}
function marker(g,x,d,size){
  const o=group(g,x,ground(x,d)+.075,-d);
  const ring=circle(o,.045,size,.044,new T.MeshBasicMaterial({color:sun}));
  const dots=group(o);
  for(let i=0;i<16;i++){
    const a=TAU*i/16,r=size-.28;
    const m=box(dots,milk,Math.sin(a)*r,.05,Math.cos(a)*r,.086,.06,i%4?.19:.33);
    m.rotation.y=a;
  }
  merge(dots,true);
  const plume=glow(o,amber,0,.53,0,2.71,.44);
  return (t,active,done)=>{
    ring.material.color.setHex(done?green:active?0xfffdcf:sun);
    ring.scale.setScalar(size*(1+.025*Math.sin(t*3)));
    dots.rotation.y=.25*t;
    plume.material.color.setHex(done?green:amber);plume.material.opacity=(active?.95:.36)+.12*Math.sin(t*4);
  };
}
function mill(g,x,d){
  const base=group(g,x,height(x,d),-d-1.25);
  const stand=group(base);
  for(const s of [-1,1]){
    rod(stand,bark,[.61*s,0,0],[.22*s,2.85,0],.16,.11);
    rod(stand,coral,[.57*s,.31,0],[.52*s,.66,0],.169);
    rod(stand,brass,[s*.31,2.6,0],[s*.76,1.97,0],.035);
    tube(stand,amber,s*.76,1.77,0,.12,.265,.38);
    blob(stand,coral,s*.76,1.54,0,.088);
  }
  tube(stand,wood,0,.2,0,.86,1,.45);
  rod(stand,brass,[0,2.83,-.24],[0,2.83,.38],.21);
  hoop(stand,brass,0,2.83,.25,1.14,.05);
  merge(stand);
  const spinner=group(base,0,2.83,.48);
  for(let i=0;i<6;i++){
    const f=group(spinner);
    f.rotation.z=TAU*i/6;
    triangles(f,i%2?coral:0x23a7ad,[[0,.11,0],[0,1.07,0],[.55,.74,.24]]);
    triangles(f,milk,[[0,.11,0],[-.19,.67,-.04],[0,1.07,0]]);
    rod(f,amber,[0,.15,0],[0,1.06,0],.034);
  }
  blob(spinner,navy,0,0,0,.29,.29,.19);blob(spinner,amber,0,0,.18,.18);
  merge(spinner);
  const pulse=glow(base,0xffd36c,0,2.8,.79,3.69);
  const update=marker(g,x,d,1.88);
  return (t,active,done,dt)=>{
    spinner.rotation.z-=dt*(active?6:done?2:.51);
    pulse.material.opacity=active?.94:.24;pulse.material.color.setHex(done?green:sun);
    update(t,active,done);
  };
}
function winch(g,x,d){
  const base=group(g,x,height(x,d),-d-1.33);
  const stand=group(base);
  for(const s of [-1,1]){
    box(stand,bark,.79*s,.67,0,.21,1.62,.31);
    box(stand,brass,.79*s,1.41,0,.28,.28,.38);
    box(stand,wood,.79*s,.13,0,.36,.29,1.51);
  }
  merge(stand);
  const drum=group(base,0,1.2,0);
  for(let j=-3;j<=3;j++)tube(drum,j%2?0xffaf4a:0xf6d790,.156*j,0,0,.417,.417,.155,12).rotation.z=Math.PI*.5;
  for(const s of [-1,1])tube(drum,coral,s*.6,0,0,.63,.63,.145).rotation.z=Math.PI*.5;
  rod(drum,navy,[-1,0,0],[1,0,0],.1);rod(drum,navy,[1,0,0],[1,.6,0],.11);rod(drum,wood,[1,.6,0],[1.41,.6,0],.096);
  merge(drum);
  const update=marker(g,x,d,1.86);
  return (t,active,done,dt)=>{drum.rotation.x+=dt*(active?7.5:0);update(t,active,done);};
}
function drawBridge(scene){
  const g=group(scene),pieces=[],endpieces=group(g);
  for(let j=0;j<27;j++){
    const d=14+(j+.5)*15/27,y=bridge(d);
    const m=group(g,0,y,-d);
    const slope=Math.atan((bridge(d+.24)-bridge(d-.24))/.48);
    box(m,[0xc07137,0xdf8a43,0xf1a34e][j%3],0,-.107,0,4.41,.22,.535).rotation.x=slope;
    for(let side of [-1,1]){
      box(m,0x8d462b,side*1.69,.016,0,.129,.032,.125);
      if(j%3===1){
        tube(m,bark,2.1*side,.46,0,.093,.115,1.63);
        tube(m,amber,2.1*side,1.19,0,.104,.104,.15);
        if(j<25){
          const next=d+15/9;
          const last=[2.1*side,1.11,0],tail=[2.1*side,bridge(next)-y+1.11,-15/9];
          rod(m,0xfce2a2,last,tail,.058);
          if(j%2)triangles(m,coral,[last,tail,[2.1*side,.3,-.83]]);
        }
      }
    }
    merge(m);pieces.push([m,y,j]);
  }
  for(const s of [-1,1])for(const d of [14,29]){
    const y=ground(s,d);
    box(endpieces,bark,2.27*s,y+.82,-d,.36,2.12,.36);
    tube(endpieces,amber,2.27*s,y+1.93,-d,.27,.27,.23);
    tube(endpieces,milk,2.27*s,y+2.21,-d,.18,.18,.4);
    tube(endpieces,coral,2.27*s,y+2.61,-d,0,.43,.43,6);
  }
  merge(endpieces);
  const bar=group(g,0,1.89,-14);box(bar,wood,0,0,0,4.4,.18,.14);
  for(let j=0;j<9;j++)box(bar,j%2?milk:coral,j*.47-1.88,0,.079,.47,.16,.045);
  merge(bar);
  return open=>{
    for(const [m,y,j] of pieces){
      const t=fade(j/42,j/42+.35,open);
      m.visible=t>0;
      m.position.y=y-(1-t)*8;m.rotation.x=(1-t)*1.49;
    }
    bar.visible=open<.95;bar.position.y=1.89-open*1.7;
  };
}
function secret(scene){
  const g=group(scene,shell[0],height(...shell),-shell[1]-1.53);
  const plinth=group(g);
  rock(plinth,0x336e78,0,.42,0,1.17,.99,1.06);
  for(let i=0;i<3;i++)circle(plinth,1-i*.12,.66+i*.075,.041,brass);
  merge(plinth);
  const horn=group(g);
  for(let j=0;j<22;j++){
    const a=.47*j,r=.13+j*.028,w=.061+j*.014;
    blob(horn,j%4===3?0xffcd70:0xd3ffeb,Math.cos(a)*r,Math.sin(a)*r,.14-j*.01,w,w,w*1.05);
  }
  merge(horn);
  const l=glow(g,0x5affe3,0,2.29,.68,4.9);
  const rings=[0,1,2].map(()=>hoop(g,new T.MeshBasicMaterial({color:green,opacity:.6,transparent:true,depthWrite:false}),0,2.09,0,1,.014));
  const trail=group(scene);
  for(let k=0;k<12;k++){
    let x=-7-k*1.09,d=42+.43*Math.sin(k*1.28);
    const m=rock(trail,0x8cffee,x,height(x,d)+.67,-d,.105,.19,.105);
    m.rotation.z=-.42;
  }
  merge(trail,true);
  return (t,r)=>{
    horn.rotation.y=-.48+Math.sin(t)*.32;horn.position.y=2.16+.218*Math.sin(t*2.4);
    l.material.opacity=.66+.24*Math.sin(t*2);
    for(const [i,o] of rings.entries()){
      const v=(t*.46+i/3)%1;
      o.scale.setScalar(1+v*(r.discoverer?5:1.4));o.material.opacity=(1-v)*.72;o.rotation.y=t*.34;
    }
    trail.visible=!r.discoverer;trail.position.y=.13*Math.sin(t*2.76);
  };
}
function paperPost(scene){
  const x=post[0],y=height(...post),z=-post[1]-1.14;
  const stand=group(scene,x,y,z);
  tube(stand,wood,0,.63,0,.142,.205,1.5);
  box(stand,coral,0,1.41,0,1.28,1.12,.86);
  tube(stand,coral,0,1.97,0,.65,.65,.86,16).rotation.x=Math.PI/2;
  box(stand,milk,0,1.56,.442,1.16,.73,.09);
  box(stand,navy,0,1.64,.502,.88,.12,.046);
  rod(stand,brass,[.72,1.41,0],[.72,2.93,0],.058);
  triangles(stand,pine,[[.72,2.93,0],[1.46,2.81,0],[.72,2.53,0]]);
  stand.rotation.y=-.47;merge(stand);
  const bird=group(scene),wings=[];
  for(const s of [-1,1]){
    const wing=group(bird);
    triangles(wing,0xfff6db,[[0,0,.68],[s*.84,.1,-.48],[0,0,-.22]]);
    triangles(wing,coral,[[s*.61,.068,-.407],[s*.84,.1,-.48],[s*.33,.05,.215]]);
    merge(wing,true);wings.push([wing,s]);
  }
  triangles(bird,amber,[[0,0,.68],[0,-.35,-.46],[0,0,-.2]]);
  glow(bird,0x76f4fb,0,0,0,3.35,.6);
  const trail=line(scene,0x84fff8,.85,32);
  const start=V(x,y+2.93,z);
  return (t,r,avatars)=>{
    const mail=r.letter,who=mail&&avatars.get(mail.to);
    bird.visible=!r.reply&&!r.rescues;
    trail.visible=bird.visible&&!!who;
    if(!bird.visible)return;
    for(const [wing,s] of wings)wing.rotation.z=s*Math.sin(t*(mail?11:4))*.4;
    if(!who){bird.position.copy(start);bird.position.y+=Math.sin(t*2)*.19;bird.rotation.y=t;return}
    const dest=who.position;
    const path=a=>{
      const k=fade(0,1.45,a),angle=Math.max(0,a-1.45)*2.15;
      return [mix(start.x,dest.x+Math.cos(angle)*1.79,k),mix(start.y,dest.y+2.18+.52*Math.sin(2*angle),k)+6.43*Math.sin(k*Math.PI),
        mix(start.z,dest.z+Math.sin(angle)*1.77,k)];
    };
    bird.position.set(...path(mail.age));bird.lookAt(...path(mail.age+.053));
    trail.draw(k=>path(Math.max(0,mail.age-k*.68)));
  };
}
function launch(scene){
  const island=group(scene),cracked=group(scene,0,4.7,-54.2);
  for(let i=0;i<7;i++){
    const y=height(0,51.7+i*.47);
    box(island,i%2?0xca753e:0xd5934d,0,y+.027,-51.7-i*.47,4.8,.14,.47);
  }
  for(const s of [-1,1]){
    const x=2.56*s;
    rod(island,wood,[x,4.1,-53.5],[x,8.8,-53.5],.117,.083);
    blob(island,amber,x,8.89,-53.5,.19);
    rod(island,bark,[x,8.49,-53.5],[x,8.64,-55.3],.05);
    for(let j=0;j<6;j++){
      const p=tube(island,j%2?milk:coral,x,8.52+j*.091,-53.91-j*.47,.42-.036*j,.386-.036*j,.5,9);p.rotation.x=-1.37;
    }
  }
  merge(island);
  for(let i=0;i<7;i++){
    const m=box(cracked,i%2?0xcb7736:0xf4b452,0,.11+i*.113,-.23-i*.46,4.66,.14,.44);
    m.rotation.x=.219;m.rotation.z=.033*Math.sin(i);
    if(i%2)for(let s of [-1,1])box(cracked,milk,.48*s,.19+i*.113,-.24-i*.46,1.13,.067,.17).rotation.y=-.49*s;
  }
  merge(cracked);
  const stream=group(scene);
  for(let k=0;k<16;k++){
    const m=box(stream,0xd7fff7,2*Math.sin(k*3.4),k%4,-.39*k,.034,.036,1.3);
    m.rotation.x=.57;
  }
  merge(stream,true);
  return (t,r)=>{
    const f=r.danger?fade(.1,1.28,r.danger.age):0;
    cracked.rotation.x=-1.64*f;cracked.position.y=4.7-f*4;
    stream.visible=!!r.rescues;
    stream.position.set(0,4.7+1.42*(t*2%1),-53.7-2.2*(t*2%1));
  };
}
function airGates(scene){
  const hoops=[];
  for(let [x,d] of gates){
    const r=group(scene,x,soaring(d)+.97,-d),wheel=group(r);
    hoop(wheel,brass,0,0,0,3.19,.15,40);
    for(let i=0;i<16;i++){
      const sl=group(wheel);sl.rotation.z=i*TAU/16;
      const p=rock(sl,i%2?0xfe5737:0xfff0ba,0,3.3,0,.17,i%4?.32:.63,.14);p.rotation.z=.25;
    }
    merge(wheel);
    const mat=new T.MeshBasicMaterial({color:sun});
    hoop(r,mat,0,0,0,2.99,.074);
    const aura=glow(r,sun,0,0,0,9,.25);
    hoops.push({wheel,mat,aura});
  }
  return (t,p)=>{
    for(const [j,q] of hoops.entries()){
      const active=p?.ring===j;
      q.wheel.rotation.z=t*.51+j*2;
      q.mat.color.setHex(active?green:sun);q.aura.material.opacity=active?.75:.25;
    }
  };
}
function vista(scene){
  const g=group(scene,0,height(...lens),-123),b=group(g);
  for(let j=-7;j<=7;j++){
    const w=Math.sqrt(3.46**2-(j*.445)**2);
    box(b,j%2?0xc66c37:0xd68045,0,.058,j*.445,w*2,.16,.431);
  }
  circle(b,.155,2.8,.06,milk);
  for(let s of [-1,1]){
    tube(b,wood,s*3.74,1.82,-.36,.093,.17,4.35);
    blob(b,amber,s*3.74,4.06,-.36,.205);
    for(let i=0;i<6;i++){
      const y=3.72-i*.1;
      triangles(b,[coral,amber,pine,milk][i%4],[[s*3.74,y,-.36-i*.48],[s*3.74,y-.1,-.84-i*.48],[s*3.61,y-.57,-.6-i*.48]]);
    }
  }
  merge(b);return marker(scene,...lens,3.16);
}
// A cable with a real cross section stays visible from the high rescue camera.
function cable(scene,color,thickness){
  const n=22;
  const geometry=new T.CylinderGeometry(1,1,1,7);
  const material=new T.MeshLambertMaterial({color});
  const links=new T.InstancedMesh(geometry,material,n);
  links.frustumCulled=false;
  links.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(links);
  const segment=new T.Object3D(),a=V(),b=V(),up=V(0,1,0),delta=V();
  links.draw=fn=>{
    a.set(...fn(0));
    for(let i=0;i<n;i++){
      b.set(...fn((i+1)/n));delta.subVectors(b,a);
      segment.position.lerpVectors(a,b,.5);
      segment.scale.set(thickness,delta.length()+.018,thickness);
      segment.quaternion.setFromUnitVectors(up,delta.normalize());
      segment.updateMatrix();
      links.setMatrixAt(i,segment.matrix);a.copy(b);
    }
    links.instanceMatrix.needsUpdate=true;
  };
  return links;
}
export function devices(scene){
  const turn=bells.map(pos=>mill(scene,...pos)),haul=drums.map(pos=>winch(scene,...pos));
  const rise=drawBridge(scene),listen=secret(scene),lift=launch(scene),wind=airGates(scene),photo=vista(scene),postBird=paperPost(scene);
  const tethers=drums.map(()=>cable(scene,0xffad30,.076));
  const safety=cable(scene,milk,.059);
  const hooks=drums.map(()=>{const ring=hoop(scene,paint(0xffdb63,true),0,0,0,.44,.072,20);ring.rotation.x=-.91;return ring});
  const charge=bells.map(()=>line(scene,sun,.85,28));
  return (t,dt,r,me,avatars)=>{
    const hazard=r.danger,party=r.players;
    rise(r.open);listen(t,r);lift(t,r);wind(t,me);postBird(t,r,avatars);
    photo(t,r.photo>0,r.keepsakes);
    for(let i=0;i<2;i++){
      const working=party.some(p=>p.e&&at(p,bells)===i);
      turn[i](t,working&&!r.coop,r.coop,dt);
      const l=charge[i];
      l.visible=working&&!r.coop;
      if(l.visible)l.draw(v=>[bells[i][0]*(1-v*.56),3.98+Math.sin(Math.PI*v)*1.83-v+.19*Math.cos(t*15-v*18),-10.7-3.26*v]);
      const cranking=party.some(p=>p.e&&at(p,drums)===i);
      haul[i](t,cranking,r.rescues,dt);
      const rope=tethers[i],s=i?1:-1;
      rope.visible=!!hazard&&(hazard.side===s||(!hazard.side&&cranking));
      hooks[i].visible=rope.visible&&!hazard?.side;
      if(rope.visible){
        const other=avatars.get(hazard.id);
        const target=hazard.side&&other?other.position:V(4*s,-1.44,-62.6);
        const anchor=hazard.side?1.32:0;
        hooks[i].position.copy(target);
        const sag=hazard.side?.16+.09*Math.cos(t*9):.58;
        rope.draw(k=>[mix(4*s,target.x,k),mix(5.94,target.y+anchor,k)-sag*Math.sin(k*Math.PI),mix(-51.35,target.z,k)]);
      }
    }
    safety.visible=!!hazard&&!hazard.side&&avatars.has(hazard.id);
    if(safety.visible){
      const p=avatars.get(hazard.id).position;
      safety.draw(k=>[p.x*k,mix(4.86,p.y+1.09,k)-.6*Math.sin(k*Math.PI),mix(-53.38,p.z,k)]);
    }
  };
}
