import {T,PI,tau,v,group,mesh,gem,rod,drum,box,oval,pack,random,Fabric,luminous,cream,teal,ink,red,brass,weld} from './craft.mjs'
import {whale} from './travelers.mjs'
import {clamp,smooth} from './atlas.mjs'
const sunDir=v(.49,.266,-1).normalize()
const sphereVert=`
  varying vec3 wp;
  void main(){
    vec4 a=modelMatrix*vec4(position,1.);
    wp=a.xyz;
    gl_Position=projectionMatrix*viewMatrix*a;
  }`
const atmosphere=`
  varying vec3 wp;
  uniform vec3 sunDir;
  uniform float warmth;
  void main(){
    vec3 dir=normalize(wp-cameraPosition);
    float y=clamp(dir.y,0.,1.);
    vec3 base=mix(vec3(.91,.89,.69),vec3(.18,.704,.973),smoothstep(-.022,.248,y));
    base=mix(base,vec3(.024,.273,.73),smoothstep(.13,.68,y));
    base=mix(base,vec3(1.,.50,.28),warmth*(1.-smoothstep(.0,.42,y))*.7);
    float d=distance(dir,sunDir);
    base+=vec3(1.,.58,.23)*(.29*exp(-3.4*d)+.7*exp(-10.*d));
    base=mix(base,vec3(1.,.987,.777),1.-smoothstep(.062,.064,d));
    gl_FragColor=vec4(base,1.);
    #include <colorspace_fragment>
  }`
const waves=`
  varying vec3 wp;
  uniform vec3 sunDir;
  uniform float seconds, warmth;
  float ellipse(vec2 p,float s,vec2 r){return length((p-vec2(0.,s))/r);}
  void main(){
    vec2 p=vec2(wp.x,-wp.z);
    vec3 dir=normalize(wp-cameraPosition);
    float dist=length(wp-cameraPosition);
    float shore=min(min(ellipse(p,3.,vec2(12.,13.)),ellipse(p,45.,vec2(16.,17.))),
      min(ellipse(p,89.,vec2(10.,10.)),ellipse(p,162.,vec2(15.,18.))));
    shore=max(shore,1.96-ellipse(p,45.,vec2(4.,5.5)));
    float t=seconds*.84;
    float w=sin(.72*p.x+.37*p.y+t)+sin(.67*p.y-.16*p.x+t)+sin(1.83*p.x-1.11*p.y-.8*t);
    float streak=sin(3.1*p.y+2.21*w+t)*.53+sin(p.x*1.9+.62*w-.73*t)*.37+.21*sin(10.7*p.y+2.*w+t);
    vec3 base=mix(vec3(.008,.231,.417),vec3(.024,.639,.637),1.-smoothstep(.92,1.86,shore+w*.043));
    base=mix(base,vec3(.146,.87,.702),1.-smoothstep(.62,1.18,shore+.043*w));
    base+=.028*w+smoothstep(.84,1.1,streak)*vec3(.39,.54,.49);
    float fleck=smoothstep(.975,1.063,streak);
    float glint=pow(max(0.,dot(normalize(dir.xz+vec2(.039*w,.0)),normalize(sunDir.xz))),36.);
    base+=vec3(1.,.823,.435)*(glint*(.087+.81*smoothstep(.262,.94,streak))+fleck);
    float foam=abs(shore-.918-.031*w-.017*sin(2.*t+4.*w));
    base=mix(base,vec3(.857,.98,.89),.69*(1.-smoothstep(.005,.028,foam)));
    vec3 haze=mix(vec3(.75,.889,.844),vec3(.964,.759,.565),warmth);
    base=mix(base,haze,smoothstep(30.,163.,dist));
    gl_FragColor=vec4(base,1.);
    #include <colorspace_fragment>
  }`
