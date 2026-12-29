import {hill,pads,post,grotto,blossom,clamp,near,onPad,atPost,atRamp,byRope} from './atlas.mjs'
const el=id=>document.getElementById(id)
const show=(id,value)=>{const o=el(id);if(o.textContent!==value)o.textContent=value}
const palette=['红帽','蓝帽']
const labels=new Map()
const padNames=['西侧绞盘','东侧绞盘']
const compact=()=>matchMedia('(pointer:coarse),(max-width:720px)').matches
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const notes={
  start:'邮包到手，往前看看！', bridge:'升桥了！去对岸找风鲸的足迹',secret:'听见鲸歌了！共同收下潮音珍珠',
  friends:'收到你的招呼啦！合照会记下这一刻',flower:'风铃响了！共同收下一瓣风铃花',
  safe:'抓住你了！桥面已经系牢',retry:'救生网接住了你们，换人试试也行',spread:'张开邮翼，顺风出发！',bell:'穿过风环 · 邮戳 +1',land:'平安落地！红邮筒在灯塔下',
}
let offTimer
export function toast(text,ms=2550){
  clearTimeout(offTimer)
  show('toast',text);el('toast').hidden=false
  offTimer=setTimeout(()=>el('toast').hidden=true,ms)
}
export function announce(last,me){
  if(last.type==='fall')el('toast').hidden=true
  if(!notes[last.type])return
  if(last.type==='bell'&&last.who!==me.id)return
  toast(notes[last.type],last.type==='bell'?1170:2550)
}
function guide(state,me,friend){
  const s=-me.z
  const e=compact()?'互动':'E', jump=compact()?'跳跃':'空格'
  const hold='按住 '+e
  let area='',goal='',hint='',progress=-1,n=0
  if(state.stage==='bridge'){
    area='起风湾'
    goal='左右各一人，一起转动绞盘'
    const i=onPad(me),other=friend?onPad(friend):-1
    if(i!==-1){
      hint=i===other?'挤在一起啦，分头去两边':me.using?friend?'等朋友也按住 '+e+' …':'还需要一位朋友':'在这里'+hold+'，等朋友一起'
      if(me.using&&friend?.using&&i!==other&&other!==-1)hint='保持按住！正在升桥'
      progress=state.progress
    }else if(s>12)hint='回到岸边两个彩色圆台，按住 '+e
    else hint=compact()?'左边摇杆移动 · 右边拖动看风景':'向前走，去红色或蓝色圆台'
  }else if(state.stage==='trail'){
    n=1
    area=s<31?'升风桥':'双岔岛'
    if(s<30){
      goal='过桥，沿小径去双岔岛'
      if(state.bridgeTime<1.2)hint='桥面升起中…'
    }else if(s<52){
      goal=state.discoveries?'绕过中间的海眼，到北边会合':'西边有鲸歌，东边开满了花'
      if(near(me,grotto,2.9)){
        hint=state.pearl?'一颗珍珠，两人共享':hold+'，聆听贝壳里的歌'
        if(!state.pearl)progress=state.shell
      }else if(near(me,blossom,2.28)){
        hint=state.bloom?'花瓣乘风飞起来了！':hold+'，转动风铃花'
        if(!state.bloom)progress=state.pollen
      }else if(s<39)hint='任选一边，桥头再会合'
    }else{
      goal='跟朋友一起过前面的吊桥'
      if(s>60)hint='吱呀……脚下的木板在响'
    }
  }else if(state.stage==='danger'){
    n=2;area='断风峡'
    const hanging=me.id===state.victim
    goal=hanging?'等朋友拉紧，再蹬 3 次':'去吊桥的救生圈旁拉绳'
    if(!friend)hint='朋友掉线了，倒计时已暂停'
    else if(hanging){
      hint=state.rope<.96?'先抓住绳子，等朋友拉紧':state.cool>0?'站稳，准备再蹬！':'现在按 '+jump+' 蹬一下！'
      progress=state.strokes/3
    }else{
      hint=byRope(me)?me.using?'别松手！让朋友按 '+jump+' 蹬上来':hold+' 拉紧绳子':'快跑到桥上的红白救生圈！'
      progress=state.rope
    }
  }else if(state.stage==='launch'){
    n=2;area=s<82?'断风峡':'乘风台';goal='登上乘风台，一起张开邮翼'
    if(atRamp(me)){
      hint=!me.using?'两人一起'+hold+' 起飞':friend?.using&&atRamp(friend)?'借风起飞，别松手！':'等朋友也按住 '+e
      progress=state.progress
    }else if(s>82)hint='走到两面旗子之间的白箭头上'
  }else if(state.stage==='sail'){
    n=3;area='鲸航线';goal='穿过风环，收集邮戳  '+me.bells+' / 4'
    hint=!friend?'等朋友连回来再飞':compact()?'摇杆左右转向，上下调高度':'A / D 转向　W / S 调高度'
    progress=state.flight
  }else if(state.stage==='deliver'){
    n=4;area='望灯岛';goal='红邮筒前，一起寄出这封信'
    if(atPost(me)){
      hint=me.using?friend?.using&&atPost(friend)?'盖上两个人的邮戳…':'等朋友也按住 '+e:'一起'+hold+' 投信'
      progress=state.progress
    }
  }
  if(!friend&&state.held&&state.stage!=='danger'&&state.stage!=='sail')hint='朋友正在重连，已保留进度'
  return {area,goal,hint,progress,n}
}
function markers(state,me,friend,view){
  const used=new Set(), w=innerWidth,h=innerHeight,small=compact()
  function tag(id,text,pos,style='',edge=false){
    const [x,y,z]=pos
    const projected=view.project(x,y,z)
    let px=projected.x,py=projected.y
    const ok=projected.inside&&px>57&&px<w-57&&py>66&&py<h-49
    if(!ok){
      if(!edge)return
      const dx=x-me.x,dn=me.z-z,yaw=view.yaw
      const side=dx*Math.cos(yaw)+dn*Math.sin(yaw),up=dn*Math.cos(yaw)-dx*Math.sin(yaw)
      const angle=Math.atan2(side,up)
      const k=(Math.round(angle*4/Math.PI)+8)%8
      text=['↑','↗','→','↘','↓','↙','←','↖'][k]+' '+text
      px=clamp(w*.5+Math.sin(angle)*w*.48,77,w-77)
      py=clamp(h*.52-Math.cos(angle)*h*.36,small?144:88,h-(small?135:108))
      style+=' off'
    }
    let node=labels.get(id)
    if(!node){
      node=document.createElement('div')
      el('signs').appendChild(node)
      labels.set(id,node)
    }
    const name='tag '+style
    if(node.className!==name)node.className=name
    used.add(id)
    node.hidden=false
    node.style.transform='translate('+Math.round(px)+'px,'+Math.round(py)+'px) translate(-50%,-100%)'
    if(node.textContent!==text)node.textContent=text
  }
  const floor=(pt,y)=>[pt[0],hill(...pt)+y,-pt[1]]
  const s=-me.z
  if(friend){
    const p=view.actorPos(friend.seat),d=Math.round(distance(me,friend))
    const call=friend.waving?' 在这儿！':d>=10?' · '+d+'m':''
    tag('friend',friend.name+call,[p.x,p.y+2.55,p.z],friend.seat?'friend':'red',true)
  }
  if(me.waving){
    const p=view.actorPos(me.seat)
    tag('call','嘿！一起走！',[p.x,p.y+2.68,p.z],'active')
  }
  if(state.stage==='bridge'){
    pads.forEach((pos,i)=>{
      const using=state.players.find(p=>p.using&&onPad(p)===i)
      if(using?.id===friend?.id&&friend)return
      tag('pad'+i,using?'已就位':padNames[i],floor(pos,3.23),using?'active':i?'friend':'red',true)
    })
  }
  if(state.stage==='trail'&&s>24&&s<54){
    if(!state.pearl)tag('secret',s<39?'♫　谁在唱歌？':'潮音洞',floor(grotto,3.45),'active',s<44)
    if(!state.bloom)tag('ridge','风铃花坡',floor([7.5,46],3.31),'ghost')
  }
  if(state.stage==='trail'&&s>43)tag('bridge','吊桥',floor([0,60],2.82),'ghost')
  if(state.stage==='danger'&&me.id!==state.victim&&!byRope(me))tag('rope','拉绳救人',floor([1.5,63],2.52),'red',true)
  if(state.stage==='launch')tag('ramp','乘风台',floor([0,94.5],2.83),'active',true)
  if(state.stage==='deliver')tag('post','风鲸邮筒',floor([0,165.6],3.54),'active',true)
  for(const [id,o] of labels)if(!used.has(id))o.hidden=true
}
export function hud(state,me,view){
  const friend=state.players.find(p=>p.id!==me.id)
  const end=state.phase==='won'
  el('play').hidden=end
  el('finale').hidden=!end
  el('edge').hidden=!state.victim
  el('journal').hidden=end
  el('invite').hidden=end
  if(end){
    show('duo',state.card.map(p=>p.name).join('  &  ')+' 的海岛来信')
    show('record',['风环邮戳 × '+state.card.reduce((a,p)=>a+p.bells,0),state.pearl&&'潮音珍珠',state.bloom&&'风铃花',state.greeting&&'击翅问好','搭救成功'].filter(Boolean).join(' · '))
    show('again',me.again?'等朋友中 · 取消':friend?.again?'回应朋友，出发':'再去一次')
    return
  }
  const {area,goal,hint,progress,n}=guide(state,me,friend)
  show('location','0'+(n+1)+'　'+area)
  show('mission',goal)
  show('mate','你是'+palette[me.seat]+'　·　'+(friend?friend.name+' '+Math.round(distance(me,friend))+'m':state.held?'为伙伴保留座位':'还差一张船票'))
  document.querySelectorAll('.journey i').forEach((o,i)=>o.className=i===n?'now':i<n?'done':'')
  el('inviteHint').hidden=!!friend||state.held>0
  el('prompt').hidden=!hint
  if(hint)show('helpLine',hint)
  el('meter').hidden=progress<0
  el('meter').firstElementChild.style.width=(100*clamp(progress,0,1))+'%'
  el('alarm').hidden=!state.victim
  if(state.victim){
    el('alarm').firstElementChild.textContent=(me.id===state.victim?'抓紧！':'朋友掉下去了！')+'　'+Math.ceil(state.remaining)+' 秒'
    el('alarm').lastElementChild.textContent=(state.rope>.95?'绳索已拉紧':'还没拉紧')+'　·　已蹬 '+state.strokes+' / 3'
  }
  document.querySelector('[data-code="Space"]').textContent=me.id===state.victim?'蹬！':state.stage==='sail'?'上升':'跳跃'
  document.querySelector('[data-code="KeyE"]').textContent=state.victim?'拉绳':'互动'
  markers(state,me,friend,view)
  if(!el('chart').hidden){
    for(let i=0;i<2;i++){
      const pin=el('pins').children[i],p=state.players.find(p=>p.seat===i)
      pin.style.display=p?'':'none'
      if(p){pin.setAttribute('cx',120+p.x*3.46);pin.setAttribute('cy',300+p.z*1.59)}
    }
    show('journalText',[state.pearl?'✓ 潮音珍珠':'？潮音洞',state.bloom?'✓ 风铃花':'？花坡',state.greeting?'✓ 击翅问好':'靠近彼此一起招手'].join('　·　'))
  }
}
