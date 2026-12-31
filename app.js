'use strict';
(()=>{
const $=s=>document.getElementById(s),app=$('app'),motion=matchMedia('(prefers-reduced-motion:reduce)');
const paths=[
 'M83 0C28 0 1 27 1 83V147Q1 230 83 230T165 147V83Q165 0 83 0ZM83 50Q105 50 105 78V152Q105 180 83 180T61 152V78Q61 50 83 50Z',
 'M1 48L65 3H130V227H67V69L1 110Z',
 'M3 81V71Q3 0 84 0C136 0 163 24 163 66C163 99 148 118 111 147L74 176H163V227H2V183Q2 163 21 146L82 96Q103 79 103 67Q103 48 83 48Q61 48 61 72V81Z',
 'M2 70C2 26 31 0 83 0Q159 0 159 61Q159 95 131 108C153 115 165 129 165 159Q165 230 82 230T0 156H59Q59 182 83 182T106 159Q106 136 76 136H58V90H76Q102 90 102 68T82 47Q60 47 60 70Z',
 'M78 3H143V131H166V180H143V227H86V180H0V130ZM86 131V68L47 131Z',
 'M12 3H157V52H64L61 89Q74 78 101 78Q165 78 165 149Q165 230 81 230Q3 230 1 160H61Q61 181 82 181Q106 181 106 151Q106 123 82 123Q67 123 58 135H4Z',
 'M162 66H104Q101 47 84 47Q59 47 59 85V96Q73 79 105 79Q165 79 165 149Q165 230 83 230Q1 230 1 145V90Q1 0 85 0Q155 0 162 66ZM83 124Q59 124 59 154T83 184Q106 184 106 154T83 124Z',
 'M1 3H165V53C133 95 104 165 97 227H31Q44 126 100 56H1Z',
 'M83 0Q159 0 159 60Q159 95 132 108Q165 121 165 162Q165 230 83 230Q1 230 1 162Q1 121 34 108Q7 95 7 60Q7 0 83 0ZM83 43Q62 43 62 66T83 89T104 66T83 43ZM83 132Q59 132 59 158T83 184T107 158T83 132Z',
 'M4 164H62Q65 183 82 183Q107 183 107 145V134Q93 151 61 151Q1 151 1 81Q1 0 83 0Q165 0 165 85V140Q165 230 81 230Q11 230 4 164ZM83 106Q107 106 107 76T83 46Q60 46 60 76T83 106Z'
];
const cells=Array.from({length:4},()=>{
 const el=document.createElement('div');el.className='digit';$('digits').append(el);return el
});
const paper=document.createElement('canvas');paper.width=paper.height=120;
const brush=paper.getContext('2d'),speckle=brush.createImageData(120,120);
for(let k=0;k<speckle.data.length;k+=4){
 const value=Math.random()*255;speckle.data[k]=speckle.data[k+1]=speckle.data[k+2]=value;speckle.data[k+3]=30
}
brush.putImageData(speckle,0,0);
const texture=paper.toDataURL();
let faceId=0;
function face(n){
 const node=document.createElement('div');node.className='face';
 const key='f'+faceId++;
 node.innerHTML='<svg viewBox="0 0 166 230" preserveAspectRatio="none"><defs>'+
 '<linearGradient id="'+key+'" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="#fffdf5"/><stop offset=".7" stop-color="#fff8ec"/><stop offset="1" stop-color="#efe6d9"/></linearGradient>'+
 '<pattern id="t'+key+'" width="120" height="120" patternUnits="userSpaceOnUse"><image href="'+texture+'" width="120" height="120"/></pattern>'+
 '</defs><g fill-rule="evenodd"><path d="'+paths[n]+'" fill="#978d83" transform="translate(0,2.3)"/><path d="'+paths[n]+'" fill="url(#'+key+')"/><path d="'+paths[n]+'" fill="url(#t'+key+')"/></g></svg>';
 return node
}
function setYear(y,roll=true){
 $('year').setAttribute('aria-label',String(y));
 String(y).split('').forEach((digit,i)=>{
  const c=cells[i];if(c.dataset.value===digit)return;
  const old=c.lastElementChild,next=face(+digit);
  c.dataset.value=digit;
  c.replaceChildren(next);
  if(!old||!roll||motion.matches)return;
  c.prepend(old);c.style.perspective='680px';
  const options={duration:880,easing:'cubic-bezier(.19,.96,.31,1)',fill:'both'};
  old.animate([{transform:'translateY(0) rotateX(0)',opacity:1},{transform:'translateY(-78%) rotateX(95deg)',opacity:0}],{...options,duration:600}).onfinish=()=>old.remove();
  next.animate([{transform:'translateY(52%) rotateX(-86deg)',opacity:0},{transform:'translateY(-3%) rotateX(3deg)',opacity:1,offset:.67},{transform:'none',opacity:1}],options)
 })
}
let toastTimer;
function toast(text){
 clearTimeout(toastTimer);$('toast').textContent=text;$('toast').classList.add('show');
 toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2450)
}
const store={
 get(key){try{return localStorage.getItem('midnight:'+key)}catch{return null}},
 put(key,val){try{localStorage.setItem('midnight:'+key,val);return true}catch{return false}}
};
const local=Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Kolkata';
const cities=[
 ['Mumbai, IN','Asia/Kolkata'],['New Delhi, IN','Asia/Kolkata'],['Bengaluru, IN','Asia/Kolkata'],['My device',local],
 ['Auckland, NZ','Pacific/Auckland'],['Sydney, AU','Australia/Sydney'],['Tokyo, JP','Asia/Tokyo'],['Singapore, SG','Asia/Singapore'],['Kathmandu, NP','Asia/Kathmandu'],['Dubai, AE','Asia/Dubai'],['Paris, FR','Europe/Paris'],['London, UK','Europe/London'],['São Paulo, BR','America/Sao_Paulo'],['New York, US','America/New_York'],['Chicago, US','America/Chicago'],['Los Angeles, US','America/Los_Angeles'],['Honolulu, US','Pacific/Honolulu']
];
let city=cities.find(([s])=>s===store.get('city'))||cities[0],goal,previous,mode,wasDemo=false,demoStart=null;
const nums=[...document.querySelectorAll('#clock strong')];
const show=(id,yes)=>{$(id).hidden=!yes};
let entryTimer;
function sync(){
 goal=Midnight.getTarget(Date.now(),city[1]);$('city').textContent=city[0];
 document.title='Midnight — '+goal.year+' New Year Countdown';
 $('zone').title='Change time zone · '+city[1];
 $('wishTag').textContent=goal.year+' wishlist';wishState();
 previous=undefined;tick()
}
function action(id,icon,label){
 const button=$(id);button.querySelector('use').setAttribute('href','#'+icon);button.querySelector('span').textContent=label
}
function tick(){
 const now=Date.now();
 if(now>=goal.target+86400000){sync();return}
 const {demo,mode:stage,seconds,parts}=Midnight.state(now,goal.target,demoStart);
 if(!demo)demoStart=null;
 if(seconds===previous&&wasDemo===demo)return;
 const change=mode!==stage||demo!==wasDemo||previous===undefined;
 if(change){
  clearTimeout(entryTimer);
  if(wasDemo&&!demo)Sky.stop();
  const intro=mode===undefined&&stage==='live'&&!motion.matches&&seconds>16;
  setYear(stage==='final'||intro?goal.year-1:goal.year);
  app.classList.toggle('entering',intro);
  if(intro)entryTimer=setTimeout(()=>{
   if(mode==='live')setYear(goal.year);
   app.classList.remove('entering')
  },1050);
  if(stage==='final'||stage==='ending'){
   for(const d of document.querySelectorAll('dialog[open]'))d.close()
  }
  app.classList.toggle('final',stage==='final');app.classList.toggle('ending',stage==='ending');
  show('clock',stage==='live');show('lastTen',stage==='final');show('greeting',stage==='ending');
  $('headline').textContent=stage==='live'?'New Year Countdown':stage==='final'?(demo?'Midnight preview':'The final countdown'):'We made it, yaar!';
  if(demo)action('preview','x','Back to live');
  else if(stage==='ending')action('preview','again','Replay midnight');
  else if(stage==='final'||seconds<=30)action('preview','fire','Fireworks');
  else action('preview','play','Preview midnight');
  $('preview').setAttribute('aria-pressed',String(demo));
  if(stage==='ending'&&mode!=='ending'){Sky.finale();Sky.sfx('shift')}
  if(stage==='final')Sky.sfx('shift');
  mode=stage;wasDemo=demo
 }
 if(stage==='live'){
  if(seconds===30)action('preview','fire','Fireworks');
  $('clock').classList.toggle('long',parts[0].length>2);
  nums.forEach((el,i)=>{
   if(el.textContent===parts[i])return;
   el.textContent=parts[i];
   if(previous!==undefined&&!motion.matches&&el.animate)el.animate([{opacity:.35,transform:'translateY(-11%)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'})
  })
 }
 app.dataset.intensity=stage==='final'?String(.12+.9*((11-seconds)/10)**2):'0';
 if(stage==='final'){
  const number=$('lastTen').querySelector('strong');number.textContent=seconds;
  if(!motion.matches)number.animate([{opacity:0,transform:'scale(.68) translateY(15%)'},{opacity:1,transform:'scale(1.13)',offset:.32},{opacity:1,transform:'none'}],{duration:620,easing:'ease-out'});
  Sky.sfx('tick')
 }
 previous=seconds
}
$('preview').onclick=()=>{
 if(demoStart!==null){demoStart=null;tick();return}
 if(previous>0&&previous<=30){$('hint').click();return}
 demoStart=Date.now();tick()
};
function citiesList(){
 const query=$('search').value.trim().toLowerCase();
 $('cities').replaceChildren();
 cities.filter(a=>a.join(' ').toLowerCase().includes(query)).forEach(a=>{
  const item=document.createElement('button'),label=document.createElement('span'),time=document.createElement('span');
  label.textContent=a[0];
  time.textContent=new Intl.DateTimeFormat('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true,timeZone:a[1]}).format(new Date());
  item.setAttribute('aria-pressed',String(a===city));item.append(label,time);$('cities').append(item);
  item.onclick=()=>{
   city=a;store.put('city',a[0]);$('places').close();demoStart=null;Sky.stop();sync();toast('Counting down with '+a[0])
  }
 });
 if(!$('cities').children.length)$('cities').textContent='No cities found.'
}
$('search').oninput=citiesList;
$('zone').onclick=()=>{$('search').value='';citiesList();$('places').showModal();$('search').focus()};
for(const d of document.querySelectorAll('dialog')){
 d.querySelector('.close').onclick=()=>d.close();
 d.onclick=e=>{
  if(e.target!==d)return;
  const b=d.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close()
 }
}
let memory={};
const wishKey=()=>'wish'+goal.year;
const getWish=()=>memory[wishKey()]??store.get(wishKey())??'';
function wishState(){
 const saved=!!getWish();
 show('pinned',saved);show('removeWish',saved);
 action('wish','star',saved?'My wish':'Make a wish');
 $('wishTitle').textContent=saved?'Your wish is up there.':'Manifest kar le.';
 $('count').textContent=$('message').value.length+' / 180'
}
$('message').oninput=()=>{$('message').setCustomValidity('');$('count').textContent=$('message').value.length+' / 180'};
$('pinned').onclick=$('wish').onclick=()=>{
 $('message').value=getWish();$('message').oninput();wishState();
 $('wishes').showModal();$('message').focus()
};
$('wishForm').onsubmit=e=>{
 e.preventDefault();const val=$('message').value.trim();
 if(!val){$('message').setCustomValidity('Write a wish first.');$('message').reportValidity();return}
 memory[wishKey()]=val;const saved=store.put(wishKey(),val);
 $('wishes').close();wishState();
 const b=$('pinned').getBoundingClientRect();
 Sky.launch(b.left+b.width/2,b.top+b.height/2);
 toast(saved?'Wish set. Ab universe ki baari.':'Wish pinned for this session.')
};
$('removeWish').onclick=()=>{
 memory[wishKey()]='';store.put(wishKey(),'');$('message').value='';$('wishes').close();wishState();toast('Wish removed')
};
const scenes=[...document.querySelectorAll('[data-art]')];
function switchScene(item,announce=true){
 const scene=item.dataset.art;app.dataset.scene=scene;
 for(const b of scenes){
  const on=b===item;b.setAttribute('aria-pressed',String(on));$(b.dataset.art).classList.toggle('active',on)
 }
 Sky.setColor();
 if(announce){Sky.sfx('shift');toast(item.title);store.put('art',scene)}
}
for(const b of scenes)b.onclick=()=>switchScene(b);
switchScene(scenes.find(b=>b.dataset.art===store.get('art'))||scenes[0],false);
$('sound').onclick=async()=>{
 try{
  const on=await Sky.toggle();$('soundText').textContent=on?'Sound on':'Sound off';
  $('sound').setAttribute('aria-pressed',String(on))
 }catch{toast('Sound is unavailable in this browser.')}
};
function focusMode(on){
 app.classList.toggle('focus',on);
 $('full').setAttribute('aria-pressed',String(on));
 $('full').title=on?'Exit full view':'Full screen';
 $('full').setAttribute('aria-label',$('full').title);
 $('full').querySelector('use').setAttribute('href',on?'#shrink':'#expand')
}
$('full').onclick=async()=>{
 if(document.fullscreenElement){await document.exitFullscreen();return}
 if(app.classList.contains('focus')){focusMode(false);return}
 try{await document.documentElement.requestFullscreen()}catch{focusMode(true)}
};
document.addEventListener('fullscreenchange',()=>focusMode(!!document.fullscreenElement));
document.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]')||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 if(e.key==='Escape'){
  if(demoStart!==null){demoStart=null;tick()}
  if(!document.fullscreenElement)focusMode(false)
 }
 if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('hint').click()}
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  const n=scenes.findIndex(b=>b.dataset.art===app.dataset.scene);
  switchScene(scenes[(n+(e.key==='ArrowLeft'?2:1))%3])
 }
});
sync();setInterval(tick,100);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tick();Sky.setColor()}});
})();
