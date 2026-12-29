import {T,PI,tau,v,box,gem,oval,hoop,rod,drum,mesh,group,weld,shadow,Fabric,line,brass,cream,ink,red,navy,teal} from './craft.mjs'
import {smooth,clamp} from './atlas.mjs'
const dark=0x13263d, sky=0x78e1ed, coral=0xf8694f, orange=0xff8336, butter=0xffcb40
function bill(head){
  const b=new Fabric()
  for(const side of [-1,1]){
    const a=[side*.205,-.05,.50], c=[side*.19,-.18,.51], t=[0,-.12,.89], d=[0,.1,.55], mid=[0,.026,.72]
    b.tri(orange,a,d,mid)
    b.tri(0xff5628,a,mid,t)
    b.tri(0xff642d,a,t,c)
    b.tri(0xab3421,c,t,[0,-.235,.64])
    b.tri(0xee5928,c,[0,-.235,.64],[0,-.2,.5])
  }
  b.build(head)
  for(const k of [-1,1]){
    rod(head,butter,[k*.19,-.15,.528],[0,.07,.589],.038)
    oval(head,dark,k*.076,.014,.673,.022,.014,.015)
  }
}
function cap(head,blue,main,accent){
  if(blue){
    oval(head,main,0,.33,-.025,.622,.405,.56)
    oval(head,main,-.12,.54,-.125,.45,.28,.407)
    const cuff=drum(head,0x46d8d4,0,.31,0,.619,.647,.2,26)
    cuff.scale.z*=.88
    for(let j=0;j<24;j++){
      const a=j/24*tau
      oval(head,0x58e3ce,.625*Math.sin(a),.32,.551*Math.cos(a),.039,.091,.033)
    }
    gem(head,cream,-.23,.839,-.16,.172,.16,.17,1)
    box(head,navy,0,.306,.584,.205,.17,.05)
    box(head,cream,0,.307,.615,.082,.083,.016).rotation.z=PI/4
    for(const k of [-1,1]) {
      oval(head,main,k*.55,.055,-.035,.091,.24,.22)
      oval(head,accent,k*.603,.05,-.035,.062,.161,.119)
    }
  }else{
    oval(head,main,0,.322,-.02,.624,.352,.569)
    oval(head,main,0,.274,.36,.653,.074,.397)
    oval(head,0xa43027,0,.234,.395,.628,.042,.34)
    oval(head,brass,0,.677,-.061,.105,.062,.09)
    const band=drum(head,0x78352e,0,.39,-.013,.59,.618,.095,22)
    band.scale.z*=.9
    for(const k of [-1,1]){
      const g=group(head,k*.207,.45,.483)
      g.rotation.y=k*.32
      g.rotation.x=-.24
      oval(g,ink,0,0,0,.208,.158,.069)
      hoop(g,brass,0,0,.059,.137,.032,16).scale.x*=1.19
      oval(g,0x328ea8,0,0,.064,.144,.116,.044)
      oval(g,sky,-.041,.035,.101,.074,.025,.012).rotation.z=.38
      oval(g,cream,.063,.019,.10,.019,.016,.015)
    }
  }
}
function kite(parent,main,accent){
  const p=group(parent,0,2.205,-.1),f=new Fabric()
  p.rotation.order='ZYX'
  p.rotation.y=PI
  for(const k of [-1,1]){
    const points=[[0,.4,1.06],[k*1.05,.26,.43],[k*1.98,.01,-.06],[k*3.07,-.29,-.59]]
    const back=[[0,.16,-1.39],[k*.91,.082,-1.07],[k*1.74,-.08,-.88],[k*3.07,-.29,-.59]]
    for(let j=0;j<3;j++){
      f.quad(j===1?cream:main,points[j],points[j+1],back[j+1],back[j])
      rod(p,ink,points[j],points[j+1],.04)
      rod(p,brass,points[j],back[j],.027)
    }
    rod(p,ink,[k*.56,-.93,.04],[k*1.5,.1,.09],.026)
    rod(p,ink,[k*.56,-.93,.04],[0,.25,-.8],.022)
    const t=points[3]
    f.tri(accent,t,[k*2.71,-.28,-.65],[k*3.17,-.48,-1.82])
    f.tri(cream,[k*.61,.333,.46],[k*.84,.301,.16],[k*.41,.344,.15])
  }
  f.build(p)
  rod(p,brass,[-.9,-.91,.05],[.9,-.91,.05],.034)
  weld(p)
  return p
}
export function puffin(scene,seat){
  const main=seat?0x0faabd:0xf54a2f, accent=seat?butter:0xffbc25
  const root=group(scene), pose=group(root), body=group(pose,0,.79,0)
  pose.rotation.order='YXZ'
  const torso=group(body), head=group(body,0,.649,.045), eyes=group(head)
  const face=group(head),coat=seat?0x276da0:0xffaa27
  oval(torso,ink,0,-.076,-.045,.478,.59,.412)
  oval(torso,coat,0,-.035,.01,.507,.485,.432)
  oval(torso,cream,0,-.12,.254,.352,.382,.221)
  oval(torso,dark,0,-.278,-.372,.228,.119,.282).rotation.x=.29
  for(const k of [-1,1]) {
    oval(torso,0x7d4626,k*.32,.129,.12,.069,.348,.24).rotation.z=k*.295
    box(torso,brass,k*.345,.01,.327,.096,.078,.04)
  }
  // A little buckled leather mailbag and a wax-sealed letter on the back.
  box(torso,0x864526,0,-.004,-.405,.704,.64,.263)
  box(torso,0xc26c32,0,-.053,-.495,.658,.459,.146)
  box(torso,0xf29d40,0,.231,-.498,.735,.158,.202)
  const envelope=group(torso,0,-.027,-.592)
  envelope.rotation.z=-.123
  box(envelope,cream,0,0,0,.503,.291,.05)
  for(const k of [-1,1]){
    rod(envelope,0xc28763,[k*.233,.123,-.027],[0,-.036,-.027],.012)
    box(torso,brass,k*.313,.22,-.61,.051,.132,.038)
  }
  oval(envelope,red,0,-.02,-.039,.054,.056,.018)
  oval(torso,accent,0,.294,.02,.526,.14,.492)
  oval(torso,seat?coral:cream,0,.28,.049,.54,.046,.492)
  oval(torso,main,-.428,.26,.148,.128,.126,.117)
  weld(torso)
  oval(face,dark,0,.035,0,.627,.559,.567)
  for(const k of [-1,1]){
    oval(face,cream,k*.22,-.055,.276,.356,.363,.283)
    oval(face,0xff9174,k*.377,-.156,.508,.081,.045,.028)
    const eye=group(eyes,k*.227,.003,.548)
    oval(eye,dark,0,0,0,.063,.104,.03)
    oval(eye,0xfffef4,-.017,.04,.026,.02,.022,.011)
    oval(face,ink,k*.205,.151,.511,.076,.024,.029).rotation.z=-k*.15
  }
  oval(face,cream,0,-.194,.264,.431,.254,.267)
  bill(face)
  cap(face,seat,main,accent)
  weld(face);weld(eyes)
  const feet=[],wings=[]
  for(const k of [-1,1]){
    const wing=group(body,k*.423,.206,0)
    oval(wing,ink,k*.059,-.27,-.005,.131,.39,.204)
    oval(wing,0x274660,k*.114,-.286,-.011,.084,.296,.183)
    for(let j=-1;j<=1;j++)oval(wing,cream,k*.085,-.559+(j*j)*.036,j*.078,.069,.096,.066)
    oval(wing,main,k*.066,-.066,0,.161,.15,.23)
    wings.push(weld(wing))
    const foot=group(pose,k*.191,.305,0)
    drum(foot,0xec6625,0,-.082,0,.067,.084,.21)
    oval(foot,orange,0,-.2,.052,.151,.087,.194)
    for(let i=-1;i<=1;i++)oval(foot,0xff8c2b,i*.081,-.202,.186,.074,.072,.101)
    feet.push(weld(foot))
  }
  const scarf=group(body,-.394,.3,-.31)
  for(let i=0;i<4;i++) box(scarf,i===2?cream:accent,0,0,-.09-i*.149,.173,.049,.164)
  weld(scarf)
  const sail=kite(root,main,accent)
  const footShade=shadow(root,0,.041,0,.545,.391)
  let phase=0, angle=0
  function animate(p,t,dt,skyPose=false){
    const walk=p.action==='walk',w=walk?1:0,work=p.action==='work',hang=p.action==='hang',haul=p.action==='haul',flying=p.action==='fly',jump=p.action==='jump',photo=p.action==='pose'||skyPose
    const wave=p.waving||photo
    phase+=dt*(walk?Math.min(18,p.speed*2.23):4)
    const stride=Math.sin(phase),pulse=Math.sin(t*3+seat)
    const target=p.angle||0
    angle+=Math.atan2(Math.sin(target-angle),Math.cos(target-angle))*(1-Math.exp(-18*dt))
    if(photo||hang)angle=target
    pose.rotation.y=angle
    pose.rotation.z=flying?p.bank*.46:hang?.09*Math.sin(t*4):.067*w*stride
    pose.rotation.x=hang?-.17:haul?-.36:work?.21+.105*Math.sin(t*9):flying?.36:.15*w
    pose.position.y=hang?0:.019*pulse+.115*w*Math.abs(stride)+(haul?.048*Math.sin(t*10):0)
    head.rotation.set(.035*pulse-w*.073+ (hang?-.39:haul?.28:photo?-.046:0),walk?0:.105*Math.sin(t*1.24+seat),photo?(seat?-.103:.082):.031*Math.sin(t*2))
    eyes.scale.y=.08+.92*smooth(Math.abs(((t+seat*1.85)%3.5)-1)/.097)
    scarf.rotation.set((walk||flying?.16:-.59)+.13*Math.sin(t*8),.38+.18*Math.sin(t*7),.13*pulse)
    for(let j=0;j<2;j++){
      const sign=j?1:-1,wing=wings[j]
      const special=wave&&(j===seat)
      wing.rotation.z=sign*(special?2.15+.38*Math.sin(t*10):hang?2.74+.08*pulse:flying?1.97:jump?1.58+.35*stride:work||haul?.29:.216+.086*pulse+w*.273)
      wing.rotation.x=haul?-1.52:work?-1.2+.57*sign*Math.sin(t*9):.79*stride*w*sign
      feet[j].rotation.x=hang?Math.sin(t*10)*.7*sign:jump?sign*.88:flying?.64:-.97*stride*w*sign
      feet[j].position.y=.305+Math.max(-stride*sign,0)*.138*w
    }
    sail.visible=flying
    sail.rotation.z=-p.bank*.34
    footShade.visible=!flying&&!hang&&!jump
  }
  return {root,animate}
}


