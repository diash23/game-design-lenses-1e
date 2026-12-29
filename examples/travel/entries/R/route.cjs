// 两人从牧场出发，全程使用游戏里的按键和服务器下发的坐标。
module.exports = async function({a,b,wait,mark}) {
  const hands=new Map([[a,new Set()],[b,new Set()]]);
  async function press(person,...codes){
    const down=hands.get(person);
    for(const old of [...down])if(!codes.includes(old)){
      await person.key(old,false);down.delete(old);
    }
    for(const code of codes)if(!down.has(code)){
      await person.key(code,true);down.add(code);
    }
  }
  const release=()=>Promise.all([press(a),press(b)]);
  const me=s=>s.players.find(p=>p.id===s.self);
  async function both(check,why,n=160){
    for(let i=0;i<n;i++){
      const pair=await Promise.all([a.state(),b.state()]);
      if(pair.every(s=>s.players.length===2&&me(s)&&check(s)))return;
      await wait(78);
    }
    throw Error('两端还未同步到'+why);
  }
  async function walk(person,x,d,tol=.68){
    for(let i=0;i<165;i++){
      const s=await person.state(),p=me(s);
      if(!p){await wait(90);continue;}
      const dx=x-p.x,dd=d+p.z,keys=[];
      if(Math.abs(dx)>tol)keys.push(dx<0?'KeyA':'KeyD');
      if(Math.abs(dd)>tol)keys.push(dd<0?'KeyS':'KeyW');
      await press(person,...keys);
      if(!keys.length){
        await wait(96);
        const q=me(await person.state());
        if(q&&Math.max(Math.abs(q.x-x),Math.abs(q.z+d))<tol+.34)return;
      }else await wait(49);
    }
    throw Error('请检查路标 '+x+' / '+d);
  }
  async function trail(person,...path){for(const item of path)await walk(person,...item)}
  try{
    await both(s=>s.phase==='playing','出发');
    // 分头走到风铃架，先让一位试拉，等另一边也响了再过桥。
    await Promise.all([walk(a,-4.9,10),walk(b,4.9,10)]);
    await press(a,'KeyE');
    await both(s=>!s.coop&&s.players.filter(p=>p.e).length===1,'单边摇铃');
    await wait(1900);
    await both(s=>s.coop===0&&s.spin===0,'单边无法开启');await mark('solo');
    await press(b,'KeyE');
    await both(s=>s.coop===1,'吊桥升起');await release();
    await both(s=>s.open===1&&s.players.every(p=>!p.e),'桥面铺好');
    await mark('together');
    await Promise.all([trail(a,[-.65,10],[-.65,33]),trail(b,[.65,10],[.65,33])]);
    await release();await wait(280);
    await mark('rejoin');
    await both(s=>s.coop===1,'伙伴归队');
    // 一人向左听海螺，另一人从右岸寄纸鸟，隔着瀑布呼唤对方。
    await Promise.all([
      trail(a,[-5.55,34],[-5.55,42],[-20.7,42]),
      trail(b,[5.6,34],[5.6,39],[8.6,39.2])
    ]);
    await b.tap('KeyF',130);
    await both(s=>s.letter?.age>1.55,'纸鸟到达');
    await a.tap('KeyF',130);
    await both(s=>!!s.reply,'收到纸鸟');
    await press(a,'KeyE');
    await both(s=>!!s.discoverer&&s.discoveries===2,'鲸鸣');await release();
    await wait(1120);await mark('secret');
    await Promise.all([
      trail(a,[-5.7,42],[-5.7,47],[0,47]),
      trail(b,[5.6,39],[5.6,46],[4,49.8])
    ]);
    await press(a,'KeyW');
    await both(s=>!!s.danger,'突风');await release();
    await both(s=>s.players.some(p=>p.mode==='hang'),'滑落');
    await press(b,'KeyE');
    await press(a,'KeyD');
    await both(s=>s.danger?.side===1,'右绳接住');
    await press(a,'KeyE');
    await both(s=>s.rescues===1,'脱险');await release();
    await both(s=>!s.danger&&s.players.every(p=>!p.e),'收绳');
    await mark('rescue');
    // 从风口起飞。沿途试着穿圈，错过也能着陆。
    async function glide(person,lane){
      await walk(person,lane,50);
      await press(person,'KeyW');
      for(let i=0;i<230;i++){
        const s=await person.state(),p=me(s);
        if(p.mode==='fly'){
          const next=s.goals.gates.find(g=>g[1]>-p.z);
          const dx=(next?next[0]:lane)-p.x;
          if(Math.abs(dx)<1.28)await press(person);
          else await press(person,dx<0?'KeyA':'KeyD');
        }else if(-p.z>100){await press(person);return;}
        await wait(58);
      }
      throw Error('尚未抵达落霞岛');
    }
    await Promise.all([glide(a,-.92),glide(b,.92)]);
    await Promise.all([walk(a,-.86,123),walk(b,.86,123)]);
    await Promise.all([press(a,'KeyE'),press(b,'KeyE')]);
    await both(s=>s.phase==='won'&&s.keepsakes===1,'合影');
    await release();await wait(950);
    await mark('finish');
  }finally{await release();}
};
