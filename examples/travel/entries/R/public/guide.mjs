import {at,dist,bells,drums,ground,shell,lens,gates,post,soaring} from './world.mjs';
const label=(site,text='',color='',h=1.6)=>({x:site[0],d:site[1],y:ground(...site)+h,text,color});
export function guide(r,p){
  const mate=r.players.find(v=>p.id!==v.id);
  const d=-p.z;
  let chapter=1,place='风铃牧场',mission='',hint='',action='互动',targets=[],meter=null;
  const bell=at(p,bells),drum=at(p,drums);
  if(!r.coop){
    const theirs=mate?at(mate,bells):-1;
    mission='一人一座风铃，按住 E 升起吊桥';
    if(bell!==-1){
      action='摇铃';
      if(!mate)hint='单人只能响一边，邀请朋友来帮忙';
      else if(theirs===bell)hint='两个人站到不同的金圈里';
      else if(p.e)hint=mate.e&&theirs>=0?'风来了，别松手！':'你这边响了，等另一边一起响';
      else hint='按住 E 摇铃，等朋友一起';
    }else if(mate?.e&&theirs>=0)hint='去'+(theirs?'左':'右')+'边空着的风铃';
    meter=r.spin||p.e||mate?.e?r.spin:null;
    targets=bells.map((site,i)=>{
      const active=r.players.find(q=>at(q,bells)===i&&q.e);
      return label(site,active?active.name+' · 响了':(i?'右':'左')+'风铃',active?'sea':'hot',4.35);
    });
  }else if(d<28.5){
    mission=r.open<1?'两边都响了，等桥板升起来':'穿过吊桥，去找回声岬的风口';
    if(r.open<1)meter=r.open;
    targets=[label([0,d<11?14:29],d<11?'吊桥':'回声岬','hot',2.25)];
  }else if(d>100&&p.mode!=='fly'){
    chapter=4;place='落霞邮局';
    const near=dist(p,lens)<=3.15,other=mate&&dist(mate,lens)<=3.15;
    mission='到灯塔下的圆台，一起按住 E 合影';
    if(near){
      action='合影';
      if(!other)hint='等旅伴来圆台，一起留下纪念';
      else if(p.e&&!mate.e)hint='姿势摆好了，等朋友也按住 E';
      else hint=r.photo>.57?'看这里，笑一个！':'两个人都按住 E 合影';
    }
    targets=[label(lens,'双人合影','hot',2.55)];
    if(p.e||r.photo)meter=r.photo;
  }else if(p.mode==='fly'){
    chapter=3;place='逐风航道';mission='左右转向 · 穿过风圈加速  '+p.hoops+' / 3';
    if(p.boost>.32)hint='借到风了！';
    const gate=gates.find(v=>v[1]>d+1.5);
    if(gate)targets=[{x:gate[0],y:soaring(gate[1])+5,d:gate[1],text:'风圈',color:'hot'}];
  }else{
    chapter=2;place='回声岬';
    if(r.danger){
      const h=r.danger,falling=h.id===p.id,which=h.side>0?'右':'左';
      const theirDrum=mate&&mate.e?at(mate,drums):-1;
      place='断风峡';
      if(!h.side){
        if(falling){
          mission='左右移动，荡向朋友放下的绳子';
          const side=theirDrum===-1?'':theirDrum?'右':'左';
          hint=side?'向'+side+'荡！按住 '+(theirDrum?'D →':'A ←'):'按 A 或 D 选一边，等朋友放绳';
          action='等接绳';
        }else{
          const side=mate?.x>2?1:mate?.x< -2?0:-1;
          mission='去岸边绞盘，按住 E 给朋友放绳';
          if(side>=0&&drum!==side)hint='朋友在'+(side?'右':'左')+'边，去同侧的绞盘';
          else hint=drum>=0?(p.e?'绳子放好了，等伙伴荡来':'按住 E 放绳，等朋友靠近'):'靠近朋友那一边的金圈';
          action='放绳';
        }
        targets=drums.map((s,k)=>label(s,(k?'右':'左')+'绞盘',theirDrum===k?'sea':'hot',2.75));
      }else{
        const wrong=!falling&&(drum!==(h.side>0?1:0));
        mission='接住了！两人按住 E，一起拉紧绳索';
        action=falling?'攀爬':'收绳';
        hint=wrong?'回到'+which+'绞盘按住 E':!p.e?'按住 E '+action:!mate?.e?'等朋友也抓紧绳子':h.pull>.71?'就快上来了！':'稳住，别松手！';
        meter=h.pull;
        targets=[label(drums[h.side>0?1:0],which+'绞盘','hot',2.6)];
      }
    }else if(r.rescues){
      mission='冲向正中的风袋，张开滑翔翼';
      if(d>=48)hint='朝两根风袋之间跑，起飞后左右转向';
      targets=[label([0,53.4],'滑翔起点','hot',2.4)];
    }else{
      mission='绕过瀑布，去前方的起飞台';
      if(!r.discoverer&&dist(p,shell)<2.65){
        mission='海螺里传来低低的歌声';hint='按住 E，回应它';action='听海螺';meter=p.collect;
      }else if(p.x< -13){
        mission=r.discoverer?'鲸鱼回信了，沿原路回风口':'蓝光一直延伸到这片鲸骨下';
        if(r.discoverer)targets=[label([-9.4,42],'回主岛','hot',1.7)];
      }else if(d>=48)hint='从两个风袋之间向前跑';
      if(!targets.length)targets=[label([0,53.2],'风口','hot',2.64)];
      if(!r.discoverer&&d>32&&p.x<1&&d<48){
        targets.push(label(shell,p.x< -13?'听，海螺在唱歌':'微光 ？','sea',3.95));
      }
      if(!r.reply&&d>31&&d<46&&p.x>1){
        targets.push(label(post,'纸鸟信箱','sea',3.14));
        if(dist(p,post)<2.48)hint='按 F 呼唤，给朋友寄一只纸鸟';
      }
    }
  }
  if(r.letter){
    const sending=r.letter.from===p.id;
    hint=sending?'纸鸟出发了！等朋友用呼唤接信':r.letter.age<1.35?'朋友的纸鸟正飞向你…':'按 F 呼唤，接住纸鸟！  '+Math.ceil(9-r.letter.age)+' 秒';
  }
  if(!mate&&r.coop)hint='旅伴暂时离线，位置和进度已保留';
  return {chapter,place,mission,hint,action,targets,meter};
}
