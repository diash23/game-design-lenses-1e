'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {randomBytes,randomInt} = require('node:crypto');
const {networkInterfaces} = require('node:os');
const {WebSocketServer} = require('./vendor/ws');
const {height,ground,soaring,walkable,at,dist,gates,drums,bells,lens,shell,post,clamp,round2,mix,fade}=require('./public/world.mjs');
const port=Number(process.argv[2]??8080), host=process.argv[3]||'127.0.0.1';
const publicDir=path.join(__dirname,'public');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'};
const httpServer=http.createServer((req,res)=>{
  const url=req.url.split('?')[0],name=url==='/'?'index.html':url.slice(1);
  const type=mime[path.extname(name)];
  if(!type||!/^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+(\.[a-zA-Z0-9_-]+)+$/.test(name)){
    res.writeHead(404);return res.end();
  }
  fs.readFile(path.join(publicDir,name),(err,data)=>{
    if(err){res.writeHead(404);return res.end();}
    res.writeHead(200,{'Content-Type':type,'Cache-Control':name.startsWith('vendor/')?'public, max-age=3600':'no-store'});
    res.end(data);
  });
});
const wss=new WebSocketServer({server:httpServer,path:'/trip',maxPayload:2048});
const rooms=new Map();
const online=p=>p.socket?.readyState===1;
const neutral=()=>({x:0,z:0,e:false,run:false});
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function freshCode(){
  let name;
  do{name=Array.from({length:6},()=>alphabet[randomInt(alphabet.length)]).join('');}while(rooms.has(name));
  return name;
}
function resetPlayer(p){
  Object.assign(p,{x:p.seat?1.45:-1.45,y:0,z:3,face:Math.PI,mode:'walk',e:false,
    input:neutral(),jump:0,vy:0,call:0,vote:false,hoops:0,speed:0,wind:0,boost:0,
    ring:-1,signal:0,collect:0});
}
function reset(r){
  r.people.forEach(resetPlayer);
  Object.assign(r,{phase:'playing',coop:0,discoveries:0,rescues:0,keepsakes:0,
    spin:0,open:0,danger:null,photo:0,discoverer:'',saved:'',secretTime:0,
    letter:null,reply:'',wonAt:0,round:(r.round||0)+1});
}
function enter(ws,msg){
  const code=String(msg.room||'').toUpperCase()||freshCode();
  if(!/^[0-9A-Z]{6}$/.test(code)) return ws.close(4001,'code');
  if(!rooms.has(code)){
    const r={code,people:[],last:Date.now()}; reset(r);rooms.set(code,r);
  }
  const r=rooms.get(code);
  let p=r.people.find(v=>v.token===msg.token);
  if(p&&online(p)) return ws.close(4003,'active');
  if(!p){
    if(r.people.length===2) return ws.close(4002,'full');
    const seat=r.people.length;
    let name=Array.from(String(msg.name??'').trim().replace(/[\u0000-\u001f\u202a-\u202e<>]/g,'')).slice(0,8).join('');
    if(!name||r.people[0]?.name===name) name=seat?'青柠':'小橘';
    if(r.people[0]?.name===name)name='小风';
    p={id:randomBytes(6).toString('hex'),token:randomBytes(24).toString('hex'),seat,name};
    resetPlayer(p);r.people.push(p);
  }
  p.socket=ws;ws.player=p;ws.room=r;p.input=neutral();p.updated=Date.now();
  let lan=[];
  if(host==='0.0.0.0')lan=Object.values(networkInterfaces()).flat().filter(i=>i.family==='IPv4'&&!i.internal&&!i.address.startsWith('169.254.')).map(i=>i.address);
  ws.send(JSON.stringify({type:'hello',self:p.id,room:code,token:p.token,lan}));
  broadcast(r);
}
function axes(v){return typeof v==='number'&&Number.isFinite(v)?clamp(v,-1,1):0}
function callFriend(r,p){
  // A call near the eastern post launches a single paper bird. Only the other
  // traveler can call it down after it has flown across the island.
  const q=r.people.find(v=>v!==p);
  if(r.letter&&r.letter.to===p.id&&r.letter.age>=1.35&&q&&online(q)){
    r.reply=p.id;r.discoveries++;r.letter=null;
  }else{
    if(p.call>.1)return;
    if(!r.letter&&!r.reply&&!r.rescues&&!r.danger&&q&&online(q)&&dist(p,post)<2.48){
      r.letter={from:p.id,to:q.id,age:0};
    }
  }
  p.call=2.65;p.signal++;
}
wss.on('connection',ws=>{
  ws.alive=true;
  ws.on('error',()=>{});
  ws.on('pong',()=>ws.alive=true);
  ws.on('message',raw=>{
    let msg;try{msg=JSON.parse(raw)}catch{return}
    if(!msg||typeof msg!=='object')return;
    const p=ws.player,r=ws.room;
    if(!p) {if(msg.type==='join') enter(ws,msg);return;}
    if(!online(p)||p.socket!==ws)return;
    if(r.phase==='won'){
      if(msg.type==='again'&&Date.now()-r.wonAt>700){
        p.vote=true;
        if(r.people.every(v=>online(v)&&v.vote)) reset(r);
        broadcast(r);
      }
      return;
    }
    if(msg.type==='input'){
      p.updated=Date.now();p.input={x:axes(msg.x),z:axes(msg.z),e:msg.e===true,run:msg.run===true};
      if(msg.jump===true&&p.mode==='walk'&&p.jump===0&&p.vy<=0) p.vy=7.1;
      if(msg.call===true)callFriend(r,p);
    }
  });
  ws.on('close',()=>{
    if(ws.player?.socket===ws&&ws.player){
      const p=ws.player;p.socket=null;p.input=neutral();p.e=false;p.speed=0;
      broadcast(ws.room);
    }
  });
});
function broadcast(r){
  const players=r.people.filter(online).map(p=>({
    id:p.id,seat:p.seat,name:p.name,x:round2(p.x),y:round2(p.y),z:round2(p.z),face:round2(p.face),
    speed:round2(p.speed),mode:p.mode,e:p.e,call:round2(p.call),signal:p.signal,
    jump:round2(p.jump),vy:round2(p.vy),hoops:p.hoops,ring:p.ring,boost:round2(p.boost),
    vote:p.vote,collect:round2(p.collect)
  }));
  const h=r.danger;
  const snapshot=JSON.stringify({type:'state',room:r.code,phase:r.phase,players,round:r.round,
    coop:r.coop,discoveries:r.discoveries,rescues:r.rescues,keepsakes:r.keepsakes,
    spin:round2(r.spin),open:round2(r.open),photo:round2(r.photo),
    danger:h?{id:h.id,side:h.side,age:round2(h.age),pull:round2(h.pull)}:null,
    discoverer:r.discoverer,saved:r.saved,secretTime:round2(r.secretTime),wonAt:r.wonAt,
    letter:r.letter?{...r.letter,age:round2(r.letter.age)}:null,reply:r.reply,
    party:r.people.map(p=>({name:p.name,id:p.id,seat:p.seat,hoops:p.hoops})),
    goals:{bells,drums,shell,lens,gates,post},time:Date.now()});
  for(const p of r.people) if(online(p)&&p.socket.bufferedAmount<64000)p.socket.send(snapshot);
}
function fly(p,dt){
  const dir=p.input.x;
  p.wind=mix(p.wind,dir*9,1-Math.exp(-dt*6.5));
  p.x=clamp(p.x+p.wind*dt,-10,10);
  p.face=Math.PI-p.wind*.054;
  let old=-p.z;
  const speed=7.8+Math.min(1,p.boost*2)*4;
  const d=Math.min(107,old+speed*dt);
  const separation=fade(53,60,d)*(1-fade(100,107,d));
  p.z=-d;p.y=soaring(d)+(p.seat?.77:-.35)*separation;p.speed=speed;
  for(const [i,[gx,gd]] of gates.entries()){
    if(old<gd&&d>=gd&&Math.abs(gx-p.x)<2.65){p.ring=i;p.hoops++;p.boost=1.08;}
  }
  if(d>=107){p.mode='walk';p.boost=0;p.y=ground(p.x,d);p.vy=0;p.jump=0;}
}
function walk(p,r,dt){
  const u=p.input,mag=Math.hypot(u.x,u.z),scale=(u.run?8.35:5.95)/Math.max(1,mag);
  const nx=p.x+dt*u.x*scale,nz=p.z+dt*u.z*scale;
  const before=p.x,prior=p.z;
  // Lifting the bridge takes a moment. Nobody can follow a falling partner over the edge.
  const ok=(x,d)=>walkable(x,d,r)&&!(d>15.1&&d<27&&r.open<.93)&&
    !(d>53.8&&d<60&&d> -prior&&(!r.coop||r.danger))&&!(prior<=-101&&d<102);
  if(ok(nx,-p.z))p.x=nx;
  if(ok(p.x,-nz))p.z=nz;
  if(mag>.02)p.face=Math.atan2(u.x,u.z);
  p.speed=Math.hypot(before-p.x,prior-p.z)/dt;
  if(p.vy||p.jump){
    p.vy-=19*dt;p.jump=Math.max(0,p.jump+dt*p.vy);
    if(!p.jump)p.vy=0;
  }
  p.y=ground(p.x,-p.z)+p.jump;
  if(-p.z>=54.2&&-p.z<60&&!r.danger&&!r.rescues){
    r.danger={id:p.id,age:0,start:p.x,side:0,pull:0};
    p.mode='fall';p.vy=p.jump=0;
  }else if(-p.z>53&&-p.z<60&&r.rescues&&u.z<-.1){
    p.mode='fly';p.jump=p.vy=p.wind=0;
  }
}
function accident(r,dt){
  const h=r.danger,p=r.people.find(v=>v.id===h.id),other=r.people.find(v=>v!==p);
  if(!online(p))return;
  h.age+=dt;
  p.speed=0;p.face=0;
  const t=h.age;
  if(t<1.38){
    p.x=h.start*(1-fade(.2,1.3,t));p.z=-54.2-8.4*fade(0,1.38,t);
    p.y=4.7+1.8*Math.sin(Math.PI*Math.min(1,t/.9))-8.2*fade(.38,1.38,t);
    return;
  }
  if(!h.side){
    p.mode='hang';
    p.wind=mix(p.wind,6.3*p.input.x+1.15*Math.sin(t*2.7),1-Math.exp(-dt*5));
    p.x=clamp(p.x+dt*p.wind,-4.6,4.6);
    p.y=-3.5+.55*Math.sin(t*3)+Math.abs(p.x)*.35;
    const side=other&&at(other,drums);
    if(online(other)&&other.e&&side>=0&&Math.abs(p.x-drums[side][0])<2.15){
      h.side=side?1:-1;h.from=p.x;h.low=p.y;p.mode='rope';
    }
  }
  if(h.side){
    const site=h.side===1?1:0;
    const ready=online(other)&&at(other,drums)===site&&other.e&&p.e;
    h.pull=clamp(h.pull+dt*(ready?.45:-.095),0,1);
    const k=fade(0,1,h.pull);
    p.x=mix(h.from,h.side*2.75,k);p.z=-62.6+12.5*k;
    p.y=mix(h.low,4.7,k)+4.2*Math.sin(Math.PI*k);
    if(h.pull>=1){
      p.mode='walk';p.wind=0;p.y=ground(p.x,-p.z);
      r.saved=p.id;r.rescues=1;r.danger=null;
    }
  }
}
function step(r,dt){
  const pair=r.people.filter(online);
  if(r.phase==='won')return;
  for(const p of pair){
    if(Date.now()-p.updated>1800)p.input=neutral();
    p.call=Math.max(0,p.call-dt);p.boost=Math.max(0,p.boost-dt);
    if(p.mode==='walk')walk(p,r,dt);
    else if(p.mode==='fly')fly(p,dt);
    p.e=p.input.e&&p.jump<.1;
    if(!r.discoverer&&p.mode==='walk'&&dist(p,shell)<2.65&&p.e){
      p.collect=clamp(p.collect+dt*1.65,0,1);
      if(p.collect>=1){r.discoveries++;r.discoverer=p.id;r.secretTime=0;}
    }else p.collect=0;
  }
  if(r.discoverer)r.secretTime+=dt;
  if(r.letter){
    if(pair.length===2)r.letter.age+=dt;
    if(r.letter.age>9||r.danger)r.letter=null;
  }
  if(!r.coop){
    const occupied=new Set(pair.filter(p=>p.e).map(p=>at(p,bells)));
    r.spin=clamp(r.spin+dt*((occupied.has(0)&&occupied.has(1))?.6:-.55),0,1);
    if(r.spin>=1)r.coop=1;
  }else r.open=clamp(r.open+dt*.65,0,1);
  if(r.danger)accident(r,dt);
  if(r.rescues){
    const photo=pair.length===2&&pair.every(p=>p.mode==='walk'&&p.e&&dist(p,lens)<=3.15);
    r.photo=clamp(r.photo+dt*(photo?.71:-1),0,1);
    if(r.photo>=1){
      r.keepsakes=1;r.phase='won';r.wonAt=Date.now();
      for(const p of pair){p.x=p.seat?.77:-.77;p.z=-123;p.y=ground(p.x,123);p.face=p.seat?-.12:.12;p.speed=0;p.e=false;p.jump=p.vy=0;}
    }
  }
}
let last=performance.now();
setInterval(()=>{
  const now=performance.now(),elapsed=clamp((now-last)/1000,0,.15);last=now;
  for(const [code,r] of rooms){
    if(!r.people.some(online)){
      if(Date.now()-r.last>3600000)rooms.delete(code);
      continue;
    }
    r.last=Date.now();
    let dt=elapsed;
    while(dt>0){const delta=Math.min(.025,dt);step(r,delta);dt-=delta;}
    broadcast(r);
  }
},40).unref();
setInterval(()=>{
  for(const ws of wss.clients){
    if(!ws.alive||!ws.player){ws.terminate();continue;}
    ws.alive=false;ws.ping();
  }
},15000).unref();
httpServer.listen(port,host,()=>console.log('READY '+httpServer.address().port));
