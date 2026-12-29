'use strict'
const {hill, canStep, near, onPad, atRamp, byRope, atPost, grotto, blossom, hoops, clamp, tidy, smooth} = require('./public/atlas.mjs')
const {randomBytes}=require('node:crypto')
const id=()=>randomBytes(9).toString('hex')
const neutral=()=>({x:0,n:0,e:false,fast:false,jump:false,wave:false})
function start(p) {
  Object.assign(p,{x:p.seat?1.08:-1.08,z:0,angle:0,dy:0,lift:0,moving:0,action:'idle',input:neutral(),
    wave:0,bells:0,again:false,glow:0,step:0,bank:0})
  p.y=hill(p.x,0)
}
function player(p){
  return {id:p.id,name:p.name,seat:p.seat,x:tidy(p.x),y:tidy(p.y),z:tidy(p.z),angle:tidy(p.angle),speed:tidy(p.moving),
    action:p.action,waving:p.wave>0,glow:tidy(p.glow),bells:p.bells,bank:tidy(p.bank),again:p.again,using:p.input.e}
}
class Game {
  constructor(code){
    this.code=code
    this.people=[]
    this.event=0
    this.round=0
    this.reset()
  }
  reset(){
    this.round++
    this.coop=this.discoveries=this.rescues=this.keepsakes=0
    this.pearl=this.bloom=this.greeting=false
    this.pollen=this.cheer=0
    this.card=null
    this.progress=this.shell=this.fallTime=this.bridgeTime=this.strokes=this.tension=this.cool=this.flight=0
    this.victim=null
    this.stage='bridge'
    this.people.forEach(start)
    this.note('start')
  }
  note(type,who=null){
    this.last={type,who,num:++this.event}
  }
  add(name){
    const p={id:id(),key:randomBytes(24).toString('hex'),seat:this.people.some(q=>q.seat===0)?1:0,name}
    start(p)
    this.people.push(p)
    return p
  }
  handle(p,msg){
    if (msg.type==='again' && this.stage==='end'){
      p.again=!p.again
      if(this.people.length===2 && this.people.every(q=>q.socket&&q.again)) this.reset()
      return
    }
    if(msg.type!=='input') return
    const x=Number.isFinite(msg.x)?clamp(msg.x,-1,1):0
    const n=Number.isFinite(msg.n)?clamp(msg.n,-1,1):0
    const len=Math.max(1,Math.hypot(x,n))
    if(msg.jump===true&&!p.input.jump) p.step=1
    if(msg.wave===true&&!p.input.wave&&p.wave<=0) p.wave=2.2
    p.input={x:x/len,n:n/len,e:msg.e===true,fast:msg.fast===true,jump:msg.jump===true,wave:msg.wave===true}
    p.updated=Date.now()
  }
  release(p){
    p.input=neutral()
    p.step=p.moving=0
  }
  fall(p){
    this.victim=p.id
    this.fallTime=20
    this.tension=this.strokes=this.progress=this.cool=0
    this.stage='danger'
    p.z=-67.6
    p.x=clamp(p.x,-.85,.85)
    p.dy=p.lift=p.moving=0
    p.angle=0
    p.action='hang'
    this.note('fall',p.id)
  }
  move(p,dt){
    const k=p.input, mag=Math.hypot(k.x,k.n)
    const pull=this.victim && byRope(p) && k.e
    const busy=pull || (k.e && (
      !this.coop && onPad(p)>=0 || !this.pearl&&near(p,grotto,2.9) || !this.bloom&&near(p,blossom,2.28)
      || this.stage==='launch'&&atRamp(p) || this.stage==='deliver'&&atPost(p)))
    if(p.step&&!busy&&p.lift===0) p.dy=7.2
    p.dy-=dt*19
    p.lift=Math.max(0,p.lift+p.dy*dt)
    if(!p.lift)p.dy=0
    const speed=(k.fast?8.2:5.55)*(busy?0:1)
    const x=p.x+k.x*speed*dt
    let s=-p.z+k.n*speed*dt
    if(this.bridgeTime<1.2) s=Math.min(s,14.56)
    if(this.victim) s=Math.min(s,66.25)
    if(this.stage==='deliver') s=Math.max(s,148.6)
    if(canStep(x,-p.z))p.x=x
    if(canStep(p.x,s))p.z=-s
    p.moving=mag*speed
    if(mag>.05&&!busy)p.angle=Math.atan2(k.x,-k.n)
    if(busy)p.angle=pull?Math.PI:this.stage==='deliver'?Math.atan2(-p.x, -165.6-p.z):Math.PI
    p.action=pull?'haul':busy?'work':p.lift?'jump':p.moving?'walk':'idle'
    p.y=hill(p.x,-p.z)+p.lift
    if(!this.rescues&&!this.victim&&-p.z>=67.2)this.fall(p)
  }
  rescue(online,dt){
    const p=this.people.find(q=>q.id===this.victim)
    const mate=online.find(q=>q!==p)
    const tied=online.length===2 && byRope(mate) && mate.input.e
    this.tension=clamp(this.tension+(tied?2.2:-4)*dt,0,1)
    if(online.length===2) this.fallTime-=dt
    this.cool=Math.max(0,this.cool-dt)
    if(tied&&this.tension>=.96&&p.step&&this.cool<=0){
      this.strokes++
      this.cool=.48
      this.note('heave',p.id)
    }
    p.y=hill(0,67.6)-3.55*smooth((20-this.fallTime)*1.7)+.78*this.strokes+.22*Math.sin(this.cool*6.5)
    if(this.strokes>=3||this.fallTime<=0){
      this.victim=null
      if(this.strokes>=3){
        this.rescues=1
        this.stage='launch'
        this.note('safe',p.id)
        p.dy=3
        p.glow=mate.glow=1
      }else{
        this.stage='trail'
        for(const q of this.people){
          q.z=-57.5
          q.x=q.seat?1.08:-1.08
          q.dy=q.lift=0
          q.y=hill(q.x,-q.z)
        }
        this.note('retry')
      }
      p.action='idle'
      p.y=hill(p.x,-p.z)
    }
  }
  sail(both,dt) {
    if(!both) return
    this.flight=Math.min(1,this.flight+dt/13)
    const t=this.flight,s=94+56*t
    const factor=smooth(t*6)*smooth((1-t)*7)
    for(const p of this.people){
      const k=p.input
      const before=-p.z,dx=k.x*7.7
      p.bank+=(dx/8-p.bank)*dt*5
      p.angle=Math.PI
      p.x=clamp(p.x+dx*dt,-8,8)
      if(t>.86)p.x+=(p.seat*1.7-.85-p.x)*dt*2
      p.z=-s+p.seat*1.26*factor
      p.lift=clamp(p.lift+(k.jump||k.n>.2?1:k.n<-.2?-1:-p.lift*.5)*dt*3,-1.9,1.9)
      p.y=hill(p.x,s)+factor*(.9+p.lift+p.seat*.44)
      p.action='fly'
      p.moving=4.3
      for(let j=0;j<hoops.length;j++){
        const [hs,hx]=hoops[j]
        if(before<hs&&-p.z>=hs&&Math.abs(p.x-hx)<2.55&&Math.abs(p.lift)<1.8){
          p.bells++
          p.glow=1.2
          this.note('bell',p.id)
        }
      }
      if(t===1){p.action='idle';p.moving=p.lift=p.bank=p.dy=0;p.y=hill(p.x,s)}
    }
    if(t===1){
      this.stage='deliver'
      this.note('land')
    }
  }
  tick(dt) {
    const online=this.people.filter(p=>p.socket)
    if(!online.length) return
    const both=online.length===2
    this.cheer=Math.max(0,this.cheer-dt)
    for(const p of online){
      if(Date.now()-p.updated>2600)this.release(p)
      p.wave=Math.max(0,p.wave-dt)
      p.glow=Math.max(0,p.glow-dt)
    }
    if(this.coop)this.bridgeTime=Math.min(1.5,this.bridgeTime+dt)
    if(this.stage==='sail') this.sail(both,dt)
    else if(this.stage!=='end'){
      for(const p of online) if(p.id!==this.victim)this.move(p,dt)
      if(this.stage==='danger')this.rescue(online,dt)
      if(!this.victim&&both&&!this.cheer&&online.every(q=>q.wave>0)&&Math.hypot(online[0].x-online[1].x,online[0].z-online[1].z)<4.5){
        this.cheer=2.5
        this.greeting=true
        this.note('friends')
      }
      if(!this.pearl){
        const finder=online.find(p=>p.input.e&&near(p,grotto,2.9))
        this.shell=clamp(this.shell+(finder?1.25:-.9)*dt,0,1)
        if(this.shell>=1){
          this.pearl=true
          this.discoveries++
          this.note('secret',finder.id)
          finder.glow=1.4
        }
      }
      if(!this.bloom){
        const gardener=online.find(p=>p.input.e&&near(p,blossom,2.28))
        this.pollen=clamp(this.pollen+(gardener?1:-1.4)*dt,0,1)
        if(this.pollen===1){
          this.bloom=true
          this.discoveries++
          gardener.glow=1.4
          this.note('flower',gardener.id)
        }
      }
      let together=false,duration=1.2
      if(this.stage==='bridge'){
        together=both && online.every(p=>onPad(p)!==-1&&p.input.e)&&onPad(online[0])!==onPad(online[1])
        duration=1.7
      }
      if(this.stage==='launch')together=both && online.every(p=>atRamp(p)&&p.input.e)
      if(this.stage==='deliver')together=both && online.every(p=>atPost(p)&&p.input.e)
      this.progress=clamp(this.progress+(together?1/duration:-1.4)*dt,0,1)
      if(this.progress>=1&&together){
        this.progress=0
        if(this.stage==='bridge'){
          this.coop=1
          this.stage='trail'
          this.note('bridge')
        }else if(this.stage==='launch'){
          this.stage='sail'
          this.note('spread')
          for(const p of online) {p.lift=p.dy=0;p.action='fly'}
        }else if(this.stage==='deliver'){
          this.keepsakes=1
          this.stage='end'
          this.note('mail')
          this.card=online.map(q=>({name:q.name,bells:q.bells,seat:q.seat}))
          for(const p of online){p.action='pose';p.angle=p.seat?-.23:.23;p.moving=0}
        }
      }
    }
    for(const p of online)p.step=0
  }
  snapshot(){
    const players=this.people.filter(p=>p.socket).map(player)
    return {type:'state',phase:this.stage==='end'?'won':'playing',room:this.code,round:this.round,
      players,stage:this.stage,coop:this.coop,discoveries:this.discoveries,rescues:this.rescues,keepsakes:this.keepsakes,
      victim:this.victim,remaining:tidy(this.fallTime),rope:tidy(this.tension),strokes:this.strokes,cool:tidy(this.cool),
      shell:tidy(this.shell),pollen:tidy(this.pollen),pearl:this.pearl,bloom:this.bloom,cheer:tidy(this.cheer),
      greeting:this.greeting,card:this.card,progress:tidy(this.progress),bridgeTime:tidy(this.bridgeTime),flight:tidy(this.flight),
      held:this.people.length-players.length,last:this.last}
  }
}
module.exports=Game
