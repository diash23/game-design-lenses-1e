import {T,V,TAU,line,rng,shade,milk,coral,amber} from './art.mjs';
import {fade} from './world.mjs';

// Particles are cosmetic. Their triggers come from the same synchronized actions
// as the characters, so a partner's landing and bell both kick up visible debris.
export function breeze(scene){
  const rand=rng(123),slots=128;
  const flakes=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial(),slots);
  flakes.frustumCulled=false;flakes.count=0;
  flakes.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(flakes);
  const bits=Array.from({length:slots},()=>({p:V(),v:V(),ttl:0}));
  const item=new T.Object3D(),seen=new Map(),streaks=[];
  let id=0,lastRound=0;
  for(let i=0;i<14;i++)streaks.push({
    mesh:line(scene,0xfff9d8,.57,14),angle:TAU*rand(),speed:.81+rand()*.63,start:rand()
  });
  function scatter(p,n,w,offset,kind){
    for(let k=0;k<n;k++){
      const b=bits[id++%slots],a=TAU*rand(),f=w*(.21+.79*rand());
      const color=kind==='petal'?[coral,milk,amber,0x61e8ce][k%4]:
        kind==='gust'?0xd3fbff:kind==='leaf'?0x99c455:0xffda70;
      b.color=shade(color,milk,rand()*.56);
      b.p.copy(p);b.p.y+=offset;
      b.v.set(f*Math.sin(a),f*(.62+rand()),f*Math.cos(a));
      b.size=(.57+rand()*.61)*(kind==='leaf'?.064:.101);
      b.life=b.ttl=kind==='leaf'?.22+rand()*.22:.63+rand()*.68;
      b.gravity=kind==='leaf'?7:kind==='gust'?1.6:6.3;
      b.phase=a;
    }
  }
  return (r,self,avatars,t,dt)=>{
    if(r.phase==='lobby')return;
    if(lastRound!==r.round){
      seen.clear();lastRound=r.round;
      for(const b of bits)b.ttl=0;
    }
    for(const p of r.players){
      let old=seen.get(p.id);
      const pos=avatars.get(p.id).position;
      if(!old){old={p,next:t};seen.set(p.id,old)}
      if(p.mode==='walk'&&!p.jump){
        if(p.speed>2&&t>old.next){
          scatter(pos,3,1.08,.09,'leaf');old.next=t+1.41/p.speed;
        }
        if(old.p.jump>0||old.p.mode==='fly')scatter(pos,15,2.1,.06,'leaf');
        if(old.p.mode==='rope')scatter(pos,45,4,.93,'petal');
      }
      if(p.mode==='fall'&&old.p.mode==='walk')scatter(pos,32,5,1.69,'gust');
      if(p.hoops>old.p.hoops)scatter(pos,23,4.61,1.14,'glint');
      if(p.signal!==old.p.signal)scatter(pos,11,2.5,1.84,'petal');
      if(p.e&&!old.p.e)scatter(pos,13,2.67,1.1,'glint');
      old.p=p;
    }
    let count=0;
    for(const b of bits){
      if(b.ttl<=0)continue;
      b.ttl-=dt;b.v.y-=dt*b.gravity;b.p.addScaledVector(b.v,dt);
      b.v.x+=.87*dt;
      const size=b.size*fade(0,.46,b.ttl/b.life);
      item.position.copy(b.p);item.rotation.set(t*4,b.phase+t*3,t*6);
      item.scale.set(size*.65,size*.27,size*1.6);item.updateMatrix();
      flakes.setMatrixAt(count,item.matrix);flakes.setColorAt(count,b.color);count++;
    }
    flakes.count=count;flakes.instanceMatrix.needsUpdate=true;
    if(flakes.instanceColor)flakes.instanceColor.needsUpdate=true;
    const flight=self.mode==='fly',fall=r.danger&&self.z< -43;
    for(const {mesh,angle,speed,start} of streaks){
      mesh.visible=!!(fall||flight);
      if(!mesh.visible)continue;
      const u=(start+t*speed*(flight?1.17:.64))%1;
      mesh.material.opacity=Math.sin(u*Math.PI)*(flight?.52:.71);
      if(flight){
        const q=avatars.get(self.id).position;
        const ax=Math.sin(angle)*4.92,ay=Math.cos(angle)*3.33;
        mesh.draw(k=>[q.x+ax*(1+k*.16),q.y+1.5+ay-.5*k,q.z-13+19*u+k*(self.boost?6:3.47)]);
      }else{
        mesh.draw(k=>{
          const v=u+.16*k;
          return [Math.cos(angle)*3.33-11+19*v,.24+4.8*Math.sin(angle)+2*Math.sin(v*TAU),-59-3*Math.cos(angle)+.72*Math.sin(v*TAU+angle)];
        });
      }
    }
  };
}
