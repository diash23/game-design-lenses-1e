'use strict'
const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const os=require('node:os')
const { WebSocketServer,WebSocket }=require('./vendor/ws')
const Game=require('./journey.cjs')
const root=path.resolve(__dirname,'public')
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png'}
function serve(port=8080,host='127.0.0.1'){
  const rooms=new Map()
  const server=http.createServer((req,res)=>{
    let name
    try{name=decodeURIComponent(new URL(req.url,'http://local/').pathname)}catch{}
    const fail=()=>{res.writeHead(404);res.end('404')}
    if(!name||!['GET','HEAD'].includes(req.method)||!/^\/[a-zA-Z0-9/_.-]*$/.test(name)||name.includes('..'))return fail()
    const file=path.resolve(root,'.'+(name==='/'?'/index.html':name))
    const type=mime[path.extname(file)]
    if(!type||!file.startsWith(root+path.sep))return fail()
    fs.readFile(file,(err,data)=>{
      if(err)return fail()
      res.writeHead(200,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'})
      res.end(req.method==='HEAD'?undefined:data)
    })
  })
  const wss=new WebSocketServer({server,path:'/play',maxPayload:2048,perMessageDeflate:false})
  function send(ws,m){
    if(ws?.readyState===WebSocket.OPEN&&ws.bufferedAmount<48000) ws.send(typeof m==='string'?m:JSON.stringify(m))
  }
  function update(r){
    const state=JSON.stringify(r.snapshot())
    for(const p of r.people)send(p.socket,state)
  }
  const lan=host==='0.0.0.0'?Object.values(os.networkInterfaces()).flat().filter(a=>a.family==='IPv4'&&!a.internal).map(a=>a.address):[]
  wss.on('connection',ws=>{
    let r,p
    ws.alive=true
    ws.on('pong',()=>ws.alive=true)
    ws.on('error',()=>{})
    ws.on('message',(buf,binary)=>{
      if(binary)return
      let m
      try{m=JSON.parse(buf)}catch{return}
      if(!m||typeof m!=='object')return
      if(p){
        if(p.socket===ws)r.handle(p,m)
        return
      }
      const deny=reason=>{send(ws,{type:'denied',reason});ws.close()}
      if(m.type!=='join'||typeof m.room!=='string'||!/^[A-Z0-9]{6}$/.test(m.room))return deny('房号需要六位字母或数字')
      if(!rooms.has(m.room))rooms.set(m.room,new Game(m.room))
      r=rooms.get(m.room)
      p=r.people.find(q=>q.key===m.key)
      if(!p){
        if(r.people.length>=2)return deny(r.people.every(q=>q.socket)?'两张船票都用上了，换个房间吧':'船票已为掉线的朋友保留，请用原来的页面重连')
        const name=Array.from(String(m.name||'').replace(/[\p{C}]/gu,'').trim()).slice(0,9).join('')
        p=r.add(name||(r.people.length?'海盐':'柑橘'))
      }
      const prev=p.socket
      p.socket=ws
      if(prev&&prev!==ws){
        send(prev,{type:'denied',reason:'你已在其他页面登船'})
        prev.close()
      }
      r.release(p)
      p.updated=Date.now()
      send(ws,{type:'joined',self:p.id,key:p.key,lan,local:host==='127.0.0.1'||host==='localhost'})
      update(r)
    })
    ws.on('close',()=>{
      if(!p||p.socket!==ws)return
      p.socket=null
      r.release(p)
      p.left=Date.now()
      update(r)
    })
  })
  let ticks=0
  const frame=setInterval(()=>{
    ticks++
    if(ticks%320===0){
      for (const ws of wss.clients){
        if(!ws.alive){ws.terminate();continue}
        ws.alive=false
        ws.ping()
      }
    }
    for(const [key,r] of rooms){
      if(!r.people.some(q=>q.socket)){
        if(r.people.every(q=>Date.now()-q.left>15*60*1000))rooms.delete(key)
        continue
      }
      // Retain both seats while the partner is in the room.
      r.tick(.025)
      if(ticks%2===0)update(r)
    }
  },25)
  server.listen(port,host,()=>console.log('READY '+server.address().port))
  return ()=>new Promise(done=>{
    clearInterval(frame)
    for(const ws of wss.clients) ws.terminate()
    wss.close()
    server.close(done)
    server.closeAllConnections()
  })
}
if(require.main===module)serve(Number(process.argv[2]??8080),process.argv[3]||'127.0.0.1')
module.exports=serve
