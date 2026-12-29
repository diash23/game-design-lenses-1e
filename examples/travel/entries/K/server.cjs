'use strict'
const http=require('node:http')
const path=require('node:path')
const fs=require('node:fs')
const os=require('node:os')
const {randomBytes}=require('node:crypto')
const {WebSocketServer,WebSocket}=require('./vendor/ws')
const {clamp,mix,glide,ground,bounds,pads,pad,hoops,atAnchor,atHorn,atEnd,props,inputs}=require('./public/land.mjs')
const base=path.join(__dirname,'public')
const mime={'.html':'text/html; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml'}
const host=process.argv[3]||'127.0.0.1'
const server=http.createServer((req,res)=>{
  function fail(){res.writeHead(404);res.end()}
  let file
  try{
    let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if(pathname==='/')pathname='/index.html'
    file=path.resolve(base,'.'+pathname)
  }catch{return fail()}
  if(!file.startsWith(base+path.sep)||!mime[path.extname(file)])return fail()
  fs.readFile(file,(err,buf)=>{
    if(err)return fail()
    res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Cache-Control':file.includes(path.sep+'vendor'+path.sep)?'public,max-age=86400':'no-cache','X-Content-Type-Options':'nosniff'})
    res.end(buf)
  })
})
const wss=new WebSocketServer({server,path:'/trip',maxPayload:2048})
const rooms=new Map()
const random=n=>randomBytes(n).toString('hex')
const dt=1/30
function restart(r){
  Object.assign(r,{phase:'playing',coop:0,discoveries:0,rescues:0,keepsakes:0,
    charge:0,alarm:null,pose:0,wonTime:0,round:(r.round||0)+1,at:0,flock:0,
    five:0,fives:0,twin:0,crossed:[]})
  r.course=hoops.map(([x,s])=>[r.round%2?x:-x,s])
  for(const m of r.members)spawn(m)
}
function spawn(m){
  const x=m.slot?1.45:-1.45
  m.p={id:m.id,slot:m.slot,name:m.name,x,y:ground(x,0),z:0,
    face:Math.PI,mode:'walk',move:0,jump:0,call:0,action:false,boost:0,rings:0,
    ready:false,vote:false,beat:0,fx:0,style:0}
  clear(m)
}
function clear(m){
  m.keys=new Set();m.edges=new Set();m.yaw=0;m.p.action=false;m.p.move=0;m.salute=-10
}
function roster(r){return r.members.filter(m=>m.sock?.readyState===WebSocket.OPEN)}
function send(ws,value){if(ws.readyState===WebSocket.OPEN)ws.send(JSON.stringify(value))}
function emit(r){
  const online=roster(r)
  if(!online.length)return
  const {room,phase,coop,discoveries,rescues,keepsakes,charge,alarm,pose,wonTime,round,at,flock}=r
  let snap=JSON.stringify({room,phase,coop,discoveries,rescues,keepsakes,charge,alarm,pose,wonTime,round,at,flock,
    players:online.map(m=>m.p),party:r.members.map(m=>m.p),five:r.five,fives:r.fives,twin:r.twin,course:r.course},
    (k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v)
  for(const m of online)if(m.sock.bufferedAmount<40000)m.sock.send(snap)
}
function join(ws,msg){
  const room=String(msg.room||'').toUpperCase()
  if(!/^[A-Z0-9]{6}$/.test(room))return send(ws,{error:'房间码需要六位字母或数字'})
  let r=rooms.get(room)
  if(!r){r={room,members:[]};restart(r);rooms.set(room,r)}
  let m=r.members.find(q=>q.token===msg.token)
  if(m?.sock && m.sock.readyState===WebSocket.OPEN){
    return send(ws,{error:'旅伴正在换线，请稍候',retry:true})
  }
  if(!m){
    if(r.members.length>=2)return send(ws,{error:'两张票都有人啦，掉线的旅伴也会保留座位。请换个房间码。'})
    let slot=r.members.length
    let name=[...String(msg.name||'').replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u206F]/g,'').trim()].slice(0,9).join('')
    if(!name||name==='背包客')name=slot?'小满':'阿岚'
    m={slot,id:random(6),token:random(24),name};spawn(m)
    r.members.push(m)
  }
  m.sock=ws;ws.member=m;ws.room=r;clear(m);r.last=Date.now()
  const address=host==='0.0.0.0'?Object.values(os.networkInterfaces()).flat().find(n=>!n.internal&&n.family==='IPv4')?.address:null
  send(ws,{welcome:true,self:m.id,token:m.token,room,address})
  emit(r)
}
wss.on('connection',ws=>{
  ws.alive=true
  ws.on('pong',()=>ws.alive=true)
  ws.on('error',()=>{})
  ws.on('message',raw=>{
    let msg
    try{msg=JSON.parse(String(raw))}catch{return}
    if(!msg||typeof msg!=='object')return
    const m=ws.member
    if(!m){if(msg.type==='join')join(ws,msg);return}
    if(m.sock!==ws)return
    if(msg.type==='keys'&&Array.isArray(msg.keys)){
      const next=new Set(msg.keys.filter(k=>inputs.includes(k)))
      for(const k of next)if(!m.keys.has(k))m.edges.add(k)
      m.keys=next
      if(Number.isFinite(msg.yaw))m.yaw=msg.yaw
      m.last=Date.now()
    }
    if(msg.type==='vote'&&ws.room.phase==='won')m.p.vote=true
    if(msg.type==='style'&&ws.room.phase==='won')m.p.style=(m.p.style+1)%3
  })
  ws.on('close',()=>{
    const m=ws.member
    if(m&&m.sock===ws){
      m.sock=null;clear(m);ws.room.last=Date.now();emit(ws.room)
    }
  })
})
function slip(r,p){
  const side=p.x<0?-1:1
  r.alarm={victim:p.id,side,time:0,stage:0,pulse:0,last:0,penalty:0,rise:0,from:p.x}
  p.mode='hang';p.jump=0;p.move=0;p.face=-side*Math.PI/2;p.z=-184
}
function stepPlayer(r,m,two){
  const p=m.p, k=m.keys, hit=m.edges
  const held=(a,b)=>Number(k.has(a)||k.has(b))
  let f=held('KeyW','ArrowUp')-held('KeyS','ArrowDown')
  let d=held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')
  let length=Math.max(1,Math.hypot(f,d)),s=-p.z
  p.boost=Math.max(0,p.boost-dt)
  p.fx=Math.max(0,p.fx-dt)
  p.call=Math.max(0,p.call-dt)
  p.beat=Math.max(0,p.beat-dt)
  p.action=k.has('KeyE')
  if(hit.has('KeyQ')&&p.call<.45){p.call=2.85;m.salute=r.at}
  if(p.mode==='hang')return
  if(p.mode==='fly'){
    let speed=9.6+2*f+(p.boost>0?3.6:0)
    let next=s+speed*dt
    p.x=clamp(p.x+d*dt*9.8,-10.8,10.8);p.face=Math.PI-d*.52;p.move=speed
    for(let i=0;i<r.course.length;i++){
      let [x,g]=r.course[i]
      if(s<g&&next>=g&&Math.abs(p.x-x)<3.15){
        p.rings|=1<<i;p.boost=1.15;p.fx=.64
        if(r.crossed[i]&&r.at-r.crossed[i]<1.35&&two)r.twin|=1<<i
        r.crossed[i]=r.at
      }
    }
    const layer=Math.min(1,(next-30)/8,(128-next)/8)
    p.z=-next;p.y=glide(next)+layer*(p.slot?.89:-.89)
    if(next>=128){p.y=ground(p.x,next);p.mode='walk';p.fx=.6;p.jump=0}
    return
  }
  let sn=Math.sin(m.yaw),cs=Math.cos(m.yaw)
  let dx=(d*cs-f*sn)/length,ds=(f*cs+d*sn)/length
  let speed=held('ShiftLeft','ShiftRight')?9.7:6.8
  if(r.alarm&&r.alarm.stage>=5)speed=0
  let x=p.x+dx*dt*speed
  let ns=clamp(s+ds*dt*speed,s<32?-8.2:127.9,s<32?(r.coop?30.6:28):244)
  if(!r.rescues&&(!two||r.alarm))ns=Math.min(ns,r.alarm?181:182)
  if(r.alarm&&r.alarm.stage>0)ns=clamp(ns,174.1,181)
  for(const [,px,ps,rad] of props){
    const dist=Math.hypot(x-px,ns-ps)
    if(dist<rad&&dist>0){
      x=px+(x-px)*rad/dist;ns=ps+(ns-ps)*rad/dist
    }
  }
  const [lo,hi]=bounds(ns)
  x=clamp(x,lo+.39,hi-.39)
  p.move=Math.min(10,Math.hypot(x-p.x,ns-s)/dt)
  if(p.move>.2)p.face=Math.atan2(x-p.x,s-ns)
  p.x=x;p.z=-ns
  if(hit.has('Space')&&p.jump<=0)p.jump=.74
  p.jump=Math.max(0,p.jump-dt);p.y=ground(x,ns)+p.jump*(.74-p.jump)*9
  if(ns>=30&&s<30&&r.coop){p.mode='fly';p.face=Math.PI;p.jump=0;p.y=glide(ns)}
  if(ns>=184&&!r.rescues&&!r.alarm&&two)slip(r,p)
  if((hit.has('KeyE')||p.action)&&atHorn(p)&&!r.discoveries){r.discoveries=1;p.call=2.85;r.flock=r.at}
  if(atEnd(p)&&r.rescues){
    if(hit.has('KeyE')||p.action)p.ready=true
    if(p.ready)p.face=0
  }else p.ready=false
}
function rescue(r,online){
  const a=r.alarm,v=r.members.find(m=>m.id===a.victim),buddy=r.members.find(m=>m!==v)
  const p=v.p, q=buddy.p
  a.time+=dt;a.pulse=Math.max(0,a.pulse-dt)
  // 一次按键只交接一棒。放开绳索或迟到不会清掉已完成的动作。
  if(a.stage<5&&online.length===2&&atAnchor(q)&&a.time>.55){
    const actor=a.stage%2?v:buddy
    if(actor.edges.has('KeyE')&&a.pulse<.24){
      a.stage++;a.last=a.time;a.pulse=.47;actor.p.beat=.64
    }
    q.face=Math.PI-a.side*.43
    if(a.stage>0&&a.pulse===0&&a.time-a.last>5&&a.penalty<1)a.penalty=1
  }
  if(a.stage>=5)a.rise=Math.min(1,a.rise+dt*.72)
  const out=clamp(a.time*2,0,1)
  let depth=5.65+.72*a.penalty-Math.max(0,a.stage-1)*.76
  p.x=mix(mix(a.from,a.side*(3.4+.34*Math.sin(a.time*3.6)),out),a.side*1.12,a.rise)
  p.z=-184+1.2*Math.sin(a.time*3)*out*(1-a.rise)
  p.y=ground(0,-p.z)-depth*out*out*(1-a.rise)+Math.sin(a.time*5)*.14+1.65*Math.sin(Math.PI*a.rise)
  if(a.rise>=1){
    p.mode='walk';p.face=0;p.z=-184;p.y=ground(p.x,184)
    r.rescues=1;r.alarm=null
    p.call=q.call=2.85
  }
}
function advance(r,online){
  r.at+=dt
  if(r.phase==='won'){
    r.wonTime+=dt
    if(online.length===2&&online.every(m=>m.p.vote))restart(r)
    return
  }
  if(online.length<2)r.five=0
  if(r.five>0){
    r.five=Math.max(0,r.five-dt)
    for(const m of online)m.edges.clear()
    return
  }
  for(const m of online){
    if(Date.now()-m.last>2200&&m.keys.size)clear(m)
    stepPlayer(r,m,online.length===2)
  }
  if(online.length===2&&!r.alarm&&online.every(m=>m.p.mode==='walk'&&!m.p.ready&&!m.p.jump&&r.at-m.salute<2.85)){
    const [a,b]=online.map(m=>m.p)
    if(Math.hypot(a.x-b.x,a.z-b.z)<3.9){
      r.fives++;r.five=1.56
      for(const m of online){m.p.call=0;m.p.move=0;m.p.action=false;m.salute=-10}
    }
  }
  if(!r.coop){
    const good=online.length===2&&online.every(m=>m.p.action&&pad(m.p)>=0&&m.p.jump===0)&&pad(online[0].p)!==pad(online[1].p)
    r.charge=clamp(r.charge+dt*(good?.58:-.48),0,1)
    if(r.charge===1){r.coop=1;for(const m of online)m.p.fx=.85}
  }
  if(r.alarm)rescue(r,online)
  if(online.length===2&&online.every(m=>m.p.ready&&atEnd(m.p)&&m.p.jump<=0)){
    r.pose+=dt
    if(r.pose>=2){
      r.phase='won';r.keepsakes=1
      for(const m of online){clear(m);m.p.call=0;m.p.face=0}
    }
  }else r.pose=0
  for(const m of online)m.edges.clear()
}
let tick=0
setInterval(()=>{
  tick++
  if(tick%240===0)for(const ws of wss.clients){
    if(!ws.alive){ws.terminate();continue}
    ws.alive=false;ws.ping()
  }
  for(const [id,r] of rooms){
    const online=roster(r)
    if(!online.length){
      if(Date.now()-r.last>1800000)rooms.delete(id)
      continue
    }
    advance(r,online)
    emit(r)
  }
},1000/30)
server.listen(Number(process.argv[2]??8080),host,()=>console.log('READY '+server.address().port))

