import {startView,lobby} from './view.mjs';
import {guide} from './guide.mjs';
import {controls,view} from './input.mjs';
import {paintMarkers} from './radar.mjs';
import {saveCard} from './postcard.mjs';
import {unlock,toggle,aural} from './sound.mjs';
const $=selector=>document.querySelector(selector);
const canvas=$('#world'),form=$('#joinForm'),code=$('#code'),alias=$('#alias'),join=$('[data-join]');
const modal=$('#sheet'),panel=$('#network'),game=$('#game'),landing=$('#welcome'),finish=$('#finish');
const roomParam=new URLSearchParams(location.search).get('room')||'';
let state=lobby,socket=null,identity='',addressList=[],knownRoom='',credential='',nick='',attempts=0,timer=0,lost=false;
const read=()=>state;
window.tripState=()=>JSON.parse(JSON.stringify(state));
function send(msg){if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(msg))}
function info(txt,bad=false){
  $('#joinInfo').textContent=txt;$('#joinInfo').classList.toggle('error',bad);
}
function notice(txt){panel.textContent=txt;panel.hidden=!txt}
function updateJoin(){
  code.value=code.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
  $('[data-join] span').textContent=code.value?'加入房间':'创建房间';
}
code.value=roomParam.toUpperCase();updateJoin();
code.addEventListener('input',updateJoin);
function storage(key,v){
  try{
    const name='whalepost:'+key;
    if(v!==undefined)sessionStorage.setItem(name,JSON.stringify(v));
    else return JSON.parse(sessionStorage.getItem(name)||'null');
  }catch{}
}
function say(txt,duration=2950){
  clearTimeout(timer);const o=$('#toast');o.textContent=txt;o.hidden=false;
  timer=setTimeout(()=>{o.hidden=true},duration);
}
function closeSheet(){modal.hidden=true;}
const input=controls({canvas,send,read,modal,close:closeSheet,again:()=>send({type:'again'})});
function sheet(which){
  input.pause();modal.hidden=false;
  $('#invitation').hidden=which!=='invite';$('#guide').hidden=which==='invite';
}
for(const b of document.querySelectorAll('.close'))b.onclick=closeSheet;
modal.addEventListener('click',e=>{if(e.target===modal)closeSheet()});
$('#help').onclick=()=>sheet('guide');
$('#music').onclick=()=>{
  const enabled=toggle();$('#music use').setAttribute('href',enabled?'#volume':'#silent');
  say(enabled?'环境音效已开启':'环境音效已关闭',1550);
};
function leave(){
  input.pause();if(socket){socket.onclose=null;socket.close();}location.replace(location.pathname);
}
$('#leave').onclick=$('#exit').onclick=leave;
$('#again').onclick=()=>send({type:'again'});
$('#save').onclick=()=>saveCard(state.room);
function invite(){
  const selector=$('#addresses');
  const onHost=['localhost','127.0.0.1','[::1]','0.0.0.0'].includes(location.hostname);
  const list=onHost&&addressList.length?addressList:[location.hostname];
  $('.stampCode').textContent=state.room;
  selector.replaceChildren(...list.map(ip=>new Option(ip,ip)));
  selector.hidden=list.length<2;
  selector.onchange=()=>{
    const url=new URL(location.href);url.hostname=selector.value;$('#share').value=url.href;
  };
  selector.onchange();
  $('#copyStatus').textContent=onHost&&!addressList.length?'当前地址只在本机有效。跨设备游玩请用 0.0.0.0 启动，并从局域网地址访问。':'请让朋友在另一台设备上打开邀请链接。';
  sheet('invite');
}
$('#roomButton').onclick=$('#inviteHint').onclick=invite;
$('#copy').onclick=async()=>{
  try{
    await navigator.clipboard.writeText($('#share').value);
    $('#copyStatus').textContent='链接已复制，可以发给旅伴了。';
  }catch{$('#copyStatus').textContent='浏览器限制了复制。请选中上方地址，手动复制。'}
};
function update(el,value){const node=$(el);if(node.textContent!==value)node.textContent=value}
let activeTargets=[];
function hud(next,prev){
  const p=next.players.find(v=>v.id===identity);
  if(!p)return;
  const paired=next.players.length===2,won=next.phase==='won';
  const fresh=prev.round!==next.round||prev.room!==next.room,joinNow=prev.phase==='lobby';
  if(fresh||won!==(prev.phase==='won')){
    input.reset();closeSheet();
    game.hidden=won;landing.hidden=true;finish.hidden=!won;
    if(!won){
      $('#toast').hidden=true;
      $('#roomButton span').textContent=next.room;
      if(!joinNow)say('第 '+next.round+' 趟 · 这次换条路吧');
    }
  }
  if(won){
    const agreed=next.players.filter(v=>v.vote).length;
    $('#again').disabled=p.vote;
    update('#again',p.vote?'等旅伴同意':'两人再出发');
    update('#votes',!paired?'旅伴暂时离线，明信片已保留':agreed?'已有一人想再出发 · '+agreed+' / 2':'旅伴都同意，就能一起再出发。');
  }else{
    const g=guide(next,p);
    update('#place',g.place);update('#chapter','0'+g.chapter);update('#mission',g.mission);
    update('#team',paired?'双人同行':next.party.length===2?'旅伴离线':'１ / ２');
    update('#hint',g.hint);$('#hint').hidden=!g.hint;
    update('[data-key="KeyE"] span',g.action);
    $('#progress').hidden=g.meter===null;
    if(g.meter!==null)$('#progress i').style.transform='scaleX('+g.meter+')';
    $('#inviteHint').hidden=paired||next.party.length===2;
    activeTargets=g.targets;
    const mate=next.players.find(v=>v.id!==identity);
    if(!fresh){
      if(paired&&prev.players.length<2){say(mate.name+' 来了！按 F 打个招呼');closeSheet();}
      if(!paired&&prev.players.length===2)say('朋友掉线了，已为对方留座');
      if(next.coop>prev.coop)say('两座风铃齐响 · 吊桥升起了');
      if(next.discoverer&&!prev.discoverer)say('听见了！云鲸从左边游来了\n明信片将多一枚鲸鸣邮戳',4050);
      if(next.reply&&!prev.reply)say('接到纸鸟了！给明信片盖一枚飞信章');
      else if(prev.letter&&!next.letter&&!next.danger)say('纸鸟飞远了，回信箱边还能再寄');
      if(next.danger&&!prev.danger)say('突风！有人滑下去了',1670);
      if(!prev.danger?.side&&next.danger?.side)say('绳子接住了！',1170);
      if(next.rescues>prev.rescues)say('抓住你了！两个人都能乘风起飞了');
      if(prev.players.some(q=>q.id===identity&&q.mode==='fly')&&p.mode==='walk')say('平稳着陆 · 你穿过了 '+p.hoops+' 个风圈');
    }
    if(prev.photo<.89&&next.photo>=.89&&next.photo<1){
      const f=$('#flash');f.classList.remove('burst');requestAnimationFrame(()=>f.classList.add('burst'));
    }
  }
  aural(prev,next,p);
}
function connect(){
  join.disabled=true;
  if(state.phase==='lobby')info('正在连接云海邮局…');
  const ws=new WebSocket((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/trip');
  socket=ws;
  ws.onopen=()=>ws.send(JSON.stringify({type:'join',room:knownRoom,name:nick,token:credential}));
  ws.onmessage=e=>{
    if(ws!==socket)return;
    const msg=JSON.parse(e.data);
    if(msg.type==='hello'){
      identity=msg.self;knownRoom=msg.room;credential=msg.token;addressList=msg.lan;
      const url=new URL(location.href);url.searchParams.set('room',knownRoom);
      history.replaceState(null,'',url);
      storage(knownRoom,{token:credential,name:nick});
      return;
    }
    if(msg.type!=='state'||!identity)return;
    const prev=state;state={...msg,self:identity};
    attempts=0;notice('');
    if(lost){lost=false;input.reset();say('重新连上了');}
    hud(state,prev);
  };
  ws.onclose=e=>{
    if(ws!==socket)return;
    const reject=e.code===4002||e.code===4001||e.code===4003&&attempts>=14;
    if(reject||!identity&&!credential&&e.code!==4003){
      join.disabled=false;
      const why=e.code===4002?'两位旅伴都已留座，请换个房间码':e.code===4003?'这个角色已在游戏中，请回到原页面':e.code===4001?'请输入六位字母或数字':'连接失败，请确认服务仍在运行';
      if(state.phase==='lobby')info(why,true);else notice(why);
      return;
    }
    lost=true;input.pause();attempts++;
    if(state.phase!=='lobby')notice('信号断了，正在重新连接…');
    else info('正在找回你的座位…');
    setTimeout(()=>{if(ws===socket)connect()},Math.min(3900,330+attempts*267));
  };
}
function joinRoom(){
  if(join.disabled)return;
  updateJoin();
  if(code.value&&code.value.length!==6){info('房间码需要六位字母或数字',true);return;}
  knownRoom=code.value;const stored=storage(knownRoom);credential=stored?.token||'';
  nick=alias.value.trim()||stored?.name||'小橘';identity='';attempts=0;
  connect();
}
form.addEventListener('submit',event=>{event.preventDefault();unlock();joinRoom()});
const previous=storage(code.value);
if(previous&&code.value.length===6){alias.value=previous.name;joinRoom()}
try{
  startView({canvas,read,view,rotate:input.rotate,frame(r,p,camera,byId,t){
    if(r.phase==='playing')paintMarkers(r,p,camera,byId,t,activeTargets,r.danger&&p.z< -45?0:view.yaw);
  }});
}catch(e){
  console.error(e);
  notice('3D 场景无法启动，请使用支持 WebGL 2 的浏览器并启用硬件加速。');
}
