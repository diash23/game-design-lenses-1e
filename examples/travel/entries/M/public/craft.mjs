import * as T from './vendor/three.module.js'
export {T}
export const PI=Math.PI, tau=PI*2
export const v=(x,y,z)=>new T.Vector3(x,y,z)
export function random(seed=1993){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
export function group(parent,x=0,y=0,z=0) {
  const obj=new T.Group()
  obj.position.set(x,y,z)
  parent?.add(obj)
  return obj
}
const paints=new Map(),shapes=new Map()
export function color(c){
  if(c.isMaterial)return c
  if(!paints.has(c)){
    const m=new T.MeshLambertMaterial({color:c,side:T.DoubleSide})
    m.shadowSide=T.FrontSide
    paints.set(c,m)
  }
  return paints.get(c)
}
export function luminous(c,a=1){
  return new T.MeshBasicMaterial({color:c,transparent:a<1,opacity:a,depthWrite:a>=1,side:T.DoubleSide})
}
function geo(name,create){
  if(!shapes.has(name))shapes.set(name,create())
  return shapes.get(name)
}
export function mesh(parent,g,c,x=0,y=0,z=0){
  const obj=new T.Mesh(g,color(c))
  obj.position.set(x,y,z)
  obj.castShadow=obj.receiveShadow=obj.material.isMeshLambertMaterial===true
  parent.add(obj)
  return obj
}
export function box(p,c,x,y,z,w,h,d){
  const o=mesh(p,geo('box',()=>new T.BoxGeometry()),c,x,y,z)
  o.scale.set(w,h,d)
  return o
}
export function oval(p,c,x,y,z,sx,sy,sz){
  const o=mesh(p,geo('oval',()=>new T.SphereGeometry(1,16,11)),c,x,y,z)
  o.scale.set(sx,sy,sz)
  return o
}
export function gem(p,c,x,y,z,sx,sy,sz,detail=0){
  const o=mesh(p,geo('gem'+detail,()=>new T.IcosahedronGeometry(1,detail)),c,x,y,z)
  o.scale.set(sx,sy,sz)
  return o
}
export function drum(p,c,x,y,z,top,base,h,n=10){
  const o=mesh(p,geo('drum'+n+'-'+(top/base).toFixed(3),()=>new T.CylinderGeometry(top/base,1,1,n)),c,x,y,z)
  o.scale.set(base,h,base)
  return o
}
export function hoop(p,c,x,y,z,r,t,n=24){
  const o=mesh(p,geo('hoop'+n+'-'+(t/r).toFixed(3),()=>new T.TorusGeometry(1,t/r,6,n)),c,x,y,z)
  o.scale.setScalar(r)
  return o
}
export function rod(p,c,a,b,r,top=r,n=7){
  const A=v(...a),B=v(...b),M=A.clone().lerp(B,.5)
  const o=drum(p,c,...M.toArray(),top,r,B.distanceTo(A),n)
  o.quaternion.setFromUnitVectors(v(0,1,0),B.sub(A).normalize())
  return o
}
export function line(p,c,pts,r=.02,n=5){
  const curve=new T.CatmullRomCurve3(pts.map(a=>v(...a)))
  return mesh(p,new T.TubeGeometry(curve,Math.max(5,pts.length*2),r,n,false),c)
}
export class Fabric {
  constructor(){this.xyz=[];this.rgb=[]}
  tri(c,...points){
    const tint=new T.Color(c)
    for(let a of points){
      this.xyz.push(...a)
      this.rgb.push(tint.r,tint.g,tint.b)
    }
  }
  quad(c,a,b,d,e){this.tri(c,a,b,d);this.tri(c,d,e,a)}
  build(parent,shine=false){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
    g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3))
    g.computeVertexNormals()
    const klass=shine?T.MeshBasicMaterial:T.MeshLambertMaterial
    return mesh(parent,g,new klass({vertexColors:true,side:T.DoubleSide}))
  }
}
// Collapse rigid pieces of the same toy into one vertex-coloured mesh.
export function weld(group){
  const xyz=[],rgb=[],norm=[],indices=[],tint=new T.Color(),pt=v()
  group.updateWorldMatrix(true,true)
  const inv=group.matrixWorld.clone().invert()
  group.traverse(o=>{
    if(!o.isMesh)return
    const {position,normal,color}=o.geometry.attributes
    const m=inv.clone().multiply(o.matrixWorld)
    const nm=new T.Matrix3().getNormalMatrix(m)
    const base=xyz.length/3
    for(let i=0;i<position.count;i++){
      pt.fromBufferAttribute(position,i).applyMatrix4(m)
      xyz.push(pt.x,pt.y,pt.z)
      pt.fromBufferAttribute(normal,i).applyNormalMatrix(nm)
      norm.push(pt.x,pt.y,pt.z)
      color?tint.fromBufferAttribute(color,i):tint.copy(o.material.color)
      rgb.push(tint.r,tint.g,tint.b)
    }
    if(o.geometry.index)for(const j of o.geometry.index.array)indices.push(base+j)
    else for(let j=0;j<position.count;j++)indices.push(base+j)
  })
  group.clear()
  const g=new T.BufferGeometry()
  for(const [key,arr] of Object.entries({position:xyz,normal:norm,color:rgb}))g.setAttribute(key,new T.Float32BufferAttribute(arr,3))
  g.setIndex(indices)
  mesh(group,g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  return group
}
// Repeated scenery uses one draw per underlying shape, with per-instance tint.
export function pack(parent,shadow=true){
  const bins=new Map(), batch=color(0xffffff)
  parent.updateWorldMatrix(true,true)
  const inverse=parent.matrixWorld.clone().invert()
  parent.traverse(o=>{
    if(!o.isMesh||!o.material.isMeshLambertMaterial||o.geometry.attributes.color)return
    if(!bins.has(o.geometry))bins.set(o.geometry,[])
    bins.get(o.geometry).push(o)
  })
  for(const [g,objects] of bins){
    if(objects.length<3)continue
    const instances=new T.InstancedMesh(g,batch,objects.length)
    instances.castShadow=shadow
    instances.receiveShadow=shadow
    objects.forEach((o,j)=>{
      instances.setMatrixAt(j,inverse.clone().multiply(o.matrixWorld))
      instances.setColorAt(j,o.material.color)
      o.removeFromParent()
    })
    instances.computeBoundingSphere()
    parent.add(instances)
  }
}
export const brass=0xffb539,cream=0xfff3cf,ink=0x183348,navy=0x233560,red=0xf14d35,teal=0x158985
const shade=luminous(0x1b434d,.28)
export function shadow(p,x,y,z,w,d){
  const o=mesh(p,geo('spot',()=>new T.CircleGeometry(1,18)),shade,x,y,z)
  o.rotation.x=-PI/2
  o.scale.set(w,d,1)
  return o
}
