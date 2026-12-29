// 全部声音由本地振荡器、滤波噪声和包络实时产生，仅做环境与操作反馈。
export function soundscape(){
  let audio,master,noise,air,filter
  let enabled=true,last=null,foot=0
  function start(){
    if(!globalThis.AudioContext)return
    try{
      if(!audio){
        audio=new AudioContext()
        master=audio.createGain();master.gain.value=enabled?.54:0;master.connect(audio.destination)
        noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
        const data=noise.getChannelData(0)
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
        let src=audio.createBufferSource();src.buffer=noise;src.loop=true
        filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=340
        air=audio.createGain();air.gain.value=.095
        src.connect(filter).connect(air).connect(master);src.start()
      }
      if(audio.state==='suspended')audio.resume().catch(()=>{})
    }catch{enabled=false}
  }
  function tone(freq,end,length,vol=.2,wave='sine',delay=0){
    if(!audio||!enabled)return
    const src=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+delay
    src.type=wave
    src.frequency.setValueAtTime(freq,now);src.frequency.exponentialRampToValueAtTime(end,now+length)
    gain.gain.setValueAtTime(.0002,now)
    gain.gain.linearRampToValueAtTime(vol,now+Math.min(.17,length*.17))
    gain.gain.exponentialRampToValueAtTime(.0001,now+length)
    src.connect(gain).connect(master)
    src.start(now);src.stop(now+length+.01)
  }
  function hiss(freq,duration,vol){
    if(!audio||!enabled)return
    const src=audio.createBufferSource(),b=audio.createBiquadFilter(),gain=audio.createGain(),now=audio.currentTime
    src.buffer=noise;b.type='bandpass';b.frequency.value=freq
    gain.gain.setValueAtTime(vol,now);gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
    src.connect(b).connect(gain).connect(master)
    src.start(now,Math.random());src.stop(now+duration)
  }
  function ping(){tone(827,831,.51,.13);tone(1786,1744,.24,.034)}
  function whale(){
    tone(237,137,3.37,.24);tone(478,272,2.84,.093,'sine',.1)
    tone(141,347,1.9,.096,'sine',1.21)
  }
  function onState(r,p){
    if(!p||!audio)return
    let prev=last?.players.find(q=>q.id===p.id)
    const fly=p.mode==='fly',storm=!!r.alarm
    const now=audio.currentTime
    if(!prev||prev.mode!==p.mode||storm!==!!last.alarm){
      air.gain.setTargetAtTime(storm?.71:fly?.51:.092,now,.49)
      filter.frequency.setTargetAtTime(storm?981:fly?681:336,now,.36)
    }
    if(prev&&last.round===r.round){
      if(p.jump>prev.jump+.17)hiss(564,.32,.31)
      if(prev.mode==='fly'&&!fly){tone(111,47,.36,.24,'triangle');hiss(274,.58,.48)}
      if(prev.mode!=='fly'&&fly)hiss(749,1.57,.52)
      if(r.players.some(q=>q.call>2.72&&last.players.find(v=>v.id===q.id)?.call<1))tone(993,1422,.362,.097)
      if(r.five<.8&&r.five>0&&last.five>=.8){hiss(1655,.17,.84);tone(782,587,.35,.09)}
      if(r.coop>last.coop){hiss(383,1.3,.49);tone(456,450,1.6,.25)}
      if(p.rings!==prev.rings)ping()
      if(r.discoveries>last.discoveries||r.keepsakes>last.keepsakes)whale()
      if(!last.alarm&&storm){hiss(266,1.09,.94);tone(165,37,.79,.31,'triangle')}
      if(storm&&last.alarm?.stage!==r.alarm.stage){hiss(1870,.328,.42);tone(386,187,.22,.144,'triangle')}
      if(last.alarm&&!storm)ping()
      if(p.mode==='walk'&&p.move>.3&&!p.jump&&now>foot){
        foot=now+1.49/p.move
        if(-p.z>=170&&-p.z<=205)tone(152,118,.127,.13,'triangle')
        hiss(273+Math.random()*152,.183,.206)
      }
    }
    last=r
  }
  function toggle(){
    enabled=!enabled
    start()
    if(master)master.gain.setTargetAtTime(enabled?.54:0,audio.currentTime,.07)
    if(enabled)ping()
    return enabled
  }
  return {start,onState,toggle,ping}
}

