// Coordinates on the trail use northing s. In the Three.js world z = -s.
export const islands = [
  [[-8,3],[-6,7],[-2,9],[3,10.6],[8,9.5],[12,8],[14,5],[15,3]],
  [[31,3],[33,7],[37,10],[41,14],[45,15],[49,14],[53,10],[57,8],[60,3]],
  [[82,3],[85,6],[89,8],[93,6],[96,3.8]],
  [[148,8],[151,10],[157,12],[164,12.5],[170,11],[175,6],[177,3]]
]
export const pads = [[-4.5,10],[4.5,10]]
export const grotto = [-11,45], blossom = [6.48,45], post = [0,164]
export const hoops = [[107,-3.3],[119,3.3],[131,0],[143,-3.2]]
export const bridges = [[15,31,2.25],[60,82,1.95]]
export const blocks = [ // scenery with a solid base
  [-7,4,2.05],[7,5.2,1.15],[9,44,1.25],[-5.7,52,1.15],
  [4.7,89,1.25],[-6,168,2.9],[6,162,2.35],[0,165.6,.88]
]
export const clamp = (a,b,c)=>Math.min(c, Math.max(b,a))
export const mix = (a,b,t)=>a+(b-a)*t
export const tidy = n=>Math.round(n*1000)/1000
export function smooth(t){ t=clamp(t,0,1); return t*t*(3-2*t) }
export function coast(path,s) {
  for(let i=1;i<path.length;i++){
    let [a,w]=path[i-1], [b,v]=path[i]
    if(s<=b) return mix(w,v,clamp((s-a)/(b-a),0,1))
  }
  return path.at(-1)[1]
}
export function hill(x,s) {
  const {sin,cos,PI} = Math
  if(s<15) return 3.6 + (.22*sin(x*.58+s*.31)+.17*cos(s*.65-x*.11))*smooth((15-s)/5)
  if(s<31) return 3.6+(s-15)*.12-.55*sin((s-15)*PI/16)
  if(s<60) {
    const n = smooth((s-31)/10)*smooth((60-s)/10)
    return 5.52+1.48*smooth((s-31)/29)+n*(2.45*smooth(x/7)-3.05*smooth(-x/10)+.25*cos(s*.8+.3*x))
  }
  if(s<82) return 7+3*(s-60)/22-1.8*sin((s-60)*PI/22)
  if(s<96) return 10+2*smooth((s-82)/14)+.27*sin(x*.8)*sin((s-82)*PI/14)
  if(s<148) return mix(12,5.5,(s-96)/52)+10.5*sin(PI*(s-96)/52)
  return 5.5+2*smooth((s-148)/18)+.17*cos(s*.57+x*.25)*smooth((s-148)/5)
}
export function canStep(x,s) {
  if (s < -7.45 || s > 176.45 || s>95.35 && s<148.5) return false
  let limit
  if (s>15 && s<31) limit = 2.25
  else if(s>60 && s<82) limit = 1.95
  else {
    let path=islands[s<=15?0:s<=60?1:s<=96?2:3]
    limit=coast(path,s)
    if ((x/4.55)**2 + ((s-45)/6.12)**2 < 1) return false
    for (const [cx,cs,r] of blocks) if(Math.hypot(x-cx,s-cs)<r+.32) return false
  }
  return Math.abs(x)<=limit-.38
}
export const near = (p,pt,r) => Math.hypot(p.x-pt[0],-p.z-pt[1])<=r
export const onPad = p=>pads.findIndex(pt=>near(p,pt,2.05))
export const atRamp = p=>-p.z>=90.5&&Math.abs(p.x)<=3.9&&-p.z<96
export const byRope = p=>-p.z>=60.2&&-p.z<=67
export const atPost = p=>near(p,post,3.15)
