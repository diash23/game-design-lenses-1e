import {T,PI,TAU,V,put,group,box,rock,gem,cyl,beam,bake,glow,Faces,tint,rng,gradient} from './craft.mjs'
import {clamp,smooth,mix,ground,trail,bounds,props,pads} from './land.mjs'

function firmament(scene){
  const material=new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{dusk:{value:0},storm:{value:0},time:{value:0}},
    vertexShader:`
      varying vec3 dir;
      void main(){
        dir=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 dir;
      uniform float dusk,storm,time;
      void main(){
        vec3 d=normalize(dir);
        float h=max(0.,d.y);
        vec3 noon=mix(vec3(1.,.768,.50),vec3(.168,.657,.91),smoothstep(-.045,.275,h));
        noon=mix(noon, vec3(.018,.224,.56),smoothstep(.14,.83,h));
        vec3 twilight=mix(vec3(1.,.487,.22),vec3(.597,.235,.5),smoothstep(.008,.282,h));
        twilight=mix(twilight,vec3(.043,.086,.35),smoothstep(.1,.5,h));
        vec3 col=mix(noon,twilight,dusk);
        vec3 sun=normalize(vec3(.46,.205-dusk*.077,-1.));
        float distanceSun=length(sun-d);
        col+=vec3(1.,.525,.18)*(.65*exp(-distanceSun*4.7)+.43*exp(-distanceSun*13.));
        col=mix(col,vec3(1.3,1.09,.732),1.-smoothstep(.053,.055,distanceSun));
        float w=sin(24.*d.y+sin(d.z*6.+time*.06))*sin(58.*d.y+4.*sin(d.x*3.+time*.021)+4.*d.z);
        col+=vec3(.29,.21,.12)*smoothstep(.55,.94,w)*(1.-smoothstep(.19,.41,h));
        col=mix(col,vec3(.09,.183,.29)+col*.19,storm*.88);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`
  })
  const sky=put(scene,new T.Mesh(new T.SphereGeometry(415,32,16),material))
  sky.renderOrder=-2;sky.frustumCulled=false
  const sun=put(scene,new T.DirectionalLight(0xffe3ad,2.13))
  sun.castShadow=true
  sun.shadow.mapSize.set(1536,1536)
  Object.assign(sun.shadow.camera,{near:2,far:112,left:-26,right:26,bottom:-26,top:26})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.bias=-.00048;sun.shadow.normalBias=.037
  sun.shadow.radius=2.2
  scene.add(sun.target)
  const ambient=put(scene,new T.HemisphereLight(0xfff5e5,0xa8a3cb,1.96))
  const rim=put(scene,new T.DirectionalLight(0xffc180,.68),9,7,-17)
  const fog=scene.fog=new T.FogExp2(0xffedcc,.0092)
  return function(cam,t,s,h,alarm,home,dt){
    sky.position.copy(cam.position)
    let dusk=home?.22:smooth((s-198)/33)
    const u=material.uniforms
    u.time.value=t
    u.dusk.value=dusk
    let storm=u.storm.value=mix(u.storm.value,alarm?.88:0,1-Math.exp(-2.55*dt))
    fog.color.set(0xffeed5).lerp(tint(0xffbd99),dusk).lerp(tint(0x769bb4),storm)
    fog.density=.0095+.005*storm
    sun.intensity=2.2-storm*.95
    sun.color.set(0xffe5ba).lerp(tint(0xffbb7b),dusk)
    ambient.color.set(0xfff9f1).lerp(tint(0xffdaea),dusk*.86).lerp(tint(0xabc8f6),storm)
    ambient.intensity=1.93-.22*storm
    rim.intensity=.62+dusk*.44
    sun.target.position.set(Math.round(cam.position.x/3)*3,h,-Math.round(s/3)*3-6)
    sun.position.copy(sun.target.position).add(V(32,50,14))
  }
}
function mountains(scene){
  const rand=rng(2046),f=new Faces()
  function peak(x,z,H,w,hue){
    const n=10,tx=x+w*.37*(rand()-.5),tz=z+w*.43*(rand()-.5)
    let layers=[]
    for(let j=0;j<n;j++){
      let a=j/n*TAU,w1=w*(.78+rand()*.43)
      let pt=(k,y)=>[mix(x,tx,1-k)+Math.cos(a)*w1*k,y,mix(z,tz,1-k)+Math.sin(a)*w1*k]
      layers.push([pt(1.28,-23),pt(.72,H*.26),pt(.46,H*(.49+.07*rand())),pt(.29,H*(.64+.17*rand())),pt(.15,H*.904),[tx,H,tz]])
    }
    for(let j=0;j<n;j++){
      let l=layers[j],r=layers[(j+1)%n]
      const shade=.78+.31*Math.cos(j*TAU/n-.8)+rand()*.08
      const base=tint(hue,shade),snow=tint(0xfff8ee,shade)
      f.quad(l[0],l[1],r[1],r[0],tint(0x407da0),base,base,tint(0x6397ae))
      f.quad(l[1],l[2],r[2],r[1],base)
      f.quad(l[2],l[3],r[3],r[2],base,tint(0x6499b4,shade),base,base)
      f.quad(l[3],l[4],r[4],r[3],snow)
      f.tri(l[4],l[5],r[4],snow)
    }
  }
  for(let j of [-1,1])for(let i=0;i<22;i++)peak(j*(58+rand()*99),50-i*20,22+rand()*49,18+rand()*24,i%2?0x3a6391:0x398aa1)
  for(let i=0;i<14;i++)peak(-155+i*24,-348+rand()*59,20+rand()*40,35,0x436f92)
  for(let i=0;i<8;i++)peak(-80+i*23,69+rand()*50,32+rand()*45,35,0x527ba1)
  f.mesh(scene,false,glow)
}
function vapour(scene){
  const rand=rng(921)
  // 低处大块卷云，朝阳面带杏色边
  const cloudBodies=[]
  for(let k=0;k<5;k++){
    const layer=group(scene)
    for(let i=0;i<24;i++){
      let x=(rand()-.5)*195,z=65-rand()*440,y=-14+rand()*7,sc=6+rand()*15
      if(k===1||k===3){x=(i%2?1:-1)*(34+rand()*64);y=rand()*27-7;sc*=.73}
      const tone=[0xfff6dd,0xffe3c7,0xfbf6eb,0xffe9cf,0xffedd6][k]
      for(let j=0;j<5;j++){
        const h=rand()*.254+.165
        rock(layer,tone,x+(rand()-.5)*sc*2,y+rand()*sc*.11,z+rand()*sc,sc*(.52+rand()*.51),h*sc,sc*.669)
      }
    }
    let m=bake(layer,false)
    m.receiveShadow=false
    cloudBodies.push(layer)
  }
  const waves=new Faces()
  for(let i=-20;i<20;i++)for(let j=-10;j<50;j++){
    const fn=(x,s)=>[x*7,-13+2*Math.sin(x*.86+s*.68)+2*Math.cos(s*.82-x*.62),-s*8]
    let a=fn(i,j),b=fn(i,j+1),c=fn(i+1,j+1),d=fn(i+1,j)
    let hue=p=>tint(0x96b9dc).lerp(tint(0xffebe4),smooth((p[1]+17)/8))
    waves.quad(a,b,c,d,hue(a),hue(b),hue(c),hue(d))
  }
  const sea=waves.mesh(scene,false,glow)
  return t=>{
    for(let [i,c] of cloudBodies.entries()){
      c.position.x=Math.sin(t*.047+i*4)*8
      c.position.y=Math.cos(t*.143+i*1.9)*.92
    }
    sea.position.x=Math.sin(t*.2)*1.5
  }
}
export function pine(parent,x,y,z,k=1,light=false){
  const g=group(parent,x,y,z)
  cyl(g,0x78463c,0,1.45,0,.24,3.42,.131,7)
  for(let i=0;i<4;i++){
    const q=1-.157*i
    const tone=(light?[0x118a72,0x2ead78,0x68c869,0x99d952]:[0x18525c,0x126c68,0x138774,0x35a673])[i]
    cyl(g,tone,0,1.87+.85*i,0,1.41*q,1.95*q+.4,.055,8).rotation.y=i*.66
  }
  g.scale.setScalar(k);return g
}
function stacks(scene){
  const rand=rng(433)
  const out=[]
  for(let i=0;i<4;i++){
    const layer=group(scene)
    for(let k=0;k<14;k++){
      const s=i*80+k*6-25
      const x=(k%2?1:-1)*(20+rand()*38+(s>132&&s<160?14:0))
      const h=rand()*28+1
      const w=2.54+rand()*(Math.abs(x)>28?6.8:3)
      if(s>240&&Math.abs(x)<30)continue
      const g=group(layer,x,h,-s)
      cyl(g,0x406987,0,-21,0,w*.79,32,w*.92,9)
      for(let n=0;n<5;n++){
        let a=n*TAU/5
        let z=w*Math.sin(a)*.68,u=w*Math.cos(a)*.68
        let size=w*(.26+rand()*.24)
        let height=rand()*8+15
        cyl(g,n%2?0x4d7b92:0x426384,u,-height/2-1-rand()*3,z,.27*size,height,size,6)
        rock(g,0x56879b,u,-3,z,size,1.66*size,size)
      }
      cyl(g,0x65908b,0,-2.1,0,w*.82,3.8,w,10)
      cyl(g,0x86b65c,0,-.44,0,w,1.35,w*.86,10)
      for(let j=0;j<4;j++){
        const a=rand()*6.28
        let u=w*.49*Math.cos(a),v=w*.49*Math.sin(a),size=.49+rand()*.77
        for(let b=0;b<3;b++)cyl(g,[0x135967,0x188971,0x45ac64][b],u,(1.7+b*1.1)*size,v,size*(1.33-.21*b),size*3,0,6)
      }
      if(k%3===1){
        const side=x<0?1:-1
        for(let n=0;n<4;n++){
          const y=13+rand()*6
          let water=box(g,n%2?0xb4f0fa:0x77d2e3,side*w*1.06,-y+.12,n*.46-.59,.25,y*2,.47)
          water.rotation.z=side*.025
        }
      }
    }
    let m=bake(layer,false);m.receiveShadow=false
    out.push(layer)
  }
  return s=>out.forEach((g,i)=>g.visible=Math.abs(s-(i*80+15))<169)
}
function pathDistance(x,s){
  if(s<32){
    const t=smooth((s-2)/14)*(1-smooth((s-21)/7))
    return Math.abs(Math.abs(x)-t*7)
  }
  if(s<170){
    let route=Math.abs(x-trail(s))
    const other=8*Math.sin(Math.PI*smooth((s-126)/39))
    route=Math.min(route,Math.abs(x-other))
    if(x<0&&x>-22)route=Math.min(route,Math.abs(s-147)*1.87)
    return route
  }
  return Math.abs(x-trail(s))
}
function landmass(parent,start,finish,seed){
  const scene=group(parent)
  const rand=rng(seed),f=new Faces(),cliffs=new Faces(),details=new Faces()
  const meadow=group(scene),edge=[]
  const rows=Math.round((finish-start)*1.46),cols=42
  function shade(x,s){
    let v=.42+.18*Math.cos(x*1.32+s*.46)+.18*Math.sin(x*.71-s*.92)+.27*rand()
    let c=tint(start===205?0xd88c47:start<0?0x65b458:0x449f72).lerp(tint(start===205?0xffd14e:0xdce057),v)
    let dist=pathDistance(x,s)
    let path=smooth((2.36+rand()*.55-dist)/1.33)
    if(start===205&&s>229)path=Math.max(path,smooth((6.21-Math.hypot(x,s-235))/2))
    if(start<0&&s<3)path=Math.max(path,smooth((4.2-Math.abs(x))/2.7))
    c.lerp(tint(0xf5c17f).lerp(tint(0xffe0aa),rand()*.63),path)
    for(let [,px,ps,r] of props)if(Math.abs(ps-s)<5)c.multiplyScalar(.62+.38*smooth((Math.hypot(x-px+.27,s-ps-.21)-r*.29)/(r*1.91)))
    return c
  }
  let prev=[]
  for(let j=0;j<=rows;j++){
    const s=mix(start,finish,j/rows),[l,r]=bounds(s)
    let row=[]
    for(let i=0;i<=cols;i++){
      const x=mix(l,r,i/cols)+(i===0||i===cols?0:(rand()-.5)*(r-l)*.55/cols)
      const u=s+(j===0||j===rows||i===0||i===cols?0:(rand()-.5)*.39)
      const point=[x,ground(x,u),-u]
      row.push([point,shade(x,u)])
      if(j&&i){
        let [a,b,c,d]=[prev[i-1],prev[i],row[i],row[i-1]]
        f.quad(a[0],b[0],c[0],d[0],a[1],b[1],c[1],d[1])
      }
    }
    if(!j)edge.push(...row.map(e=>e[0]))
    else edge.push(row[cols][0])
    if(j===rows)edge.push(...row.slice(0,cols).reverse().map(e=>e[0]))
    prev=row
  }
  for(let j=rows-1;j>0;j--){
    let s=mix(start,finish,j/rows),x=bounds(s)[0]
    edge.push([x,ground(x,s),-s])
  }
  const border=edge.map(([x,y,z])=>[[x,y,z],[x,y-.3-rand()*.47,z],[x+.44*(rand()-.5),y-1.51-rand()*.91,z],[x+.79*(rand()-.5),y-5-rand()*4,z+.4*rand()],[x*.89,-23,z]])
  for(let i=0;i<border.length;i++){
    const a=border[i],b=border[(i+1)%border.length],k=.84+rand()*.22
    const layers=[0x91ae4e,0xba7649,0x597584,0x395270]
    for(let j=0;j<4;j++)cliffs.quad(a[j],b[j],b[j+1],a[j+1],tint(layers[j],k))
  }
  f.mesh(scene);cliffs.mesh(scene)
  const blooms=[0xff7251,0xfff6e2,0xffbd11,0xfff5ca,0xff6851]
  for(let n=0;n<2450;n++){
    const s=mix(start+.33,finish-.33,rand())
    let [l,r]=bounds(s),x=mix(l+.28,r-.28,rand()),h=ground(x,s)
    const path=pathDistance(x,s)
    if(path<1.81||s>229&&Math.hypot(x,s-235)<4){
      if(rand()>.18)continue
      let q=.08+.21*rand()
      const point=(dx,ds)=>[x+dx,ground(x+dx,s+ds)+.032,-s-ds]
      details.quad(point(-q,0),point(-q*.13,q*.53),point(q,0),point(q*.13,-q*.78),rand()<.44?0xe6aa65:0xfce4bd)
      continue
    }
    if(s<31&&pads.some(([u,v])=>Math.hypot(u-x,v-s)<2.8))continue
    if(n<63){
      const q=.13+.36*rand()
      gem(meadow,rand()>.5?0x798a77:0x86ae34,x,h,-s,q*1.37,q*.94,q).rotation.y=x
      continue
    }
    const size=.132+.37*rand()
    let h1=start===205?0xffc23a:0x75b441,h2=start===205?0xffed88:0xdbea59
    for(let j=-1;j<=1;j++){
      let p=[x+.45*j*size+size*.26,h+size*(1.13-.19*Math.abs(j)),-s+.088*j]
      details.tri([x-.072,h-.056,-s],[x+.066,h-.061,-s+.057*j],p,h1,h1,h2)
    }
    if(rand()<.32){
      let y=h+size*.88,q=.055+.074*rand()
      let c=blooms[Math.floor(rand()*blooms.length)]
      const point=(u,v)=>[x+u*q,y+v*q*.72,-s+v*q*.79]
      for(let j=0;j<5;j++){
        let a=j*TAU/5,b=a+TAU/5
        details.tri(point(0,-.37),point(Math.cos(a),Math.sin(a)),point(Math.cos(b),Math.sin(b)),0xffb016,c,c)
      }
    }
  }
  bake(meadow,false)
  const flora=details.mesh(scene)
  return s=>{
    const distance=Math.max(start-s,s-finish)
    scene.visible=distance<153
    flora.visible=meadow.visible=distance<62
  }
}
function gusts(scene){
  const rand=rng(248)
  const count=460,a=new Float32Array(count*3)
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(a,3)
  const start=Array.from({length:count},()=>[(rand()-.5)*78,rand()*24-3,rand()*83,rand()*3+1])
  geo.setAttribute('position',pos)
  let mat=new T.PointsMaterial({map:gradient(),size:.233,transparent:true,opacity:.95,depthWrite:false,color:0xffefad,blending:T.AdditiveBlending})
  let dust=put(scene,new T.Points(geo,mat));dust.frustumCulled=false
  return (s,y,t)=>{
    for(let i=0;i<count;i++){
      let [x,h,z,v]=start[i]
      let offset=(z+t*.62-s%83+83)%83
      pos.setXYZ(i,(x+t*v*.48+39)%78-39,h+y-2+Math.sin(v*t*.6),-s-offset+22)
    }
    pos.needsUpdate=true
  }
}
export function landscape(scene){
  const sky=firmament(scene),clouds=vapour(scene),isles=stacks(scene),wind=gusts(scene)
  mountains(scene)
  const patches=[landmass(scene,-9,32,11),landmass(scene,120,170,188),landmass(scene,205,245,81)]
  return (cam,t,s,h,alarm,home,dt)=>{
    sky(cam,t,s,h,alarm,home,dt)
    clouds(t);isles(s);wind(s,h,t)
    for(const show of patches)show(s)
  }
}

