import {stage,rendererFor,greeting} from './view.mjs'
import {inputs,clamp} from './land.mjs'
import {status,labels,notice,names,score,count,$} from './hud.mjs'
import {soundscape} from './sound.mjs'
const sound=soundscape()
const blank=()=>({phase:'lobby',room:'',self:'',players:[],coop:0,discoveries:0,rescues:0,keepsakes:0})
let state=blank(),socket=null,current=null,closing=false,request=null
let view,renderer
const canvas=$('#world'),code=$('#code'),join=$('[data-join]'),note=$('#joinNote')
const axes=new Set(),keys=new Set(),touchKeys=new Set()
const orbit={yaw:0,pitch:.5,distance:8.8}
const initialRoom=(new URLSearchParams(location.search).get('room')||'').trim().toUpperCase()
window.tripState=()=>structuredClone(state)
const valid=r=>/^[A-Z0-9]{6}$/.test(r)
const roomKey=r=>'sky-ticket-'+r
function remember(r){try{return sessionStorage.getItem(roomKey(r))}catch{return null}}
function randomCode(){
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from(crypto.getRandomValues(new Uint8Array(6)),i=>alphabet[i%alphabet.length]).join('')
}
code.value=valid(initialRoom)?initialRoom:randomCode()
function labelJoin(){
  note.classList.remove('error')
  note.textContent='新房间自动创建 · 填朋友的房间码即可加入'
  $('[data-join] span').textContent=remember(code.value)?'回到旅程':code.value===initialRoom?'加入旅程':'出发'
}
$('#shuffle').onclick=()=>{code.value=randomCode();labelJoin()}
code.oninput=()=>{let n=code.value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(n!==code.value)code.value=n;labelJoin()}
labelJoin()
function problem(text){
  join.disabled=false;labelJoin();note.textContent=text;note.classList.add('error')
}
function send(obj){if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(obj))}
function push(){
  if(current)send({type:'keys',keys:[...new Set([...axes,...keys,...touchKeys])],yaw:orbit.yaw})
}
function resetCamera(){Object.assign(orbit,{yaw:0,distance:8.8,pitch:.5});push()}
function release(){
  keys.clear();axes.clear();touchKeys.clear();push();drag=null
  $('#stick span').style.transform=''
}
function setLost(msg=''){
  $('#lost').hidden=!msg;$('#lost').textContent=msg
}
let retries=0,retryTimer
function connect(){
  clearTimeout(retryTimer)
  const ws=socket=new WebSocket((location.protocol==='https:'?'wss':'ws')+'://'+location.host+'/trip')
  let id=null,denied=false
  ws.onopen=()=>{if(ws===socket)send({type:'join',...request})}
  ws.onmessage=e=>{
    if(ws!==socket)return
    let r=JSON.parse(e.data)
    if(r.error){
      if(!r.retry){
        denied=true;problem(r.error)
        if(current)setLost(r.error)
      }
      ws.close()
      return
    }
    if(r.welcome){
      id=r.self;retries=0;request.token=r.token
      try{sessionStorage.setItem(roomKey(r.room),r.token)}catch{}
      history.replaceState(null,'','/?room='+r.room)
      let url=new URL(location.href)
      if(r.address&&['localhost','127.0.0.1','0.0.0.0'].includes(url.hostname))url.hostname=r.address
      $('#bigCode').textContent=r.room;$('#url').value=url.href
      $('#how').textContent=['127.0.0.1','localhost'].includes(url.hostname)?'当前地址只供本机访问。局域网游玩需用 0.0.0.0 启动，再打开这台电脑的局域网地址。':'朋友点链接后，再点一次「加入旅程」就会与你会合。'
      return
    }
    if(!id||!r.players)return
    const p=r.players.find(q=>q.id===id)
    if(!p)return
    const reset=current&&(r.round!==state.round||p.mode==='fly'&&current.mode!=='fly'||r.alarm&&!state.alarm)
    state={...r,self:id}
    current=p
    setLost()
    if(reset)resetCamera()
    if(state.phase==='won')$('#modal').hidden=true
    sound.onState(state,p)
    status(state,p)
  }
  ws.onclose=()=>{
    if(socket!==ws||denied||closing)return
    if(!id&&!current&&retries>5){
      problem('暂时连不上山顶，请检查本地服务后再出发')
      return
    }
    if(current){
      release()
      state={...state,players:[]}
      setLost('连接中断，正在找回座位…')
    }
    retryTimer=setTimeout(connect,Math.min(3400,430*++retries))
  }
  ws.onerror=()=>{}
}
function enter(){
  let room=code.value.trim().toUpperCase()
  if(!valid(room)){problem('请输入 6 位字母或数字');return}
  join.disabled=true;note.textContent='正在领取登山票…'
  request={room,token:remember(room),name:$('#nickname').value}
  retries=0;connect()
}
$('#ticket').onsubmit=e=>{e.preventDefault();sound.start();enter()}
setInterval(push,420)
window.addEventListener('pagehide',()=>{
  closing=true;clearTimeout(retryTimer);release();socket?.close()
})
window.addEventListener('pageshow',e=>{if(e.persisted&&request){closing=false;connect()}})
window.addEventListener('blur',release)
function closePanel(){$('#modal').hidden=true;release()}
function openPanel(share){
  release()
  $('#modal').hidden=false;$('#share').hidden=!share;$('#guide').hidden=share
  $('#modalTitle').textContent=share?'邀请旅伴':'山路手册'
  $('#copy').textContent='复制邀请链接'
}
$('#roomBtn').onclick=()=>openPanel(true)
$('#helpBtn').onclick=()=>openPanel(false)
$('#close').onclick=closePanel
$('#modal').onclick=e=>{if(e.target===$('#modal'))closePanel()}
$('#copy').onclick=async()=>{
  try{await navigator.clipboard.writeText($('#url').value);$('#copy').textContent='已复制'}
  catch{
    $('#url').select()
    let copied=false
    try{copied=document.execCommand('copy')}catch{}
    $('#copy').textContent=copied?'已复制':'已选中链接，请手动复制'
  }
}
$('#audioBtn').onclick=()=>{
  const on=sound.toggle()
  $('#audioBtn use').setAttribute('href',on?'#sound':'#mute')
  notice(on?'已打开音效':'已静音',990)
}
$('#returnHome').onclick=$('#leave').onclick=()=>{closing=true;socket?.close();location.assign('/')}
$('#center').onclick=resetCamera
$('#again').onclick=()=>{release();resetCamera();send({type:'vote'})}
$('#style').onclick=()=>send({type:'style'})
function handle(e,down){
  if(!current)return
  if(e.code==='Escape'&&down){closePanel();return}
  if(!$('#modal').hidden||state.phase!=='playing')return
  if(e.code==='KeyC'&&down){resetCamera();return}
  if(!inputs.includes(e.code))return
  e.preventDefault()
  if(down){if(keys.has(e.code))return;keys.add(e.code);sound.start()}
  else keys.delete(e.code)
  push()
}
window.addEventListener('keydown',e=>handle(e,true))
window.addEventListener('keyup',e=>handle(e,false))
let drag=null
canvas.addEventListener('pointerdown',e=>{
  if(!current||state.phase!=='playing'||current.mode==='fly'||state.alarm||drag)return
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw:orbit.yaw,pitch:orbit.pitch}
})
canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||current?.mode==='fly'||state.alarm)return
  orbit.yaw=drag.yaw-(e.clientX-drag.x)*.006
  orbit.pitch=clamp(drag.pitch+(e.clientY-drag.y)*.004,.14,1.083)
  push()
})
canvas.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId)drag=null})
canvas.addEventListener('wheel',e=>{
  if(!current)return
  e.preventDefault();orbit.distance=clamp(orbit.distance+e.deltaY*.009,5.88,13.2)
},{passive:false})
for(let button of document.querySelectorAll('[data-key]')){
  const key=button.dataset.key
  let lastTouch=0
  button.addEventListener('pointerdown',e=>{
    lastTouch=performance.now()
    button.setPointerCapture(e.pointerId)
    touchKeys.add(key);sound.start();push()
  })
  const lift=()=>{touchKeys.delete(key);push()}
  for(let event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,lift)
  button.addEventListener('click',()=>{
    if(!lastTouch||performance.now()-lastTouch>650){
      touchKeys.add(key);push();setTimeout(lift,181)
    }
  })
}
const stick=$('#stick')
let stickId=null
function steer(e){
  if(e.pointerId!==stickId)return
  const b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2
  const d=Math.hypot(x,y),k=Math.min(1,37/(d||1))
  $('#stick span').style.transform='translate('+x*k+'px,'+y*k+'px)'
  axes.clear()
  if(x*k>13)axes.add('KeyD')
  if(x*k< -13)axes.add('KeyA')
  if(y*k>13)axes.add('KeyS')
  if(y*k< -13)axes.add('KeyW')
  if(d>61)axes.add('ShiftLeft')
  push()
}
stick.onpointerdown=e=>{stickId=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e);sound.start()}
stick.onpointermove=steer
stick.onlostpointercapture=()=>{stickId=null;axes.clear();$('#stick span').style.transform='';push()}
let requestedPhoto=false
$('#save').onclick=()=>{requestedPhoto=true}
function postcard(){
  const card=document.createElement('canvas')
  const wide=canvas.width>=canvas.height
  card.width=wide?1640:1024
  const border=40,inner=card.width-border*2,photoHeight=Math.round(canvas.height*inner/canvas.width)
  card.height=photoHeight+268
  const c=card.getContext('2d')
  c.fillStyle='#fff6de';c.fillRect(0,0,card.width,card.height)
  c.drawImage(canvas,border,border,inner,photoHeight)
  const y=photoHeight+116
  c.fillStyle='#143d48';c.font='900 49px "Microsoft YaHei",sans-serif'
  c.fillText('乘风见鲸   /   '+names(state),55,y,inner-192)
  c.font='32px "Microsoft YaHei",sans-serif';c.fillStyle='#406168'
  c.fillText('风环 '+score(state)+'/6   ·   同飞 '+count(state.twin)+' 次   ·   击掌 '+state.fives+' 次   ·   悬铃桥互救'+(state.discoveries?'   ·   发现幼鲸':''),55,y+64,inner-183)
  c.font='bold 25px monospace';c.fillStyle='#bb5131'
  c.fillText('NO. '+state.room+'    '+new Date().toLocaleDateString('zh-CN'),55,y+113)
  c.translate(card.width-129,y+26);c.rotate(-.21)
  c.strokeStyle=c.fillStyle='#cc5738';c.lineWidth=5
  for(let radius of [81,71]){c.beginPath();c.arc(0,0,radius,0,Math.PI*2);c.stroke()}
  c.font='900 32px "Microsoft YaHei",sans-serif';c.textAlign='center'
  c.fillText('见鲸峰',0,1);c.font='bold 20px "Microsoft YaHei",sans-serif';c.fillText('同行纪念',0,36)
  const link=document.createElement('a')
  link.download='乘风见鲸-'+state.room+'.png'
  link.href=card.toDataURL('image/png')
  link.click()
  sound.ping()
}
let lastTick=0,elapsed=0,scale=Math.min(devicePixelRatio,1.48)
let samples=0,total=0
function animate(ms){
  const delta=lastTick?(ms-lastTick)/1000:1/60
  const dt=clamp(delta,.001,.115)
  lastTick=ms;elapsed+=dt
  if(delta<.45&&!document.hidden){
    samples++;total+=delta
    if(samples>=75){
      if(total/samples>.042&&scale>.67)scale=Math.max(.66,scale*.85)
      else if(total/samples<.018&&scale<1.14)scale=Math.min(1.17,devicePixelRatio,scale+.079)
      samples=0;total=0
    }
  }
  const w=Math.max(innerWidth,1),h=Math.max(innerHeight,1)
  const dpi=requestedPhoto?Math.min(2,1800/Math.max(w,h)):Math.min(scale,Math.sqrt(2020000/(w*h)))
  if(canvas.width!==Math.floor(w*dpi)||canvas.height!==Math.floor(h*dpi))renderer.setSize(Math.floor(w*dpi),Math.floor(h*dpi),false)
  const game=current&&state.players.length?state:greeting
  if(!current||state.players.length){
    view.frame(game,elapsed,dt,w/h,orbit)
    if(current)labels(state,current,view)
  }
  renderer.render(view.scene,view.cam)
  if(requestedPhoto){
    requestedPhoto=false
    if(state.phase==='won')try{postcard()}catch{notice('明信片保存失败，请重试')}
  }
  requestAnimationFrame(animate)
}
try{
  renderer=rendererFor(canvas)
  view=stage()
  requestAnimationFrame(animate)
  if(valid(initialRoom)&&remember(initialRoom))enter()
}catch(err){
  console.error(err)
  $('#fatal').hidden=false
  $('#fatal').textContent='山路还没准备好。请使用支持 WebGL 2 的浏览器，开启硬件加速后刷新。'
}

