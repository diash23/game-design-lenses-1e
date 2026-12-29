// Local, non-musical effects. The same noise buffer drives footsteps, surf and sail cloth.
export function soundscape(){
  let ctx,master,noise,breeze,active=true,next=0,lastWave=false
  function init(){
    if(!active||!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext()
      master=ctx.createGain()
      master.gain.value=.48
      master.connect(ctx.destination)
      noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
      const a=noise.getChannelData(0)
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
      const air=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
      filter.type='lowpass';filter.frequency.value=722
      breeze=ctx.createGain();breeze.gain.value=.056
      air.buffer=noise;air.loop=true
      air.connect(filter).connect(breeze).connect(master);air.start()
    }
    if(ctx.state==='suspended')ctx.resume().catch(()=>{})
  }
  function voice(type,from,to,seconds,level,delay=0){
    if(!ctx||!active)return
    const g=ctx.createGain(),when=ctx.currentTime+delay
    const source=type==='noise'?ctx.createBufferSource():ctx.createOscillator()
    if(type==='noise'){
      source.buffer=noise
      const f=ctx.createBiquadFilter()
      f.type='bandpass';f.frequency.setValueAtTime(from,when)
      f.frequency.exponentialRampToValueAtTime(to,when+seconds)
      source.connect(f).connect(g)
    }else{
      source.type=type
      source.frequency.setValueAtTime(from,when)
      source.frequency.exponentialRampToValueAtTime(to,when+seconds)
      source.connect(g)
    }
    g.gain.setValueAtTime(.0003,when)
    g.gain.exponentialRampToValueAtTime(level,when+Math.min(.022,seconds/4))
    g.gain.exponentialRampToValueAtTime(.0003,when+seconds)
    g.connect(master);source.start(when);source.stop(when+seconds+.01)
  }
  function effect(type){
    if(!ctx||!active)return
    switch(type){
      case 'start':case 'hello':voice('sine',536,903,.198,.185);break
      case 'fall':voice('noise',2160,127,.7,.81);voice('triangle',314,51,1.17,.235);break
      case 'retry':voice('noise',334,1700,.78,.52);break
      case 'heave':voice('triangle',117,392,.195,.176);voice('noise',570,131,.25,.55);break
      case 'bridge':for(let j=0;j<9;j++)voice('noise',341,129,.18,.46,.114*j);break
      case 'secret':voice('sine',133,246,1.32,.161);voice('sine',467,216,1.66,.114,.127);break
      case 'spread':voice('noise',156,1460,1.21,.43);break
      case 'land':voice('noise',656,172,.439,.43);break
      case 'bell':voice('sine',1288,1281,.5,.121);voice('sine',2612,2606,.358,.038);break
      case 'safe':case 'mail':voice('noise',168,652,.382,.49);voice('sine',449,864,.57,.18,.165);break
    }
  }
  return {
    init,effect,
    toggle(){
      active=!active
      if(active)init()
      if(master)master.gain.setTargetAtTime(active?.48:0,ctx.currentTime,.028)
      return active
    },
    update(me,state){
      if(!ctx||!active||!me)return
      const time=ctx.currentTime,fast=me.speed>6.1
      breeze.gain.setTargetAtTime(.052+.022*Math.sin(time*.813)+(me.action==='fly'?.213:0),time,.22)
      if(time>next){
        if(me.action==='walk'){
          const dry=me.z<-15&&me.z>-31||me.z<-60&&me.z>-82
          voice('noise',dry?533:1237,147,.143,.242)
          if(dry)voice('triangle',162,84,.131,.07)
        }else if(me.action==='work'||me.action==='haul')voice('triangle',210,157,.106,.091)
        next=time+(fast?.177:.26)
      }
      if(!lastWave&&state.players.some(p=>p.waving))effect('hello')
      lastWave=state.players.some(p=>p.waving)
    }
  }
}
