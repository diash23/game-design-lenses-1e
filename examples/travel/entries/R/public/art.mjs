import * as T from '/vendor/three.module.js';
export {T};
export const TAU=Math.PI*2, V=(...xyz)=>new T.Vector3(...xyz);
export function rng(seed=1){
  return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
}
export function group(root,x=0,y=0,z=0){
  const g=new T.Group();root?.add(g);g.position.set(x,y,z);return g;
}
const forms=new Map(),paints=new Map();
const baked=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
const solid=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
function shape(key,make){
  if(!forms.has(key)) forms.set(key,make());
  return forms.get(key);
}
export function paint(color,flat=false){
  if(color?.isMaterial)return color;
  if(color?.isColor)return new T.MeshLambertMaterial({color});
  const key=color+'|'+flat;
  if(!paints.has(key))paints.set(key,flat?new T.MeshBasicMaterial({color,side:T.DoubleSide}):new T.MeshLambertMaterial({color,side:T.DoubleSide}));
  return paints.get(key);
}
export function mesh(g,geo,c,x=0,y=0,z=0,w=1,h=1,l=1){
  let m=new T.Mesh(geo,paint(c));m.position.set(x,y,z);m.scale.set(w,h,l);g?.add(m);return m;
}
export function box(g,c,x,y,z,w,h,l){
  return mesh(g,shape('b',()=>new T.BoxGeometry()),c,x,y,z,w,h,l);
}
export function blob(g,c,x,y,z,w,h=w,l=w,n=10){
  return mesh(g,shape('s'+n,()=>new T.SphereGeometry(1,n,Math.max(5,Math.floor(n*.67)))),c,x,y,z,w,h,l);
}
export function rock(g,c,x,y,z,w,h=w,l=w,n=0){
  return mesh(g,shape('r'+n,()=>new T.DodecahedronGeometry(1,n)),c,x,y,z,w,h,l);
}
export function tube(g,c,x,y,z,top,base,h,n=10){
  const ratio=top/base;
  return mesh(g,shape('c'+ratio+'_'+n,()=>new T.CylinderGeometry(ratio,1,1,n)),c,x,y,z,base,h,base);
}
export function hoop(g,c,x,y,z,r,thick,n=32){
  return mesh(g,shape('o'+(thick/r)+'_'+n,()=>new T.TorusGeometry(1,thick/r,6,n)),c,x,y,z,r,r,r);
}
const up=V(0,1,0);
export function rod(g,c,a,b,r=.05,tip=r,n=7){
  const dir=V(...b).sub(V(...a)),mid=V(...a).lerp(V(...b),.5);
  let m=tube(g,c,...mid.toArray(),tip,r,dir.length(),n);
  m.quaternion.setFromUnitVectors(up,dir.normalize());return m;
}
export function stringLine(g,c,pts,r,n=6){
  for(let j=1;j<pts.length;j++)rod(g,c,pts[j-1],pts[j],r,r,n);
}
export function triangles(g,c,pts){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));geo.computeVertexNormals();
  return mesh(g,geo,c);
}
// Consolidate rigid pieces of an object, leaving joints and moving cloth separate.
export function merge(root,unlit=false){
  root.updateWorldMatrix(true,true);
  const inverse=root.matrixWorld.clone().invert();
  const list=[],m4=new T.Matrix4(),m3=new T.Matrix3(),v=V(),c=new T.Color(),vc=new T.Color();
  let count=0;
  root.traverse(obj=>{if(obj.isMesh){list.push(obj);count+=obj.geometry.index?.count??obj.geometry.attributes.position.count}});
  if(!count)return root;
  const xyz=new Float32Array(count*3),norm=new Float32Array(count*3),colors=new Float32Array(count*3);
  let k=0;
  for(const obj of list){
    const {index,attributes:a}=obj.geometry;
    m4.multiplyMatrices(inverse,obj.matrixWorld);m3.getNormalMatrix(m4);
    const size=index?.count??a.position.count;
    for(let i=0;i<size;i++){
      const j=index?index.getX(i):i;
      v.fromBufferAttribute(a.position,j).applyMatrix4(m4).toArray(xyz,k);
      v.fromBufferAttribute(a.normal,j).applyNormalMatrix(m3).toArray(norm,k);
      c.copy(obj.material.color);if(a.color)c.multiply(vc.fromBufferAttribute(a.color,j));
      c.toArray(colors,k);k+=3;
    }
  }
  const geo=new T.BufferGeometry();
  for(const [key,buf] of [['position',xyz],['normal',norm],['color',colors]])geo.setAttribute(key,new T.BufferAttribute(buf,3));
  root.clear();mesh(root,geo,unlit?solid:baked);
  return root;
}
export function faceMesh(g,positions,colors,indices,smooth=true,unlit=false){
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  if(indices)geo.setIndex(indices);
  if(!smooth&&indices)geo=geo.toNonIndexed();
  geo.computeVertexNormals();
  return mesh(g,geo,unlit?solid:baked);
}
export function shadow(g,x,y,z,w,l,opacity=.26){
  const geo=shape('disk',()=>new T.CircleGeometry(1,18));
  const mat=new T.MeshBasicMaterial({color:0x263453,depthWrite:false,transparent:true,opacity,side:T.DoubleSide});
  const m=mesh(g,geo,mat,x,y,z,w,l,1);m.rotation.x=-Math.PI/2;return m;
}
export function line(g,c,opacity=1,count=20){
  const geo=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(count*3),3);
  geo.setAttribute('position',a);
  const l=new T.Line(geo,new T.LineBasicMaterial({color:c,transparent:true,opacity,depthWrite:false}));
  g.add(l);l.frustumCulled=false;
  l.draw=fn=>{for(let i=0;i<count;i++)a.setXYZ(i,...fn(i/(count-1),i));a.needsUpdate=true;};
  return l;
}
export const shade=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
export function glow(g,c,x,y,z,size,o=.7){
  const texture=shape('glow',()=>{
    const data=new Uint8Array(64*64*4);
    for(let i=0;i<4096;i++){
      let q=Math.max(0,1-Math.hypot(i%64-31.5,Math.floor(i/64)-31.5)/32);
      data.set([255,255,255,255*q*q],i*4);
    }
    const tex=new T.DataTexture(data,64,64);tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex;
  });
  const s=new T.Sprite(new T.SpriteMaterial({map:texture,color:c,transparent:true,opacity:o,depthWrite:false,blending:T.AdditiveBlending}));
  g.add(s);s.position.set(x,y,z);s.scale.set(size,size,1);return s;
}
export const milk=0xffedca, navy=0x203953, amber=0xffb448, coral=0xe45339, pine=0x187069, wood=0x995032, bark=0x543542, brass=0xe69839;
