import {T,PI,tau,v,mesh,group,oval,gem,box,rod,drum,hoop,line,shadow,pack,weld,Fabric,random,luminous,brass,navy,cream,red,ink,teal} from './craft.mjs'
import {hill,coast,canStep,islands,clamp,smooth,mix,grotto,blossom} from './atlas.mjs'
const plank=0xca7c42, pine=0x245c5a, rope=0xffcf88, dark=0x623d35
const pt=(x,s,h=0)=>[x,hill(x,s)+h,-s]
const choose=(arr,rnd)=>arr[Math.floor(rnd()*arr.length)]
const grass=[[0xaacd58,0xb2d45d,0xbad961,0xb2d45d],[0x92c761,0x86bd5d,0x96cd60],[0xecbb56,0xf5c964,0xf6bf52],[0xbdce5a,0xb4ce60,0xb5cd5a]]
const cliff=[0x456478,0x547081,0x617e89,0x557386]
const flowers=[0xfffbde,0xfffbde,0xffb11a,0xff8d29,0xfa5145]
function inner(index,s){
  return index===1?4.18*Math.sqrt(Math.max(0,1-((s-45)/5.8)**2)):0
}
function road(index,s){
  if(index===1) return 7.25*smooth((s-32)/9)*smooth((59-s)/10)
  return index===0?.37*Math.sin(s*.4):.612*Math.sin(s*.47)
}
function track(index,x,s){
  const path=road(index,s)
  if(index===0&&s>2) return Math.min(Math.abs(x-path),Math.abs(Math.abs(x)-4.43*smooth((s-2)/6))+Math.max(0,s-10)*.78)
  return Math.abs((index===1?Math.abs(x):x)-path)
}
function rockWall(stone,rnd,a,b,dx,dz){
  const t=choose(cliff,rnd),h=(a[1]+b[1])*.5
  const c=(p,depth,n)=>[p[0]+dx*n,p[1]*depth,-(-p[2]-dz*n)]
  const step=h>5?.864:.8
  stone.quad(0xdba65a,a,b,c(b,step,.21),c(a,step,.21))
  stone.quad(t,c(a,step,.21),c(b,step,.21),c(b,.24,-.05),c(a,.24,-.05))
  stone.quad(0x317186,c(a,.24,-.05),c(b,.24,-.05),c(b,-.25,.88),c(a,-.25,.88))
}
function surface(scene,rnd,index){
  const rim=islands[index], start=rim[0][0],end=rim.at(-1)[0]
  const art=group(scene),terrain=new Fabric(),turf=new Fabric()
  const bands=22
  for(const k of [-1,1]){
    const at=(s,j)=>{
      const x=k*mix(inner(index,s),coast(rim,s),j/bands)
      return pt(x,s)
    }
    for(let s=start;s<end;s+=.5){
      for(let j=0;j<bands;j++){
        const a=at(s,j), b=at(s,j+1), c=at(s+.5,j+1), d=at(s+.5,j)
        const x=(a[0]+c[0])*.5
        let tint=choose(grass[index],rnd)
        if(index===1&&x<-6.3&&s>39&&s<51)tint=choose([0x6bb8a3,0x70bea4,0x73bba0],rnd)
        if(j===bands-1)tint=0xc6d565
        if(track(index,x,s+.25)<1.06+.26*rnd()&&s>start+1)tint=choose([0xf5ce86,0xf9d58e,0xf7d386],rnd)
        if(index===0&&Math.hypot(x,s)<3.35)tint=0xf6d489
        if(index===3&&Math.hypot(x,s-164)<3.3)tint=0xf6d489
        terrain.quad(tint,a,b,c,d)
        if(s===start)rockWall(terrain,rnd,b,a,0,1)
        if(s===end)rockWall(terrain,rnd,c,d,0,-1)
      }
      rockWall(terrain,rnd,at(s,bands),at(s+.5,bands),k,0)
      if(inner(index,s)+inner(index,s+.5)>0)rockWall(terrain,rnd,at(s,0),at(s+.5,0),-k,0)
      if(rnd()>.49){
        const x=coast(rim,s)*k
        const h=hill(x,s)*(.52+rnd()*.42)
        const w=.35+rnd()*.69
        drum(art,choose(cliff,rnd),x+.24*k,h*.47,-s,w*.72,w,h*1.14,6).rotation.y=rnd()
        gem(art,0x74b3ab,x+k*.98,.033,-s,1.12,.4,.93)
      }
    }
  }
  for(let i=0;i<(index===1?2000:1180);i++){
    const s=start+(end-start)*rnd(),x=(rnd()*2-1)*coast(rim,s)
    const path=track(index,x,s)
    if(Math.abs(x)<inner(index,s)+.03||!canStep(x,s))continue
    if((index===0&&Math.hypot(x,s)<3.26)||(index===3&&Math.hypot(x,s-164)<3.5))continue
    if(path<1.28){
      if(rnd()<.16)gem(art,rnd()<.7?0xffe5ad:0xe0b270,...pt(x,s,.032),.056+.122*rnd(),.034,.069)
      continue
    }
    const y=hill(x,s)
    const h=.089+rnd()*.202
    for(let j=-1;j<=1;j++){
      const xx=x+j*.067
      const green=index===2?[0xd48a31,0xffdd71,0xefa038]:[0x75af43,0x92bc38,0xe0e967,0xc7e152]
      turf.tri(choose(green,rnd),[xx-.055,y-.061,-s],[xx+.068,y-.061,-s-.068],[xx+.115+j*.07,y+h*rnd()+.042,-s+.026])
    }
    if(rnd()<(index===1&&x>0?.49:.144)){
      const f=choose(index===1&&x<0?[0xa17cde,0xfca1a8,cream]:flowers,rnd)
      gem(art,f,x,y+h,-s,.098,.089,.083)
      if(rnd()<.34)gem(art,cream,x+.069,y+h*.71,-s+.091,.091,.065,.079)
    }
  }
  terrain.build(scene)
  turf.build(scene).castShadow=false
  pack(art)
}
function pineTree(p,x,s,u){
  const root=group(p,...pt(x,s))
  root.scale.setScalar(u)
  drum(root,dark,0,.7,0,.091,.168,1.57,7)
  drum(root,0x17605b,0,1.64,0,0,.838,1.64,8)
  drum(root,0x24796a,0,2.16,0,0,.738,1.44,8).rotation.y=.36
  drum(root,0x389469,0,2.71,0,0,.581,1.45,8)
  drum(root,0x84b945,0,3.05,0,0,.354,.93,8)
}
function orchard(p,x,s,u,tint){
  const plant=group(p,...pt(x,s))
  plant.scale.setScalar(u)
  rod(plant,dark,[0,0,0],[.13,1.87,0],.214,.148)
  for(let k of [-1,1])rod(plant,plank,[0,1,0],[k*.95,2.1,.127*k],.116,.076)
  for(let j=0;j<6;j++){
    const a=tau*j/6
    gem(plant,j%2===0?tint:0x729e46,.83*Math.cos(a),2.07+.21*Math.sin(a*2),.71*Math.sin(a),.93,.77,.99,1)
  }
  gem(plant,tint,.127,2.71,0,1.25,1.056,1.18,1)
  for(let j=0;j<8;j++){
    const a=tau*j/8
    gem(plant,j%2?0xff7832:brass,1.49*Math.sin(a),1.95+.34*Math.cos(4*a),1.47*Math.cos(a),.156,.163,.156,1)
  }
}
function plants(scene,rnd){
  const p=group(scene)
  for(const [x,s,u] of [[-8.4,1,1.23],[-8,7.4,.91],[8.51,2,.82],[6.26,11,.7],[-5.3,12.2,1],[5.7,34,.9],[-6.74,34.5,1.36],
    [11.4,43,1],[-12.4,49.4,.95],[-11.4,50.3,.63],[8.16,51.9,1.44],[-5.7,52,1.16],[5.7,56.3,.63],[-4.56,86.4,.96],[-5.7,87.1,.7],
    [-8.6,155,1.16],[9.88,155,1.56],[8.87,156,1.04],[-9,166,1.02],[4.9,172,1.21],[5.94,171,.94]])pineTree(p,x,s,u)
  orchard(p,-6.8,8.7,.96,0xaad34d)
  orchard(p,9,44,1.23,0xdb7935)
  orchard(p,4.7,89,1,0xffae28)
  orchard(p,-8,159,1.42,0xe58542)
  for(let i=0;i<4;i++){
    const rim=islands[i]
    for(let j=0;j<62;j++){
      const s=mix(rim[0][0]+1,rim.at(-1)[0]-1,rnd()),x=(rnd()<.5?1:-1)*(coast(rim,s)-rnd()*1.03)
      const u=.216+rnd()*.531
      gem(p,choose([0x80af4c,0x508856,0x5b9860,0x589867,0x9bc841,0xdac84c],rnd),...pt(x,s,.084),u,u*.71,u*.845,u>.58?1:0)
    }
  }
  pack(p)
}
function bunting(p,a,b,flags=11){
  const f=new Fabric()
  function at(n){
    return [mix(a[0],b[0],n),mix(a[1],b[1],n)-Math.sin(n*PI)*.53,mix(a[2],b[2],n)]
  }
  line(p,dark,[a,at(.25),at(.5),at(.75),b],.021)
  for(let j=0;j<flags;j++){
    const m=at((j+.5)/flags)
    m[1]-=.428
    m[2]+=.162*Math.cos(j*4)
    f.tri([red,cream,brass,teal][j%4],at((j+.11)/flags),at((j+.9)/flags),m)
  }
  f.build(p)
}
function cabin(scene,x,s,u,roof){
  const p=group(scene,...pt(x,s))
  p.scale.setScalar(u)
  p.rotation.y=x<0?.566:-.694
  box(p,dark,0,.148,0,3.93,.34,3.03)
  box(p,cream,0,1.361,0,3.39,2.33,2.64)
  const f=new Fabric()
  for(let k of [-1,1]){
    f.tri(cream,[-1.7,2.47,k*1.32],[1.7,2.47,k*1.32],[0,3.73,k*1.32])
    const tile=box(p,roof,k*.99,3,0,2.54,.198,3.35)
    tile.rotation.z=-k*.608
    for(let j=-4;j<=4;j++) {
      box(p,roof===red?0xc9412c:0x116e79,k*.99,3.102,j*.401,2.53,.054,.067).rotation.z=-k*.608
    }
    rod(p,dark,[k*1.929,2.32,1.705],[0,3.758,1.705],.081)
    box(p,plank,k*1.55,1.236,1.34,.18,2.49,.165)
    box(p,teal,k*1.053,1.463,1.35,.616,.846,.061)
    box(p,0xffcf57,k*1.053,1.463,1.39,.477,.72,.041)
    box(p,cream,k*1.053,1.463,1.43,.045,.764,.038)
    box(p,cream,k*1.053,1.463,1.43,.515,.045,.038)
    box(p,plank,k*1.053,1.009,1.43,.73,.096,.27)
  }
  f.build(p)
  box(p,dark,0,1.274,1.35,1.04,1.964,.085)
  box(p,teal,0,1.215,1.411,.881,1.838,.088)
  oval(p,brass,.263,1.19,1.5,.071,.071,.081)
  box(p,0xf6b049,0,2.173,1.778,2.706,.112,.938).rotation.x=.226
  for(let j=-3;j<=3;j++)
    box(p,j%2?roof:cream,.373*j,2.001,2.23,.369,.193,.095)
  hoop(p,red,0,2.815,1.404,.324,.075)
  drum(p,plank,1.179,3.151,-.79,.19,.23,1.579,8)
  drum(p,dark,1.179,3.881,-.79,.267,.267,.196,8)
  for(let j=0;j<3;j++){
    const c=group(p,-1.257+j*.37,.31,2.123+(j%2)*.38)
    box(c,plank,0,0,0,.522,.554,.541)
    for(let k of [-1,1])box(c,dark,0,0,k*.227,.569,.585,.066)
  }
  weld(p)
  return p
}
function spinner(parent,x,s,u,large){
  const base=group(parent,...pt(x,s))
  base.scale.setScalar(u)
  drum(base,cream,0,1.71,0,.714,1.123,3.458,12)
  drum(base,red,0,3.821,0,0,1.095,1.206,12)
  drum(base,dark,0,3.259,0,1.074,1.074,.133,12)
  box(base,teal,0,.625,1.07,.612,1.34,.091)
  for(const k of [-1,1])box(base,ink,k*.485,2.36,.743,.236,.416,.091)
  weld(base)
  const rotor=group(base,0,3.126,1.2)
  for(let j=0;j<4;j++){
    const blade=group(rotor)
    blade.rotation.z=j*PI/2
    box(blade,plank,0,1.41,0,.111,2.77,.128)
    box(blade,cream,.264,1.702,0,.442,1.975,.075)
    box(blade,large?red:teal,.264,2.476,.056,.446,.283,.069)
    for(let k=1;k<=4;k++)box(blade,dark,.266,.586+k*.372,.041,.45,.032,.039)
  }
  oval(rotor,brass,0,0,.049,.29,.29,.176)
  weld(rotor)
  return rotor
}
function tower(scene){
  const islet=group(scene,-12,0,-192)
  drum(islet,0x527684,0,1,0,5.96,7.12,2.43,11)
  drum(islet,0x94bf5a,0,2.23,0,5.21,6.09,.421,11)
  for(let k of [-1,1]){
    gem(islet,0x698785,k*5,.38,1.2,2.7,1.8,2.66,1)
    drum(islet,0x28725b,k*3.91,3.51,.4,0,.92,3.5,9)
  }
  weld(islet)
  const t=group(scene,-12,2.41,-192)
  drum(t,0x59616e,0,.467,0,2.202,2.444,1.025,14)
  for(let i=0;i<5;i++){
    drum(t,i%2?red:cream,0,1.837+i*1.667,0,1.851-i*.174,2.025-i*.174,1.691,18)
    box(t,navy,0,2+i*1.667,1.969-i*.174,.44,.883,.116)
  }
  drum(t,navy,0,9.4,0,1.896,1.732,.336,18)
  drum(t,brass,0,10.52,0,1.131,1.21,1.94,12)
  drum(t,red,0,12.081,0,.132,1.755,1.356,16)
  rod(t,brass,[0,12,0],[0,13.5,0],.055)
  for(let i=0;i<12;i++){
    const a=tau*i/12
    rod(t,navy,[1.802*Math.cos(a),9.5,1.802*Math.sin(a)],[1.802*Math.cos(a),10.253,1.802*Math.sin(a)],.042)
    rod(t,navy,[1.193*Math.cos(a),9.5,1.193*Math.sin(a)],[1.193*Math.cos(a),11.53,1.193*Math.sin(a)],.084)
  }
  hoop(t,navy,0,10.26,0,1.795,.051).rotation.x=PI/2
  weld(t)
  const beacon=group(t,0,10.45,0)
  oval(beacon,luminous(0xffffd4),0,0,1.17,.496,.562,.331)
  const shaft=drum(beacon,luminous(0xffec90,.12),0,0,7.25,1.27,.31,11.96,18)
  shaft.rotation.x=PI/2
  return beacon
}


