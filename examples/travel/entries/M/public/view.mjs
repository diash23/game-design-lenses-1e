import {T,v,group,oval,PI,tau,random,red,cream,brass,weld} from './craft.mjs'
import {puffin} from './travelers.mjs'
import {hill,mix,clamp,smooth,pads} from './atlas.mjs'
import {horizon} from './horizon.mjs'
import {islandsArt} from './islands.mjs'
import {crossings} from './crossings.mjs'

function confetti(scene){
  const rnd=random(245)
  const chips=new T.InstancedMesh(new T.BoxGeometry(.094,.175,.035),new T.MeshBasicMaterial(),130)
  chips.frustumCulled=false
  scene.add(chips)
  const pool=Array.from({length:chips.count},(_,i)=>{
    chips.setColorAt(i,new T.Color([red,brass,cream,0x34d6db,0xff907d][i%5]))
    return {pos:v(),vel:v(),life:0}
  })
  const o=new T.Object3D()
  let start=0
  function burst(pos,count=32,force=1){
    for(let i=0;i<count;i++){
      const p=pool[(start++)%pool.length]
      p.pos.copy(pos)
      const t=rnd()*tau,b=(1+rnd()*2.3)*force
      p.vel.set(Math.sin(t)*b,(rnd()*3.8+1.8)*force,Math.cos(t)*b)
      p.life=1.4+rnd()
    }
  }
  function update(t,dt){
    let active=0
    for(const p of pool){
      if(p.life<=0)continue
      p.life-=dt
      p.vel.y-=5.4*dt
      p.pos.addScaledVector(p.vel,dt)
      o.position.copy(p.pos)
      o.rotation.set(p.life*4,t*5.2,p.pos.z*9)
      o.scale.setScalar(clamp(p.life*3.4,0,1))
      o.updateMatrix()
      chips.setMatrixAt(active++,o.matrix)
    }
    chips.count=active
    chips.instanceMatrix.needsUpdate=true
  }
  return {burst,update}
}
export function createView(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(52,1,.09,255)
  const sky=horizon(scene),isles=islandsArt(scene),devices=crossings(scene)
  const actors=[puffin(scene,0),puffin(scene,1)], conf=confetti(scene)
  const heart=group(scene)
  for(let k of [-1,1])oval(heart,0xff4b56,.136*k,0,0,.201,.362,.147).rotation.z=-k*.728
  oval(heart,cream,-.174,.143,.137,.059,.033,.036)
  weld(heart)
  const target=v(),look=v(),eye=v(),aim=v()
  let aspect=1,ratio=1,maxRatio=1.6,w=0,h=0,t=0,yaw=0,zoom=1,tilt=0,previous='',event=0,age=0,round=0,flash=0
  let perf=0,frames=0,shadowTime=0,initial=true
  const screen=v()
  function resize(){
    w=canvas.clientWidth||innerWidth
    h=canvas.clientHeight||innerHeight
    aspect=w/h
    ratio=Math.min(devicePixelRatio||1,maxRatio,Math.sqrt(2090000/(w*h)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    camera.aspect=aspect
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize',resize)
  function orbit(dx,dy){
    yaw-=dx*.006
    tilt=clamp(tilt+dy*.006,-.211,.584)
  }
  function center(){
    yaw=tilt=0
    zoom=1
  }
  function project(x,y,z){
    screen.set(x,y,z).project(camera)
    return {x:(screen.x+1)*w/2,y:(1-screen.y)*h/2,inside:screen.z>=-1&&screen.z<=1}
  }
  function update(dt,state,self){
    t+=dt
    const home=!self,end=state.phase==='won',fly=state.stage==='sail'
    const rescue=state.victim&&(self?.id===state.victim||self?.action==='haul')
    const mode=home?'home':end?'end':fly?'air':rescue?'rescue':'walk'
    if(round!==state.round){
      round=state.round
      center()
      initial=true
    }
    const snap=previous!==mode&&(home||end||previous==='home')||initial
    initial=false
    if(mode!==previous){
      previous=mode
      age=0
      if(mode==='air'||mode==='end')center()
    }
    age+=dt
    const narrow=aspect<.88
    const players=home?[0,1].map(seat=>({seat,x:seat?.855:-.82,z:seat?-.054:.125,angle:seat?-.156:.198,speed:0,bank:0,action:'pose'})):
      end&&state.card?state.card.map(p=>({...p,action:'pose',angle:p.seat?-.212:.212,speed:0,bank:0})):state.players
    for(let i=0;i<2;i++){
      const p=players.find(p=>p.seat===i)
      const actor=actors[i],o=actor.root
      if(!p){o.visible=false;continue}
      const x=end?(i?.866:-.866):p.x,z=end?-163.742:p.z,y=home||end?hill(x,-z):p.y
      const goal=v(x,y,z)
      if(!home&&-z<14)for(const [px,s] of pads){
        const d=Math.hypot(x-px,z+s)
        goal.y+=smooth((1.64-d)*3.4)*Math.max(0,hill(px,s)+.204-y)
      }
      if(snap||!o.visible||o.position.distanceToSquared(goal)>70)o.position.copy(goal)
      else o.position.lerp(goal,1-Math.exp(-(p.id===self?.id?24:16)*dt))
      actor.animate(p,t,dt,home)
      o.visible=true
    }
    const moment=state.last
    if(moment&&moment.num!==event){
      const pos=actors[players.find(p=>p.id===moment.who)?.seat||0].root.position.clone()
      if(['secret','flower','bell','safe','heave'].includes(moment.type))conf.burst(pos.add(v(0,1.24,0)),moment.type==='heave'?9:38)
      if(moment.type==='fall')flash=.51
      if(moment.type==='mail')conf.burst(v(0,10,-164),102,1.581)
      if(moment.type==='bridge')for(let k of [-1,1])conf.burst(v(k*4.42,5,-10),24,1.21)
      event=moment.num
    }
    if(end&&Math.floor(age*1.42)!==Math.floor((age-dt)*1.42))conf.burst(v(5*Math.sin(age*3),11,-166),15)
    if(!home&&players.length===2&&players.every(p=>p.waving)&&Math.floor(t*7)!==Math.floor((t-dt)*7)){
      for(const a of actors)conf.burst(a.root.position.clone().add(v(0,2.21,0)),2,.68)
    }
    heart.visible=!!(players.length===2&&(state.cheer>0||end&&state.greeting))
    if(heart.visible){
      heart.position.copy(actors[0].root.position).lerp(actors[1].root.position,.5)
      heart.position.y+=2.46+.139*Math.sin(t*4)
      heart.rotation.y=yaw
      heart.scale.setScalar(.89+.123*Math.sin(t*8))
    }
    let fov=52
    if(home){
      target.set(0,3.6,0)
      fov=narrow?53:44
      if(narrow){
        eye.set(.56,5.132,Math.max(6.2,5.21/aspect))
        aim.set(0,3.25,0)
      }else{
        const distance=Math.max(5.83,7.72/aspect)
        eye.set(.082,5.46+.096*Math.sin(t*.839),distance)
        aim.set(-Math.min(2.98,distance*aspect*.176),5.44,0)
      }
    }else if(end){
      target.set(0,hill(0,164),-164)
      const d=Math.max(6.65,4.68/aspect)
      eye.set(.382,target.y+2.09,target.z+d)
      aim.set(0,target.y+1.052,target.z)
      fov=46
    }else if(rescue){
      target.set(0,5.416,-66.95)
      eye.set(Math.max(7.23,6.12/aspect),7.179,-68.78)
      aim.set(0,5.57,-65.84)
      fov=55
    }else{
      const p=actors[self.seat].root.position
      target.copy(p)
      if(fly){
        eye.set(p.x*.8,p.y+3.62,p.z+8.74)
        aim.set(p.x*.87,p.y+1.2+Math.cos(state.flight*PI)*1.92,p.z-5.46)
        fov=63
      }else{
        target.y=hill(p.x,-p.z)
        const r=8.58*zoom*(narrow?1.13:1)
        const height=.554+tilt
        const dx=Math.sin(yaw),dz=Math.cos(yaw)
        eye.set(p.x+dx*r*Math.cos(height),target.y+r*Math.sin(height),p.z+dz*r*Math.cos(height))
        aim.set(p.x-dx*2.026,target.y+1.79,p.z-dz*2.026)
        fov=narrow?61:52
        if(state.victim&&-self.z>56)eye.y+=2
        if(flash>0){eye.x+=flash*Math.sin(80*t);eye.y+=flash*Math.sin(64*t)}
      }
    }
    flash=Math.max(flash-dt,0)
    const alpha=snap?1:1-Math.exp(-dt*(mode==='rescue'?6:13))
    camera.position.lerp(eye,alpha)
    look.lerp(aim,alpha)
    camera.fov=mix(camera.fov,fov,alpha)
    camera.updateProjectionMatrix()
    camera.lookAt(look)
    if(fly)camera.rotateZ(-self.bank*.048)
    camera.updateMatrixWorld()
    sky(t,camera,target,mode,state)
    isles(t,camera,target,state)
    devices(t,state,dt,actors)
    conf.update(t,dt)
    // Use a bounded shadow pass and lower sampling on very slow GPUs.
    if(t-shadowTime>.05||snap){
      renderer.shadowMap.needsUpdate=true
      shadowTime=t
    }
    renderer.render(scene,camera)
  }
  function adjust(elapsed){
    if(document.hidden)return
    frames++;perf+=Math.min(elapsed,.74)
    if(perf<3)return
    const fps=frames/perf
    if(fps<27&&maxRatio>.75){maxRatio=Math.max(.74,Math.min(maxRatio,ratio)*.83);resize()}
    if(fps<16&&renderer.shadowMap.enabled)renderer.shadowMap.enabled=false
    frames=perf=0
  }
  function postcard(state){
    renderer.render(scene,camera)
    const card=document.createElement('canvas'),g=card.getContext('2d')
    const height=980,width=clamp(Math.round(aspect*814)+76,668,1580)
    card.width=width;card.height=height
    g.fillStyle='#fff6de';g.fillRect(0,0,width,height)
    const iw=width-58,ih=762,z=Math.max(iw/canvas.width,ih/canvas.height)
    const sw=iw/z,sh=ih/z
    g.drawImage(canvas,(canvas.width-sw)/2,(canvas.height-sh)/2,sw,sh,29,29,iw,ih)
    g.fillStyle='#143853';g.font='900 48px "Microsoft YaHei", sans-serif'
    g.fillText('风鲸邮局  ·  望灯岛',42,864,width-246)
    g.fillStyle='#276261';g.font='bold 28px "Microsoft YaHei", sans-serif'
    const duo=state.card.map(p=>p.name).join('  &  ')
    g.fillText(duo+'     /     穿过 '+state.card.reduce((a,b)=>a+b.bells,0)+' 道风环'+(state.pearl?'   ·   潮音珍珠':'')+(state.bloom?'   ·   风铃花':''),44,930,width-226)
    g.translate(width-108,880);g.rotate(-.152)
    g.strokeStyle=g.fillStyle='#d64c34';g.lineWidth=4
    for(let r of [61,72]){g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
    g.textAlign='center';g.font='bold 16px monospace';g.fillText(state.room,0,-25)
    g.font='900 24px "Microsoft YaHei",sans-serif';g.fillText('已寄达',0,8)
    g.font='bold 14px monospace';g.fillText(new Date().toLocaleDateString(),0,34)
    card.toBlob(blob=>{
      if(!blob)return
      const url=URL.createObjectURL(blob),link=document.createElement('a')
      link.href=url;link.download='风鲸邮局-'+state.room+'.png';link.click()
      setTimeout(()=>URL.revokeObjectURL(url),5000)
    },'image/png')
  }
  return {update,adjust,postcard,project,orbit,center,scroll(amount){zoom=clamp(zoom+amount*.001,.684,1.62)},get yaw(){return yaw},
    actorPos(i){return actors[i].root.position}}
}
