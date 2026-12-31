'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const stage=$('app'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const announce=detail=>window.dispatchEvent(new CustomEvent('note',{detail}));
 const tape=['Scene kya hai?','New year, same gang','Goa plan pakka?','Kal se gym','Apna time aa gaya','12 baje milte hain','Do it for the plot','Bas 5 minute aur'];
 const reel=tape.concat(tape).map(t=>'<span>'+t+'<b>&#10038;</b></span>').join('');
 document.querySelector('.ticker div').innerHTML=reel+reel;
 const catLines=['Billu predicts: Goa plan finally confirmed.','Tera glow-up loading hai.','2027 mein seen pe nahi chhodenge.','Bas ek aur reel. Famous ho jaoge.','Iss baar attendance sorted.','Plot twist: sleep schedule fixed.'];
 const stickers=Array.from(document.querySelectorAll('.sticker'));
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let prediction=0,top=10;
 function react(el){
  const rect=el.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
  if(el.classList.contains('phones')){
   $('sound').click();
   if(!reduced.matches)el.animate([{scale:'1'},{scale:'1.2'},{scale:'1'}],{duration:350,iterations:2});
  }else if(el.classList.contains('auto')){
   Sky.sfx('horn');announce('Bhaiya, 2027 chaloge?');
   if(!reduced.matches)el.animate([
    {transform:'rotate(-10deg)'},{transform:'translateX(-10%) rotate(-16deg)',offset:.13},
    {transform:'translateX('+(stage.clientWidth-rect.left+100)+'px) rotate(-6deg)',offset:.58,opacity:1},
    {transform:'translateX('+(stage.clientWidth-rect.left+110)+'px)',opacity:0,offset:.59},
    {transform:'translateX('+(-rect.right-50)+'px) rotate(-8deg)',opacity:0,offset:.60},
    {transform:'translateX('+(-rect.right-40)+'px) rotate(-8deg)',opacity:1,offset:.61},
    {transform:'rotate(-10deg)',opacity:1}
   ],{duration:1750,easing:'ease-in-out'});
  }else if(el.classList.contains('heart')){
   Sky.launch(x,y,'#ff72ca');
   if(!reduced.matches)for(let i=0;i<17;i++){
    const h=document.createElement('span');h.textContent='\u2665';
    h.style.cssText='position:absolute;z-index:8;pointer-events:none;left:'+x+'px;top:'+y+'px;color:'+['#ff73b7','#ffe237','#fffaf0'][i%3]+';font-size:'+(18+Math.random()*32)+'px';
    stage.append(h);
    h.animate([{transform:'translate(-50%,-50%) scale(0)'},{opacity:1,offset:.4},{transform:'translate('+((Math.random()-.5)*360)+'px,'+(-180*Math.random()-60)+'px) rotate('+((Math.random()-.5)*110)+'deg)',opacity:0}],{duration:700+800*Math.random(),easing:'ease-out'}).onfinish=()=>h.remove()
   }
  }else{
   Sky.sfx('tick');announce(catLines[prediction++%catLines.length]);
   if(!reduced.matches)el.animate([{rotate:'0deg'},{rotate:'-14deg',scale:1.11},{rotate:'8deg'},{rotate:'0deg'}],{duration:450})
  }
 }
 for(const el of stickers){
  let drag=null,dx=0,dy=0,cancel=false;
  function move(x,y){
   el.style.setProperty('--x',x+'px');el.style.setProperty('--y',y+'px');dx=x;dy=y
  }
  el.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary)return;
   cancel=false;
   for(const a of el.getAnimations())a.cancel();
   const b=el.getBoundingClientRect();
   drag={x:e.clientX,y:e.clientY,x0:dx,y0:dy,b};el.setPointerCapture(e.pointerId);el.style.zIndex=++top
  };
  el.onpointermove=e=>{
   if(!drag||!e.isPrimary)return;
   const x=e.clientX-drag.x,y=e.clientY-drag.y,b=drag.b;
   if(Math.hypot(x,y)<6&&!cancel)return;
   cancel=true;el.classList.add('drag');
   move(drag.x0+clamp(x,1-b.left,stage.clientWidth-b.right),drag.y0+clamp(y,12-b.top,stage.clientHeight-b.bottom-35))
  };
  el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{
   if(!drag)return;
   drag=null;el.classList.remove('drag');
   if(cancel){stage.classList.add('moved');$('hint').querySelector('span').textContent='Reset stickers'}
  };
  el.onclick=e=>{if(!cancel||e.detail===0)react(el);cancel=false};
  el.addEventListener('resetposition',()=>{move(0,0);el.style.zIndex=''})
 }
 function reset(){
  stage.classList.remove('moved');
  stickers.forEach(el=>el.dispatchEvent(new Event('resetposition')));
  $('hint').querySelector('span').textContent='Drag the stickers or tap for fireworks'
 }
 window.addEventListener('resize',reset);
 $('hint').addEventListener('click',reset);
 document.addEventListener('keydown',e=>{if(e.key==='Escape')reset()});
 window.addEventListener('midnight',()=>{
  if(reduced.matches)return;
  const pieces=document.createDocumentFragment();
  for(let i=0;i<90;i++){
   const chip=document.createElement('i');
   chip.style.cssText='position:absolute;z-index:8;pointer-events:none;top:-30px;left:'+Math.random()*100+'%;width:8px;height:17px;background:'+['#FFDB21','#FF73C6','#fff8e1','#84ffb4'][i%4];
   const drift=Math.random()*250-125;
   chip.animate([{transform:'translate(0,0) rotate(20deg)'},{transform:'translate('+drift+'px,50svh) rotate(255deg) rotateY(405deg)'},{transform:'translate('+drift*.6+'px,114svh) rotate(720deg) rotateY(995deg)'}],{delay:Math.random()*2400,duration:2200+Math.random()*1800,easing:'ease-in'}).onfinish=()=>chip.remove();
   pieces.append(chip)
  }
  stage.append(pieces)
 });
 const options=[
  'Goa plan finally happens','Gym after January','Get that internship','Read 5 books','Pass the aux','No more 3am reels','Say it to my crush','Learn to drive','Fix my sleep cycle','Find my people','Solo trip','Concert with the gang','Make mum proud','Start that channel','Ship my first app','Save up for a trip','Reply on time','Less FOMO, more plans','Host a house party','Beat my personal best','Learn to cook','Go on a trek','Finish my watchlist','Take more photos','See a sunrise','Try a new sport'
 ];
 const key='midnight:2027goals',free='Main character';
 const sample=arr=>arr[Math.floor(Math.random()*arr.length)];
 const generate=()=>{
  const list=[];
  while(list.length<9)list.push(list.length===4?free:sample(options.filter(v=>!list.includes(v))));
  return {list,marked:[free]}
 };
 let card=generate();
 try{const v=JSON.parse(localStorage.getItem(key));if(v&&v.list.length===9&&v.list[4]===free&&v.list.every(o=>o===free||options.includes(o))&&Array.isArray(v.marked))card=v}catch{}
 function remember(){
  try{localStorage.setItem(key,JSON.stringify(card))}catch{}
 }
 function draw(){
  $('squares').replaceChildren();
  for(let i=0;i<9;i++){
   const b=document.createElement('button');
   let hold,swapped=false;
   function update(){
    b.textContent=card.list[i];b.setAttribute('aria-pressed',String(card.marked.includes(card.list[i])));
    $('bStatus').textContent=(card.marked.length-1)+' goals picked. Centre square is free.'
   }
   function swap(){
    card.marked=card.marked.filter(w=>w!==card.list[i]);
    card.list[i]=sample(options.filter(w=>!card.list.includes(w)));
    update();remember();Sky.sfx('tick')
   }
   if(i!==4){
    b.title='Hold to swap, or press S';
    b.onpointerdown=e=>{if(e.button!==0)return;swapped=false;hold=setTimeout(()=>{swapped=true;swap()},560)};
    b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(hold);
    b.oncontextmenu=e=>e.preventDefault();
    b.onkeydown=e=>{if(e.key.toLowerCase()==='s')swap()};
    b.onclick=e=>{
     if(swapped&&e.detail){swapped=false;return}
     const v=card.list[i];
     if(card.marked.includes(v))card.marked=card.marked.filter(x=>x!==v);else card.marked.push(v);
     Sky.sfx('tick');update();remember()
    }
   }else b.disabled=true;
   update();$('squares').append(b)
  }
 }
 $('openBoard').onclick=()=>{draw();$('board').showModal()};
 $('shuffle').onclick=()=>{
  const picked=card.list.filter(x=>card.marked.includes(x));
  if(picked.length===9){$('bStatus').textContent='Untick one goal to make room.';return}
  const pool=options.filter(x=>!card.list.includes(x));
  for(let i=0;i<9;i++)if(!picked.includes(card.list[i]))card.list[i]=pool.splice(Math.floor(Math.random()*pool.length),1)[0];
  remember();draw();Sky.sfx('shift')
 };
 $('saveBoard').onclick=async()=>{
  await document.fonts.ready;
  const c=document.createElement('canvas');c.width=1080;c.height=1350;
  const g=c.getContext('2d'),ink='#121212',cream='#fffaed';
  g.fillStyle=getComputedStyle(stage).getPropertyValue('--wall').trim();g.fillRect(0,0,1080,1350);
  g.strokeStyle='#ffffff15';g.lineWidth=2;
  for(let n=0;n<1350;n+=60){g.beginPath();g.moveTo(0,n);g.lineTo(1080,n);g.moveTo(n,0);g.lineTo(n,1350);g.stroke()}
  g.fillStyle='#ffe437';g.font='700 36px Space, sans-serif';g.textAlign='center';g.fillText('M I D N I G H T    /    MY 2027 LIST',540,99);
  g.fillStyle=cream;g.font='800 113px Manrope, sans-serif';g.fillText('SCENE KYA HAI?',540,236,974);
  for(let i=0;i<9;i++){
   const x=64+321*(i%3),y=300+310*Math.floor(i/3),v=card.list[i],on=card.marked.includes(v);
   g.fillStyle=ink;g.fillRect(x+7,y+8,305,294);
   g.fillStyle=i===4?'#ffe437':on?'#ff83be':cream;g.fillRect(x,y,305,294);
   g.strokeStyle=ink;g.lineWidth=5;g.strokeRect(x,y,305,294);
   g.font='700 38px Space, sans-serif';g.fillStyle=ink;
   const lines=[''];for(const word of v.split(' ')){
    let line=lines[lines.length-1];if(g.measureText(line+' '+word).width>265)lines.push(word);else lines[lines.length-1]=(line+' '+word).trim()
   }
   lines.forEach((s,n)=>g.fillText(s,x+152,y+161+(n-(lines.length-1)/2)*46,270));
   if(on){g.lineWidth=9;g.beginPath();g.moveTo(x+243,y+34);g.lineTo(x+258,y+48);g.lineTo(x+286,y+17);g.stroke()}
  }
  g.font='700 35px Space, sans-serif';g.fillStyle=cream;g.fillText('2027 BINGO     /     '+(card.marked.length-1)+' GOALS PICKED',540,1304);
  const link=document.createElement('a');link.download='My-2027-Bingo.png';link.href=c.toDataURL('image/png');document.body.append(link);link.click();link.remove()
 };
})();
