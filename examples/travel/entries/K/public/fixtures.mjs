import {T,PI,TAU,V,group,box,rock,gem,cyl,oval,beam,ribbon,ring,gleam,bake,glow,paint,Faces,tint,rng,line,put} from './craft.mjs'
import {ground,props,glide,hoops,pads,pad,smooth,clamp,mix,trail,horn} from './land.mjs'
import {pine} from './landscape.mjs'
const oak=0x8d5436,cedar=0xad693f,wood=0xe9ac6a,dark=0x4a3a3c,teal=0x139d9d,red=0xef4930,cream=0xffedbd,gold=0xffb628,navy=0x284466
const colours=[red,gold,cream,teal,navy]
function station(scene,x,s){return group(scene,x,ground(x,s),-s)}
function slope(g,x,s){
  g.rotation.z=Math.atan((ground(x+.3,s)-ground(x-.3,s))/.6)
  g.rotation.x=Math.atan((ground(x,s+.3)-ground(x,s-.3))/.6)
}
function mast(g,x,y,z,h=4,colour=red){
  cyl(g,oak,x,y+h*.48,z,.096,h*1.05,.062)
  for(let n=0;n<4;n++)cyl(g,colour,x,y+h-.2*n,z,.087,.097)
  gem(g,gold,x,y+h+.19,z,.12,.244,.12)
}
function pennants(g,a,b,n,dip=.71,size=.66){
  const f=new Faces(),pos=t=>[mix(a[0],b[0],t),mix(a[1],b[1],t)-Math.sin(t*PI)*dip,mix(a[2],b[2],t)]
  for(let i=0;i<n;i++){
    const p=pos((i+.11)/n),q=pos((i+.89)/n),m=pos((i+.5)/n)
    m[1]-=size*(.88+.21*Math.sin(i*2.1));m[2]+=.12+Math.sin(i*4)*.17;m[0]+=.26
    beam(g,dark,pos(i/n),pos((i+1)/n),.017,.017,4)
    f.tri(p,q,m,colours[i%5])
  }
  f.mesh(g)
}
function kite(g,colour){
  const f=new Faces()
  f.tri([0,1,0],[-.75,0,0],[0,0,.127],colour)
  f.tri([0,1,0],[.75,0,0],[0,0,.127],cream)
  f.tri([0,-1.26,0],[-.75,0,0],[0,0,.127],gold)
  f.tri([0,-1.26,0],[.75,0,0],[0,0,.127],colour)
  f.mesh(g);beam(g,oak,[0,1,.03],[0,-1.26,.03],.024)
  ribbon(g,colour,[[0,-1.26,0],[.16,-1.86,0],[.51,-2.3,.03],[.47,-2.74,.19]],.036)
}
function tent(g,colour){
  const f=new Faces()
  for(let i of [-1,1]){
    let p=[2*i,0,1.78],q=[0,2.65,1.78],r=[0,2.65,-1.78],v=[2*i,0,-1.78]
    f.quad(p,q,r,v,colour,cream,colour,colour)
    f.tri([0,.02,-1.76],v,r,colour)
    f.tri([0,.03,1.72],p,q,navy)
    f.tri(p,q,[1.35*i,.1,1.91],cream)
    beam(g,oak,[i*2.14,.026,1.83],[-i*.18,2.98,1.83],.074)
    beam(g,oak,[i*2.14,.026,-1.83],[-i*.18,2.98,-1.83],.068)
    beam(g,cream,[0,2.68,1.79],[i*2.95,0,2.25],.024)
    box(g,0x915236,i*1.887,.224,2.15,.56,.41,.57)
    box(g,gold,i*1.887,.224,2.15,.58,.11,.585)
  }
  f.mesh(g)
  beam(g,oak,[0,2.71,-2.05],[0,2.71,2.05],.074)
  box(g,cream,0,.026,1.22,2.25,.06,2.1)
  box(g,colour,0,.067,2.09,2.25,.031,.21)
}
function mill(g){
  cyl(g,cream,0,3.47,0,2.066,7.55,1.26,12)
  cyl(g,cedar,0,.47,0,2.08,1.46,1.96,12)
  cyl(g,teal,0,7.16,0,1.74,.41,1.6,12)
  cyl(g,red,0,8.17,0,1.86,2.11,.34,12)
  cyl(g,navy,0,9.36,0,.12,.79,.08)
  gem(g,gold,0,9.89,0,.207,.323,.207)
  box(g,oak,0,1,1.95,1.02,2.18,.21)
  oval(g,oak,0,2.084,1.877,.51,.47,.14)
  for(let i of [-1,1])box(g,navy,.754*i,3.83,1.435,.48,.81,.21).rotation.y=i*.427
  const rotor=group(null)
  for(let i=0;i<4;i++){
    const vane=group(rotor)
    vane.rotation.z=i*PI/2
    box(vane,oak,0,2.45,0,.148,4.9,.171)
    box(vane,cream,-.522,3,.009,.91,3.68,.08)
    for(let j=0;j<5;j++)box(vane,j===4?red:wood,-.51,1.52+j*.784,.066,1.117,j===4?.41:.061,.075)
    box(vane,oak,-1,2.95,0,.081,3.72,.131)
  }
  cyl(rotor,oak,0,0,.044,.478,.74).rotation.x=PI/2
  oval(rotor,gold,0,0,.477,.31,.31,.19)
  bake(rotor)
  return rotor
}
function tree(g,rand){
  cyl(g,oak,0,1.42,0,.391,3.42,.249,8)
  for(let i=0;i<8;i++){
    let a=i*2.4,x=(i%3+.9)*.71*Math.sin(a),z=(i%3+.9)*.71*Math.cos(a),y=2.61+rand()*2.48
    beam(g,cedar,[0,1.27,0],[x,y,z],.214,.112)
    rock(g,[0xf26633,0xfead32,0xff8829][i%3],x,y,z,1.59,1.23,1.41)
    rock(g,i%3?0xffbf3a:0xff8751,x+.109,y+.72,z,1.26,.83,1.19)
  }
}
function scenery(scene,blocks){
  const rand=rng(337)
  let sails
  for(let [kind,x,s,r] of props){
    const main=station(scene,x,s)
    let height=5
    if(kind==='mill'){
      main.rotation.y=.34
      sails=mill(main);height=9
    }
    if(kind==='pine'){pine(main,0,0,0,r,rand()>.5);height=r*5.67}
    if(kind==='tree'){tree(main,rand);height=6}
    if(kind==='camp'){
      let col=x>0?teal:red
      tent(main,col);main.rotation.y=x>0?-1.61:1.39
      height=3
    }
    if(kind==='rock'){
      rock(main,0x63777c,0,.417*r,0,r*1.225,r*1.29,r*1.31)
      rock(main,0x75956f,-.11*r,r*1.201,0,r*.993,r*.47,r*1.09)
      gem(main,0x738580,r*.79,r*.332,0,r*.676,r*.756,r*.759)
      height=r*1.7
    }
    bake(main)
    if(kind==='mill')put(main,sails,0,6.61,1.976)
    blocks.push({obj:main,r:kind==='tree'?2.86:r+.4,h:height})
  }
  const cables=group(scene)
  for(const side of [-1,1]){
    let prev
    for(let j of [1,7,14,21]){
      const x=side*(j===1?5.71:j===21?10.64:9.12),y=ground(x,j)
      mast(cables,x,y,-j,3.85,side>0?teal:red)
      if(prev)pennants(cables,prev,[x,y+3.67,-j],8,.76,.63)
      prev=[x,y+3.67,-j]
    }
    let a=group(cables,side*10.5,12.36,-21)
    a.rotation.z=side*.42
    kite(a,side===1?teal:red)
  }
  bake(cables)
  // 山道边的里程桩
  const track=group(scene)
  for(let s of [128,135,142,156,163,167,208,212,216,220,224,229]){
    for(let side of [-1,1]){
      const x=trail(s)+side*2.38,y=ground(x,s),z=-s
      cyl(track,oak,x,y+.4,z,.096,1.1,.122)
      cyl(track,cream,x,y+.84,z,.124,.09)
      cyl(track,red,x,y+.98,z,.13,.22)
    }
  }
  for(let s of [131,158,208]){
    let sign=station(track,trail(s)+2.5,s)
    box(sign,oak,0,1,0,.18,2.14,.21)
    box(sign,teal,0,1.71,0,1.61,.621,.138)
    for(let j of [-1,1])box(sign,cream,j*.157,1.72,.085,.419,.107,.04).rotation.z=-j*.53
  }
  bake(track)
  return t=>sails.rotation.z=t*.453
}
function windworks(scene){
  const stations=pads.map(([x,s],i)=>{
    const side=i?1:-1,col=i?teal:red
    const base=station(scene,x,s),wheel=group(scene,x+side*2.42,ground(x,s)+1.57,-s-.464)
    slope(base,x,s)
    cyl(base,oak,0,.019,0,2.41,.115,2.44,28)
    cyl(base,col,0,.087,0,2.22,.068,2.22,28)
    cyl(base,wood,0,.126,0,1.596,.035,1.596,28)
    for(let j=0;j<12;j++){
      const a=j*TAU/12
      gem(base,cream,Math.cos(a)*1.916,.15,Math.sin(a)*1.916,.131,.059,.137)
    }
    box(base,oak,side*2.44,.794,-.64,.33,1.73,.34)
    bake(base)
    ring(wheel,oak,0,0,0,1.169,.117,24)
    ring(wheel,gold,0,0,.083,1.118,.036,24)
    for(let k=0;k<8;k++){
      let a=group(wheel);a.rotation.z=k*TAU/8
      box(a,wood,0,.561,0,.102,1.26,.112)
      box(a,col,0,1.32,0,.223,.33,.206)
      box(a,cream,.133,.71,.011,.224,.608,.066).rotation.z=.24
    }
    oval(wheel,gold,0,0,0,.246,.246,.233)
    bake(wheel)
    const light=ring(base,paint(0xfffcca,true),0,.213,0,2.38,.066);light.rotation.x=-PI/2
    const flash=gleam(wheel,0,0,.34,0xffd732,3.5)
    return {wheel,light,flash}
  })
  const deck=station(scene,0,28)
  for(let i=-4;i<=5;i++)box(deck,i%2?wood:0xe2a465,0,.043,i*.61,8.1,.131,.563)
  for(let i of [-1,1]){
    box(deck,cedar,3.751*i,.133,0,.321,.15,6.32)
    mast(deck,4*i,.167,-.29,6.05)
    for(let j=-1;j<=1;j++)box(deck,cream,.65*i,.133,j*1.5,.392,.046,1.58).rotation.y=.99*i
  }
  bake(deck)
  const gate=group(scene,0,11,-28.29)
  pennants(gate,[-4,0,0],[4,0,0],10,.41,.67)
  beam(gate,red,[-4,-.78,0],[4,-.78,0],.057)
  bake(gate)
  const ramp=group(scene,0,10.18,-28)
  for(const i of [-1,1])for(let j=-1;j<=1;j++)box(ramp,0xfff195,.65*i,0,j*1.5,.392,.045,1.58).rotation.y=.99*i
  bake(ramp,false,glow)
  return (r,t,dt)=>{
    for(let [i,{wheel,light,flash}] of stations.entries()){
      const active=r.players.some(p=>pad(p)===i&&p.action)
      wheel.rotation.z+=dt*(i?1:-1)*(active?5.37:r.coop?2.4:.36)
      light.visible=active||r.coop;flash.material.opacity=active?.94:.14
    }
    ramp.visible=!!r.coop;ramp.position.z=-28-(t*1.65%1.38)+.69
    gate.position.y=11.24+r.charge*4.86
  }
}
function airGates(scene){
  const all=hoops.map(([x,s],i)=>{
    let g=group(scene,x,glide(s)+1.42,-s)
    ring(g,0xffb929,0,0,0,3.47,.137,48)
    ring(g,0xfff5bf,0,0,0,3.29,.044,48)
    for(let k=0;k<12;k++){
      let a=group(g);a.rotation.z=k*TAU/12
      gem(a,k%3===0?0xffa332:0xffeac6,0,3.55,0,.187,k%3===0?.53:.259,.123)
    }
    bake(g,false,glow)
    const halo=gleam(g,0,0,-.6,0xffbb45,8,.28)
    return {g,halo}
  })
  const streams=Array.from({length:31},()=>line(scene,0xfffdea,6,.6))
  return (p,r,t)=>{
    for(let [i,{g,halo}] of all.entries()){
      g.position.x=(r.course||hoops)[i][0]
      const dist=hoops[i][1]+p.z
      g.visible=dist<80&&dist>-8
      g.rotation.z=t*.44+i
      const hit=(p.rings&(1<<i))!==0
      g.scale.setScalar(hit?1+Math.max(0,-dist)*.184:1)
      halo.material.opacity=hit?.76:.26+.14*Math.sin(3*t)
    }
    for(let [i,obj] of streams.entries()){
      obj.visible=p.mode==='fly'||!!r.alarm
      if(!obj.visible)continue
      const a=i*5.67,d=3+i%8,h=3+Math.cos(a)*d
      const offset=(i*13.66+t*(p.boost?46:26))%36
      if(r.alarm)obj.trace(u=>V((offset-18+u*6)*r.alarm.side,8+h*.85,-175-i*.54+Math.sin(t*4+i+u*2)))
      else obj.trace(u=>V(p.x+d*Math.sin(a),p.y+h+.22*Math.cos(a+u+t),p.z+offset-30+u*(p.boost?6.5:3)))
    }
  }
}
function hornGarden(scene){
  const g=station(scene,...horn),hornbody=group(g,-.18,0,-1.34)
  cyl(hornbody,oak,0,.495,0,.51,1,.417)
  cyl(hornbody,wood,0,1.056,0,.564,.171)
  ring(hornbody,gold,0,1.956,0,.88,.211,28)
  ring(hornbody,teal,0,1.956,.024,.627,.065,28)
  beam(hornbody,0xffab36,[.089,2.81,0],[1.582,3.5,0],.136,.821,18)
  beam(hornbody,gold,[1.526,3.476,0],[1.71,3.557,0],.944,.944,18)
  beam(hornbody,oak,[1.704,3.555,0],[1.744,3.565,0],.801,.801,18)
  hornbody.rotation.y=-.551
  bake(g)
  const sparkle=gleam(g,.15,2.56,-1,0x7bffff,3)
  let secrets=group(scene)
  for(const side of [-1,1]){
    const x=-14.7,s=147+side*3.83,y=ground(x,s)
    mast(secrets,x,y,-s,4.2,teal)
    gem(secrets,0xb5ffed,x,y+4.41,-s,.27,.57,.29)
  }
  pennants(secrets,[-14.7,ground(-14.7,143.17)+4,-143.17],[-14.7,ground(-14.7,150.83)+4,-150.83],9,.46,.51)
  bake(secrets)
  const notes=group(scene)
  const arcs=[]
  for(let i=0;i<9;i++){
    const x=-5-i*1.63,s=147+.672*Math.sin(x)
    gem(notes,0xa6ffea,x,ground(x,s)+.79,-s,.12,.24,.12)
  }
  bake(notes,false,glow)
  for(let i=0;i<3;i++){
    let q=ring(g,paint(0xcafff9,true),.67,3.31,-.877,1,.022,28)
    q.rotation.y=1.1;arcs.push(q)
  }
  return (r,t)=>{
    notes.visible=!r.discoveries;notes.position.y=.16*Math.sin(t*3)
    sparkle.material.opacity=.65+.33*Math.sin(t*3)
    for(let [i,q] of arcs.entries()){
      q.visible=!!r.discoveries&&r.at-r.flock<6
      const k=(t*.65+i/3)%1
      q.position.x=.66+4*k;q.position.y=3.36+2*k
      q.scale.setScalar(1.1+1.4*k)
    }
  }
}
function ropeway(scene){
  let g=group(scene),weak=group(scene,0,ground(0,184),-184)
  for(let i=0;i<56;i++){
    let s=170+(i+.5)*.625
    let col=[0xb27349,0xcf8b52,0xd69c5b,0xbb8058][i%4]
    let target=(s>183&&s<185)?weak:g
    const plank=box(target,col,0,ground(0,s)-.095-target.position.y,-s-target.position.z,5.06,.199,.58)
    plank.rotation.x=Math.atan((ground(0,s+.11)-ground(0,s))/.11)
    for(const side of [-1,1]){
      let x=side*2.38,y=ground(0,s)
      if(i%4===0){
        cyl(g,oak,x,y+.443,-s,.112,1.63)
        cyl(g,red,x,y+1.04,-s,.121,.175)
        if(!(s>181&&s<187)){
          const s1=s+2.5
          for(let h of [.52,1.18])beam(g,dark,[x,y+h,-s],[x,ground(0,s1)+h,-s1],.061)
        }
      }
      if(i%8===0)box(g,cream,x*.78,y+.026,-s,.212,.08,.212)
    }
  }
  for(let s of [170,205]){
    for(let j of [-1,1])mast(g,2.88*j,11,-s,5.67)
    pennants(g,[-2.88,16.41,-s],[2.88,16.41,-s],8,.62,.71)
  }
  for(let i of [-1,1]){
    let x=i*2.86
    const fn=t=>[x,16.27-7.368*Math.sin(PI*t),-170-35*t]
    for(let j=0;j<36;j++){
      let a=fn(j/36)
      beam(g,oak,a,fn((j+1)/36),.092)
      if(j%2===0&&(-a[2]<181||-a[2]>187))beam(g,wood,a,[2.33*i,ground(0,-a[2]),a[2]],.043)
    }
  }
  const rescue=station(g,0,178)
  slope(rescue,0,178)
  for(let i of [-1,1]){
    box(rescue,red,i*1.87,.061,0,.468,.082,3.78)
    for(let j of [-1,1])box(rescue,cream,i*1.149,.077,1.55*j,1.38,.071,.26)
    ring(rescue,gold,i*2.281,.86,0,.36,.089).rotation.y=PI/2
  }
  bake(g);bake(weak)
  const safe=ring(scene,paint(0xffd940,true),0,ground(0,178)+.19,-178,1.71,.064)
  safe.rotation.x=-PI/2+Math.atan((ground(0,178.1)-ground(0,178))/.1)
  const ropes=Array.from({length:2},(_,i)=>Array.from({length:10},()=>cyl(scene,i?0xffdf48:0xe74628,0,0,0,.055,1,.055,6)))
  const up=V(0,1,0)
  return (r,avatars,t)=>{
    let a=r.alarm
    safe.visible=!!a
    safe.scale.setScalar(1+.111*Math.sin(t*5))
    weak.rotation.z=a?-.154*a.side*Math.sin(Math.min(a.time*4,PI))+.064*Math.sin(t*9):0
    for(let [i,parts] of ropes.entries()){
      const visible=!!a&&(!i||a.stage>0)
      for(let o of parts)o.visible=visible
      if(!visible)continue
      const victim=r.party.find(p=>p.id===a.victim)
      const src=(i?avatars[1-victim.slot].root.position.clone().add(V(0,1.28,0)):V(a.side*2.37,8.89,-182.8))
      const dst=avatars[victim.slot].root.position.clone().add(V(0,i?1.75:1.04,0))
      const pts=u=>src.clone().lerp(dst,u).add(V(0,-Math.sin(u*PI)*(i?.56+.284*Math.sin(t*4):.096),0))
      for(let [j,o] of parts.entries()){
        let left=pts(j/10),right=pts((j+1)/10)
        o.position.copy(left).lerp(right,.5);o.scale.y=left.distanceTo(right)+.019
        o.quaternion.setFromUnitVectors(up,right.sub(left).normalize())
      }
    }
  }
}
function lookout(scene){
  let g=station(scene,0,235)
  cyl(g,cedar,0,-.04,0,3.7,.183,3.7,32)
  cyl(g,teal,0,.056,0,3.49,.06,3.49,32)
  cyl(g,wood,0,.09,0,3.14,.043,3.14,32)
  for(let j=0;j<20;j++){
    let a=j*TAU/20
    gem(g,cream,Math.sin(a)*3.28,.119,Math.cos(a)*3.28,.089,.024,.088)
  }
  for(let i of [-1,1]){
    mast(g,5.17*i,0,-2.65,5.31,i===1?teal:red)
    let wind=group(g,5.17*i,4.84,-2.65)
    let f=new Faces()
    for(let k=0;k<7;k++){
      function vertex(u,v){return [u*i*3.7,.19*Math.sin(u*8.57)-u*.84-v*(1.09-.64*u),.25*Math.cos(u*6)]}
      f.quad(vertex(k/7,0),vertex(k/7,1),vertex((k+1)/7,1),vertex((k+1)/7,0),k%2?cream:i===1?teal:red)
    }
    f.mesh(wind)
    for(let n=0;n<4;n++){
      let x=i*(4.47+n*.879)
      cyl(g,oak,x,.76,-4.6,.083,1.76)
      cyl(g,gold,x,1.618,-4.6,.12,.206)
      if(n<3)beam(g,oak,[x,1.37,-4.6],[x+.879*i,1.37,-4.6],.067)
    }
    let a=group(g,4*i,0,.12)
    cyl(a,dark,0,1.055,0,.084,2.093)
    cyl(a,red,0,1.89,0,.31,.721,.33,9)
    cyl(a,cream,0,1.91,0,.33,.284,.33,9)
    cyl(a,dark,0,2.36,0,.423,.271,.085,9)
  }
  bake(g)
  const light=ring(g,paint(0xfffaad,true),0,.136,0,3.57,.066,48)
  light.rotation.x=-PI/2
  return (r,t)=>{light.visible=r.rescues>0;light.scale.setScalar(1+.032*Math.sin(t*4))}
}
export function fixtures(scene){
  let blocks=[]
  const start=group(scene),mid=group(scene),cross=group(scene),summit=group(scene)
  const props=scenery(scene,blocks),wind=windworks(start),air=airGates(scene),secret=hornGarden(mid),bridge=ropeway(cross),finish=lookout(summit)
  // 用相机到人物的线段检查前景大物件，挡住主角时隐去整个物件。
  const ray=new T.Ray(),temp=V()
  return (cam,p,r,t,dt,actors)=>{
    start.visible=-p.z<113
    mid.visible=Math.abs(-p.z-147)<82
    cross.visible=-p.z>56
    summit.visible=-p.z>120
    props(t);wind(r,t,dt);air(p,r,t);secret(r,t);bridge(r,actors,t);finish(r,t)
    const target=V(p.x,p.y+1.33,p.z)
    ray.set(cam.position,target.clone().sub(cam.position).normalize())
    for(let {obj,h,r:radius} of blocks){
      const d=obj.position.distanceTo(target)
      if(d>120){obj.visible=false;continue}
      obj.visible=true
      if(d>16)continue
      const point=obj.position.clone();point.y+=h*.51
      ray.closestPointToPoint(point,temp)
      if(temp.distanceTo(cam.position)>target.distanceTo(cam.position)-.6)continue
      if(Math.hypot(temp.x-point.x,temp.z-point.z)<radius&&Math.abs(temp.y-point.y)<h*.546)obj.visible=false
    }
  }
}

