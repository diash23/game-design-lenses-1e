import {T,PI,tau,v,group,rod,box,gem,oval,hoop,drum,mesh,line,luminous,weld,pack,Fabric,cream,ink,navy,red,brass,teal,random} from './craft.mjs'
import {hill,bridges,pads,hoops,post,grotto,smooth,mix,clamp,onPad,near,atRamp} from './atlas.mjs'
const dark=0x643d31, cord=0xf6cf88,wood=0xb26b3b,orange=0xff7832,cyan=0x26c5c5
const deck=[0xcc8449,0xd99054,0xad6334,0xedaa5c,0xd99454]
const pos=(x,s,h=0)=>[x,hill(x,s)+h,-s]
function winch(scene,index){
  const [x,s]=pads[index],sign=index?1:-1,paint=index?0x118b9c:0xeb4732
  const p=group(scene,...pos(x,s)),base=group(p)
  drum(base,dark,0,.024,0,1.37,1.546,.206,24)
  drum(base,paint,0,.146,0,1.287,1.34,.093,24)
  drum(base,0xcd8245,0,.192,0,.879,.89,.06,24)
  for(let i=0;i<8;i++){
    const a=i/8*tau
    box(base,cream,1.12*Math.sin(a),.201,1.12*Math.cos(a),.196,.049,.198).rotation.y=a+PI/4
  }
  const o=group(base,0,.057,-1.39)
  box(o,wood,0,.676,0,.237,1.34,.287)
  box(o,dark,0,1.293,0,.426,.368,.357)
  const dial=group(p,0,1.301,-1.059)
  for(let i=0;i<4;i++){
    const w=group(dial)
    w.rotation.z=i*PI/4
    box(w,wood,0,0,0,.073,1.764,.087)
    for(let k of [-1,1])oval(w,brass,0,k*.893,0,.086,.132,.086)
  }
  hoop(dial,paint,0,0,0,.627,.114,24)
  oval(dial,brass,0,0,0,.204,.204,.144)
  weld(dial);weld(base)
  const rim=hoop(p,luminous(0xffe5a0),0,.251,0,1.496,.041,36)
  rim.rotation.x=PI/2
  return (t,state)=>{
    const active=state.players.find(q=>onPad(q)===index&&q.using)
    dial.rotation.z=sign*(state.coop?2.47:state.progress*8.722+(active?.22*Math.sin(t*6):0))
    rim.material.color.setHex(state.coop?0x76ffd8:active?0xffffe5:index?0x54fbfd:0xffaf68)
    rim.position.y=.248+(active?.127:.051)*(1+Math.sin(t*5))
  }
}
function crossing(scene,index){
  const [a,b,w]=bridges[index]
  const steps=index?34:24,span=(b-a)/steps
  const posts=group(scene),ropes=group(scene),part=group(scene)
  const beams=[],snap=[]
  for(let i=0;i<steps;i++){
    const s=a+span*(i+.5),brittle=index&&s>66.5&&s<69.7
    const holder=group(part,...pos(0,s,-.104))
    holder.rotation.x=Math.atan((hill(0,s+.1)-hill(0,s-.1))*5)
    box(holder,brittle?0xdf9b68:deck[(i*13+4)%deck.length],0,0,0,2*w+.076*Math.sin(i*5),.194,span-.033)
    for(let k of [-1,1]){
      drum(holder,0x603c3a,k*(w-.248),.093,0,.049,.055,.031,6)
      if(i%3===1)box(holder,0xffdb8e,k*(w-.464),.102,0,.466,.01,.067)
      if(brittle)box(holder,0x683938,k*.55,.098,0,.835,.022,.047).rotation.y=k*.253
    }
    if(!index||brittle)weld(holder)
    const beam={holder,y:holder.position.y,s,i}
    if(!index)beams.push(beam)
    else if(brittle){
      holder.removeFromParent();scene.add(holder)
      snap.push(beam)
    }
  }
  if(index)pack(part)
  for(let k of [-1,1]){
    const x=k*(w-.115),count=index?8:6
    for(let i=0;i<=count;i++){
      const s=a+(b-a)*i/count
      const len=i===count||!i?1.664:.982
      const p=group(posts,...pos(x,s))
      drum(p,dark,0,len*.41,0,.093,.116,len+.34)
      drum(p,cord,0,len-.205,0,.124,.124,.153)
      drum(p,brass,0,len+.023,0,.121,.12,.065)
      if(len>1){
        oval(p,cream,0,len+.224,0,.138,.213,.138)
        drum(p,red,0,len+.456,0,0,.198,.173)
      }
      if(i<count){
        const next=s+(b-a)/count
        const end=i===count-1?1.664:.982
        line(ropes,dark,[pos(x,s,.852),pos(x,(s+next)*.5,.621),pos(x,next,.852)],.052)
        rod(ropes,dark,pos(x,s,-.183),pos(x,next,-.183),.106)
        rod(ropes,cord,pos(x,s,.44),pos(x,next,.44),.025)
        if(i%2===0){
          const f=new Fabric()
          f.tri(k>0?teal:red,pos(x,s+.43,.749),pos(x,s+1,.693),pos(x+k*.35,s+.781,.107))
          f.build(ropes)
        }
      }
    }
  }
  weld(ropes);pack(posts)
  const patch=group(scene)
  if(index){
    for(let k of [-1,1]){
      rod(patch,brass,pos(k*1.136,66.31,.042),pos(k*1.136,70,.041),.051)
      for(let i=0;i<3;i++)rod(patch,cord,pos(k*1.14,66.362+i*1.25,.056),pos(-k*1.14,67.45+i*1.25,.065),.046)
    }
    weld(patch)
  }
  let drop=0
  return (t,state,dt)=>{
    if(index){
      drop=clamp(drop+(state.victim?1:-1)*dt*2.41,0,1)
      snap.forEach(({holder,y,i})=>{
        holder.position.y=y-drop*drop*(5.5+Math.sin(i)*.828)
        holder.rotation.z=Math.sin(i*4.1)*drop*2.461
        holder.visible=drop<.97
      })
      patch.visible=!!state.rescues
    }else{
      const elapsed=state.bridgeTime
      const rise=smooth((elapsed-.634)/.562)
      for(const part of [posts,ropes]){
        part.position.y=-(1-rise)*6.1
        part.visible=rise>.03
      }
      beams.forEach(({holder,y,i})=>{
        const u=smooth((elapsed-i*.027)/.552)
        holder.position.y=mix(.075+.122*Math.sin(t*2+i*.32),y,u)
        holder.rotation.z=Math.sin(i*.67)*.126*(1-u)
        holder.rotation.y=Math.cos(i*.886)*.142*(1-u)
      })
    }
  }
}
function buoy(scene){
  const ring=group(scene,...pos(1.847,63.12,1.164))
  ring.rotation.y=-.529
  hoop(ring,red,0,0,0,.553,.157)
  for(let i=0;i<4;i++){
    const q=group(ring)
    q.rotation.z=PI*.5*i+.72
    box(q,cream,0,.545,0,.27,.31,.322)
  }
  weld(ring)
  const strand=group(scene),pieces=[]
  const m=luminous(0xffd289)
  for(let i=0;i<14;i++)pieces.push(drum(strand,m,0,0,0,.038,.038,1,6))
  return (state,avatars)=>{
    ring.visible=!state.victim
    strand.visible=!!state.victim
    if(!state.victim)return
    const p=state.players.find(p=>p.id===state.victim)
    const other=state.players.find(p=>p.id!==state.victim)
    if(!p){strand.visible=false;return}
    const first=avatars[p.seat].root.position.clone().add(v(.17,1.433,.126))
    const lip=v(.052,hill(.052,66.34)+.244,-66.314)
    const last=state.rope&&other?avatars[other.seat].root.position.clone().add(v(0,1.116,-.43)):v(1.77,hill(1.77,63.12)+1.173,-63.12)
    const points=new T.CatmullRomCurve3([first,lip,lip.clone().lerp(last,.5).add(v(.135,.267*(1-state.rope),0)),last]).getPoints(14)
    pieces.forEach((o,i)=>{
      o.position.copy(points[i]).lerp(points[i+1],.5)
      const d=points[i+1].clone().sub(points[i])
      o.scale.y=d.length()+.026
      o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize())
    })
    m.color.setHex(state.rope>.9?0x83ffe3:0xffc653)
  }
}
function airway(scene){
  const circles=[]
  for(const [s,x] of hoops){
    const p=group(scene,...pos(x,s,2))
    const disc=group(p)
    hoop(disc,brass,0,0,0,2.76,.141,44)
    for(let j=0;j<12;j++){
      const q=group(disc)
      q.rotation.z=j*tau/12
      gem(q,j%2?red:cream,0,2.73,0,.324,.31,.238)
      gem(q,cream,0,3.12,0,.135,.27,.172)
    }
    weld(disc)
    hoop(p,luminous(0xfff9a8),0,0,0,2.524,.052,42)
    circles.push(p)
  }
  const streaks=group(scene)
  const rnd=random(489)
  for(let j=0;j<103;j++){
    const s=95+rnd()*53
    const x=(3.4+rnd()*11)*(j%2?1:-1)
    const y=hill(x,s)+rnd()*8-4
    const m=gem(streaks,cream,x,y,-s,.022,.021,.61+rnd()*.93)
    m.rotation.x=(hill(x,s+.2)-hill(x,s))/.22
  }
  weld(streaks)
  streaks.children[0].material=luminous(0xffffe3,.44)
  return (t,state)=>{
    streaks.visible=state.stage==='sail'
    streaks.position.z=t*5%4
    circles.forEach((o,i)=>{
      o.rotation.z=t*.375+i
      o.visible=state.stage!=='deliver'&&state.stage!=='end'&&(state.stage!=='sail'||94+56*state.flight<hoops[i][0]+1.5)
    })
  }
}
function mailbox(scene){
  const postbox=group(scene,...pos(0,165.6))
  box(postbox,navy,0,.165,0,1.35,.431,.99)
  box(postbox,red,0,1.346,0,1.152,2.123,.893)
  box(postbox,0xb6282a,0,2.398,0,1.332,.157,.947)
  const cap=drum(postbox,red,0,2.428,0,.601,.601,.87,18)
  cap.rotation.x=PI/2
  box(postbox,brass,0,2.043,.477,.93,.284,.147)
  box(postbox,ink,0,2.034,.563,.784,.123,.061)
  box(postbox,cream,0,1.4,.47,.777,.543,.081)
  for(let k of [-1,1]){
    rod(postbox,red,[.369*k,1.593,.531],[0,1.352,.531],.024)
    for(let j=0;j<3;j++)oval(postbox,cream,k*(.723+j*.142),1.775+.095*j,0,.25,.083,.11).rotation.z=k*.475
  }
  oval(postbox,brass,0,1.319,.534,.113,.114,.062)
  weld(postbox)
  const flag=group(postbox,.721,1.844,0)
  box(flag,dark,0,.372,0,.069,.896,.072)
  box(flag,brass,.24,.738,0,.484,.31,.066)
  weld(flag)
  const ring=hoop(scene,luminous(0xffeca5),...pos(...post,.127),2.414,.042)
  ring.rotation.x=PI/2
  const letter=group(scene)
  box(letter,cream,0,0,0,.989,.608,.096)
  for(let k of [-1,1])rod(letter,red,[k*.483,.284,.051],[0,-.094,.051],.039)
  oval(letter,brass,0,-.078,.075,.122,.119,.053)
  weld(letter)
  let elapsed=0
  return (t,state,dt)=>{
    elapsed=state.phase==='won'?elapsed+dt:0
    letter.visible=elapsed>0
    if(elapsed){
      letter.position.set(2.2*Math.sin(elapsed*1.83),hill(...post)+2+1.94*elapsed,-165-.48*elapsed)
      letter.rotation.z=Math.sin(elapsed*3)*.38
    }
    flag.rotation.z=state.phase==='won'?0:-2
    ring.visible=!elapsed
  }
}
export function crossings(scene){
  const updates=[winch(scene,0),winch(scene,1),crossing(scene,0),crossing(scene,1),airway(scene),mailbox(scene)]
  const save=buoy(scene)
  return (t,state,dt,avatars)=>{
    for(const fn of updates)fn(t,state,dt)
    save(state,avatars)
  }
}

