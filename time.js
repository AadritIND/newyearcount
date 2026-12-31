'use strict';
const Midnight=(()=>{
 const formatters=new Map();
 function wall(ms,zone){
  if(!formatters.has(zone))formatters.set(zone,new Intl.DateTimeFormat('en-GB',{
   timeZone:zone,year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23'
  }));
  const obj={};
  for(const p of formatters.get(zone).formatToParts(ms))if(p.type!=='literal')obj[p.type]=Number(p.value);
  return Date.UTC(obj.year,obj.month-1,obj.day,obj.hour,obj.minute,obj.second)
 }
 function getTarget(ms,zone){
  const local=new Date(wall(ms,zone));
  const jan1=local.getUTCMonth()===0 && local.getUTCDate()===1;
  const year=Math.max(2027,local.getUTCFullYear()+(jan1?0:1));
  const midnight=Date.UTC(year,0,1);
  let target=midnight;
  for(let i=0;i<3;i++)target+=midnight-wall(target,zone);
  return {year,target}
 }
 function state(now,target,demoStart){
  const demo=demoStart!==null && now<demoStart+19000 && !(now>=target-11000 && demoStart<target);
  const seconds=Math.max(0,Math.ceil(((demo?demoStart+10000:target)-now)/1000));
  const parts=[Math.floor(seconds/86400),Math.floor(seconds/3600)%24,Math.floor(seconds/60)%60,seconds%60].map(x=>String(x).padStart(2,'0'));
  return {demo,seconds,parts,mode:seconds>10?'live':seconds>0?'final':'ending'}
 }
 return {getTarget,state}
})();
if(typeof module!=='undefined')module.exports=Midnight;

