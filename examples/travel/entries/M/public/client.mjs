import {createView} from './view.mjs'
import {soundscape} from './foley.mjs'
import {hud,toast,announce} from './hud.mjs'
import {clamp} from './atlas.mjs'
const el=id=>document.getElementById(id)
const join=document.querySelector('[data-join]')
const blank={phase:'lobby',room:'',self:'',players:[],coop:0,discoveries:0,rescues:0,keepsakes:0,stage:'bridge',bridgeTime:0,progress:0,round:0,victim:null}
let state={...blank},identity='',ticket='',socket=null,room='',handle='',retry=0,retrying=false,view,modal='',fatal=false
let lastEvent=-1,lastCount=0,gotRoom=false
const audio=soundscape()
const hats=['橘子','小麦','咸柠檬','南风','夏天','阿蓝','小满','小渔','海盐','椰子','小浪','小桃']
el('nickname').value=hats[Math.floor(Math.random()*hats.length)]
const fromURL=new URLSearchParams(location.search).get('room')?.toUpperCase()
if(/^[A-Z0-9]{6}$/.test(fromURL||''))el('room').value=fromURL
function refreshTitle(){
  el('room').value=el('room').value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6)
  join.querySelector('span').textContent=el('room').value?'进房 · 一起出发':'开房出发'
}
refreshTitle()
el('room').addEventListener('input',refreshTitle)
function getSelf(){return state.players.find(p=>p.id===identity)}
Object.defineProperty(window,'tripState',{value:()=>JSON.parse(JSON.stringify({...state,self:identity})),writable:false})
const loadRoom=code=>{
  try{return JSON.parse(sessionStorage.getItem('windmail-'+code))}catch{return null}
}
function newCode(){
  const alphabet='ABCDEFGHJKMNPQRSTUVWXYZ23456789'
  return Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>alphabet[n%alphabet.length]).join('')
}
function send(obj){
  if(identity&&socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(obj))
}
function showModal(id=''){
  modal=id
  el('modals').hidden=!id
  for(const name of ['manual','chart','boarding'])el(name).hidden=id!==name
  if(id)clearInput()
}
function notice(message){
  el('connection').hidden=!message
  el('connection').textContent=message
}
function problem(message){
  el('welcome').textContent=message
  el('welcome').classList.add('bad')
}
function invitation(m){
  const local=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
  const url=new URL(location.href)
  if(local&&m.lan.length)url.hostname=m.lan.find(host=>/^192\.168\./.test(host))||m.lan[0]
  url.search='?room='+room;url.hash=''
  el('link').value=url.href
  el('code').textContent=room
  el('invite').querySelector('b').textContent=room
  el('lanTip').textContent=m.local?'当前仅本机可用。局域网同玩请用 node server.cjs 8080 0.0.0.0 启动，再打开电脑的局域网地址。':
    m.lan.length>1?'本机有多个地址，若朋友无法打开，试试将链接里的地址改为 '+m.lan.join('、')+' 中的同网段地址。':'刷新不换角色，请保留原来的标签页。'
}
function connect(){
  clearTimeout(retry)
  join.disabled=true
  join.querySelector('span').textContent='正在登船…'
  const ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/play')
  socket=ws
  let denied=false
  ws.addEventListener('open',()=>{
    if(ws===socket)ws.send(JSON.stringify({type:'join',room,name:handle,key:ticket||''}))
  })
  ws.addEventListener('message',ev=>{
    if(ws!==socket)return
    const m=JSON.parse(ev.data)
    if(m.type==='denied'){
      denied=true
      gotRoom=retrying=false
      state={...blank};identity=''
      el('home').hidden=el('shade').hidden=false
      for(const id of ['play','invite','journal','finale','edge'])el(id).hidden=true
      notice('')
      showModal()
      refreshTitle()
      join.disabled=false
      problem(m.reason)
      return
    }
    if(m.type==='joined'){
      identity=m.self
      ticket=m.key
      gotRoom=true
      try{sessionStorage.setItem('windmail-'+room,JSON.stringify({key:ticket,name:handle}))}catch{}
      try{history.replaceState(null,'','/?room='+room)}catch{}
      invitation(m)
      el('home').hidden=el('shade').hidden=true
      if(retrying)toast('回来了，邮包还在！')
      retrying=false
      notice('')
      syncInput(true)
      return
    }
    if(m.type==='state'){
      const me=m.players.find(p=>p.id===identity)
      if(!me)return
      if(m.round!==state.round){
        clearInput()
        view?.center()
        if(state.round)showModal()
      }
      state=m
      if(lastCount===1&&m.players.length===2&&!m.victim)toast(m.players.find(p=>p.id!==identity).name+' 来啦！按 F 打个招呼')
      lastCount=m.players.length
      if(m.last.num!==lastEvent){
        if(lastEvent!==-1||m.last.type==='start'){
          announce(m.last,me)
          audio.effect(m.last.type)
        }
        lastEvent=m.last.num
      }
      el('boardingStatus').textContent=m.players.length===2?'两位旅人都在岛上。':m.held?'另一张船票已为朋友保留。':'另一张船票还空着。'
      audio.update(me,state)
    }
  })
  ws.addEventListener('close',()=>{
    if(ws!==socket||denied)return
    if(gotRoom||ticket){
      retrying=true
      clearInput()
      notice('海风有点大，正在重新连接…')
      retry=setTimeout(connect,1400)
    }else{
      problem('没有连上邮局，请确认服务已启动')
      join.disabled=false
      refreshTitle()
    }
  })
}
el('ticket').addEventListener('submit',ev=>{
  ev.preventDefault()
  if(join.disabled||fatal)return
  refreshTitle()
  const input=el('room').value
  if(input&&input.length!==6){problem('请填写六位房号，或留空新开一间');return}
  room=input||newCode()
  handle=el('nickname').value.trim()||'海风'
  ticket=loadRoom(room)?.key
  audio.init()
  connect()
})
el('guide').onclick=()=>showModal('manual')
el('invite').onclick=()=>showModal('boarding')
el('journal').onclick=()=>showModal('chart')
el('close').onclick=()=>showModal()
el('modals').onclick=e=>{if(e.target===el('modals'))showModal()}
el('sound').onclick=()=>{
  const on=audio.toggle()
  el('sound').querySelector('use').setAttribute('href',on?'#music':'#mute')
  el('sound').title=on?'关闭音效':'开启音效'
}
el('copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText(el('link').value)
    el('copy').textContent='邀请链接已复制'
  }catch{
    el('link').select()
    el('copy').textContent='已选中，请复制上方链接'
  }
  setTimeout(()=>el('copy').textContent='复制邀请链接',2800)
}
el('again').onclick=()=>send({type:'again'})
el('download').onclick=()=>view.postcard(state)

