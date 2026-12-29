import {T,PI,TAU,V,group,box,gem,oval,beam,bake,glow,rng,put,gradient} from './craft.mjs'
import {ground,smooth,clamp,mix} from './land.mjs'
import {landscape} from './landscape.mjs'
import {backpacker} from './traveller.mjs'
import {whale} from './whale.mjs'
import {fixtures} from './fixtures.mjs'

export function rendererFor(canvas){
  const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'high-performance'})
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFShadowMap
  renderer.setPixelRatio(1)
  return renderer
}
function powder(scene){
  const count=210
  const g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(3*count),3)
  const col=new T.BufferAttribute(new Float32Array(3*count),3)
  const rand=rng(644),slots=Array.from({length:count},()=>({v:V(),p:V(),ttl:0}))
  let next=0
  g.setAttribute('position',pos);g.setAttribute('color',col)
  let mat=new T.PointsMaterial({map:gradient(),size:.34,transparent:true,vertexColors:true,depthWrite:false})
  const p=put(scene,new T.Points(g,mat));p.frustumCulled=false
  function burst(center,n,v,color,life=1.4){
    for(let j=0;j<n;j++){
      const i=next++%count,s=slots[i]
      s.p.copy(center)
      s.v.set(v*(rand()-.5),rand()*v*.86,v*(rand()-.5))
      s.ttl=(rand()*.68+.32)*life
      const c=new T.Color(color[j%color.length])
      col.setXYZ(i,c.r,c.g,c.b)
    }
    col.needsUpdate=true
  }
  function draw(dt){
    for(let [i,s] of slots.entries()){
      s.ttl-=dt
      if(s.ttl>0){
        s.v.y-=dt*3.46
        s.p.addScaledVector(s.v,dt)
        pos.setXYZ(i,s.p.x,s.p.y,s.p.z)
      }else pos.setXYZ(i,0,-120,0)
    }
    pos.needsUpdate=true
  }
  return {burst,draw}
}
function swifts(scene){
  const birds=Array.from({length:16},(_,i)=>{
    const g=group(scene)
    for(let j of [-1,1]){
      const part=group(g)
      gem(part,i%3===1?0xfff4e4:0x454266,j*.293,.061,0,.366,.055,.154).rotation.z=.287*j
      gem(part,i%3===1?0xfff4e4:0x3b3350,j*.744,.082,-.149,.261,.032,.112).rotation.y=.37*j
      bake(part,false)
    }
    return g
  })
  return t=>{
    for(let [i,b] of birds.entries()){
      const a=t*.26+i*.475,r=8+i%4
      b.position.set((i<8?11:-8)+r*Math.cos(a),16+Math.sin(2*a)*1.1+i%4,i<8?-24+r*Math.sin(a):-145+r*Math.sin(a))
      b.rotation.y=-a
      b.children[0].rotation.z=Math.sin(6*t+i)*.412
      b.children[1].rotation.z=-b.children[0].rotation.z
    }
  }
}
export const greeting={
  phase:'lobby',room:'',self:'',at:0,alarm:null,coop:0,discoveries:0,rescues:0,charge:0,keepsakes:0,
  players:[.09,2.02].map((x,i)=>({x,z:i?-.75:0,y:ground(x,i?.75:0),face:i?-2.72:2.69,slot:i,id:'camp'+i,mode:'walk',jump:0,move:0,call:0,action:false,beat:0,rings:0}))
}
export function stage(){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(54,1,.11,530)
  const world=landscape(scene),items=fixtures(scene),birds=swifts(scene)
  const big=whale(scene),little=whale(scene,true),actors=[backpacker(scene,0),backpacker(scene,1)]
  const motes=powder(scene)
  const target=V(),aim=V(),eye=V()
  let initial=true,previous,walk=[0,0]
  function frame(r,t,dt,aspect,orbit){
    const home=r.phase==='lobby',won=r.phase==='won'
    const p=(home?r.players[0]:r.players.find(m=>m.id===r.self))||r.players[0]
    if(!p)return
    const fly=p.mode==='fly',s=-p.z,w=r.wonTime||0
    let rescue=r.alarm&&(p.mode==='hang'||s>=173)
    const portrait=aspect<1
    const reset=initial||r.round!==previous?.round||previous?.phase==='lobby'&&!home
    for(let i=0;i<2;i++){
      let q=r.players.find(m=>m.slot===i)
      if(!q&&(r.alarm||won))q=r.party?.find(m=>m.slot===i)
      const root=actors[i].root
      actors[i].update(q,r,t,dt,{wave:home&&i===1&&t%7<2.4})
      if(!q||!root.visible)continue
      if(q.mode==='walk'&&q.move>.45&&q.jump===0){
        walk[i]+=dt*q.move
        if(walk[i]>1.17){
          walk[i]=0
          motes.burst(root.position,6,1.31,[0xffd999,0xffedcd],.46)
        }
      }
      if((q.fx||0)>.1&&!previous?.players.find(a=>a.slot===i)?.fx){
        motes.burst(root.position.clone().add(V(0,.6,0)),41,6,[0xffc230,0xfff5c9,0xff9423])
      }
    }
    const leader=actors[p.slot].root.position
    let fov=54
    if(home){
      if(portrait){
        eye.set(1,8,10.9)
        aim.set(.74,4.67,-6)
        fov=62
      }else{
        eye.set(1.1,8.21,9.72)
        aim.set(1.16-4.39*Math.min(aspect,2.3),7.43,-9)
        fov=51
      }
      big.move(t*.71,portrait?.5:.87+.54*Math.cos(t*.28),portrait?12.29:12.83+.55*Math.sin(t*.7),-17.6,portrait?Math.min(1.05,aspect*1.32):Math.min(1.22,aspect*.72),.23,-.11,-.22)
    }else if(won){
      let k=smooth(w/3.77)
      const back=portrait?10.8:8.8
      eye.set((1-k)*-4.8,21.62+(1-k)*2.29,-235+back)
      aim.set(.21*(1-k),22.41,-236.5)
      fov=portrait?58:49
      const whaleScale=portrait?Math.min(1.04,aspect*1.19):Math.min(1.31,aspect*.87)
      big.move(r.at*.74,.41+24*(1-k),27.55+Math.sin(r.at*.7)*.37+Math.sin(k*PI)*5.54,-249-(1-k)*18,whaleScale,.24,-.076,-.275)
    }else{
      const distance=orbit.distance*(portrait?1.16:1),yaw=fly?0:orbit.yaw
      const altitude=fly?4.3:distance*Math.sin(orbit.pitch)
      const flat=fly?portrait?12.5:10.85:distance*Math.cos(orbit.pitch)
      let baseY=leader.y
      if(!fly&&!rescue)baseY=ground(leader.x,-leader.z)+Math.max(0,leader.y-ground(leader.x,-leader.z))*.35
      eye.set(leader.x+flat*Math.sin(yaw),baseY+altitude,leader.z+flat*Math.cos(yaw))
      const ahead=fly?5:2.55
      aim.set(leader.x-ahead*Math.sin(yaw),baseY+(fly?1.82:1.66),leader.z-ahead*Math.cos(yaw))
      if(!fly&&!rescue){
        const u=-eye.z
        if((u<31||u>124)&&u<245)eye.y=Math.max(eye.y,ground(eye.x,u)+1.08)
      }
      if(rescue){
        const side=r.alarm.side
        eye.set(side*(portrait?16.9:11.82),10.52,-175.48)
        aim.set(side*1.56,6.61,-181.32)
        fov=portrait?61:57
      }else fov=fly?(p.boost?67:62):portrait?61:54
      if(s<128){
        let k=smooth((s-14)/27)
        const x=mix(7.73+Math.sin(t*.24)*10.7,24-45*smooth((s-40)/55),k)
        const y=mix(14.21+Math.sin(t)*1.06,15.2+3.14*Math.cos(s*.071),k)
        const z=mix(-37-s*.26,-s-28+24*smooth((s-63)/62),k)
        big.move(t*.76,x,y,z,mix(1.43,1.538,k),mix(.28,.71,k),mix(-.16,.04,k),mix(-.33,-.44,k))
      }else{
        big.move(t*.76,-39+65*Math.sin(t*.092),28+4*Math.sin(t*.56),-268,1.76,-.34,.03,-.26)
      }
    }
    if(r.discoveries){
      let age=r.at-r.flock
      if(won){
        let k=smooth(w/3)
        little.move(t*1.43,-4.58-(1-k)*7,24.76+Math.sin(t)*.69,-246,portrait?.29:.39,PI-.7,.1)
      }else{
        let angle=age*.64
        const k=smooth(age/5)
        little.move(t*1.46,mix(-24,leader.x+5.95*Math.sin(angle),k),mix(12.86,leader.y+4.23,k)+Math.sin(t*2)*.51,mix(-150,leader.z-6.79-1.59*Math.cos(angle),k),.325*smooth(age),Math.PI+angle*.67,.011)
      }
    }else little.move(0,0,0,0,0)
    const lag=reset||home?1:1-Math.exp(-dt*(won?4.23:rescue?4.8:fly?13:14))
    cam.position.lerp(eye,lag)
    target.lerp(aim,lag)
    cam.fov=mix(cam.fov,fov,lag);cam.aspect=aspect;cam.updateProjectionMatrix()
    if(r.alarm){
      let shock=(1-smooth(r.alarm.time/1.2))*.174+r.alarm.pulse*.088
      cam.position.y+=shock*Math.sin(t*44)
      cam.position.x+=shock*Math.cos(t*37)
    }
    cam.lookAt(target)
    cam.updateMatrixWorld()
    world(cam,t,s,leader.y,!!r.alarm,home,dt)
    birds(t);items(cam,p,r,t,dt,actors)
    if(!reset&&previous){
      if(r.five<.8&&r.five>0&&previous.five>=.8){
        const high=actors[0].root.position.clone().lerp(actors[1].root.position,.5)
        motes.burst(high.add(V(0,1.58,0)),67,4.15,[0xffbb26,0x5affd8,0xfff9b6],1.33)
      }
      if(r.twin!==previous.twin&&fly)motes.burst(leader.clone().add(V(0,1,0)),65,8,[0x6ffff8,0xffc653],1.54)
      if(r.alarm&&!previous.alarm)motes.burst(V(1.47*r.alarm.side,8,-184),88,8,[0xbb7446,0xf7ba6a,0xffffff])
      if(r.discoveries>previous.discoveries)motes.burst(V(-20.7,13.4,-147),85,6,[0x71fffb,0xffffff,0xffc048],2)
      if(r.rescues>previous.rescues)motes.burst(V(0,8,-183),74,7,[0xffb941,0xfff2c6],1.66)
      if(won&&previous.phase!=='won')motes.burst(V(0,21,-235),107,9,[0xffad1a,0xff8255,0xfffcbb,0x8ef6ef],2.81)
    }
    motes.draw(dt)
    previous=r;initial=false
  }
  return {scene,cam,frame,actors}
}

