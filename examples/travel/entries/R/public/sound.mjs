// Short physical cues synthesized locally. No background track or external files.
let ac,master,on=true,air,airGain,wind,noise;
export function unlock(){
  if(!on)return;
  try{
    if(!ac){
      ac=new AudioContext();
      master=ac.createGain();master.gain.value=.45;master.connect(ac.destination);
      noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
      const values=noise.getChannelData(0);
      for(let i=0;i<values.length;i++)values[i]=Math.random()*2-1;
      air=ac.createBufferSource();air.buffer=noise;air.loop=true;
      wind=ac.createBiquadFilter();wind.type='lowpass';wind.frequency.value=420;
      airGain=ac.createGain();airGain.gain.value=.025;
      air.connect(wind).connect(airGain).connect(master);air.start();
    }
    if(ac.state==='suspended')ac.resume().catch(()=>{});
  }catch{}
}
export function toggle(){
  on=!on;if(on)unlock();
  if(master)master.gain.setTargetAtTime(on?.45:0,ac.currentTime,.06);
  return on;
}
function tone(a,b,vol,len,type='sine',delay=0){
  const src=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
  src.type=type;src.frequency.setValueAtTime(a,t);
  src.frequency.exponentialRampToValueAtTime(b,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.07,len*.13));g.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.connect(g).connect(master);src.start(t);src.stop(t+len+.03);
}
function noiseHit(f,len,vol,delay=0){
  const src=ac.createBufferSource(),g=ac.createGain(),filter=ac.createBiquadFilter(),t=ac.currentTime+delay;
  src.buffer=noise;filter.type='bandpass';filter.frequency.value=f;
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  src.connect(filter).connect(g).connect(master);src.start(t);src.stop(t+len+.03);
}
export function cue(event){
  if(!ac||!on||ac.state!=='running')return;
  switch(event){
    case 'jump':tone(210,420,.18,.21);noiseHit(850,.14,.1);break;
    case 'step':noiseHit(420,.13,.12);tone(98,59,.055,.102);break;
    case 'bell':tone(892,888,.18,1.08);tone(1961,1956,.09,.75);tone(3099,3104,.06,.36);break;
    case 'turn':noiseHit(1880,.135,.33);tone(166,74,.22,.15,'triangle');break;
    case 'open':for(let i=0;i<9;i++)noiseHit(280+i*99,.24,.59,i*.12);break;
    case 'fall':noiseHit(551,1.55,1);tone(280,45,.33,1.1,'triangle');break;
    case 'whale':tone(162,429,.25,2.3);tone(211,121,.13,2.66,'sine',.79);noiseHit(590,1.9,.22);break;
    case 'call':tone(886,1386,.13,.43);tone(1394,1020,.094,.36,'sine',.17);break;
    case 'fly':noiseHit(2200,.66,.72);tone(355,999,.096,.59);break;
    case 'click':noiseHit(4040,.093,.83);noiseHit(1405,.21,.86,.123);break;
  }
}
let stepAt=0;
export function aural(prev,next,p){
  if(!ac||!on||!p)return;
  const old=prev.players.find(q=>q.id===p.id);
  const rush=p.mode==='fly'||next.danger;
  const now=ac.currentTime;
  airGain.gain.setTargetAtTime(rush?.26:.034,now,.23);wind.frequency.setTargetAtTime(p.boost?2100:rush?916:386,now,.16);
  if(next.coop>prev.coop)cue('open');
  if(!prev.discoverer&&next.discoverer)cue('whale');
  if(!prev.reply&&next.reply)cue('bell');
  if(next.rescues>prev.rescues)cue('bell');
  if(!prev.danger&&next.danger)cue('fall');
  if(next.phase==='won'&&prev.phase!=='won')cue('click');
  if(old&&old.mode!==p.mode&&p.mode==='fly'||old&&old.hoops<p.hoops)cue('fly');
  if(p.jump>0&&!old?.jump)cue('jump');
  if(now>stepAt&&p.mode==='walk'&&!p.jump&&p.speed>2){cue('step');stepAt=now+1.32/p.speed;}
  for(const q of next.players){
    const was=prev.players.find(v=>v.id===q.id);
    if(q.call>0&&was?.signal!==q.signal)cue('call');
    if(q.e&&!was?.e)cue(!next.coop?'bell':'turn');
  }
}