// The mail carrier. Rings describe the cross section of a swimming baleen whale.
export function whale(parent){
  const root=group(parent), hull=group(root)
  const top=0x24548a,mid=0x2885a7,low=0x51bbbf, milk=0xfff3dc
  const stations=[
    [-4.38,.12,.19,.21],[-3.68,.045,.28,.33],[-2.95,0,.42,.48],[-2.18,0,.68,.71],
    [-1.1,.04,.99,1.05],[.2,.06,1.22,1.24],[1.2,.05,1.24,1.27],
    [2.17,.09,1.09,1.22],[2.91,.11,.85,1],[3.37,.09,.51,.74],[3.59,.047,.17,.32],[3.62,.04,.025,.05]]
  const f=new Fabric()
  function point(i,j){
    const [x,y,h,d]=stations[i],a=j*tau/24
    return [x,y+Math.cos(a)*h,d*Math.sin(a)]
  }
  for(let i=1;i<stations.length;i++){
    for(let j=0;j<24;j++){
      const b=Math.min(j,23-j)
      const shade=b<3?top:b<5?mid:b===5?low:b===6&&i<8?0x8adecf:milk
      f.quad(shade,point(i-1,j),point(i-1,j+1),point(i,j+1),point(i,j))
    }
  }
  f.build(hull)
  const fins=[],tail=group(root,-4.21,.1,0)
  for(const k of [-1,1]){
    const fin=group(root,.61,-.46,k*1.03)
    const shape=new Fabric()
    const a=[-.63,0,0],b=[.36,.074,0], c=[-.4,0,k*1.44], d=[-1.57,.22,k*2.52],
      e=[-1.22,-.099,k*1.04], m=[-.61,.175,k*1.13]
    shape.tri(mid,a,b,m);shape.tri(top,a,m,e);shape.tri(mid,b,c,m);shape.tri(low,c,m,d)
    shape.tri(top,e,m,d);shape.tri(milk,a,b,c);shape.tri(milk,a,c,e);shape.tri(milk,e,c,d)
    shape.build(fin)
    fins.push(fin)
    const fork=new Fabric(),one=[0,0,0],two=[.08,.02,k*.84],three=[-.51,.15,k*1.71],four=[-1.19,.35,k*2.09],five=[-.95,.16,k*1.09],six=[-.44,.02,0],center=[-.39,.26,k*.84]
    fork.tri(top,one,two,center);fork.tri(mid,two,center,three);fork.tri(low,center,three,four)
    fork.tri(top,center,four,five);fork.tri(top,center,five,six);fork.tri(top,center,six,one)
    fork.build(tail)
    const eye=group(hull,2.173,-.028,k*1.209)
    oval(eye,ink,0,0,0,.14,.133,.071)
    oval(eye,cream,.036,.046,k*.061,.041,.041,.019)
    const lip=[[2.28,-.2,1.159],[2.71,-.239,1.043],[3.08,-.25,.865],[3.41,-.197,.641],[3.58,-.11,.242],[3.62,-.084,0]]
    line(hull,ink,lip.map(([x,y,z])=>[x,y,k*z]),.021)
    for(let i=0;i<4;i++){
      const a=7.7+i*.84
      line(hull,0xd2c6ac,[5,6,7,8,9,10].map(j=>{
        const [x,y,h,d]=stations[j]
        return [x,y+Math.cos(a*tau/24)*(h+.018),k*Math.sin(a*tau/24)*(d+.016)]
      }),.014)
    }
    for(let i=0;i<9;i++){
      const x=-2.9+i*.525, j=stations.findIndex(st=>st[0]>=x)
      const [l,,h,d]=stations[j-1],[r,,H,D]=stations[j],w=(x-l)/(r-l)
      const a=1.23+.13*Math.sin(i*1.85)
      const spot=gem(hull,i%3===0?brass:cream,x,.042+Math.cos(a)*(h+w*(H-h)),k*Math.sin(a)*(d+w*(D-d)),i%3===0?.133:.071,i%3===0?.15:.07,.059)
      spot.rotation.x=-k*.36
    }
  }
  gem(hull,top,-1.51,.896,0,.4,.55,.14).rotation.z=.71
  // The wind vane and letter satchel worn like a saddle.
  for(const x of [-.58,.39]){
    const band=hoop(hull,0xb95535,x,.035,0,x<0?1.143:1.253,.046)
    band.rotation.y=PI/2
  }
  box(hull,0xab4930,-.093,1.37,0,1.09,.47,.907)
  box(hull,red,-.093,1.59,0,1.19,.16,1.02)
  for(const k of [-1,1]){
    box(hull,cream,-.081,1.38,.482*k,.6,.277,.04)
    gem(hull,brass,-.08,1.39,.526*k,.089,.098,.04)
  }
  rod(hull,brass,[-.35,1.45,0],[-.35,2.57,0],.035)
  const flag=new Fabric()
  flag.tri(red,[-.35,2.56,0],[-1.54,2.48,.06],[-.35,2.1,0]);flag.build(hull)
  weld(hull);weld(tail)
  root.traverse(m=>m.castShadow=false)
  return {root,swim(t){
    tail.rotation.z=.324*Math.sin(t*1.4)
    fins.forEach((m,i)=>m.rotation.x=(i?1:-1)*(.16+.27*Math.sin(t*1.4+.42)))
  }}
}