function skyAndSea(scene){
  const common={sunDir:{value:sunDir},seconds:{value:0},warmth:{value:0}}
  const dome=mesh(scene,new T.SphereGeometry(220,32,20),new T.ShaderMaterial({uniforms:common,vertexShader:sphereVert,fragmentShader:atmosphere,side:T.BackSide,depthWrite:false}))
  dome.renderOrder=-10
  const wavePlane=mesh(scene,new T.PlaneGeometry(480,480),new T.ShaderMaterial({uniforms:common,vertexShader:sphereVert,fragmentShader:waves,side:T.DoubleSide}))
  wavePlane.rotation.x=-PI/2
  return (t,camera)=>{
    common.seconds.value=t
    common.warmth.value=smooth((-camera.position.z-100)/56)
    dome.position.copy(camera.position)
    wavePlane.position.z=camera.position.z
  }
}
function offshore(scene,rnd){
  const stack=group(scene)
  const pillars=[[22,18,8,5],[-18,22,6,4],[32,32,17,7],[-28,54,14,8],[16,69,12,5],[-23,85,17,5],
    [23,97,10,6],[-23,124,14,6],[28,133,19,7],[17,146,7,4],[-29,166,15,6],[29,181,10,6],[-20,-16,8,6]]
  for(let i=0;i<58;i++){
    const side=i%2?1:-1,r=6+rnd()*17
    pillars.push([side*(44+rnd()*59),rnd()*300-59,r*(.6+rnd()*1.7),r])
  }
  for(let i=0;i<14;i++)pillars.push([(rnd()-.5)*110,i%2?-45-rnd()*60:208+rnd()*60,rnd()*21+8,7+rnd()*11])
  for(const [x,s,h,r] of pillars){
    const tint=[0x466880,0x527386,0x41677a,0x577788][Math.floor(rnd()*4)]
    const cap=0x83ba60
    const o=group(stack,x,-.61,-s)
    drum(o,tint,0,h/2,0,r*.67,r,h,8).rotation.y=rnd()
    drum(o,cap,0,h+.1,0,r*.57,r*.69,.8,9)
    const close=Math.abs(x)<42
    gem(o,0x83af56,0,h+.46,0,r*.56,1.3,r*.56,close?1:0)
    const faces=close?5:3
    for(let j=0;j<faces;j++){
      const b=tau*j/faces,dy=(.36+rnd()*.56)*h
      drum(o,tint,.685*r*Math.sin(b),dy/2,.685*r*Math.cos(b),r*.28,r*.45,dy,6)
      gem(o,0x668581,.69*r*Math.sin(b),dy,.69*r*Math.cos(b),r*.31,r*.15,r*.31)
    }
    for(let j=0;j<3;j++){
      const m=.16*r*(.67+rnd()*.71)
      gem(o,teal,(j-1)*r*.257,h+m+.35,rnd()*r*.29,m,m*2,m)
    }
  }
  pack(stack,false)
  stack.traverse(o=>o.castShadow=o.receiveShadow=false)
}
function clouds(scene,rnd){
  const groupCloud=group(scene)
  for(let i=0;i<47;i++){
    const sign=i%2?1:-1
    const cloud=group(groupCloud,(rnd()*167-83),10+rnd()*25,-rnd()*260+40)
    if(Math.abs(cloud.position.x)<30)cloud.position.x+=sign*56
    if(i%6===0){cloud.position.z=i%4?-211:66;cloud.position.x=rnd()*125-62}
    const u=.61+rnd()*1.4
    for(let j=-2;j<=2;j++){
      const h=(5-Math.abs(j)*1.36)*u*(.74+rnd()*.63)
      gem(cloud,0xfff9ed,j*u*3,h*.33,0,u*4.53,h,3*u,Math.abs(j)===2?0:1)
    }
    gem(cloud,0xfff2e4,0,.04,.28,u*13,u*1.46,u*4.73,1)
  }
  pack(groupCloud,false)
  groupCloud.traverse(m=>m.castShadow=m.receiveShadow=false)
  return groupCloud
}
function gull(scene){
  const p=group(scene)
  gem(p,cream,0,0,0,.35,.132,.125,1)
  gem(p,brass,.312,0,0,.135,.061,.06)
  const wings=[]
  for(let k of [-1,1]){
    const wing=group(p),f=new Fabric()
    f.quad(cream,[-.22,0,.05*k],[.19,0,.05*k],[.032,.17,.46*k],[-.2,.13,.47*k])
    f.tri(ink,[.032,.17,.46*k],[-.34,.04,.833*k],[-.2,.13,.47*k])
    f.build(wing)
    wings.push(wing)
  }
  p.traverse(m=>m.receiveShadow=m.castShadow=false)
  return {p,wings}
}
function schooner(scene,x,s,d){
  const p=group(scene,x,0,-s)
  p.rotation.y=d
  gem(p,ink,0,.48,0,3.07,.9,1.27,1)
  gem(p,red,.16,.39,0,3.1,.52,1.26,1)
  box(p,cream,0,1.068,0,4.3,.22,1.44)
  rod(p,0xa86b41,[.41,1,0],[.41,6,0],.08)
  const f=new Fabric()
  f.tri(cream,[.34,5.86,0],[.34,1.63,0],[-2.64,1.76,.15])
  f.tri(0xffb543,[.56,5.48,0],[2.43,1.566,0],[.56,1.6,0])
  f.tri(red,[.41,6,0],[.41,5.6,0],[-.91,5.71,.15])
  f.build(p)
  weld(p)
  return p
}
export function horizon(scene){
  const rnd=random(491),sky=skyAndSea(scene)
  offshore(scene,rnd)
  const cumulus=clouds(scene,rnd)
  const postman=whale(scene),birds=Array.from({length:10},()=>gull(scene))
  const boats=[schooner(scene,-14,12,-.44),schooner(scene,15,56,.41),schooner(scene,15,120,-.3),schooner(scene,-18,151,.76)]
  const sun=new T.DirectionalLight(0xffeed0,2.18)
  const hemi=new T.HemisphereLight(0xfff7eb,0xbad6f5,1.94)
  scene.add(sun,sun.target,hemi)
  sun.castShadow=true
  Object.assign(sun.shadow.camera,{left:-16,right:16,bottom:-16,top:16,near:1,far:85})
  sun.shadow.camera.updateProjectionMatrix()
  sun.shadow.mapSize.set(1024,1024)
  sun.shadow.bias=-.00034
  sun.shadow.normalBias=.026
  scene.fog=new T.FogExp2(0xb8e2e5,.014)
  return function(t,camera,target,mode,state){
    sky(t,camera)
    sun.position.copy(target).add(v(-14,25,10))
    sun.target.position.copy(target)
    cumulus.position.x=Math.sin(t*.038)*6
    boats.forEach((q,i)=>{
      q.position.y=.17*Math.sin(t*1.7+i)
      q.rotation.x=.08*Math.sin(t*1.33+i)
      q.rotation.z=.045*Math.sin(t+i)
    })
    const w=postman.root
    const end=mode==='end',lobby=mode==='home'
    const s=-target.z
    const portrait=camera.aspect<.88
    const scale=lobby?(portrait?1.04:Math.min(1.72,1.065*camera.aspect)):end?(portrait?.76:1.24):2.3
    if(lobby){
      w.position.set((portrait?-.75:.36)+1.05*Math.sin(t*.185),(portrait?9.78:10.17)+.348*Math.sin(t*.86),-20.5)
      w.rotation.y=.17
    }else if(end){
      w.position.set((portrait?3.48:8.92)+Math.sin(t*.35),12.13+.46*Math.cos(t*.75),-187)
      w.rotation.y=PI-.33
    }else if(state.stage==='sail'){
      const a=state.flight
      w.position.set(-13+27*smooth((a-.12)/.79),18.9+7*Math.sin(a*PI),target.z-21+4*Math.sin(t*.76))
      w.rotation.y=.15
    }else{
      const a=t*.125+.6
      const z=Math.min(194,s+42+6*Math.sin(a*.63))
      w.position.set(15.4*Math.sin(a),target.y+8.44+1.25*Math.cos(t*.82),-z)
      w.rotation.y=Math.atan2(1.02*Math.sin(a),Math.cos(a))
    }
    w.scale.setScalar(scale)
    w.rotation.z=.083*Math.sin(t*.9)
    postman.swim(t)
    birds.forEach(({p,wings},j)=>{
      const a=t*(.32+(j%3)*.055)+j*2.18,b=6+j
      p.position.set(Math.sin(a)*b,6.2+j*.79+Math.sin(a*1.45)*1.5,-15-j*14.7+Math.cos(a)*b)
      p.rotation.y=a
      wings[0].rotation.x=.41*Math.cos(t*5+j)
      wings[1].rotation.x=-wings[0].rotation.x
    })
  }
}
