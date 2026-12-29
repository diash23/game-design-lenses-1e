// 正常视角，W 沿山路，D 往右。每段都抬键，按实际回传的位置修正。
module.exports = async function({a,b,wait,mark}){
  const me=s=>s.players.find(p=>p.id===s.self)
  const pressed=new Map([[a,new Set()],[b,new Set()]])
  async function steer(who,...keys){
    const down=pressed.get(who)
    const next=new Set(keys.filter(Boolean))
    for(const key of down)if(!next.has(key)){await who.key(key,false);down.delete(key)}
    for(const key of next)if(!down.has(key)){await who.key(key,true);down.add(key)}
  }
  async function until(check,desc,limit=165){
    for(let i=0;i<limit;i++){
      if(await check())return
      await wait(85)
    }
    throw Error('还没到达'+desc)
  }
  const synced=(fn,desc)=>until(async()=>{
    const [u,v]=await Promise.all([a.state(),b.state()])
    return u.players.length===2&&v.players.length===2&&fn(u)&&fn(v)
  },desc)
  const stop=()=>Promise.all([steer(a),steer(b)])
  const walk=async(who,x,s,tol=1)=>{
    await until(async()=>{
      const p=me(await who.state())
      if(!p)return false
      const dx=x-p.x,ds=s+p.z
      const lr=Math.abs(dx)>tol?(dx>0?'KeyD':'KeyA'):null
      const fb=Math.abs(ds)>tol?(ds>0?'KeyW':'KeyS'):null
      await steer(who,lr,fb)
      return !fb&&!lr
    },'山道 '+x+' / '+s)
    await wait(130)
  }
  const pair=(x,s)=>Promise.all([walk(a,-x,s),walk(b,x,s)])
  async function fly(who,side){
    await steer(who,'KeyW')
    const rings=(await who.state()).course
    await until(async()=>{
      const p=me(await who.state())
      if(!p)return false
      if(-p.z>=128&&p.mode==='walk'){await steer(who);return true}
      if(p.mode!=='fly')return false
      const ring=rings.find(q=>q[1]>-p.z)
      const dx=(ring?ring[0]+side:side)-p.x
      await steer(who,Math.abs(dx)>1?(dx>0?'KeyD':'KeyA'):null)
      return false
    },'风谷着陆点',320)
  }
  try{
    await synced(()=>true,'集合点')
    await Promise.all([walk(a,-7,20),walk(b,5,14)])
    await steer(a,'KeyE')
    await synced(s=>me(s)&&s.players.some(p=>p.action)&&!s.coop,'单边风轮')
    await wait(1900)
    await mark('solo')
    await walk(b,7,20)
    await steer(b,'KeyE')
    await synced(s=>s.coop===1,'风轮启动')
    await stop()
    await mark('together')
    await pair(1.6,25)
    await synced(s=>s.coop===1&&s.players.every(p=>!p.action&&p.move===0),'起飞坪')
    await mark('rejoin')
    await synced(s=>!!me(s)&&s.coop===1,'伙伴回来')
    await Promise.all([fly(a,-1),fly(b,1)])
    await pair(1.55,147)
    await Promise.all([walk(a,-21,147),walk(b,-16,147)])
    await a.tap('KeyE',155)
    await synced(s=>s.discoveries>0,'小鲸现身')
    await mark('secret')
    await pair(1.35,147)
    await pair(1.2,167)
    await walk(b,1.3,178)
    await steer(a,'KeyW')
    await synced(s=>s.alarm&&s.alarm.time>.7,'断桥')
    await stop()
    for(let i=0;i<5;i++){
      const who=i%2?a:b
      await until(async()=>{
        const u=await who.state()
        if(u.rescues||u.alarm?.stage>i)return true
        if(u.alarm?.stage===i&&u.alarm.pulse<.1)await who.tap('KeyE',135)
        return false
      },'交接攀岩绳')
    }
    await synced(s=>s.rescues>0&&!s.alarm,'回到桥上')
    await mark('rescue')
    await pair(1.25,205)
    await Promise.all([walk(a,2.5,214),walk(b,5,214)])
    await pair(1.3,220)
    await Promise.all([walk(a,-5,226),walk(b,-2.5,226)])
    await pair(1.4,235)
    await Promise.all([a.tap('KeyE',185),b.tap('KeyE',185)])
    await synced(s=>s.phase==='won'&&s.keepsakes>0&&s.wonTime>4.6,'峰顶合影')
    await mark('finish')
  }finally{await stop()}
}

