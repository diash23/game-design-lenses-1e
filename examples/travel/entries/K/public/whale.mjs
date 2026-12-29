import {PI,TAU,group,oval,gem,beam,ring,ribbon,gleam,bake,Faces,tint,rng,V,line,cyl} from './craft.mjs'
import {mix,smooth} from './land.mjs'
const ivory=0xffedc9,blue=0x133253,red=0xe54032,gold=0xffbe44
// 身体由横向截面放样，颌线下方是纵向鲸须纹。
const ribs=[
  [-6.5,.08,.16,-.02],[-6.29,.78,.8,.04],[-5.72,1.62,1.5,.08],
  [-4.6,2.17,1.966,.14],[-3.1,2.44,2.183,.24],[-1.5,2.38,2.188,.32],
  [.2,2.13,1.976,.31],[1.8,1.64,1.606,.35],[3.3,1.12,1.171,.41],
  [4.7,.75,.826,.53],[5.96,.56,.661,.6],[6.65,.43,.51,.64]
]
function skin(section,a,raise=0){
  const [x,h,w,y]=section
  return [x,y+Math.sin(a)*(h+raise),Math.cos(a)*(w+raise)]
}
function flipper(g,rows,main){
  const f=new Faces()
  function make([x,y,z,w],v,h){return [x+v*w,y+h,z]}
  for(let i=0;i<rows.length-1;i++){
    const a=rows[i],b=rows[i+1]
    for(const sign of [-1,1]){
      let c=sign<0?ivory:main
      f.quad(make(a,-1,0),make(a,0,.26*sign*a[3]),make(b,0,.26*sign*b[3]),make(b,-1,0),sign<0?ivory:0x86e5d1,c,c,ivory)
      f.quad(make(a,0,.26*sign*a[3]),make(a,1,0),make(b,1,0),make(b,0,.26*sign*b[3]),c,c,sign<0?ivory:0x179aab,c)
    }
  }
  f.mesh(g)
}
export function whale(scene,small=false){
  const root=group(scene),body=group(root)
  const main=small?0x018f9c:0x21588d,back=small?0x26599e:0x183d75
  const rand=rng(118),f=new Faces(),steps=40,inc=TAU/steps
  function dye(a){
    const c=Math.sin(a)
    if(c<-.28)return tint(ivory).lerp(tint(0xfffcdf),-c)
    return tint(0x4edaca).lerp(tint(main),smooth((c+.28)*1.48)).lerp(tint(back),smooth(c))
  }
  for(let j=0;j<ribs.length-1;j++)for(let i=0;i<steps;i++){
    let r=ribs[j],n=ribs[j+1],a=i*inc,b=(i+1)*inc
    let color=dye((a+b)/2)
    f.quad(skin(r,a),skin(n,a),skin(n,b),skin(r,b),color)
  }
  f.mesh(body)
  oval(body,main,-6.48,0,0,.07,.125,.168)
  for(let i=0;i<9;i++)ribbon(body,0xe5ac82,ribs.slice(1,9).map(r=>skin(r,-.52-i*.258,.009)),.021)
  const fins=[],trails=[]
  for(let sign of [-1,1]){
    let mouth=ribs.slice(0,5).map(r=>skin(r,sign>0?-.314:PI+.314,.035))
    mouth[4][1]+=.111
    ribbon(body,blue,mouth,.046)
    let eye=group(body,-4.73,.248,sign*1.967)
    eye.rotation.y=-sign*.37
    oval(eye,0x133049,0,0,0,.242,.231,.105)
    oval(eye,0xffefcf,-.076,.071,.094*sign,.074,.073,.023)
    oval(eye,0x83e8e0,.075,-.104,.09*sign,.069,.037,.023)
    oval(eye,0xffb577,.54,-.153,-sign*.04,.237,.088,.048)
    for(let j=2;j<10;j++){
      let a=.16+rand()*.73
      for(let k=0;k<4;k++){
        let pt=skin(ribs[j],sign>0?a:PI-a,.042)
        let size=.04+rand()*.097
        gem(body,k===0?gold:0x89eee3,...pt,size*1.6,size,size*.91)
        a+=.165
      }
    }
    for(let j=3;j<9;j+=2){
      const pts=ribs.slice(j,j+3).map((r,i)=>skin(r,sign>0?(.15+i*.19):PI-(.15+i*.19),.045))
      ribbon(body,0xffcf7a,pts,.027)
      gem(body,gold,...pts[0],.127,.205,.126)
      gem(body,ivory,...pts[1],.076,.076,.076)
    }
    const wing=group(root,-.66,-.62,1.64*sign)
    flipper(wing,[[0,0,0,.935],[.39,-.41,1.47*sign,1.08],[1.26,-.49,2.94*sign,.859],[2.01,-.3,4.16*sign,.49],[2.57,-.07,4.88*sign,.035]],main)
    bake(wing)
    fins.push({wing,sign})
    const stream=line(scene,small?0xffffce:0xa5fff4,32,.81)
    trails.push({stream,sign})
  }
  // 红织带和铜铃
  const collar=ribs[5]
  let loop=[]
  for(let i=0;i<=steps;i++)loop.push(skin(collar,inc*i,.104))
  ribbon(body,red,loop,.139)
  for(let k of [-1,1])ribbon(body,gold,loop.map(([x,y,z])=>[x+.104*k,y,z]),.035)
  ring(body,gold,-1.5,-2.325,0,.17,.071,12)
  cyl(body,gold,-1.5,-2.72,0,.342,.547,.141,12)
  oval(body,blue,-1.5,-3.06,0,.128,.133,.134)
  if(!small){
    const dorsal=new Faces()
    dorsal.tri([.15,2.24,0],[2.88,3.4,0],[2.23,1.61,.43],main,0x89eee3,main)
    dorsal.tri([.15,2.24,0],[2.88,3.4,0],[2.23,1.61,-.43],main,0x89eee3,main)
    dorsal.tri([2.23,1.61,.43],[2.88,3.4,0],[2.23,1.61,-.43],main)
    dorsal.mesh(body)
  }
  bake(body,false)
  const tail=group(root,5.49,.58,0)
  oval(tail,main,1.1,.108,0,1.49,.529,.513)
  for(let j of [-1,1])flipper(tail,[[2,.15,0,.69],[2.31,.32,j*1.14,1.28],[2.99,.36,j*2.29,.981],[3.91,.54,j*3.385,.091]],main)
  bake(tail,false)
  const glitter=group(root)
  for(let i=0;i<39;i++){
    let x=rand()*14-5,y=rand()*7-3,z=rand()*7-3.5
    let size=rand()*.061+.023
    gem(glitter,i%2?0xffecae:0xeaffff,x,y,z,size,size*2.06,size)
  }
  bake(glitter,false)
  const halo=gleam(root,-1.52,-2.75,0,0xffad31,2.39,.54)
  function move(t,x,y,z,scale,yaw=0,tilt=0,roll=0){
    root.visible=scale>.003
    root.position.set(x,y,z);root.scale.setScalar(scale)
    root.rotation.set(roll+.1*Math.cos(t),yaw,tilt+.085*Math.sin(t),'YXZ')
    tail.rotation.z=.23*Math.sin(t*1.66)
    glitter.position.y=.78*Math.cos(t*.81);glitter.position.x=1.16*Math.sin(t)
    halo.material.opacity=.46+.16*Math.sin(3*t)
    for(const {wing,sign} of fins)wing.rotation.x=sign*(.23+.38*Math.sin(t+.74))
    root.updateMatrixWorld(true)
    for(const {stream,sign} of trails){
      stream.visible=root.visible
      if(!stream.visible)continue
      stream.trace(u=>root.localToWorld(V(5.05+u*9,.5+u*Math.sin(t*2.61-u*7)*1.24,(.426+u*2.61)*sign+u*Math.sin(t*3-u*6))))
    }
  }
  return {root,move}
}

