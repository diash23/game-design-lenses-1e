// Two normal players, with the camera facing north (the initial view).
module.exports = async function({a,b,wait,mark}) {
  const pair=[a,b]
  const mine=s=>s.players.find(p=>p.id===s.self)
  async function until(check,who=pair,n=180) {
    while(n--){
      const states=await Promise.all(who.map(p=>p.state()))
      if(states.every(s=>s&&mine(s)&&check(s,mine(s))))return
      await wait(90)
    }
    throw Error('未到达预期路段 '+JSON.stringify(await a.state()))
  }
  const press=(code,down)=>Promise.all(pair.map(p=>p.key(code,down)))
  async function walk(who,x,s,stop){
    const held=new Set()
    async function sync(want) {
      for(const key of [...held])if(!want.includes(key)){await who.key(key,false);held.delete(key)}
      for(const key of want)if(!held.has(key)){await who.key(key,true);held.add(key)}
    }
    try{
      for(let i=0;i<150;i++){
        const state=await who.state(), me=mine(state)
        if(!me){await wait(110);continue}
        if(stop&&stop(state,me))return
        const dx=x-me.x,ds=s+me.z,keys=[]
        if(Math.abs(dx)>.54)keys.push(dx>0?'KeyD':'KeyA')
        if(Math.abs(ds)>.54)keys.push(ds>0?'KeyW':'KeyS')
        if(!keys.length&&!stop)return
        await sync(keys)
        await wait(82)
      }
      throw Error('步行受阻 '+x+' / '+s+' '+JSON.stringify(await who.state()))
    } finally {await sync([])}
  }
  const go=(x,s,width=.82)=>Promise.all([walk(a,x-width,s),walk(b,x+width,s)])
  async function joint(stage) {
    await press('KeyE',true)
    try {await until(s=>s.stage===stage)}
    finally {await press('KeyE',false)}
  }
  await until(s=>s.players.length===2)
  await walk(a,-4.5,10)
  await a.key('KeyE',true)
  await until(s=>s.players.filter(p=>p.using).length===1&&s.coop===0)
  await wait(450)
  await mark('solo')
  await walk(b,4.5,10)
  await b.key('KeyE',true)
  await until(s=>s.coop===1)
  await press('KeyE',false)
  await mark('together')
  await go(0,10)
  await until(s=>s.bridgeTime>=1.2)
  await go(0,35.6)
  await until(s=>s.players.every(p=>!p.using&&!p.speed))
  await mark('rejoin')
  await until(s=>s.players.length===2)
  // One takes the low passage and the other the ridge.
  await Promise.all([walk(a,-7.6,35.6),walk(b,6.35,35.6)])
  await Promise.all([walk(a,-7.6,41.5),walk(b,6.35,45)])
  await walk(a,-11,45)
  await a.key('KeyE',true)
  await until(s=>s.discoveries===1)
  await a.key('KeyE',false)
  await mark('secret')
  await Promise.all([walk(a,-8.2,48.5),walk(b,6.35,54.6)])
  await walk(a,-8.2,54.2)
  await go(0,55)
  await go(0,63)
  await walk(a,-.65,70,s=>s.stage==='danger')
  await b.key('KeyE',true)
  await until(s=>s.rope>=.98)
  for(let i=0;i<3;i++){
    await until(s=>s.cool===0&&s.rope>.95)
    await a.tap('Space',110)
    await until(s=>s.strokes>=i+1)
  }
  await until(s=>s.rescues===1)
  await b.key('KeyE',false)
  await mark('rescue')
  await go(0,93.6)
  await joint('sail')
  for(const [s,x] of [[107,-3.3],[119,3.3],[131,0],[143,-3.2]]) {
    await Promise.all(pair.map(async (who,i)=>{
      let k=''
      try{
        for(let j=0;j<80;j++){
          const state=await who.state(),p=mine(state)
          if(state.stage!=='sail'||-p.z>=s+.2)break
          const d=x+(i?.65:-.65)-p.x
          const key=Math.abs(d)<.65?'':d>0?'KeyD':'KeyA'
          if(k!==key){
            if(k)await who.key(k,false)
            if(key)await who.key(key,true)
            k=key
          }
          await wait(90)
        }
      } finally {if(k)await who.key(k,false)}
    }))
  }
  await until(s=>s.stage==='deliver')
  await go(0,163)
  await joint('end')
  await until(s=>s.phase==='won'&&s.keepsakes===1)
  await mark('finish')
}
