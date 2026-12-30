'use strict';
const day=()=>{let d=new Date();return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>('0'+n).slice(-2)).map((x,i)=>i?x:d.getFullYear()).join('-')};
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const key=s=>s.normalize('NFKC').trim().replace(/\s+/g,' ').replace(/[–−‑]/g,'-').replace(/′/g,"'");
// Search tolerates mixed Chinese/English spacing, full-width input and dash variants.
const searchKey=value=>key(value||'').toLowerCase().replace(/[\s\u200b\u00ad‐‑‒–—−-]+/g,'').replace(/[’‘]/g,"'");
function schedule(old,grade,now=Date.now(),retry=0){
 const s={...old}, correct=grade===2;
 if(!correct){
  s.step=0;s.wrong=true;s.misses=(s.misses||0)+1
 }else if(!retry&&(!s.due||s.due<=now)){
  s.step=Math.min(8,(s.step||0)+1);
  if(s.step>=2)s.wrong=false
 }
 if(!correct||!s.due||s.due<=now){
  const date=new Date(now),gap=[1,1,2,4,7,15,30,60,90][s.step||0];
  date.setHours(0,0,0,0);date.setDate(date.getDate()+gap);s.due=date.getTime()
 }
 s.last=now;return s
}
function makeRound(arr,kind,mode){
 return {queue:arr.map(w=>({id:w.id,retry:0})),kind,mode,date:day(),i:0,result:null,total:0,ok:0,errors:[]}
}
function repeatTwice(r,id){
 if(r.queue[r.i].retry||r.queue.slice(r.i+1).some(t=>t.id===id))return;
 // Prefer two and then four intervening cards. A short queue ends with its pending retries.
 r.queue.splice(Math.min(r.i+3,r.queue.length),0,{id,retry:1});
 r.queue.splice(Math.min(r.i+8,r.queue.length),0,{id,retry:2})
}
function merge(base,incoming){
 if(!Array.isArray(incoming)||!incoming.length||incoming.length>3500)throw Error('须导入非空 JSON 数组，最多 3500 条');
 let all=new Map(base.map(w=>[key(w.en).toLowerCase(),w])),ids=new Set(base.map(w=>w.id)),edits=[];
 let seen=new Set();
 for(let x of incoming){
  if(!x||['en','zh'].some(k=>typeof x[k]!=='string'||!x[k].trim()||x[k].length>200))throw Error('每条需要 en 和 zh');
  let name=key(x.en).toLowerCase(),old=all.get(name);
  if(seen.has(name))throw Error('文件内英文重复，请先合并');seen.add(name);
  let id=old?.id||(/^[a-zA-Z0-9_-]{6,80}$/.test(x.id)&&typeof x.id==='string'&&!(x.id in Object.prototype)&&!ids.has(x.id)?x.id:'user_'+Date.now()+'_'+edits.length);
  if(!old&&ids.has(id))throw Error('编号冲突');
  let w=old?{...old}:{id,en:x.en.trim(),chapter:'我的导入',level:1,aliases:[]};
  for(let k of ['zh','definition','definitionZh','collocationZh','example','translation','collocation','ipa','speak','chapter'])if(typeof x[k]==='string'&&x[k].length<=2000)w[k]=x[k];
  for(let k of ['aliases'])if(Array.isArray(x[k])&&x[k].every(t=>typeof t==='string'))w[k]=x[k];
  if([1,2,3].includes(x.level))w.level=x.level;
  if(old)for(const k of ['definition','collocation']){
   if(w[k]!==old[k]&&typeof x[k+'Zh']!=='string')delete w[k+'Zh']
  }
  if(!w.chapter)w.chapter='我的导入';
  if(!old||JSON.stringify(old)!==JSON.stringify(w))edits.push(w);
  ids.add(id);all.set(name,w)
 }
 return {words:[...all.values()],edits}
}
if(typeof module!=='undefined')module.exports={repeatTwice,makeRound,schedule,merge,key,day,shuffle};
