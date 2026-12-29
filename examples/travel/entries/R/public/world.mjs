// 米为单位，航线里程 d = -z，朝灯塔走时里程增加。
export const islands = [
  {x:0,d:2,w:14,l:15,base:-9,seed:2},
  {x:0,d:41,w:13.7,l:15.3,base:-12,seed:6},
  {x:-20,d:42,w:6.9,l:6.6,base:-7,seed:5},
  {x:0,d:118,w:16,l:17,base:-13,seed:3}
];
export const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
export const mix = (a,b,t)=>a+(b-a)*t;
export function fade(a,b,v){
  const t=clamp((v-a)/(b-a),0,1);
  return t*t*(3-2*t);
}
export function rim(i,a){
  return 1+.035*Math.sin(5*a+i.seed)+.026*Math.cos(8*a+i.seed*3)+.02*Math.sin(12*a+i.seed);
}
export function inland(i,x,d){
  const dx=(x-i.x)/i.w, dd=(d-i.d)/i.l;
  return (rim(i,Math.atan2(dd,dx))-Math.hypot(dx,dd))*Math.min(i.w,i.l);
}
export function land(x,d){
  if (d<21) return inland(islands[0],x,d);
  if (d>83) return inland(islands[3],x,d);
  return Math.max(inland(islands[1],x,d),inland(islands[2],x,d));
}
export function height(x,d){
  let h;
  if(d<21) {
    h=1.2*fade(-4,12,d)+(.46*Math.sin(.43*x+.29*d)+.4*Math.cos(.25*x-.34*d)+.65)*fade(3,11,Math.abs(x))*(1-fade(7,13,d));
  } else if(d<83) {
    h=2.3+2.4*fade(31,50,d)+fade(1,10,Math.abs(x))*(.61*Math.sin(x*.37+d*.3)+.51*Math.cos(.6*x-d*.31)+.3)*(1-fade(45,50,d));
  } else {
    h=2.7+2.8*fade(108,125,d)+fade(4,14,Math.abs(x))*(.5+.58*Math.cos(x*.52+d*.57));
  }
  return h;
}
export function bridge(d){
  const t=clamp((d-17.5)/7.5,0,1);
  return mix(1.2,2.3,t)-1.1*Math.sin(Math.PI*t)+.09;
}
export function ground(x,d){
  if(Math.hypot(x,d-123)<3.38)return height(0,123)+.138;
  if(d>14&&d<29&&Math.abs(x)<2.4) return bridge(d);
  if(x< -10&&x> -17&&Math.abs(d-42)<1.8) return height(x,d)+.15;
  return height(x,d);
}
export const bells=[[-4.9,10],[4.9,10]], drums=[[-4,50],[4,50]], shell=[-21,42], lens=[0,123];
export const post=[8.65,39.3];
export const gates=[[-5,68],[5,82],[0,97]];
export function soaring(d){
  let t=clamp((d-53)/54,0,1);
  return mix(4.7,2.7,t)+Math.sin(Math.PI*t)*(6+3.6*Math.cos(t*Math.PI*1.8-.4));
}
export const woods=[
  [-9,4,1.2],[-10.8,6,.75],[-11,-2,.96],[-5,-8,.85],[10.6,-4,.8],[8.7,7,1],[10.6,5,.73],
  [-7.8,31,1.1],[-9.8,34,.73],[8.5,33,1.2],[10.5,35,.87],[-11,47,1.1],[8.6,49,1.1],
  [11,44,1.35],[-23,45,.9],[-24,40,.6],
  [10,110,.9],[12.7,114,1.2],[-11.5,114,1.1],[-10,111,.68],[-12,123,.94],[-9,128,1.3],[11,125,1.1]
];
export const blocks=[
  [-7,6,1.82],[8,1,1.78],[0,40,3.45],[2.7,42,1.95],[8.3,121,2.35],
  [-7.1,119,1.37],[-21,43.6,.91],[post[0],post[1]+1.14,.64],
  ...woods.map(([x,d,s])=>[x,d,.5*s]),
  ...bells.map(([x,d])=>[x,d+1.22,.48]),...drums.map(([x,d])=>[x,d+1.2,.53])
];
export const dist=(p,pos)=>Math.hypot(p.x-pos[0],p.z+pos[1]);
export const at=(p,sites,r=2.05)=>sites.findIndex(s=>dist(p,s)<=r);
export function walkable(x,d,room){
  if(d>56.05&&d<101.4) return false;
  if(d>14&&d<29&&Math.abs(x)<1.97&&room.coop) return true;
  if(x< -10&&x> -17&&Math.abs(d-42)<1.49) return true;
  if(d>=52&&d<=56.05&&Math.abs(x)<2.2) return true;
  if(land(x,d)<.58) return false;
  return !blocks.some(([bx,bd,r])=>(x-bx)**2+(d-bd)**2<r*r);
}
export const round2=v=>Math.round(v*100)/100;
