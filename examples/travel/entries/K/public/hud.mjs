import {V} from './craft.mjs'
import {near,ground,glide,pad,pads,hoops,atHorn,atEnd,atAnchor,clamp,horn,end} from './land.mjs'
export const $=q=>document.querySelector(q)
const set=(node,s)=>{if(node.textContent!==s)node.textContent=s}
export const count=k=>k.toString(2).split('1').length-1
export const score=r=>count(r.party.reduce((n,p)=>n|p.rings,0))
export const names=r=>[...r.party].sort((a,b)=>a.slot-b.slot).map(p=>p.name).join(' 与 ')
let toastTime
export function notice(str,duration=2550){
  const n=$('#notice')
  clearTimeout(toastTime);n.hidden=!str;n.textContent=str
  toastTime=setTimeout(()=>n.hidden=true,duration)
}
const relayActions=['抛出救援绳','扣好绳锁','收第一段绳','蹬住桥边','用力拉回']
const relayWait=['等待伙伴抛绳','等对方扣好绳锁','等伙伴收绳','等对方蹬住桥边','等伙伴最后一拉']
const locations=['暖风营地','追风峡','鸣音谷','悬铃桥','见鲸峰']
const slots=[$('#pinA'),$('#pinB')]
const beats=Array.from($('#beats').children)
const stages=Array.from($('.trailbar').children)
let points=[],last
function guide(text,x,s,y=ground(x,s)+3.24,active=false){points.push({text,x,s,y,active})}
function waypoint(text,coord,active=false){guide(text,coord[0],coord[1],undefined,active)}
function navigate(r,p,friend){
  let s=-p.z,headline='',tip='',use='',help='',index=0
  let alone=!friend
  points=[]
  const danger=!!r.alarm&&p.mode!=='fly'&&s>=127
  document.body.classList.toggle('danger',danger)
  $('#relay').hidden=!danger
  $('#charge').hidden=r.coop||(!r.charge&&!r.players.some(q=>q.action&&pad(q)>=0))
  $('#charge i').style.width=(100*r.charge)+'%'
  if(!r.coop){
    const here=pad(p),other=friend?pad(friend):-1
    headline='一人守一座风轮'
    tip=alone?'先自由逛逛，邀朋友一起来拉风轮':'分站两座彩台，同时按住 E 蓄风'
    for(let [i,point] of pads.entries()){
      const occupant=r.players.find(q=>pad(q)===i)
      if(here===i||other>=0&&here<0&&i===other)continue
      let text=i?'青色风轮':'红色风轮'
      if(occupant?.action)text='已就位'
      waypoint(text,point,occupant?.action)
    }
    if(here>=0){
      if(other===here){
        help='两人分站红、青两色彩台'
      }else{
        use=p.action?'拉住不放':'按住 · 拉风轮'
        if(p.action&&friend?.action&&other>=0)help='风翼展开中  '+Math.floor(r.charge*100)+'%'
        else if(alone)help='等另一张登山票的主人'
        else if(other<0)help='等旅伴到对面，按 Q 招手'
        else if(!friend.action)help='等旅伴也拉住风轮'
      }
    }
    if(s>25)tip='风轮在身后，按 S 往回走'
    if(friend&&s<4&&Math.hypot(friend.x-p.x,friend.z-p.z)<3.9)tip='靠近互相招手能击掌 · 再分头去彩台'
  }else if(p.mode==='fly'){
    index=1;headline='一起穿过风环';tip='左右转向 · 后拉等伙伴，前推加速'
    const gate=(r.course||hoops).find(q=>q[1]>s)
    if(gate){
      const [x,u]=gate
      if(Math.abs(x-p.x)>4.25&&u-s<16)guide(x>p.x?'向右':'向左',x,u,glide(u)+3.92)
    }else tip='前方草坡自动降落'
  }else if(s<32){
    index=1;headline='跑过箭头，乘风起飞'
    tip='向前跑会自动张翼，左右转向穿环'
    waypoint('起飞坪',[0,30])
  }else if(r.alarm){
    index=3
    const a=r.alarm,victim=p.id===a.victim,stage=a.stage
    const mine=stage<5&&(stage%2===1)===victim
    const safe=victim||atAnchor(p)
    const ready=friend&&(victim?atAnchor(friend):safe)
    let title=stage===5?'抓紧了，马上到！':mine?'轮到你了':'等旅伴接力'
    let relay=stage===5?'正在把伙伴拉回桥面':mine?'点一下 · '+relayActions[stage]:relayWait[stage]
    if(!safe){
      title='伙伴悬在桥外！';relay='快到桥面发光的绳圈处'
      waypoint('救援绳',[0,178])
    }
    if(!friend){title='安全扣已挂住';relay='等掉线的伙伴回来接力'}
    else if(victim&&!ready){title='安全扣抓住了你';relay='按 Q 呼叫伙伴到桥头抛绳'}
    set($('#relayTitle'),title);set($('#relayTip'),relay)
    beats.forEach((el,i)=>{el.className=stage>i?'done':stage===i?'active':''})
    if(mine&&safe&&ready&&a.time>.55&&a.pulse<.24){
      use=relayActions[stage]
      help=p.action?'松开后再点一下':'点按一次，交给伙伴'
    }
  }else if(s<167){
    index=2;headline='往山谷深处找吊桥'
    tip=r.discoveries?'幼鲸跟上了你们，继续沿路上山':'可选绕路 · 左边的花丛好像在发光'
    if(!r.discoveries){
      if(s>135&&s<159&&p.x<-4&&!atHorn(p))waypoint('神秘回声',horn)
      if(atHorn(p)){use='吹响鲸角';help='试试向云海呼唤'}
    }
    waypoint('悬铃桥',[0,170])
  }else if(s<205&&!r.rescues){
    index=3;headline='结伴走过悬铃桥'
    tip=alone?'在桥头等旅伴回来再走':'桥在晃，别离伙伴太远'
    if(s<180)waypoint('过桥',[0,188])
  }else if(s<228){
    index=4;headline='一起登上见鲸峰';tip='沿金色山路，去找山顶的圆台'
    waypoint('观鲸台',end)
  }else{
    index=4;headline='在云海边合影';tip='两人站上圆台，各按一次 E 准备'
    if(!atEnd(p))waypoint('合影处',end)
    else if(p.ready){
      if(r.pose>0){
        help='看镜头  ·  '+Math.ceil(2.01-r.pose)
      }else help='已就位，等旅伴一起入镜'
    }else{
      use='准备合影'
      help=friend?.ready?'伙伴已经摆好姿势了':'站在圆台里等朋友'
    }
  }
  set($('#mission'),headline);set($('#tip'),tip);set($('#stage'),locations[index])
  stages.forEach((el,i)=>el.classList.toggle('done',i<=index))
  $('#prompt').hidden=!use&&!help;$('#use').hidden=!use
  $('#use').classList.toggle('pressed',p.action)
  set($('#use b'),use);set($('#promptHint'),help)
  $('#loot').hidden=!r.coop||s<32||danger
  set($('#loot b'),'风环 '+score(r)+'/6  ·  同飞 '+count(r.twin))
  $('#loot span:last-child').hidden=!r.discoveries
}
export function status(r,p){
  let friend=r.players.find(q=>q.id!==r.self)
  const won=r.phase==='won'
  $('#welcome').hidden=true;document.body.classList.add('play')
  $('#hud').hidden=won
  $('#memory').hidden=!won||r.wonTime<3.8
  if(won){
    const duo=names(r)
    set($('#memory p'),duo+' · 同飞 '+count(r.twin)+'/6'+(r.discoveries?' · 幼鲸同行':''))
    $('#again').disabled=p.vote
    set($('#again'),p.vote?'等旅伴同意':friend?.vote?'同意再出发':'再走一趟')
    if(!friend)set($('#memory p'),duo+' · 等待旅伴重连')
  }else{
    navigate(r,p,friend)
    set($('#roomBtn b'),r.room)
    $('#team').classList.toggle('online',!!friend)
    set($('#team span'),friend?friend.name+' · '+Math.round(Math.hypot(p.x-friend.x,p.z-friend.z))+' 米':r.party.length===2?'旅伴重连中':'等旅伴加入')
  }
  if(last&&last.room===r.room){
    if(last.round!==r.round)notice('新的一趟，换个领路人吧！')
    else if(friend&&last.players.length===1)notice(friend.name+' 来啦！')
    else if(!friend&&last.players.length===2)notice('旅伴暂时掉线，座位会保留')
    else if(r.fives>last.fives)notice('击个掌！',1650)
    else if(r.coop>last.coop)notice('风翼张开了！去前方的起飞坪')
    else if(r.discoveries>last.discoveries)notice('山谷回声 · 一头幼鲸跟上了你们',3400)
    else if(r.rescues>last.rescues)notice('接住了！一起上山吧')
    else if(r.alarm&&!last.alarm||won&&last.phase!=='won')notice('')
    else {
      let q=last.players.find(z=>z.id===p.id)
      if(q?.mode==='fly'&&p.mode==='walk')notice('安全着陆 · 你穿过了 '+count(p.rings)+' 道风环')
      if(r.twin!==last.twin&&p.mode==='fly')notice('默契同飞  +1',760)
      else if(q&&q.rings!==p.rings)notice('顺风加速  +1',625)
    }
  }
  last=r
}
function drawPin(node,cam,pos,label,active=false,margin=92){
  const clip=pos.project(cam)
  let x=clip.x,y=clip.y
  const back=clip.z>1
  if(back){x=-x;y=-1.1}
  let w=innerWidth,h=innerHeight
  const edge=back||Math.abs(x)>1-2*margin/w||Math.abs(y)>.89
  const arrow=Math.abs(x)>.49?(x<0?'← ':'→ '):back||y<0?'↓ ':'↑ '
  node.style.left=clamp((1+x)*w*.5,margin,w-margin)+'px'
  let top=w<600?124:58
  if(w>600&&x<-.4)top=178
  if(w>600&&x>.5)top=143
  node.style.top=clamp((1-y)*h*.5,top,Math.min(h-34,h*.88))+'px'
  node.classList.toggle('edge',edge);node.classList.toggle('active',active)
  set(node,(edge?arrow:'')+label)
}
export function labels(r,p,view){
  if(r.phase!=='playing')return
  let pal=r.players.find(q=>q.id!==p.id)
  let name=$('#pal'),speech=$('#speech')
  for(let i=0;i<slots.length;i++){
    const m=points[i]
    if(!m){set(slots[i],'');continue}
    let dist=Math.hypot(p.x-m.x,p.z+m.s)
    drawPin(slots[i],view.cam,V(m.x,m.y,-m.s),m.text+' · '+Math.round(dist)+'m',m.active,81)
  }
  if(pal){
    let pos=view.actors[pal.slot].root.position.clone()
    const dist=pos.distanceTo(view.actors[p.slot].root.position)
    name.classList.toggle('ping',pal.call>0)
    if(dist<1.35&&!pal.call){set(name,'')}
    else{
      let call=pal.mode==='hang'?'抓紧绳子！':pal.call>0&&atHorn(pal)?'听这里！':'看这里！'
      drawPin(name,view.cam,pos.add(V(0,pal.mode==='fly'?3.61:2.96,0)),pal.call>0?pal.name+' · '+call:pal.name,false,67)
    }
  }else set(name,'')
  if(p.call>0&&!r.alarm)drawPin(speech,view.cam,view.actors[p.slot].root.position.clone().add(V(0,3,0)),atHorn(p)?'听这里！':'看这里！')
  else set(speech,'')
}

