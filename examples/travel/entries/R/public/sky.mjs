import {T,V,TAU,group,mesh,merge,box,tube,rod,blob,rock,hoop,line,faceMesh,triangles,glow,stringLine,paint,rng,shade,milk,coral,amber,bark,navy} from './art.mjs';
import {mix,clamp,fade} from './world.mjs';

function makeSky(root){
  const mat=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,fog:false,
    uniforms:{dusk:{value:0},clock:{value:0}},
    vertexShader:`
      varying vec3 v;
      void main(){
        v=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 v;
      uniform float dusk;
      uniform float clock;
      void main(){
        vec3 dir=normalize(v);
        float h=dir.y;
        vec3 sun=normalize(vec3(-.38,.32-.15*dusk,-1.));
        float r=distance(dir,sun);
        vec3 high=mix(vec3(.015,.292,.629),vec3(.126,.165,.476),dusk);
        vec3 mid=mix(vec3(.179,.66,.889),vec3(.727,.353,.462),dusk);
        vec3 horizon=mix(vec3(1.,.854,.61),vec3(1.,.574,.284),dusk);
        vec3 sky=mix(horizon,mid,smoothstep(-.038,.28,h));
        sky=mix(sky,high,smoothstep(.22,.78,h));
        sky=mix(sky,mix(vec3(.399,.761,.85),vec3(.804,.437,.442),dusk),smoothstep(.03,.39,-h));
        sky+=vec3(.41,.245,.079)*pow(max(0.,1.-r),3.);
        sky+=vec3(1.,.67,.285)*(.028/(.045+r*r*6.));
        float disk=1.-smoothstep(.070,.073,r);
        sky=mix(sky,vec3(1.,.977,.773),disk);
        sky+=vec3(.125,.085,.041)*(1.-smoothstep(.002,.004,abs(r-.104)));
        float band=dir.y+.016*sin(12.*dir.x+7.*dir.z+.1*clock)+.01*sin(dir.z*27.);
        sky+=vec3(.045,.036,.028)*pow(max(0.,cos(band*76.)),28.)*smoothstep(.09,.23,h);
        gl_FragColor=vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  });
  const sky=mesh(root,new T.SphereGeometry(230,32,22),mat);sky.renderOrder=-100;
  return sky;
}

// The whale is lofted from elliptical sections. Stitched gold bands, small fins and the
// underside have separate contours so that the silhouette stays readable from below.
export function whale(root){
  const body=group(root),shell=group(body),tail=group(body,4.9,.55,0),fins=[];
  const sections=[[-5,.09,.16,.25],[-4.85,.07,.7,.87],[-4.35,.08,1.27,1.32],[-3.5,.11,1.59,1.65],[-2.3,.12,1.73,1.73],[-.65,.15,1.6,1.55],[.9,.08,1.28,1.16],[2.4,.02,.92,.8],[3.55,.14,.59,.53],[4.9,.52,.36,.34],[5.28,.7,.26,.22]];
  const ps=[],cs=[],ix=[],n=24;
  for(const [j,[x,y,h,w]] of sections.entries()){
    for(let k=0;k<n;k++){
      const a=TAU*k/n,f=Math.cos(a);
      ps.push(x,y+h*f,w*Math.sin(a));
      const c=f<-.36?shade(0xffdda5,0xfff7d9,-f):f<-.23?new T.Color(0xffc56a):shade(0x20548a,0x43babd,clamp(.78*f+.12,0,1));
      cs.push(...c.toArray());
      if(j){let o=(j-1)*n+k,u=(j-1)*n+(k+1)%n;ix.push(o,u,o+n,u,u+n,o+n)}
    }
  }
  faceMesh(shell,ps,cs,ix);
  blob(shell,0x25739b,-4.93,.09,0,.13,.29,.38);
  for(const s of [-1,1]){
    blob(shell,navy,-3.58,.04,1.65*s,.185,.2,.093);
    blob(shell,milk,-3.637,.103,1.729*s,.067,.068,.037);
    for(let i=0;i<3;i++){
      blob(shell,0xffd87f,-3.23+i*.19,-.14+i*.028,1.68*s,.048,.056,.058,7);
    }
    for(let i=0;i<10;i++){
      const a=i*.68;
      const q=.3+Math.cos(i*1.38)*.26,k=1+i%3;
      const [x,y,h,w]=sections[i+1];
      if(i>7)break;
      blob(shell,i%3?0x87e8dc:milk,x,y+h*q,w*Math.sqrt(1-q*q)*s,.055*k,.048*k,.038*k,7);
    }
    for(let j=0;j<3;j++){
      let a=1.16-j*.34;
      const pts=sections.slice(0,9).map(([x,y,h,w])=>[x,y-h*Math.cos(a),s*w*Math.sin(a)]);
      stringLine(shell,0xe9af7e,pts,.025,5);
    }
    const f=group(body,-1.6,-.36,s*1.21);
    const wing=blob(f,0x2e85a7,1,-.24,s*1.1,.68,.205,1.95,12);
    wing.rotation.y=s*.78;
    const edge=blob(f,0x77d9d2,1.93,-.23,s*2.04,.37,.164,.7,9);edge.rotation.y=s*.92;
    fins.push([f,s]);merge(f);
    const fluke=blob(tail,0x3082a2,1,.15,s*.97,.67,.236,1.7,12);fluke.rotation.y=s*.69;
    const tip=blob(tail,0xa9eee0,1.86,.129,s*2.01,.26,.135,.48);tip.rotation.y=s*.77;
    stringLine(shell,0xffcf6c,sections.slice(2,8).map(([x,y,h,w])=>[x,y+h*.64,s*w*.77]),.025);
  }
  const dorsal=rock(shell,0x237193,1.39,1.31,0,.61,.73,.22);dorsal.rotation.z=-.54;
  merge(shell);merge(tail);
  const dust=group(body);
  const random=rng(800);
  for(let i=0;i<35;i++)rock(dust,i%2?0xffe7a3:0xb3fffb,random()*10+4,(random()-.5)*2.1,(random()-.5)*2.5,.02+random()*.065);
  merge(dust,true);
  return {body,move(t){
    tail.rotation.z=Math.sin(t*1.87)*.27;
    for(const [f,s] of fins)f.rotation.x=s*Math.cos(t*1.87)*.26;
    body.rotation.z=Math.sin(t*1.87-.9)*.067;
    dust.position.x=Math.sin(t*2)*.7;
    dust.rotation.x=t*.5;
  }};
}
function balloon(g,x,y,z,size,accent){
  const b=group(g,x,y,z);
  b.scale.setScalar(size);
  const pts=[],cs=[],ix=[];
  const rings=[[0,.26],[.55,.36],[1.65,1.29],[2.54,1.66],[3.2,1.65],[3.99,1.24],[4.44,.67],[4.6,.025]];
  for(let j=0;j<12;j++){
    let off=pts.length/3;
    for(const [h,w] of rings){
      for(let k=0;k<4;k++){
        const a=(j+k/3)*TAU/12,r=w*(k===0||k===3?.94:1);
        pts.push(r*Math.cos(a),h,r*Math.sin(a));cs.push(...new T.Color(j%2?milk:accent).toArray());
      }
    }
    for(let s=0;s<rings.length-1;s++)for(let k=0;k<3;k++){
      let v=off+s*4+k;ix.push(v,v+4,v+1,v+1,v+4,v+5);
    }
  }
  faceMesh(b,pts,cs,ix);tube(b,amber,0,4.6,0,.09,.24,.18);
  tube(b,navy,0,.05,0,.34,.27,.23);
  tube(b,0xae5134,0,-1,0,.46,.35,.59,8);tube(b,amber,0,-.73,0,.49,.49,.12);
  for(const i of [-1,1])for(const j of [-1,1])rod(b,bark,[.24*i,-.75,.24*j],[.23*i,.38,.23*j],.022);
  merge(b);return b;
}
export function atmosphere(scene){
  const sky=makeSky(scene);
  const random=rng(8992),rand=(a,b)=>mix(a,b,random());
  const source=new T.DirectionalLight(0xffe2b4,2.12);
  source.position.set(-29,54,24);
  const ambient=new T.HemisphereLight(0xfff9f6,0x9ba4e3,1.87);
  const rim=new T.DirectionalLight(0xffdaa8,.93);rim.position.set(18,13,-28);
  scene.add(ambient,source,rim);
  scene.fog=new T.Fog(0xffefd2,22,139);
  const clouds=[],spires=group(scene);
  for(let j=0;j<7;j++){
    const cl=group(scene,0,0,-j*36+55);clouds.push(cl);
    for(let b=0;b<12;b++){
      const x=rand(-108,108),y=Math.abs(x)>46&&random()<.37?rand(3,16):rand(-24,-10),z=rand(-22,22);
      for(let i=0;i<6;i++){
        const size=rand(4,12);
        rock(cl,i%3===1?0xfff6dc:0xfffcf2,x+rand(-16,16),y+rand(-1,2),z+rand(-6,6),size*1.7,size*.65,size,0);
      }
    }
    merge(cl);
  }
  const water=new T.MeshBasicMaterial({color:0x94dfef,opacity:.47,transparent:true,depthWrite:false});
  for(let k=0;k<24;k++){
    const s=k%2?1:-1;
    const x=s*rand(35,93),z=38-k*9,y=rand(-10,13),w=rand(4,12);
    tube(spires,0x487194,x,y-w,z,w,w*.26,w*2,7);
    tube(spires,0x73b5a2,x,y,z,w*.88,w*1.03,w*.26,7);
    for(let i=0;i<7;i++){
      const t=rand(0,TAU);
      const a=x+w*Math.cos(t)*.52,c=z+w*Math.sin(t)*.52;
      tube(spires,0x347e84,a,y+w*.22,c,.08,w*.13,rand(1,6),6);
    }
    if(k%4===0)tube(scene,water,x-s*w*.95,y-w*1.6,z,w*.13,w*.19,3.26*w);
  }
  merge(spires);
  const ships=[[-24,10,-19,1.66,coral],[20,7,-8,1.35,0x1d949c],[14,16,-52,1.75,coral],[-17,12,-75,1.43,amber],[21,10,-98,1.62,0x239b97],[-22,8,-137,2.64,coral],[11,16,-150,1.78,amber]].map(args=>[balloon(scene,...args),args[1]]);
  const birds=[];
  for(let i=0;i<4;i++){
    let flock=group(scene);
    for(let k=0;k<9;k++){
      let x=(k-4)*1.23,y=rand(-.3,.6),z=Math.abs(k-4)*.81;
      for(const s of [-1,1]){
        const a=[x,y,z],b=[x+s*.29,y+.18,z-.06],c=[x+s*.6,y+.14,z+.13];
        triangles(flock,i===0?0xfffbea:0x42617a,[a,b,[x,y,z+.22],b,c,[x,y,z+.22]]);
      }
    }
    birds.push(merge(flock,true));
  }
  const giant=whale(scene),small=whale(scene);
  const dawn=new T.Color(0xffefd2),sunset=new T.Color(0xffb17d);
  return (t,cam,dusk,state)=>{
    sky.position.copy(cam.position);
    sky.material.uniforms.clock.value=t;sky.material.uniforms.dusk.value=dusk;
    scene.fog.color.lerpColors(dawn,sunset,dusk);
    ambient.color.setRGB(1,.98-.23*dusk,.96-.22*dusk);
    rim.intensity=.93+dusk*.8;
    for(const [i,c] of clouds.entries())c.position.x=Math.sin(i+t*.044)*7;
    for(const [i,[b,y]] of ships.entries()){b.position.y=y+Math.sin(t*.56+i*2.9)*.95;b.rotation.z=Math.sin(t*.52+i)*.067;b.rotation.y=i+t*.074;}
    for(const [i,b] of birds.entries()){
      b.position.set(24*Math.sin(t*.16+2*i),8+i*1.55+Math.cos(t*.61+i),-14-39*i+11*Math.cos(t*.16+2*i));
      b.rotation.y=-t*.16-i*2;b.rotation.x=Math.sin(t*3.6+i)*.32;
    }
    const home=!state||state.phase==='lobby',won=state?.phase==='won';
    const age=state?.secretTime||0;
    const visit=state?.discoverer&&age<19&&!won;
    const w=giant.body;giant.move(t);
    if(home){
      const tall=cam.aspect<1;
      w.position.set((tall?2:3)+Math.sin(t*.115+1)*(tall?2.3:4.8),(tall?6.55:10.14)+Math.sin(t*.63)*.79,-37+Math.cos(t*.115+1)*4);
      w.rotation.y=Math.PI+Math.sin(t*.115)*.38;w.scale.setScalar(tall?1.05:1.37);
    }else if(won){
      w.position.set(-5.4+Math.cos(t*.21)*1.7,11.8+Math.sin(t*.55)*.64,-145);
      w.scale.setScalar(1.7);w.rotation.y=2.85;
    }else if(visit){
      w.position.set(-30+Math.sin(age*.33)*7,1+8.8*fade(0,2.25,age)*(1-fade(13,19,age))+.84*Math.sin(age),-57+age*.37);
      w.rotation.y=3.07+age*.21;w.scale.setScalar(1.33);
    }else{
      w.position.set(4+Math.sin(t*.115+1)*12,10.3+Math.sin(t*.63)*1.14,-37+Math.cos(t*.115+1)*6);
      w.rotation.y=Math.PI+Math.sin(t*.115)*.47;w.scale.setScalar(home?1.34:1.2);
    }
    small.move(t+2.71);small.body.scale.setScalar(1.68);
    small.body.position.set(-11+Math.cos(t*.21)*6,.2+Math.sin(t*.7)*1.37,-81+Math.sin(t*.21)*11);
    small.body.rotation.y=-1.22+Math.cos(t*.21)*.58;
  };
}