function cave(scene,rnd){
  const cave=group(scene,...pt(...grotto))
  const arch=group(cave),inner=group(cave),shell=group(cave,0,.73,0)
  for(let k of [-1,1]){
    for(let i=0;i<3;i++){
      gem(arch,cliff[i],k*2.81,.78+i*1.342,-1.2,1.28,1.471,2.509,1).rotation.z=i*.136*k
      gem(inner,0x4ab9b9,k*2.31,.383,-.81,1.02,.618,1.94,1)
    }
    for(let j=0;j<8;j++){
      const h=rnd()*1.45+.342
      gem(inner,j%2?0x72f7ec:0x908be7,k*(2+rnd()*.559),.46,rnd()*3-1.79,.289,h,.324).rotation.z=.4*k
    }
  }
  for(let j=-1;j<=1;j++){
    gem(arch,0x517286,j*1.338,4.432,-.726,2.196,1.203,2.78,1)
    gem(arch,0x4e926a,j*1.278,5.124,-.751,2.238,.745,2.844,1)
    for(let i=0;i<4;i++)drum(arch,0x76d8bc,j*1.375+rnd(),3.701,.421-rnd()*2,.241,.025,.777+rnd())
  }
  drum(inner,0x347fa5,0,.022,0,1.71,1.71,.141,24)
  drum(inner,0x61ebdc,0,.089,0,1.481,1.481,.122,24)
  for(let j=-4;j<=4;j++){
    const ridge=group(shell)
    ridge.rotation.z=j*.312
    oval(ridge,j%2?0xff886d:0xffbc8b,0,.562,-.05,.206,.663,.142)
    oval(ridge,0xffdfc2,0,1.112,-.025,.149,.132,.113)
  }
  oval(shell,0xffcab9,0,-.125,.199,.814,.21,.577)
  oval(shell,cream,0,.19,.336,.383,.394,.396)
  weld(inner);weld(arch);weld(shell)
  const light=new T.PointLight(0x45faff,9,6,1.4)
  light.position.set(0,1.837,.17)
  cave.add(light)
  const motes=group(cave)
  for(let j=0;j<36;j++)gem(motes,luminous(j%2?0x84fff8:0xffefd2),rnd()*3.79-1.8,rnd()*3.23,rnd()*2.8-1.33,.045,.064,.051)
  weld(motes)
  motes.children[0].material=new T.MeshBasicMaterial({vertexColors:true})
  return (t,camera,target,state)=>{
    arch.visible=!(target.x<-7.45&&target.z<-45.6&&camera.position.z>-47.9)
    shell.position.y=.672+.139*Math.sin(t*2)
    shell.rotation.y=.233*Math.sin(t*1.74)
    motes.rotation.y=t*.226
    motes.position.y=.331+.32*Math.sin(t*1.56)
    motes.scale.y=state.pearl?1.83:1
    light.intensity=state.pearl?18:8.6+Math.sin(t*3)
    light.visible=target.z<-26&&target.z>-60
  }
}
function chimes(scene,rnd){
  const root=group(scene,...pt(...blossom))
  const plant=group(root,.94,.05,-1.14),head=group(root,.94,2.09,-1.14)
  rod(plant,teal,[.08,-.26,0],[0,2.07,0],.095,.066)
  for(let k of [-1,1]){
    oval(plant,pine,k*.32,.726,.07,.189,.57,.112).rotation.z=-k*.91
    rod(plant,teal,[0,1.392,0],[.66*k,1.71,0],.041)
    drum(plant,brass,.691*k,1.462,0,.071,.164,.441)
    oval(plant,red,.691*k,1.214,0,.101,.097,.096)
  }
  weld(plant)
  for(let j=0;j<9;j++){
    const petal=group(head)
    petal.rotation.z=tau*j/9
    oval(petal,j%2===1?0xff9742:0xffcb4c,0,.631,0,.176,.462,.106).rotation.z=-.153
  }
  oval(head,0xa95339,0,0,.059,.421,.421,.248)
  gem(head,0xffed98,0,0,.314,.224,.224,.078,1)
  weld(head)
  const dust=group(root)
  for(let j=0;j<62;j++)gem(dust,j%2?cream:brass,rnd()*6-3,rnd()*2.69+.624,rnd()*5-2.5,.063,.111,.039)
  weld(dust)
  const ring=hoop(root,luminous(0xffef9c),0,.152,0,1.3,.036)
  ring.rotation.x=PI/2
  return (t,state)=>{
    head.rotation.z=t*.482+4.3*(state.pollen||0)
    dust.visible=!!state.bloom
    dust.rotation.y=t*1.173
    dust.position.y=.617+.665*Math.sin(t*2.04)
    ring.visible=!state.bloom
  }
}
function pathMarker(scene,x,s,k,theme){
  const p=group(scene,...pt(x,s))
  box(p,dark,0,.79,0,.128,1.69,.116)
  const f=new Fabric()
  f.quad(theme,[-.664,1.462,.06],[.663,1.462,.06],[.663,.954,.06],[-.664,.954,.06])
  f.tri(theme,[k*.661,.954,.061],[k*.661,1.462,.061],[k*1.035,1.222,.061])
  f.tri(cream,[k*.329,1.032,.068],[k*.329,1.418,.068],[k*.61,1.216,.068])
  f.build(p)
  box(p,cream,0,1.219,.089,.78,.124,.049)
  oval(p,brass,0,1.621,.014,.127,.127,.127)
  weld(p)
}
function props(scene){
  const p=group(scene)
  for(const [x,s] of [[-5.2,-1],[-4.5,1.34],[5.79,1],[4.3,-1.277],[2.7,13],[-2.8,13],[3.9,59],[-3.9,59],[-3.6,84],[3.6,84],[3.52,94],[-3.52,94],[-3.8,160],[3.8,160]]){
    const o=group(p,...pt(x,s))
    drum(o,dark,0,.587,0,.111,.132,1.311,8)
    drum(o,rope,0,.8,0,.134,.132,.194,8)
    drum(o,brass,0,1.288,0,.088,.172,.126,8)
    rod(o,plank,[0,1,0],[0,2.36,0],.044)
    const f=new Fabric()
    const col=x<0?red:teal
    f.quad(col,[0,2.37,0],[.462,2.309,.018],[.461,1.871,.055],[0,1.916,0])
    f.tri(col,[.462,2.309,.018],[.911,2.19,-.038],[.461,1.871,.055])
    f.build(o)
  }
  for(let k of [-1,1]){
    const a=[k*4.7,hill(k*4.7,5)+3.338,-5],b=[k*3.42,hill(k*3.42,12)+3.37,-12]
    for(const v of [a,b])rod(p,plank,[v[0],v[1]-3.5,v[2]],v,.06)
    bunting(p,a,b,10)
    for(let j=0;j<4;j++){
      const y=hill(k*3.91,90+j*1.51)
      rod(p,plank,[k*3.91,y-.1,-90-j*1.51],[k*3.91,y+1.09,-90-j*1.51],.096)
    }
  }
  // Painted chevrons on the gliding runway.
  for(let s=91;s<=95;s+=1.24){
    for(let k of [-1,1]){
      rod(p,cream,pt(k*1.511,s,.072),pt(0,s+.711,.081),.103)
    }
  }
  for(const [x,s] of [[3.57,38],[-3.476,38.26],[4.194,53],[-4.561,53.21]]){
    gem(p,cliff[1],...pt(x,s,.32),1.36,.664,1.07,1)
  }
  pack(p)
  pathMarker(scene,-1.2,37,-1,teal)
  pathMarker(scene,1.2,37,1,red)
  pathMarker(scene,2.56,57,-1,red)
  pathMarker(scene,-3.65,154,1,teal)
}
export function islandsArt(scene){
  const rnd=random(611)
  const grounds=islands.map((rim,i)=>{
    const part=group(scene)
    surface(part,rnd,i)
    return {part,center:(rim[0][0]+rim.at(-1)[0])*.5}
  })
  plants(scene,rnd)
  const house=cabin(scene,-7,4,1.206,red),postal=cabin(scene,6,162,1.365,teal)
  const wind=spinner(scene,7,5.2,1.43,true)
  const beacon=tower(scene)
  const garden=group(scene)
  orchard(garden,-6,168,1.61,0xf7b03c)
  pack(garden)
  props(scene)
  const animateCave=cave(scene,rnd)
  const animateFlowers=chimes(scene,rnd)
  return function(t,camera,target,state){
    for(const {part,center} of grounds)part.visible=Math.abs(center+camera.position.z)<148
    wind.rotation.z=-.64*t
    beacon.rotation.y=.82*t
    house.visible=!(target.x<-4&&target.z<-4&&camera.position.z>-6)
    postal.visible=!(target.x>3.5&&target.z<-162&&camera.position.z>-164)
    animateCave(t,camera,target,state)
    animateFlowers(t,state)
  }
}

