// s 是沿山脊向前的距离。世界坐标里 z = -s。
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export const mix=(a,b,t)=>a+(b-a)*t
export const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
export const pads=[[-7,20],[7,20]], horn=[-21,147], end=[0,235]
export const hoops=[[-4,45],[4,59],[8,73],[0,87],[-7,101],[2,115]]
export const near=(p,[x,s],r)=>Math.hypot(p.x-x,p.z+s)<r
export const pad=p=>pads.findIndex(c=>near(p,c,2.45))
export const atAnchor=p=>-p.z>=174&&-p.z<=181.5
export const atEnd=p=>near(p,end,3.45)
export const atHorn=p=>near(p,horn,2.9)
export const flight=s=>smooth((s-30)/98)
export function glide(s){
  let t=clamp((s-30)/98,0,1)
  return mix(10,5,flight(s))+Math.sin(t*Math.PI)*8+Math.sin(t*Math.PI*2)*1.5
}
const bell=(u,exponent=2)=>Math.exp(-(Math.abs(u)**exponent))
export function bounds(s){
  if(s<=32){
    let w=5.6+8.5*Math.sin(Math.PI*Math.pow(clamp((s+9)/41,0,1),.83))+.72*Math.sin(.58*s)
    return [-w,w]
  }
  if(s<120)return [-12,12]
  if(s<170){
    const w=2.65+12.2*Math.pow(Math.max(0,Math.sin((s-120)/50*Math.PI)),.8)
    return [-w-10.7*bell((s-147)/7), w+3*bell((s-141)/6)]
  }
  if(s<=205)return [-2.55,2.55]
  const t=clamp((s-205)/40,0,1)
  let w=2.65+8.9*Math.sin(t*Math.PI)+3.3*bell((s-237)/6)
  let m=trail(s)
  return [m-w,m+w]
}
export function trail(s){
  if(s<33)return 0
  if(s<170)return 3.4*Math.sin((s-128)/42*2*Math.PI)*Math.sin((s-128)/42*Math.PI)
  if(s<=205)return 0
  let t=clamp((s-205)/29,0,1)
  return 5.8*Math.sin(t*Math.PI*2)*Math.sin(t*Math.PI)
}
export function ground(x,s){
  if(s<=32){
    return 5+5*smooth((s-1)/28)+(.65*Math.sin(x*.37+s*.12)+.4*Math.cos(x*.54-s*.3))*Math.min(1,(x/10)**2)*(1-smooth((s-21)/7))
  }
  if(s<120)return glide(s)
  if(s<170){
    const a=smooth((s-128)/42)
    return 5+6*a+Math.sin(a*Math.PI)*(.42*Math.sin(.48*x+s*.13)+.36*Math.sin(s*.52)+3.8*smooth((-x-6)/14)+1.8*smooth((x-4)/9))
  }
  if(s<=205)return 11-3.5*Math.sin((s-170)/35*Math.PI)
  return 11+9*smooth((s-205)/28)+Math.sin(s*.4+x*.55)*.48*Math.sin(Math.PI*smooth((s-205)/28))
}
// 各处大型景物的占地，与画面共用
export const props=[
  ['camp',-7.6,-.6,2.55],['camp',8.4,3.5,2.4],
  ['mill',-11.82,11.3,2.15],['pine',11,12,1.1],
  ['pine',-10.4,6,.85],['pine',10.9,8,.78],
  ['rock',-9.3,24,1.05],['rock',9.65,22.5,.93],
  ['pine',-8,136,.98],['pine',8.7,133,1],
  ['pine',-10,139,1.14],['rock',-15,142.4,1.65],
  ['rock',-16.2,151.4,1.8],['tree',-21.3,150.3,1.27],
  ['tree',12.3,147,1.5],['tree',9.25,152,1.24],
  ['rock',5.3,144,1.8],['rock',5.25,147,1.65],
  ['pine',-7.6,158,1],['pine',6.4,160.2,.8],
  ['pine',9.2,214,.9],['tree',-3.3,215,1.2],
  ['rock',-7.8,219,1.5],['tree',4.7,227,1.22],
  ['tree',-11.8,227.5,1.15],['pine',8,231,1],
  ['rock',-7.2,236.5,1.35]
]
export const inputs=['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyE','KeyQ','Space','ShiftLeft','ShiftRight']

