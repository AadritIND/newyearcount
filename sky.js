'use strict';
const Sky=(()=>{
 const $=s=>document.getElementById(s),{random,sqrt,sin,cos,PI,min,max,exp}=Math;
 const bg=$('sky').getContext('2d'),fx=$('effects').getContext('2d'),app=$('app');
 const tau=2*PI,motion=matchMedia('(prefers-reduced-motion:reduce)');
 let W,H,S,D,stars=[],trails=[],rockets=[],shots=[],sparks=[],flares=[],last=0,refresh=0,meteor=0;
 let px=0,py=0,tx=0,ty=0,away=false,showEnd=0,nextShot=0,showCount=0;
 let tone='',audio=null,enabled=false,noise=null,master,warp=0;
 const streaks=Array.from({length:265},()=>({
  a:random()*tau,z:random(),speed:.55+random()*.65,pale:random()<.64
 }));
 const palette=['#ff9664','#ffd58e','#ff6182','#7edfff','#bc91ff','#ffedca'];
 function setColor(){
  tone=getComputedStyle(app).getPropertyValue('--accent').trim()
 }
 function resize(){
  W=app.clientWidth;H=app.clientHeight;
  D=min(2,devicePixelRatio||1); S=min(1.45,max(.68,min(W,H)/790));
  for(const ctx of [bg,fx]){
   ctx.canvas.width=Math.round(W*D);ctx.canvas.height=Math.round(H*D);
   ctx.setTransform(D,0,0,D,0,0)
  }
  stars=Array.from({length:Math.round(min(450,W*H/3600))},(_,i)=>({
   x:random()*W,y:random()*H*(W<600?.68:.61),z:.3+random()*.8,
   phase:random()*tau,r:i%23===0?2+random()*2:.3+random()*.9
  }));
  setColor();drawSky(0)
 }
 function flare(ctx,x,y,r,col,alpha){
  const g=ctx.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(.28,col+'53');g.addColorStop(1,col+'00');
  ctx.fillStyle=g;ctx.globalAlpha=alpha;ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 function drawSky(t){
  bg.clearRect(0,0,W,H);
  for(const s of stars){
   const a=s.x+px*s.z*9,b=s.y+py*s.z*7;
   const op=.55+.4*sin(s.phase+t*(.9+s.z));
   bg.globalAlpha=op;bg.fillStyle='#fff6e4';
   if(s.r>2){
    const r=s.r*(.25+op);
    bg.beginPath();bg.moveTo(a,b-r);
    bg.lineTo(a+r*.15,b-r*.15);bg.lineTo(a+r,b);
    bg.lineTo(a+r*.15,b+r*.15);bg.lineTo(a,b+r);
    bg.lineTo(a-r*.15,b+r*.15);bg.lineTo(a-r,b);
    bg.lineTo(a-r*.15,b-r*.15);bg.fill();
    flare(bg,a,b,r*3,'#aed4ff',op*.28)
   }else bg.fillRect(a,b,s.r,s.r)
  }
  if(!motion.matches && t>meteor){
   meteor=t+2.5+random()*3.5;
   trails.push({x:W*(.24+random()*.82),y:random()*H*.31,t})
  }
  for(const m of trails){
   const k=(t-m.t)/1.1;
   if(k<0||k>1)continue;
   const x=m.x-450*k*S,y=m.y+145*k*S;
   const g=bg.createLinearGradient(x,y,x+145*S,y-47*S);
   g.addColorStop(0,'#fff5d8');g.addColorStop(.13,tone);g.addColorStop(1,tone+'00');
   bg.strokeStyle=g;bg.globalAlpha=.86*sin(k*PI);bg.lineWidth=1.4;
   bg.beginPath();bg.moveTo(x,y);bg.lineTo(x+145*S,y-47*S);bg.stroke();
   flare(bg,x,y,5*S,'#fff4db',sin(k*PI)*.6)
  }
  trails=trails.filter(m=>t-m.t<1.1);
  bg.globalAlpha=1
 }
 // Project points down a perspective tunnel for the last ten seconds.
 function rush(dt){
  if(motion.matches)return;
  const level=Number(app.dataset.intensity||0);
  warp+=(level-warp)*min(1,dt*(level>warp?5:2.2));
  if(warp<.01)return;
  for(const p of streaks){
   p.z-=dt*warp*p.speed*.76;
   if(p.z<.04){p.z=.98;p.a=random()*tau}
   const r=min(W,H)*.22/p.z;
   const scale=1+warp*.16/p.z;
   const x=cos(p.a)*r*1.22,y=sin(p.a)*r;
   fx.strokeStyle=p.pale?'#ffefdb':tone;
   fx.globalAlpha=min(.88,warp*(1-p.z)**2);
   fx.lineWidth=(1-p.z)*1.35+.4;
   fx.beginPath();fx.moveTo(W*.5+x,H*.42+y);fx.lineTo(W*.5+x*scale,H*.42+y*scale);fx.stroke()
  }
  fx.globalAlpha=1
 }
 async function toggle(){
  if(!audio){
   audio=new (window.AudioContext||window.webkitAudioContext)();
   master=audio.createGain();master.gain.value=.52;
   const limiter=audio.createDynamicsCompressor();master.connect(limiter);limiter.connect(audio.destination);
   noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*1.4),audio.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=random()*2-1;
  }
  if(audio.state==='suspended')await audio.resume();
  enabled=!enabled;
  master.gain.setTargetAtTime(enabled?.52:0,audio.currentTime,.014);
  if(enabled)sfx('tick');
  return enabled
 }
 function sfx(kind){
  if(!enabled||!audio||document.hidden)return;
  const t=audio.currentTime;
  function hit(at,duration,a,b,amp,type){
   const src=type==='noise'?audio.createBufferSource():audio.createOscillator();
   const ampNode=audio.createGain();
   if(type==='noise'){
    src.buffer=noise;
    const filter=audio.createBiquadFilter();filter.type='lowpass';
    filter.frequency.setValueAtTime(a,at);filter.frequency.exponentialRampToValueAtTime(b,at+duration);
    src.connect(filter);filter.connect(ampNode)
   }else{
    src.type='sine';src.frequency.setValueAtTime(a,at);src.frequency.exponentialRampToValueAtTime(b,at+duration);src.connect(ampNode)
   }
   ampNode.connect(master);ampNode.gain.setValueAtTime(.0001,at);
   ampNode.gain.linearRampToValueAtTime(amp,at+.005);
   ampNode.gain.exponentialRampToValueAtTime(.0001,at+duration);
   src.start(at);src.stop(at+duration+.02)
  }
  if(kind==='tick')hit(t,.13,1000,540,.21);
  if(kind==='lift')hit(t,.43,620,4200,.14,'noise');
  if(kind==='shift')hit(t,.83,3100,90,.29,'noise');
  if(kind==='burst'){
   hit(t,.8,138,30,.53);hit(t,1.25,2350,110,.72,'noise');
   for(let i=0;i<12;i++)hit(t+.11+random()*.58,.05+random()*.076,6400,1500,.08*random(),'noise')
  }
 }
 function launch(x,y,color=tone,auto=false){
  if(rockets.length>9)return;
  const duration=motion.matches?0:auto?.52:.3;
  rockets.push({x,y,ox:x+(random()-.5)*S*175,oy:H*.98,a:0,duration,color});
  sfx('lift')
 }
 function burst(x,y,c){
  sfx('burst');
  const type=Math.floor(random()*4),n=motion.matches?16:Math.round(124+random()*65);
  const speed=(170+random()*125)*S;
  const tilt=random()*2.1-.8,phi=random()*PI;
  for(let i=0;i<n;i++){
   const a=2.39996323*i,z=1-2*(i+.5)/n,u=sqrt(1-z*z);
   let vx=u*cos(a),vy=u*sin(a),vz=z;
   if(type===1&&i<n*.78){
    const b=tau*i/(n*.78);
    vx=cos(b)*cos(phi)-sin(b)*cos(tilt)*sin(phi);
    vy=sin(b)*cos(tilt)*cos(phi)+cos(b)*sin(phi);
    vz=sin(b)*sin(tilt)
   }
   const v=speed*(type===0?.38+.7*random():.94+random()*.09)*(motion.matches?.17:1);
   shots.push({x,y,z:0,dx:vx*v,dy:vy*v-(type===2?44:15),dz:vz*v,
    a:0,life:motion.matches?.49:1.13+random()*.98,
    c:i%7===0?'#fff5dd':i%5===0?'#ffc88a':c,r:.9+random()*1.55,phase:random()*12})
  }
  flares.push({x,y,c,a:0});
  if(shots.length>1850)shots.splice(0,shots.length-1850)
 }
 function glitter(x,y,col,n=1){
  for(let i=0;i<n;i++)sparks.push({x,y,c:col,dx:(random()-.5)*45,dy:random()*46,a:0,life:.2+random()*.45})
 }
 function drawFX(dt,t){
  fx.clearRect(0,0,W,H);fx.globalCompositeOperation='lighter';rush(dt);
  if(t<showEnd && t>nextShot){
   const x=showCount%2?.69+random()*.24:.07+random()*.24;
   launch(W*x,H*(.12+.39*random()),palette[showCount++%palette.length],true);
   nextShot=t+.34+random()*.26
  }
  for(const r of rockets){
   r.a+=dt;
   const k=r.duration?min(1,r.a/r.duration):1;
   if(k===1){burst(r.x,r.y,r.color);continue}
   const x=r.ox+(r.x-r.ox)*k,y=r.y+(r.oy-r.y)*(1-k)**1.55;
   glitter(x,y,r.color,2);
   flare(fx,x,y,12,r.color,.85);
   fx.globalAlpha=1;fx.fillStyle='#ffefc7';fx.fillRect(x-1,y,2,7)
  }
  rockets=rockets.filter(r=>r.a<r.duration);
  for(const f of flares){
   f.a+=dt;const op=exp(-8*f.a);
   flare(fx,f.x,f.y,105*S,f.c,op*.9);flare(fx,f.x,f.y,23*S,'#fffbd6',op);
   if(!motion.matches)flare(fx,f.x,H*.85,170*S,f.c,op*.17)
  }
  flares=flares.filter(f=>f.a<.75);
  fx.lineCap='round';
  for(const p of shots){
   p.a+=dt;
   const drag=exp(-1.21*dt);
   p.dx*=drag;p.dy=p.dy*drag+105*S*dt;p.dz*=drag;
   p.x+=p.dx*dt;p.y+=p.dy*dt;p.z+=p.dz*dt;
   const scale=1/(1-p.z/960),fade=max(0,1-p.a/p.life);
   const x=p.x,y=p.y;
   fx.globalAlpha=min(1,fade*1.8)*(.77+.23*sin(p.phase+t*28));
   fx.lineWidth=p.r*scale*S;fx.strokeStyle=p.c;
   fx.beginPath();fx.moveTo(x,y);fx.lineTo(x-p.dx*.045,y-p.dy*.045);fx.stroke();
   if(random()<dt*4&&sparks.length<1200)glitter(x,y,p.c)
  }
  shots=shots.filter(p=>p.a<p.life);
  for(const p of sparks){
   p.a+=dt;p.x+=p.dx*dt;p.y+=p.dy*dt;
   fx.globalAlpha=max(0,1-p.a/p.life);fx.fillStyle=p.c;fx.fillRect(p.x,p.y,1.5,1.5)
  }
  sparks=sparks.filter(p=>p.a<p.life);fx.globalAlpha=1
 }
 function animate(ms){
  const t=ms/1000,dt=min(.05,t-last);last=t;
  if(!motion.matches && t-refresh>.032){
   px+=(tx-px)*.115;py+=(ty-py)*.115;
   $('camera').style.setProperty('--dx',(-px*6)+'px');
   $('camera').style.setProperty('--dy',(-py*4)+'px');
   $('depth').style.transform='rotateY('+(px*4.5)+'deg) rotateX('+(-py*4)+'deg)';
   drawSky(t);refresh=t
  }
  const busy=!!(rockets.length||shots.length||sparks.length||flares.length||t<showEnd||
    (!motion.matches&&(warp>.01||Number(app.dataset.intensity)>0)));
  if(busy||away){
   away=busy;
   drawFX(dt,t)
  }
  requestAnimationFrame(animate)
 }
 app.addEventListener('pointermove',e=>{
  tx=e.clientX/W*2-1;ty=e.clientY/H*2-1;
  if(e.pointerType==='mouse' && !motion.matches && random()<.48 && !e.target.closest('button,dialog,header,footer'))glitter(e.clientX,e.clientY,tone)
 });
 app.addEventListener('pointerleave',()=>{tx=ty=0});
 app.addEventListener('click',e=>{
  if(e.target.closest('button,dialog,header,footer,.actions'))return;
  const rect=app.getBoundingClientRect();
  launch(e.clientX-rect.left,e.clientY-rect.top,random()>.45?tone:palette[floorRandom()])
 });
 function floorRandom(){return Math.floor(random()*palette.length)}
 $('hint').onclick=()=>launch(W*(.16+random()*.68),H*(.14+random()*.3),palette[floorRandom()]);
 function finale(){
  if(!motion.matches){showEnd=performance.now()/1000+7.9;nextShot=0}
  burst(W*.23,H*.3,tone);
  if(!motion.matches)burst(W*.78,H*.26,'#ffd586')
 }
 function stop(){showEnd=0;warp=0;rockets=[];shots=[];sparks=[];flares=[];fx.clearRect(0,0,W,H)}
 window.addEventListener('resize',resize);resize();requestAnimationFrame(animate);
 return {launch,finale,toggle,sfx,stop,setColor}
})();
