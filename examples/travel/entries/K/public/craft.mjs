import * as T from '/vendor/three.module.js'
export {T}
export const PI=Math.PI,TAU=PI*2
export const V=(...a)=>new T.Vector3(...a)
export const tint=(c,q=1)=>new T.Color(c).multiplyScalar(q)
export function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function put(parent,o,x=0,y=0,z=0){
  o.position.set(x,y,z);if(parent)parent.add(o)
  return o
}
export function group(parent,...a){return put(parent,new T.Group(),...a)}
const mats=new Map()
export const paint=(col,basic=false)=>{
  if(col?.isMaterial)return col
  if(col?.isColor)col=col.getHex()
  const id=col+':'+basic
  if(!mats.has(id)){
    const type=basic?T.MeshBasicMaterial:T.MeshLambertMaterial
    mats.set(id,new type({color:col,side:T.DoubleSide}))
  }
  return mats.get(id)
}
const cube=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(1,0),
      ball=new T.SphereGeometry(1,12,8), pebble=new T.IcosahedronGeometry(1,0)
const rolls=new Map()
export function shape(parent,geo,col,x=0,y=0,z=0,w=1,h=1,d=1){
  const m=new T.Mesh(geo,paint(col))
  m.scale.set(w,h,d)
  m.receiveShadow=true
  return put(parent,m,x,y,z)
}
export const box=(g,c,...a)=>shape(g,cube,c,...a)
export const oval=(g,c,...a)=>shape(g,ball,c,...a)
export const rock=(g,c,...a)=>shape(g,stone,c,...a)
export const gem=(g,c,...a)=>shape(g,pebble,c,...a)
export function cyl(g,c,x,y,z,r,h,top=r,n=10){
  const k=Math.round(100*top/r)+':'+n
  if(!rolls.has(k))rolls.set(k,new T.CylinderGeometry(Math.round(100*top/r)/100,1,1,n))
  return shape(g,rolls.get(k),c,x,y,z,r,h,r)
}
export function ring(g,c,x,y,z,r,w,segments=36){
  return shape(g,new T.TorusGeometry(r,w,6,segments),c,x,y,z)
}
const up=V(0,1,0)
export function beam(g,c,a,b,r,tip=r,n=7){
  const vec=V(...b).sub(V(...a))
  const m=cyl(g,c,...V(...a).addScaledVector(vec,.5).toArray(),r,vec.length(),tip,n)
  m.quaternion.setFromUnitVectors(up,vec.normalize())
  return m
}
export function ribbon(g,c,pts,r){
  for(let i=1;i<pts.length;i++)beam(g,c,pts[i-1],pts[i],r,r,5)
}
export const solid=new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})
export const glow=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
export class Faces{
  pos=[];colors=[]
  vertex(p,c){
    this.pos.push(...p)
    if(!c.isColor)c=tint(c)
    this.colors.push(c.r,c.g,c.b)
  }
  tri(a,b,c,ca,cb=ca,cc=ca){
    this.vertex(a,ca);this.vertex(b,cb);this.vertex(c,cc)
  }
  quad(a,b,c,d,ca,cb=ca,cc=ca,cd=ca){
    this.tri(a,b,d,ca,cb,cd);this.tri(b,c,d,cb,cc,cd)
  }
  mesh(parent,cast=false,mat=solid){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(this.pos,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(this.colors,3))
    geometry.computeVertexNormals()
    let m=shape(parent,geometry,mat)
    m.castShadow=cast
    return m
  }
}
// 将不动的部件合成一块，关节、会转动的风帆等各自保留一块。
export function bake(root,cast=true,mat=solid){
  const f=new Faces(),v=V(),c=new T.Color()
  function add(node,from){
    node.updateMatrix()
    const m=new T.Matrix4().multiplyMatrices(from,node.matrix)
    if(node.isMesh){
      let geo=node.geometry,attr=geo.attributes
      const count=geo.index?geo.index.count:attr.position.count
      for(let i=0;i<count;i++){
        const j=geo.index?geo.index.getX(i):i
        v.fromBufferAttribute(attr.position,j).applyMatrix4(m)
        c.copy(node.material.color)
        if(attr.color)c.multiply(new T.Color().fromBufferAttribute(attr.color,j))
        f.pos.push(v.x,v.y,v.z);f.colors.push(c.r,c.g,c.b)
      }
    }
    for(const ch of node.children)add(ch,m)
  }
  const id=new T.Matrix4()
  for(const ch of root.children)add(ch,id)
  root.clear()
  return f.mesh(root,cast,mat)
}
let soft
export function gradient(){
  if(!soft){
    const size=64,data=new Uint8Array(size*size*4)
    for(let j=0;j<size;j++)for(let i=0;i<size;i++){
      let d=Math.hypot(i-31.5,j-31.5)/32
      data.set([255,255,255,Math.round(255*Math.pow(Math.max(0,1-d*d),2.6))],(j*size+i)*4)
    }
    soft=new T.DataTexture(data,size,size);soft.magFilter=T.LinearFilter;soft.needsUpdate=true
  }
  return soft
}
const plane=new T.PlaneGeometry(2,2)
const shade=new T.MeshBasicMaterial({map:gradient(),color:0x382855,transparent:true,depthWrite:false,opacity:.42})
export function shadow(g,x,y,z,rx,rz=rx,mat=shade){
  const mesh=shape(g,plane,mat,x,y,z,rx,rz,1)
  mesh.rotation.x=-PI/2;mesh.receiveShadow=false
  return mesh
}
export function gleam(g,x,y,z,color,size,alpha=.65){
  const m=new T.SpriteMaterial({map:gradient(),color,transparent:true,opacity:alpha,depthWrite:false,blending:T.AdditiveBlending})
  const spr=put(g,new T.Sprite(m),x,y,z)
  spr.scale.setScalar(size)
  return spr
}
export function line(parent,col,count=12,opacity=.8){
  const geo=new T.BufferGeometry()
  const pos=new T.BufferAttribute(new Float32Array(count*3),3)
  pos.setUsage(T.DynamicDrawUsage)
  geo.setAttribute('position',pos)
  const obj=put(parent,new T.Line(geo,new T.LineBasicMaterial({color:col,transparent:true,opacity,depthWrite:false})))
  obj.frustumCulled=false
  obj.trace=fn=>{
    for(let i=0;i<count;i++){
      const q=fn(i/(count-1))
      pos.setXYZ(i,q.x,q.y,q.z)
    }
    pos.needsUpdate=true
  }
  return obj
}