const keys=new Set(),stick=el('stick')
let joy={x:0,n:0},stickId=null,drag=null,oldInput=''
function any(...codes){return codes.some(c=>keys.has(c))}
function syncInput(force=false){
  if(!identity)return
  const d=Number(any('KeyD','ArrowRight'))-Number(any('KeyA','ArrowLeft'))+joy.x
  const w=Number(any('KeyW','ArrowUp'))-Number(any('KeyS','ArrowDown'))+joy.n
  const angle=state.stage==='sail'?0:view?.yaw||0
  const input={
    type:'input',x:Math.round((d*Math.cos(angle)-w*Math.sin(angle))*1000)/1000,
    n:Math.round((w*Math.cos(angle)+d*Math.sin(angle))*1000)/1000,e:any('KeyE'),jump:any('Space'),wave:any('KeyF'),
    fast:any('ShiftLeft','ShiftRight')||Math.hypot(joy.x,joy.n)>.931
  }
  const serialized=JSON.stringify(input)
  if(force||serialized!==oldInput){send(input);oldInput=serialized}
}
function releaseStick(){
  stickId=null
  joy.x=joy.n=0
  stick.firstElementChild.style.transform=''
  syncInput()
}
function clearInput(){
  keys.clear()
  drag=null
  releaseStick()
  document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
}
const controls=['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyQ','KeyR','KeyC','KeyM','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']
window.addEventListener('keydown',e=>{
  if(e.code==='Escape'&&modal){showModal();return}
  if(!identity||state.phase!=='playing'||!controls.includes(e.code)||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.code==='KeyM'&&!e.repeat){showModal(modal?'':'chart');return}
  if(modal)return
  e.preventDefault()
  if(e.repeat)return
  if(e.code==='KeyC')view.center()
  keys.add(e.code);syncInput()
})
window.addEventListener('keyup',e=>{
  if(keys.delete(e.code)){
    e.preventDefault()
    syncInput()
  }
})
window.addEventListener('blur',clearInput)
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearInput()})
setInterval(()=>syncInput(true),610)
function steer(e){
  if(e.pointerId!==stickId)return
  const a=stick.getBoundingClientRect()
  const x=e.clientX-(a.x+a.width/2),n=(a.y+a.height*.5)-e.clientY,len=Math.max(41,Math.hypot(x,n))
  joy={x:x/len,n:n/len}
  stick.firstElementChild.style.transform='translate('+joy.x*39+'px,'+(-joy.n*39)+'px)'
  syncInput()
}
stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);steer(e)}
stick.onpointermove=steer
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===stickId)releaseStick()}
for(const b of document.querySelectorAll('[data-code]')){
  b.onpointerdown=e=>{
    b.setPointerCapture(e.pointerId)
    keys.add(b.dataset.code)
    b.classList.add('held')
    syncInput()
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{
    keys.delete(b.dataset.code)
    b.classList.remove('held')
    syncInput()
  }
  b.oncontextmenu=e=>e.preventDefault()
}
document.querySelector('[data-center]').onclick=()=>{view.center();syncInput()}
const canvas=el('ocean')
canvas.onpointerdown=e=>{
  if(!identity||modal||state.phase!=='playing'||state.stage==='sail')return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  canvas.setPointerCapture(e.pointerId)
}
canvas.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return
  view.orbit(e.clientX-drag.x,e.clientY-drag.y)
  drag.x=e.clientX;drag.y=e.clientY
  syncInput()
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
canvas.onwheel=e=>{if(identity&&!modal)view.scroll(e.deltaY)}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();notice('海岛画面暂时中断，请刷新回到原房间')})
window.addEventListener('pointerdown',()=>audio.init(),{passive:true})
let lastFrame=performance.now()
function draw(now){
  const elapsed=Math.max(0,(now-lastFrame)/1000),dt=Math.min(.094,elapsed)
  lastFrame=now
  if(any('KeyQ','KeyR')){view.orbit((Number(any('KeyQ'))-Number(any('KeyR')))*dt*272,0);syncInput()}
  const me=getSelf()
  view.update(dt,state,me)
  if(me)hud(state,me,view)
  view.adjust(elapsed)
  requestAnimationFrame(draw)
}
try{
  view=createView(canvas)
  draw(performance.now())
  if(fromURL&&loadRoom(fromURL)?.key){
    room=fromURL
    handle=loadRoom(room).name
    ticket=loadRoom(room).key
    connect()
  }
}catch(err){
  console.error(err)
  fatal=true
  join.disabled=true
  problem('无法绘制海岛，请在支持 WebGL 2 的浏览器开启图形加速后重试')
}
