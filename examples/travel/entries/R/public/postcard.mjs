// Capture only the rendered world, then print the two travelers' record below it.
export function postcard(source,state){
  const canvas=document.querySelector('#photo'),c=canvas.getContext('2d');
  c.fillStyle='#fff7e4';c.fillRect(0,0,1440,1016);
  const navy='#1d4051',red='#c84328',teal='#1a817f';
  c.drawImage(source,36,36,1368,748);
  for(let k=0;k<60;k++){
    c.fillStyle=k%2?'#349397':red;c.beginPath();
    const x=k*24;c.moveTo(x,0);c.lineTo(x+14,0);c.lineTo(x+7,11);c.lineTo(x-7,11);c.fill();
  }
  function text(str,x,y,size,color=navy,weight=700,font='sans-serif',max=1400){
    c.font=weight+' '+size+'px "Microsoft YaHei","PingFang SC",'+font;c.fillStyle=color;
    c.fillText(str,x,y,max);
  }
  c.shadowColor='#253344ab';c.shadowBlur=10;c.shadowOffsetY=3;
  text('鲸 背 来 信',74,714,57,'#fff6dc',900,'serif');
  text('风铃牧场   →   回声岬   →   断风峡   →   落霞邮局',77,756,24,'white',600);
  c.shadowBlur=0;c.shadowOffsetY=0;c.shadowColor='transparent';
  const names=state.party.map(q=>q.name),rescuer=state.party.find(q=>q.id!==state.saved)?.name??'朋友';
  const when=new Date(state.wonAt);
  const total=state.party.reduce((n,q)=>q.hoops+n,0);
  text(names.join('  ×  '),54,862,46,navy,800,'sans-serif',972);
  text('那天，'+rescuer+' 在风里拉住了绳子。',55,920,31,navy,570,'sans-serif',975);
  const m=String(when.getMonth()+1).padStart(2,'0'),d=String(when.getDate()).padStart(2,'0');
  text(when.getFullYear()+'.'+m+'.'+d+'     /     '+state.room+'     /     第 '+state.round+' 趟     /     共穿过 '+total+' 个风圈',55,969,26,teal,650);
  c.save();c.translate(1269,883);c.rotate(-.18);
  c.strokeStyle=red;c.lineWidth=4;
  for(let j=0;j<2;j++){c.beginPath();c.arc(0,0,102-j*8,0,Math.PI*2);c.stroke()}
  c.textAlign='center';text('云 海 航 邮',0,-48,20,red);
  text(state.reply?'飞 信':state.discoverer?'鲸 歌':'逐 风',0,14,40,red,900,'serif');
  text('双 人 抵 达',0,64,20,red);
  for(const s of [-1,1]){
    c.beginPath();c.moveTo(-76,s*32);c.lineTo(76,s*32);c.stroke();
  }
  c.restore();
  if(state.discoverer){
    c.save();c.translate(1080,870);c.rotate(.095);c.strokeStyle=teal;c.lineWidth=4;
    c.strokeRect(-69,-65,138,147);
    c.fillStyle=teal;
    c.beginPath();c.ellipse(-7,0,45,28,.12,0,Math.PI*2);c.fill();
    c.beginPath();c.moveTo(17,15);c.quadraticCurveTo(57,13,52,-34);c.lineTo(38,-25);c.lineTo(26,-41);c.lineTo(31,-10);c.fill();
    c.fillStyle='#fff7e4';c.beginPath();c.arc(-29,-5,4,0,Math.PI*2);c.fill();
    text('鲸鸣回信',-53,65,26,teal,800);c.restore();
  }
}
export function saveCard(room){
  const c=document.querySelector('#photo'),a=document.createElement('a');
  a.download='鲸背来信-'+room+'.png';a.href=c.toDataURL('image/png');a.click();
}
