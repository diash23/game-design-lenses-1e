import {T,V,TAU,group,box,blob,rock,tube,rod,hoop,merge,shadow,line,triangles,glow,stringLine,milk,bark,navy,coral,amber,pine,brass,wood} from './art.mjs';
import {ground,mix,clamp,fade,at,drums,bells} from './world.mjs';

function sail(g,c){
  const sail=group(g,0,1.86,-.06);
  const frame=group(sail),streamers=[];
  for(const s of [-1,1]){
    const tip=[3.18*s,.09,-.94],nose=[0,.54,1.36];
    for(let k=0;k<7;k++){
      const edge=j=>[j*.454*s,.36-j*.042,-1.15+.23*Math.cos(j*.92)];
      const a=edge(k),b=edge(k+1);
      const point=j=>[j/7*tip[0],mix(nose[1],tip[1],j/7),mix(nose[2],tip[2],j/7)];
      const u=point(k),v=point(k+1);
      triangles(frame,k%3===1?milk:k===6?amber:c,[u,a,v,v,a,b]);
    }
    rod(frame,bark,nose,tip,.058,.03);
    rod(frame,wood,[0,.34,-1.02],tip,.045);
    rod(frame,brass,[s*.72,-.25,.28],[s*1.72,.27,.056],.029);
    rod(frame,bark,[s*.72,-.25,.28],[0,.38,-.82],.024);
    streamers.push([s,line(g,milk,.74,15)]);
  }
  rod(frame,wood,[0,.48,1.35],[0,.41,-1.48],.059);
  rod(frame,bark,[-.84,-.24,.26],[.84,-.24,.26],.056);
  merge(frame);
  return (show,t,boost)=>{
    sail.visible=show;
    sail.rotation.z=Math.sin(t*3.1)*.033;
    for(const [s,m] of streamers){
      m.visible=show;
      if(show)m.draw(k=>[s*(3.17+.29*k),1.94+.21*k*Math.sin(t*11-k*16)+k*.5,-.94-k*(boost?8:4)]);
    }
  };
}
function jacket(body,p){
  const suit=group(body);
  blob(suit,p.coat,0,.96,0,.371,.462,.31,14);
  tube(suit,p.coat,0,.827,0,.313,.369,.33,14);
  tube(suit,p.hem,0,.679,0,.357,.36,.086,14);
  box(suit,p.hem,0,.967,.303,.036,.493,.033);
  for(let j=0;j<3;j++)blob(suit,amber,.072,.82+j*.128,.304,.031,.032,.02,7);
  for(const s of [-1,1]){
    const strap=blob(suit,bark,s*.241,1.071,.189,.053,.256,.063);
    strap.rotation.z=-.21*s;
    box(suit,brass,s*.238,1.04,.257,.085,.096,.035);
    box(suit,p.hem,s*.225,.829,.249,.14,.08,.061).rotation.y=s*.49;
  }
  const bag=group(suit,0,.997,-.303);
  const leather=p.bag;
  box(bag,leather,0,.015,-.086,.651,.625,.296);
  blob(bag,leather,0,.23,-.105,.331,.134,.164);
  box(bag,wood,0,.103,-.245,.603,.242,.07);
  box(bag,milk,0,-.116,-.25,.29,.187,.026);
  stringLine(bag,coral,[[-.142,-.023,-.269],[0,-.102,-.269],[.142,-.023,-.269]],.012,5);
  for(const s of [-1,1]){
    box(bag,bark,.217*s,-.007,-.258,.071,.477,.064);
    box(bag,amber,.217*s,.021,-.298,.086,.086,.023);
    rod(bag,bark,[.204*s,.207,-.28],[.204*s,.223,-.053],.031);
  }
  rod(bag,p.scarf,[-.4,.32,-.15],[.4,.32,-.15],.107,.107,12);
  for(const s of [-1,1])rod(bag,bark,[s*.213,.32,-.15],[s*.273,.32,-.15],.118,.118,12);
  tube(bag,p.hem,.353,-.07,-.115,.082,.082,.353);tube(bag,amber,.353,.124,-.115,.048,.056,.061);
  blob(suit,p.scarf,0,1.273,.012,.394,.134,.339);
  blob(suit,p.scarf,-.278,1.23,-.201,.131,.114,.138);
  merge(suit);
}
function face(g,p,seat){
  const head=group(g,0,1.648,.027),mask=group(head);
  const skin=seat?0xbc754d:0xf8b77f;
  blob(mask,p.hair,0,.017,-.053,.5,.51,.479,18);
  blob(mask,skin,0,-.043,.094,.471,.443,.437,18);
  for(const s of [-1,1]){
    blob(mask,skin,s*.456,-.076,.049,.097,.14,.107);
    blob(mask,seat?0xb04d38:0xf48662,s*.278,-.133,.442,.088,.042,.026).rotation.y=.54*s;
    blob(mask,p.hair,s*.405,.043,.258,.079,.162,.111).rotation.z=-.21*s;
    if(seat){
      blob(mask,p.hair,s*.39,-.218,-.17,.192,.219,.208);
      blob(mask,p.hair,s*.432,-.4,-.159,.117,.18,.146);
      tube(mask,amber,s*.429,-.473,-.158,.104,.105,.079);
    }
  }
  const eyes=group(head,0,-.047,.495);
  for(const s of [-1,1]){
    blob(eyes,0x2b1826,s*.181,0,0,.047,.074,.034);
    blob(eyes,0xfffaec,s*.182-.01,.024,.027,.016,.021,.011,8);
    rod(mask,p.hair,[s*.145,.085,.504],[s*.222,.098,.478],.017);
  }
  merge(eyes);
  blob(mask,seat?0x975435:0xe88b62,0,-.101,.528,.046,.027,.033);
  stringLine(mask,0x602b2d,[[-.072,-.182,.497],[0,-.21,.502],[.072,-.182,.497]],.016,6);
  for(let k=-2;k<=2;k++)blob(mask,p.hair,.156*k,.204+.018*Math.sin(k*2),.422-.039*k*k,.163,.132,.112);
  if(!seat){
    blob(mask,coral,0,.317,-.034,.538,.383,.53,18);
    blob(mask,0xf77731,0,.206,0,.568,.126,.576,18);
    blob(mask,milk,0,.704,-.062,.142,.147,.139,12);
    tube(mask,bark,0,.346,0,.547,.556,.107,18);
    for(const s of [-1,1]){
      let frame=group(mask,s*.175,.376,.51);frame.rotation.y=s*.212;
      blob(frame,brass,0,0,0,.179,.172,.065);
      blob(frame,0x16324b,0,0,.041,.142,.138,.053);
      blob(frame,0x409ab0,0,.009,.061,.116,.108,.05);
      blob(frame,0xaffff4,-.033,.045,.105,.046,.026,.013).rotation.z=.69;
    }
  }else{
    blob(mask,p.coat,0,.308,-.014,.51,.398,.507,18);
    tube(mask,navy,0,.267,0,.506,.534,.127,16);
    blob(mask,p.hem,0,.197,.015,.71,.078,.642,18).rotation.z=-.033;
    blob(mask,amber,0,.686,-.05,.107,.054,.11);
    blob(mask,amber,0,.291,.519,.086,.092,.046);
    rod(mask,0xffcc50,[.38,.24,0],[.68,.716,-.079],.017);
    blob(mask,amber,.616,.575,-.076,.07,.219,.043).rotation.z=-.58;
  }
  merge(mask);return {head,eyes};
}
function arm(g,p,s){
  const shoulder=group(g,s*.348,1.157,0),sleeve=group(shoulder);
  blob(sleeve,p.coat,0,-.106,0,.144,.23,.154);
  tube(sleeve,p.hem,0,-.221,0,.135,.13,.072);
  merge(sleeve);
  const elbow=group(shoulder,0,-.246,0);
  blob(elbow,p.coat,0,-.118,0,.112,.166,.12);
  tube(elbow,p.scarf,0,-.194,0,.115,.117,.088);
  blob(elbow,bark,0,-.316,.011,.122,.128,.121);
  blob(elbow,wood,-.065*s,-.285,.093,.065,.079,.061,7);
  merge(elbow);return {shoulder,elbow,s};
}
function boot(g,p,s){
  const thigh=group(g,s*.164,.727,0);
  blob(thigh,navy,0,-.161,0,.15,.211,.15);
  const calf=group(thigh,0,-.281,0);
  tube(calf,p.hem,0,-.111,0,.116,.117,.261);
  tube(calf,wood,0,-.219,0,.16,.141,.173);
  tube(calf,amber,0,-.165,0,.16,.16,.037);
  blob(calf,bark,0,-.316,.046,.155,.135,.219);
  blob(calf,0x2b2941,0,-.395,.045,.16,.053,.222);
  box(calf,brass,0,-.251,.186,.162,.047,.074);
  merge(calf);return {thigh,calf,s};
}
export function explorer(scene,seat){
  const p=seat?{coat:0x10958d,scarf:0xffbb31,hem:0x69d1bc,hair:0x321f32,bag:0x784034}:
    {coat:0xea512b,scarf:0xffca35,hem:0xffcd7f,hair:0x612f25,bag:0x733b27};
  const root=group(scene),facing=group(root),body=group(facing),hips=group(facing);
  jacket(body,p);const {head,eyes}=face(body,p,seat);
  const limbs=[-1,1].map(s=>({...arm(body,p,s),...boot(hips,p,s)}));
  const scarf=group(body,-.28,1.242,-.237);
  box(scarf,p.scarf,0,-.027,-.35,.173,.062,.676);box(scarf,milk,0,-.026,-.584,.174,.065,.068);
  merge(scarf);
  const wing=sail(facing,p.coat);
  const shade=shadow(root,0,.058,0,.525,.378,.36);
  const wave=new T.MeshBasicMaterial({color:seat?0x7affea:0xffdd69,transparent:true,depthWrite:false});
  const signal=hoop(root,wave,0,.21,0,1,.015);signal.rotation.x=Math.PI/2;
  const halo=glow(root,seat?0x52ffdc:0xffab35,0,1.24,0,2.9,.5);
  let first=true,angle=0,stride=0,running=0,oldX=0,oldZ=0;
  function pose(t,dt,v,r,force=false){
    const win=r.phase==='won',home=r.phase==='lobby';
    const k=force||first||Math.hypot(v.x-root.position.x,v.z-root.position.z)>8?1:1-Math.exp(-dt*21);
    root.position.lerp(V(v.x,v.y,v.z),k);
    const hanging=['hang','fall','rope'].includes(v.mode),fly=v.mode==='fly',jump=v.jump>.03;
    const pad=v.e&&(at(v,bells)>=0||at(v,drums)>=0),pull=v.e&&(hanging||pad);
    const waveNow=v.call>0||win;
    const faceAngle=pad?Math.PI:v.face;
    if(first||force)angle=faceAngle;
    angle+=Math.atan2(Math.sin(faceAngle-angle),Math.cos(faceAngle-angle))*(1-Math.exp(-dt*17));
    facing.rotation.y=angle;
    const moving=fly||hanging||jump||win?0:Math.min(1,v.speed/6);
    running=mix(running,moving,1-Math.exp(-dt*14));
    if(!first)stride+=Math.min(1.5,Math.hypot(v.x-oldX,v.z-oldZ)*2.37);
    first=false;oldX=v.x;oldZ=v.z;
    const breath=Math.sin(t*2.94+seat*1.81),walk=Math.sin(stride),bounce=Math.abs(Math.cos(stride));
    let up=running*bounce*.117+.018*breath;
    if(pull)up+=Math.sin(t*10)*.075-.083;
    if(hanging)up=.14*Math.sin(t*4.6);
    if(win)up=Math.max(0,Math.sin(t*4+seat*.59))*.19;
    body.position.y=hips.position.y=up;
    body.rotation.x=fly?.21:pull?-.17+.149*Math.sin(t*10):hanging?-.16:running*.099;
    body.rotation.y=running*walk*.157;
    facing.rotation.z=fly?clamp((Math.PI-v.face)*.97,-.48,.48):hanging?.14*Math.sin(t*3.4):win?(seat?.117:-.117):0;
    head.rotation.y=home?.25*Math.sin(t*.94+seat):.12*Math.sin(t*1.43+seat)-body.rotation.y*.8;
    head.rotation.x=jump?-.12:pull?.17:.041*breath;
    head.rotation.z=home?.074*Math.sin(t*2):waveNow?-.107:.032*walk*running;
    eyes.scale.y=1-.97*Math.pow(Math.max(0,Math.sin(2*t+seat*2)),120);
    scarf.rotation.x=-.68+Math.sin(t*6.78)*.14+running*.64+(fly?.75:0);
    scarf.rotation.y=.32+.28*Math.sin(t*5.42);
    for(const {s,shoulder,elbow,thigh,calf} of limbs){
      const phase=walk*s;
      let sx=running*phase*.855-.139,sz=s*(.19+breath*.068),ex=-.37-.45*running;
      let leg=-running*phase*.921-.019,knee=.085+Math.max(0,-phase)*running*.94;
      if(jump){leg=s>0?-.88:.23;knee=s>0?.93:.66;sx=-.55;sz=s*1.29;ex=-.31;}
      if(fly){leg=.41+.12*Math.sin(5*t+s);knee=.51;sx=-1.32;sz=s*1.14;ex=-.78;}
      if(hanging){leg=-.4+.52*s*Math.sin(t*5);knee=.66;sx=-2.44;sz=s*.63;ex=-.51;}
      if(pull){
        sx=-1.19+Math.sin(t*10+s*.43)*.54;
        sz=s*.16;ex=-.75+Math.sin(t*10)*.38;
        if(hanging){sx-=1.12;leg=-.67+.42*s*Math.cos(t*10);}
      }
      if(waveNow&&!fly&&!hanging&&!pull&&s===(seat?1:-1)){
        sz=s*(2.19+.41*Math.sin(t*10));sx=-.44;ex=-.45;
      }
      shoulder.rotation.set(sx,0,sz,'ZXY');elbow.rotation.x=ex;
      thigh.rotation.x=leg;calf.rotation.x=knee;
    }
    wing(fly,t,v.boost>0);shade.visible=!fly&&!hanging;
    shade.position.y=.054-v.jump;
    const x=root.position.x,d=-root.position.z;
    shade.rotation.order='ZXY';
    shade.rotation.x=-Math.PI/2+Math.atan((ground(x,d+.2)-ground(x,d-.2))/.4);
    shade.rotation.z=Math.atan((ground(x+.2,d)-ground(x-.2,d))/.4);
    signal.visible=v.call>0;
    if(signal.visible){const a=1-(v.call%1);wave.opacity=(1-a)*.97;signal.scale.setScalar(.44+3*a);}
    halo.visible=!!(pull||v.call>.2||v.boost);
    halo.material.opacity=v.boost?.9:.29+.134*breath;
  }
  return {root,pose,restart(){first=true;running=stride=0}};
}
