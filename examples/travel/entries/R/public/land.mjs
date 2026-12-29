import {T,V,TAU,rng,shade,group,mesh,box,tube,blob,hoop,rock,rod,paint,stringLine,triangles,merge,faceMesh,navy,milk,bark,pine,brass,coral,amber,wood,glow} from './art.mjs';
import {mix,fade,clamp,islands,woods,rim,land,height,blocks} from './world.mjs';

const paths=[
  [[0,-11],[-2,-6],[0,-1],[.2,3],[0,8],[-.3,12],[0,19]],
  [[-4.9,10],[0,5],[4.9,10]], [[-4.9,10],[0,13.4],[4.9,10]],
  [[-6,4],[0,2],[7,1]], [[0,25],[0,32],[-5.5,36],[-6,42],[-5,47],[0,51],[0,57]],
  [[0,32],[5.5,36],[6.4,42],[5,47],[0,51]], [[-21,42],[-6,42]],
  [[0,100],[1,109],[-1.2,115],[0,122],[0,133]], [[-7,117],[-1,116],[5,118],[7,121]]
];
const segments=paths.flatMap(p=>p.slice(1).map(([x,d],i)=>[x,d,p[i][0]-x,p[i][1]-d]));
function trail(x,d){
  let gap=1000;
  for(const [px,pd,dx,dd] of segments){
    if(Math.abs(d-pd)>16)continue;
    const t=clamp(((x-px)*dx+(d-pd)*dd)/(dx*dx+dd*dd),0,1);
    const q=(x-px-dx*t)**2+(d-pd-dd*t)**2;
    if(q<gap)gap=q;
  }
  return Math.sqrt(gap);
}
function grassColor(x,d,dice,shore){
  const f=Math.sin(x*.54+d*.62)+Math.sin(.39*d-.24*x)+Math.cos(.96*x)*.34;
  const final=d>90;
  const c=shade(final?0xa0b948:0x46ae75,final?0xf5c854:0xc0d750,clamp(.56+.21*f+dice*.14,0,1));
  c.lerp(new T.Color(0x269878),fade(.87,1,shore)*.68);
  const t=trail(x,d),dust=shade(0xda9e55,0xffdb86,.6+.29*Math.sin(d*1.35+x*1.7)+dice*.1);
  c.lerp(dust,1-fade(.78,1.5,t+dice*.25));
  let occlusion=0;
  for(const [bx,bd,r] of blocks){
    if(Math.abs(d-bd)>7)continue;
    const h=Math.max(1,r);
    const shadow=Math.hypot((x-bx-.73*h)*.74,d-bd-.4*h);
    occlusion=Math.max(occlusion,(1-fade(.66*h,1.69*h,shadow))*.49);
  }
  return c.lerp(new T.Color(0x204160),occlusion).multiplyScalar(.945+dice*.095);
}
function terrain(g,isle,rand){
  const ps=[],cs=[],idx=[];
  const N=88,R=isle.w<10?16:27;
  function loc(k,u){
    const a=k*TAU/N;
    return [isle.x+Math.cos(a)*isle.w*rim(isle,a)*u,isle.d+Math.sin(a)*isle.l*rim(isle,a)*u];
  }
  for(let j=0;j<=R;j++){
    for(let k=0;k<N;k++){
      const v=j/R,[x,d]=loc(k,v);
      ps.push(x,height(x,d),-d);
      cs.push(...grassColor(x,d,rand(),v).toArray());
      if(j>0){
        const a=(j-1)*N+k,b=(j-1)*N+(k+1)%N;
        idx.push(a,a+N,b+N,a,b+N,b);
      }
    }
  }
  faceMesh(g,ps,cs,idx);
  const cliff=[],c=[],indices=[];
  const layers=[[1,0,0x6bbf6a],[1.012,-.38,0x509654],[1,-.68,0xbc8754],[1,-1.42,0xe0ab71],[.935,-1.91,0xb07465],[.961,-2.47,0xa77060],[.87,-4.6,0x7e5360],[.77,-6.5,0x65485a],[.56,-10.4,0x38445e],[.12,-16.9,0x3d5271]];
  for(let i=0;i<layers.length;i++){
    const [scale,dy,color]=layers[i];
    for(let k=0;k<N;k++){
      const [xx,dd]=loc(k,1),jitter=(rand()-.5)*Math.min(.12,i*.018);
      let [x,d]=loc(k,scale+jitter);
      cliff.push(x,height(xx,dd)+dy+(i===0?0:Math.sin(k*1.1)*.065+(rand()-.5)*i*.094),-d);
      c.push(...new T.Color(color).multiplyScalar(rand()*.27+.78).toArray());
      if(i){
        const a=(i-1)*N+k,b=(i-1)*N+(k+1)%N;
        indices.push(a,a+N,b+N,a,b+N,b);
      }
    }
  }
  faceMesh(g,cliff,c,indices,false);
  const decor=group(g);
  for(let i=0;i<38;i++){
    const [x,d]=loc(i*2.313,.91+rand()*.075),size=.66+rand()*1.5;
    let m=rock(decor,[0x996454,0x8a5b58,0xc38d66,0x604358][i%4],x,height(x,d)-3-size*1.54,-d,size,size*2.2,size);
    m.rotation.z=rand()*.35;
    if(i%3===0){
      const h=height(x,d)-.58;
      rock(decor,0x247968,x,h,-d,.79,.72,.84);
      for(let k=0;k<4;k++)rock(decor,0x419c61,x+.24*k,h-k*.47,-d,.27,.62,.4);
    }
  }
  merge(decor);
}
function scattering(g,isle,rand){
  const positions=[],colors=[],dressing=group(g),n=isle.w<10?280:1260;
  function vertex(x,y,z,c){positions.push(x,y,z);colors.push(...c.toArray())}
  for(let i=0;i<n;i++){
    const x=isle.x+isle.w*(rand()*2-1),d=isle.d+isle.l*(rand()*2-1);
    if(land(x,d)<.34||Math.hypot((x-isle.x)/isle.w,(d-isle.d)/isle.l)>1.02)continue;
    const z=-d,y=height(x,d),dist=trail(x,d);
    if(dist<1.1){
      if(rand()<.45){
        const w=rand()*.15+.04;
        let m=rock(dressing,i%2?0xffeaac:0xc18951,x,y+.033,z,w,.025,w*.63);
        m.rotation.y=i;
      }
      continue;
    }
    const gold=d>95||Math.sin(x*.57-d*.89)>.56;
    const base=new T.Color(gold?0xb49026:0x328550),tip=new T.Color(gold?0xffe573:i%2?0xbada4a:0x94d750);
    const h=.13+rand()*.29;
    for(let b=-1;b<=1;b++){
      const a=i*1.1+b,dx=Math.sin(a)*.053,dz=Math.cos(a)*.053;
      vertex(x-dx,y-.08,z-dz,base);vertex(x+dx,y-.08,z+dz,base);
      vertex(x+.13+b*.12,y+h*(1+rand()*.4),z+.13*b,tip);
    }
    if(rand()<.19){
      let c=[milk,0xff7043,0xffda48,0xfff9ed,0xffa8ae][i%5];
      const w=.073+rand()*.055;
      rock(dressing,c,x+.14,y+h,z,w,w*.89,w);
      if(i%3===0)rock(dressing,c,x-.07,y+h*.89,z+.14,w*.79,w*.87,w*.74);
    }else if(rand()<.066&&dist>1.8){
      const s=.23+rand()*.55;
      const shrub=i%3;
      let m=rock(dressing,shrub?(i%2?0x41945a:0x7ab32f):0xac8874,x,y+.04,z,s,s*.84,s*.8);
      m.rotation.y=i;
      if(shrub)rock(dressing,0xb7d549,x+s*.2,y+s*.46,z+.22,s*.56,s*.44,s*.53);
    }
  }
  faceMesh(g,positions,colors);merge(dressing);
}
function fir(g,size,variant){
  g.scale.setScalar(size);
  tube(g,bark,0,1.14,0,.115,.31,2.73,7);
  const choices=[[0x205855,0x21856b,0x4ea959,0x91c54f],[0xa14126,0xda5522,0xf78b26,0xffc542],[0x17556a,0x1d7970,0x38a887,0x75c274]];
  let colors=choices[variant%3];
  for(let k=0;k<4;k++){
    const r=1.62-k*.28;
    const crown=tube(g,colors[k],0,2.12+k*1.04,0,.062,r,2.46-k*.12,8);
    crown.rotation.z=.041*Math.sin(k*2+variant);crown.rotation.y=k;
    tube(g,colors[Math.max(0,k-1)],0,.992+k*1.095,0,r,r*.79,.16,8);
  }
  merge(g);
}
function orangeTree(g,size){
  g.scale.setScalar(size);
  rod(g,bark,[0,0,0],[.15,2.84,0],.31,.14);
  for(let k=0;k<6;k++){
    let a=k*2.4,x=1.09*Math.sin(a),z=1.07*Math.cos(a),y=2.49+k*.23;
    rod(g,wood,[0,1.3+k*.2,0],[x,y,z],.133,.061);
    rock(g,[0xd85827,0xf08024,0xffb435,0xffc73b][k%4],x,y,z,1.35,1.29,1.3);
  }
  rock(g,0xffc13b,0,4.19,0,1.59,1.22,1.5);merge(g);
}
function windmill(g,animations){
  const base=group(g);
  tube(base,0xffe8bb,0,3,0,1.1,1.8,6,12);
  for(const [y,r,h,c] of [[.4,1.79,.8,wood],[3.9,1.46,.21,coral],[4.11,1.43,.11,amber],[5.9,1.55,.36,wood]]){
    tube(base,c,0,y,0,r-.05,r,h,12);
  }
  tube(base,coral,0,7.08,0,.09,1.87,2.35,12);
  blob(base,amber,0,8.29,0,.18);
  box(base,wood,0,1,1.62,1.28,1.99,.35);
  blob(base,wood,0,1.94,1.6,.64,.54,.21);
  for(const s of [-1,1]){
    box(base,bark,s*.52,1.04,1.81,.09,1.84,.054);
    const w=group(base);w.rotation.y=s*1.25;
    box(w,0x286074,0,2.7,1.43,.7,1.16,.11);
    box(w,milk,0,2.7,1.51,.08,1.18,.09);box(w,milk,0,2.7,1.51,.74,.09,.08);
  }
  merge(base);
  const fan=group(g,5e-3,5.68,1.81);
  for(let k=0;k<4;k++){
    const wing=group(fan);wing.rotation.z=k*TAU/4;
    rod(wing,bark,[0,0,0],[0,4,0],.105,.068);
    for(let j=0;j<7;j++){
      const w=.36+j*.094;
      box(wing,j===5?coral:j===0?amber:milk,w*.5,1.12+.425*j,-.011,w,.409,.075).rotation.x=-.22;
    }
    rod(wing,wood,[.37,.9,.03],[.93,3.91,.03],.04);
  }
  blob(fan,coral,0,0,.06,.5,.5,.33);blob(fan,amber,0,0,.34,.21);
  merge(fan);animations.push(t=>fan.rotation.z=t*.43+.41);g.rotation.y=.38;
}
function tent(g){
  for(const s of [1,-1]){
    triangles(g,s===1?0xe26e31:0xf7a52f,[[0,2.72,-2],[s*2,0,-2],[0,2.72,1.85],[0,2.72,1.85],[s*2,0,-2],[s*2,0,1.85]]);
    rod(g,bark,[0,2.89,1.93],[s*2,0,1.93],.06);
    rod(g,milk,[0,2.75,1.93],[s*2.67,0,2.5],.029);
    triangles(g,milk,[[0,2.67,1.86],[s*2,0,1.86],[s*1.18,0,1.86]]);
  }
  triangles(g,navy,[[0,2.7,1.82],[1.38,0,1.82],[-1.38,0,1.82]]);
  box(g,coral,0,.04,2,2,.07,1);
  box(g,wood,-1.99,.32,1.76,.79,.64,.69);
  tube(g,pine,-1.92,.92,1.76,.14,.14,.6);
  rod(g,wood,[0,2.77,-2.2],[0,2.77,2.2],.08);
  g.rotation.y=-.9;merge(g);
}
function lightHouse(g,animations){
  const b=group(g);
  for(let i=0;i<7;i++){
    const r=2.23-i*.152;
    tube(b,i%2===0?milk:coral,0,.88+i*1.76,0,r-.15,r,1.764,14);
    if(i>0){
      const w=group(b);w.rotation.y=.97*i;
      box(w,navy,0,.87+i*1.76,r-.04,.58,.89,.11);
      box(w,amber,0,.87+i*1.76,r+.031,.39,.7,.065);
    }
  }
  box(b,bark,0,1.33,2.13,1.42,2.66,.31);box(b,pine,0,1.23,2.29,1.08,2.46,.18);
  tube(b,navy,0,12.43,0,2.12,1.43,.47,14);
  for(let i=0;i<12;i++){
    const a=i*TAU/12,x=Math.cos(a),z=Math.sin(a);
    rod(b,navy,[x*2,12.6,z*2],[x*2,13.58,z*2],.05);
    if(i%2===1)rod(b,bark,[x*1.17,12.6,z*1.17],[x*1.17,14.92,z*1.17],.083);
  }
  hoop(b,navy,0,13.58,0,2,.068).rotation.x=Math.PI/2;
  tube(b,coral,0,15.51,0,.19,1.78,1.36,12);rod(b,brass,[0,16,0],[0,17.32,0],.074);
  blob(b,amber,0,17.3,0,.23);merge(b);
  tube(g,paint(0xffefaa,true),0,13.77,0,.95,.95,2.47,10);
  const light=glow(g,0xffd675,0,13.8,0,10);
  const spinner=group(g,0,13.8,0);
  const mat=new T.MeshBasicMaterial({color:0xfff8c5,transparent:true,opacity:.108,depthWrite:false});
  tube(spinner,mat,0,0,12,3.15,.78,24,20).rotation.x=Math.PI*.5;
  animations.push(t=>{spinner.rotation.y=t*.65;light.material.opacity=.57+.38*Math.cos(t*.65)**8;});
}
function mail(g){
  box(g,pine,0,.3,0,2.6,.6,1.4);
  box(g,coral,0,1.6,0,2.28,2.4,1.22);box(g,wood,0,2.87,0,2.81,.16,1.61);
  tube(g,coral,0,3.29,0,.22,1.95,.83,4).rotation.y=Math.PI*.25;
  box(g,navy,0,2.19,.63,1.48,.25,.085);
  box(g,milk,0,1.39,.64,1.31,.78,.06);
  stringLine(g,coral,[[-.65,1.78,.7],[0,1.28,.7],[.65,1.78,.7]],.04);
  g.rotation.y=.66;merge(g);
}
function pennants(g,ax,ad,bx,bd,h){
  const a=height(ax,ad)+h,b=height(bx,bd)+h;
  const pt=t=>[mix(ax,bx,t),mix(a,b,t)-.74*Math.sin(t*Math.PI),-mix(ad,bd,t)];
  for(const p of [pt(0),pt(1)]){
    rod(g,wood,[p[0],p[1]-h-.2,p[2]],[p[0],p[1]+.32,p[2]],.092,.064);
    blob(g,amber,p[0],p[1]+.31,p[2],.15);
  }
  for(let k=0;k<11;k++){
    rod(g,bark,pt(k/11),pt((k+1)/11),.023);
    const p=pt((k+.5)/11);p[1]-=.63;p[0]+=.19;
    triangles(g,[coral,milk,amber,0x288391][k%4],[pt((k+.05)/11),pt((k+.94)/11),p]);
  }
}
function cairn(g,anim){
  const stones=group(g);
  for(const [x,y,z,w,h,l] of [[0,1.55,0,3.52,3.92,3.61],[1,4,0,2.41,3.62,2.41],[-1.67,1.88,.41,1.9,3.13,2],[2.56,1.6,-2.1,2.13,3.32,2.33]]){
    const m=rock(stones,0x947768,x,y,z,w,h,l);m.rotation.z=-.12;
    rock(stones,0x45965f,x-.11,y+h*.72,z,w*.83,h*.32,l*.8);
  }
  for(let j=0;j<3;j++)tube(stones,0x176863,1.06+j*.51,7+j*.23,-.41,.03,.74,2.8+j*.5,6);
  merge(stones);
  const water=group(g);
  for(let i=0;i<4;i++){
    const x=-1.05+i*.38;
    rod(water,i%2?0x74e3dc:0x52bddd,[x,4.51,2.07],[x,.43,3.59],.249,.31);
    blob(water,0xe3fff2,x,.51,3.47,.48,.35,.52);
  }
  merge(water);
  const foam=group(g);
  for(let j=0;j<13;j++)rock(foam,0xf0ffff,-1.23+(j*7%13)*.116,.7+(j%5)*.085,3.6+(j%4)*.1,.09);
  merge(foam,true);anim.push(t=>{foam.position.y=.16*Math.cos(t*6);foam.position.x=.16*Math.sin(t*4)});
}
function echo(g,front){
  const bones=group(g);
  for(let k=0;k<4;k++){
    for(const s of [-1,1]){
      const x=-1.77+k*1.55;
      const r=2.85-.23*k;
      let last=[x,0,s*r];
      for(let n=1;n<=6;n++){
        const a=n*.22;
        const tip=[x-.6*Math.sin(a),r*Math.sin(a)*1.62,s*r*Math.cos(a)];
        rod(s>0?front:bones,0xffedc4,last,tip,.33-.04*n,.29-.04*n,8);last=tip;
      }
    }
  }
  merge(bones);merge(front);
}
export function landscape(scene){
  const anim=[],obstacles=[];
  function place(x,d,r,h){
    const g=group(scene,x,height(x,d),-d);
    if(r)obstacles.push({g,r,h});
    return g;
  }
  for(const [k,i] of islands.entries()){
    const rand=rng(100+k);
    const g=group(scene);terrain(g,i,rand);scattering(g,i,rand);
  }
  for(const [i,[x,d,s]] of woods.entries()){
    const tree=place(x,d,1.35*s,6*s);
    if(i%4===1||i===5||i===20) orangeTree(tree,s);
    else fir(tree,s,i);
  }
  windmill(place(-7,6,1.86,8),anim);tent(place(8,1,2.1,3.1));
  cairn(place(0,40,3.54,8.2),anim);
  const ribs=place(-19,42),front=place(-19,42);
  echo(ribs,front);
  mail(place(-7.1,119,1.6,3.6));lightHouse(place(8.3,121,2.44,17.2),anim);
  const st=group(scene);
  pennants(st,-10.7,.5,-5.35,-3.2,3.7);pennants(st,5.38,-1.6,9.9,4.5,3.8);
  pennants(st,-9.1,35.8,-6.8,30.77,3.6);pennants(st,5.69,115,11.79,111.4,3.6);
  for(let j=0;j<=16;j++){
    const x=-10-j*.4375;
    box(st,j%2?0xbe6d36:0xec9d51,x,height(x,42)+.056,-42,.42,.19,3.22).rotation.z=.15*Math.cos(x*.49);
    if(j%4===0)for(const s of [-1,1])tube(st,bark,x,height(x,42),-42+s*1.61,.109,.15,1.37,6);
  }
  for(const [x,d] of [[-6.3,1],[3,30],[-9.5,40],[3.5,110],[-4.5,125]]){
    let t=group(st,x,height(x,d),-d);
    rod(t,wood,[0,-.24,0],[0,2,0],.1,.081);
    for(let k=0;k<2;k++){
      const y=1.04+.58*k,s=k===0?1:-1,c=k===0?coral:pine;
      box(t,c,0,y,0,1.31,.46,.16);
      triangles(t,c,[[s*.62,y-.24,.08],[s*.62,y+.24,.08],[s*.97,y,.08]]);
      box(t,milk,s*.07,y,.09,.87,.071,.018);
    }
    t.rotation.y=.17*x;
  }
  merge(st);
  // Golden pollen above the meadows.
  let dust=group(scene);
  const random=rng(4231);
  for(let j=0;j<240;j++){
    let x=random()*30-15,d=random()*140;
    if(land(x,d)>.3)rock(dust,0xfff6a6,x,height(x,d)+random()*2.7+.43,-d,.026+random()*.031);
  }
  merge(dust,true);
  return (t,eye,focus)=>{
    dust.position.set(Math.cos(t*.57)*.74,Math.sin(t*1.12)*.39,0);
    for(const fn of anim)fn(t);
    const dir=eye.clone().sub(focus);
    const inside=focus.x< -14.9&&Math.abs(focus.z+42)<4.2;
    front.visible=!inside||dir.z<1.1;
    ribs.visible=!inside||dir.z> -1.1;
    for(const {g,r,h} of obstacles){
      const q=g.position.clone().sub(focus);
      const k=clamp((q.x*dir.x+q.z*dir.z)/(dir.x**2+dir.z**2+.001),0,1);
      g.visible=!(k>.04&&Math.hypot(q.x-k*dir.x,q.z-k*dir.z)<r+.44&&dir.y*k-q.y<h+.52);
    }
  };
}
