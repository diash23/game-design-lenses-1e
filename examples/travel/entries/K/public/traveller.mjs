import {T,PI,TAU,V,group,box,gem,oval,cyl,ring,beam,ribbon,bake,shadow,Faces,line,tint} from './craft.mjs'
import {clamp,mix,ground,smooth} from './land.mjs'
export const outfits=[
  {coat:0xf34b32,hood:0xff7746,trim:0xffcf48,skin:0xffb981,hair:0x442638,wing:0xf05231,stripe:0xffad2e,glow:0xffd47a},
  {coat:0x008c9d,hood:0x15c7ba,trim:0xffdd68,skin:0xe99a6b,hair:0x2b2034,wing:0x079eaa,stripe:0x47dfcb,glow:0x9effef}
]
const leather=0x744339,blue=0x243355,sole=0x30273b,cream=0xfff3cf,gold=0xffb73d
function wingRig(g,c){
  const sail=group(g,0,2.58,0)
  for(const sign of [-1,1]){
    const panel=new Faces()
    for(let i=0;i<8;i++){
      const point=(u,v)=>{
        let w=2.75-2.34*u
        return [sign*3.92*u,.32-.65*u+.16*Math.sin(PI*v)-.11*v,1.27-2.45*u-w*v]
      }
      const a=i/8,b=(i+1)/8
      let hue=[c.wing,c.stripe,cream,cream,c.stripe,c.wing,cream,c.wing][i]
      for(let j=0;j<5;j++){
        let y=j/5,z=(j+1)/5
        panel.quad(point(a,y),point(b,y),point(b,z),point(a,z),j===0?c.wing:j===4?c.stripe:hue)
      }
      beam(sail,cream,point(a,0),point(a,1),.022)
    }
    panel.mesh(sail)
    beam(sail,blue,[0,.33,1.27],[3.92*sign,-.33,-1.18],.052,.034)
    beam(sail,leather,[3.15*sign,-.18,-.8],[.59*sign,-1.01,.31],.016)
    beam(sail,blue,[0,.19,0],[.7*sign,-1.13,.39],.035)
    beam(sail,blue,[0,.17,-1.28],[.44*sign,-1.1,.39],.025)
  }
  beam(sail,gold,[-.91,-1.11,.39],[.91,-1.11,.39],.048)
  beam(sail,cream,[0,.33,1.36],[0,.14,-1.72],.06)
  bake(sail)
  return sail
}
function headShape(head,c,slot){
  let face=group(head)
  oval(face,c.skin,0,-.05,.055,.433,.401,.416)
  oval(face,c.hair,0,.035,-.07,.471,.465,.437)
  for(let j of [-1,1]){
    oval(face,c.skin,.413*j,-.105,.066,.086,.119,.093)
    oval(face,0xf57b62,.24*j,-.181,.361,.084,.041,.032)
    oval(face,c.hair,.399*j,.014,.133,.081,.207,.149)
    if(slot){
      oval(face,c.hair,.408*j,-.199,-.13,.142,.211,.158)
      oval(face,c.hair,.464*j,-.383,-.124,.117,.14,.116)
      cyl(face,c.trim,.48*j,-.48,-.124,.076,.062)
      gem(face,c.hair,.494*j,-.57,-.124,.097,.108,.085)
    }
  }
  oval(face,c.skin,0,-.119,.461,.048,.044,.032)
  ribbon(face,leather,[[-.07,-.216,.427],[0,-.239,.416],[.07,-.216,.427]],.015)
  for(let i=0;i<4;i++){
    let lock=oval(face,c.hair,(i-1.5)*.154,.213,.351-Math.abs(i-1.5)*.027,.145,.152,.082)
    lock.rotation.z=.5
  }
  if(!slot){
    oval(face,c.coat,0,.287,-.012,.506,.334,.502)
    cyl(face,0xa93632,0,.19,0,.51,.112,.517,20)
    oval(face,c.hood,0,.2,.356,.464,.047,.331)
    oval(face,c.trim,0,.622,0,.083,.053,.083)
    for(const j of [-1,1]){
      let eye=group(face,.194*j,.34,.431)
      eye.rotation.y=.38*j;eye.rotation.x=-.25
      oval(eye,blue,0,0,.021,.149,.146,.059)
      ring(eye,gold,0,0,.037,.145,.026,15)
      oval(eye,0x80d7d9,-.04,.043,.078,.059,.029,.01).rotation.z=.4
    }
  }else{
    oval(face,c.trim,0,.333,-.009,.503,.414,.487)
    cyl(face,0xff9f24,0,.186,0,.531,.174,.526,22)
    cyl(face,cream,0,.26,0,.529,.035,.526,22)
    oval(face,cream,0,.753,0,.147,.14,.143)
    gem(face,c.coat,0,.18,.524,.106,.128,.026)
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      beam(face,0xffbc30,[Math.cos(a)*.486,.3,Math.sin(a)*.486],[Math.cos(a)*.28,.663,Math.sin(a)*.28],.018)
    }
  }
  bake(face)
  const eyes=group(head,0,-.075,.424)
  for(const j of [-1,1]){
    oval(eyes,0x241f32,.17*j,0,0,.044,.071,.032)
    oval(eyes,cream,.17*j-.009,.026,.028,.012,.016,.009)
  }
  bake(eyes,false)
  return eyes
}
function bodyShape(torso,c,slot){
  const b=group(torso)
  cyl(b,c.coat,0,.047,0,.376,.603,.292,14).scale.z*=.79
  oval(b,c.hood,0,.313,0,.329,.142,.268)
  oval(b,c.coat,0,-.214,0,.38,.114,.296)
  box(b,cream,0,.002,.26,.028,.485,.029)
  for(const j of [-1,1]){
    box(b,leather,.233*j,.128,.177,.071,.473,.105).rotation.z=-j*.12
    box(b,gold,.248*j,.03,.236,.084,.069,.025)
    box(b,c.hood,.174*j,-.163,.235,.169,.13,.08).rotation.y=j*.37
  }
  oval(b,slot?0xf04d32:c.trim,0,.36,.014,.385,.155,.32)
  box(b,blue,0,.081,-.328,.565,.662,.318)
  box(b,slot?0xad5139:0x9b4f2e,0,.092,-.389,.517,.639,.31)
  box(b,leather,0,-.014,-.536,.442,.287,.113)
  box(b,0xd68744,0,.047,-.599,.437,.112,.031)
  for(let j of [-1,1]){
    box(b,0xf6bd74,j*.157,.034,-.56,.053,.52,.063)
    box(b,gold,j*.157,.103,-.608,.074,.067,.033)
    cyl(b,slot?0xeae0b8:0x32a99f,j*.285,.014,-.38,.069,.317)
    cyl(b,blue,j*.285,.191,-.38,.054,.067)
  }
  cyl(b,slot?0x67ddd0:0xffcb57,0,.361,-.413,.131,.741,.131,12).rotation.z=PI/2
  for(let j of [-1,1])cyl(b,leather,j*.202,.36,-.413,.138,.068).rotation.z=PI/2
  gem(b,cream,0,-.066,-.6,.069,.076,.028)
  bake(b)
}
function limb(parent,c,sign,arm){
  const joint=group(parent,sign*(arm?.344:.173),arm?.23:-.217,0)
  cyl(joint,arm?c.coat:blue,0,-.143,0,arm?.117:.138,.289,.132)
  oval(joint,arm?c.hood:blue,0,0,0,.142,.135,.145)
  bake(joint)
  const lower=group(joint,0,-.267,0)
  if(arm){
    oval(lower,c.coat,0,-.083,0,.121,.216,.122)
    cyl(lower,c.trim,0,-.207,0,.12,.081)
    oval(lower,sole,0,-.33,0,.102,.139,.114)
    oval(lower,leather,-sign*.077,-.309,.049,.059,.074,.065)
  }else{
    oval(lower,blue,0,-.091,0,.123,.207,.13)
    cyl(lower,cream,0,-.142,0,.125,.08)
    cyl(lower,leather,0,-.234,0,.135,.133)
    oval(lower,leather,0,-.297,.065,.15,.115,.225)
    oval(lower,sole,0,-.366,.069,.157,.05,.232)
    box(lower,gold,0,-.224,.135,.128,.052,.052)
  }
  bake(lower)
  return {joint,lower,sign}
}
export function backpacker(scene,slot){
  const c=outfits[slot], root=group(scene),body=group(root,0,.91,0)
  const head=group(body,0,.782,.025)
  const eyes=headShape(head,c,slot)
  bodyShape(body,c,slot)
  const arms=[-1,1].map(j=>limb(body,c,j,true)),legs=[-1,1].map(j=>limb(body,c,j,false))
  const tails=[]
  let prev=group(body,.278,.352,-.18)
  for(let i=0;i<5;i++){
    const piece=group(prev,0,0,i?-.207:0)
    box(piece,slot?i===3?cream:0xff4936:i===3?cream:c.trim,0,0,-.109,.149,.038,.222)
    tails.push(piece);prev=piece
  }
  const wing=wingRig(root,c)
  const streak=[-1,1].map(()=>line(scene,c.glow,16,.86))
  const shade=shadow(scene,0,0,0,.81,.61)
  const follow=V(), state={first:true,walk:0,last:V(),speed:0}
  function update(p,r,t,dt,options={}){
    root.visible=!!p;shade.visible=false;streak.forEach(l=>l.visible=false)
    if(!p){state.first=true;return}
    const won=r.phase==='won',fly=p.mode==='fly',hang=p.mode==='hang',danger=!!r.alarm,call=p.call>0
    const x=won?(slot?1:-1)*.88:p.x,z=won?-235:p.z
    let face=p.face,clap=0
    follow.set(x,p.y,z)
    if(r.five>0){
      const q=r.players.find(other=>other.id!==p.id)
      if(q){
        const k=smooth((1.56-r.five)/.51)*smooth(r.five/.48)
        const dir=V(q.x-p.x,q.y-p.y,q.z-p.z)
        if(dir.lengthSq()<.0001)dir.set(slot?-1:1,0,0)
        face=Math.atan2(dir.x,dir.z)
        const dest=V((p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2).addScaledVector(dir.normalize(),-.564)
        follow.lerp(dest,k)
        clap=smooth((1.4-r.five)/.56)*smooth((r.five-.25)/.39)
      }
    }
    if(state.first||state.last.distanceTo(follow)>6)root.position.copy(follow)
    const d=follow.distanceTo(state.last)
    if(!state.first&&p.move>.1&&!hang)state.walk+=Math.min(d,1.8)*2.3
    state.last.copy(follow)
    const slow=won?3.7:fly?15:18
    root.position.lerp(follow,1-Math.exp(-slow*dt))
    const angle=won?(slot?-.14:.14):face
    const delta=angle-root.rotation.y
    root.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(state.first?1:1-Math.exp(-16*dt))
    state.first=false
    state.speed=mix(state.speed,clamp(p.move/6.4,0,1),1-Math.exp(-14*dt))
    const run=state.speed,step=state.walk,idle=Math.sin(t*2.84+slot*1.7)
    const jump=p.jump>.01
    const wave=call||won||options.wave
    let pull=p.beat>0?Math.sin(p.beat*PI/.64):0
    let cranking=p.action&&!r.coop&&!fly
    let lean=danger&&!hang&&p.z<=-173
    const bank=Math.sin(root.rotation.y)
    body.position.y=.913+.016*idle+Math.abs(Math.sin(step))*.081*run-(jump?.08:0)-(lean?.116:0)+clap*.068
    body.rotation.set(hang?-.17:fly?.56:lean?-.29-pull*.29:cranking?.17:run*.148,Math.sin(step)*run*.076,fly?-bank*.54:Math.sin(step)*run*.056)
    head.rotation.set(fly?-.45:hang?-.3:wave?-.091:idle*.032,wave?Math.sin(t*3)*.116:Math.sin(t*1.72)*.064,won?(slot?.16:-.14):idle*.036)
    eyes.scale.y=(t+slot*.45)%3.79<.117?.073:1
    for(const {joint,lower,sign:j} of legs){
      let phase=step+(j<0?PI:0)
      joint.rotation.x=fly?.42+.19*j:hang?-.5+.55*Math.sin(t*5+j):jump?j*.49-.26:lean?-.66+j*.31:-Math.sin(phase)*.75*run
      lower.rotation.x=fly?.39:hang?.58:jump?.73:lean?.73:Math.max(0,-Math.cos(phase))*.89*run
      joint.rotation.z=j*(.067+(hang?.28:0))
    }
    for(const {joint,lower,sign:j} of arms){
      let raise=wave&&(j===(slot?1:-1))
      joint.rotation.x=fly?-1.46:hang?-.36:lean?-1.28+pull*.8:cranking?-1.2+.46*Math.sin(t*8)*j:raise?-.31:Math.sin(step)*.64*run*j
      joint.rotation.z=j*(hang?2.86:fly?.57:raise?2.52+.24*Math.sin(t*8):jump?1.21:won?.83:.146+.095*run)
      lower.rotation.x=fly?-.94:lean?-.56-pull*.65:hang?-.37:raise?-.34:-.21-.47*run
      if(won&&p.style===1){
        joint.rotation.set(-.32,0,j*(1.48+.127*idle));lower.rotation.x=-.18
        body.rotation.z=slot?.21:-.21
      }
      if(won&&p.style===2){
        joint.rotation.set(-.15,0,j*2.63);lower.rotation.x=-.26
        body.position.y+=Math.max(0,Math.sin(t*5))*.16
      }
      if(clap&&j===(slot?1:-1)){
        joint.rotation.x=mix(joint.rotation.x,-2.08,clap)
        joint.rotation.z*=1-clap
        lower.rotation.x=mix(lower.rotation.x,-.219,clap)
      }
    }
    for(let i=0;i<tails.length;i++){
      tails[i].rotation.set(i===0?(fly?-.64:run*.31-.35):Math.sin(t*7-i)*.204-.065,Math.cos(t*6-i)*.17-(i===0?.32:0),.045)
    }
    wing.visible=fly
    if(fly){
      let k=Math.min(smooth((-p.z-29)/6),smooth((128+p.z)/6))
      wing.scale.set(.1+.9*k,.55+.45*k,.55+.45*k)
      wing.rotation.z=bank*.57
      wing.rotation.x=.085*Math.sin(t*2)
      wing.rotation.y=-Math.sin(PI-root.rotation.y)*.49
      root.updateMatrixWorld(true)
      streak.forEach((l,i)=>{
        l.visible=true
        let tip=wing.localToWorld(V((i?1:-1)*3.92,-.33,-1.18))
        l.trace(u=>V(tip.x-u*bank*3,tip.y+.24*Math.sin(u*7-t*6)*u,tip.z+u*(p.boost?11:5.6)))
      })
    }
    if(!fly&&!hang){
      const point=root.position
      const s=-point.z
      shade.visible=true
      let h=ground(point.x,s)
      shade.position.set(point.x,h+.064,point.z)
      shade.rotation.order='YXZ'
      shade.rotation.x=-PI/2+Math.atan((ground(point.x,s+.12)-h)/.12)
    }
  }
  return {root,update}
}

