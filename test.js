const assert=require('node:assert/strict'),{schedule,makeRound,repeatTwice,merge,key,day}=require('./assets/core'),words=require('./assets/words.json');
assert.equal(words.length,537);
assert.equal(merge(words,words).edits.length,0);
assert.equal(new Set(words.map(w=>w.id)).size,537);
assert.equal(merge(words,[{en:'DNA',zh:'测试'}]).edits[0].id,words.find(w=>w.en==='DNA').id);
assert.throws(()=>merge(words,[{en:'bad'}]));
let t=new Date(2026,11,29,23,50).getTime();
let s=schedule({fav:true},0,t);
assert.ok(s.fav&&s.wrong);
assert.equal(s.due,new Date(2026,11,30).getTime());
for(let i=1;i<=2;i++){s=schedule(s,2,t+1000*i,i);assert.equal(s.step,0);assert.ok(s.wrong)}
for(let n of [1,2,4,7,15,30,60,90,90]){
 let now=s.due;let d=new Date(now);d.setDate(d.getDate()+n);
 s=schedule(s,2,now);assert.equal(s.due,d.getTime());
 assert.equal(schedule(s,2,now+1).step,s.step)
}
assert.ok(!s.wrong);
for(let n of [1,2,5,50,537]){
 let r=makeRound(words.slice(0,n),'test',0),seen={};
 for(;r.i<r.queue.length;r.i++){
  let id=r.queue[r.i].id;seen[id]=(seen[id]||0)+1;
  if(words.findIndex(w=>w.id===id)%2===0){repeatTwice(r,id);repeatTwice(r,id)}
  assert.ok(r.queue.length<=3*n)
 }
 for(let i=0;i<n;i++)assert.equal(seen[words[i].id],i%2===0?3:1)
}
console.log('PASS word IDs, merge, next midnight, 8 delay levels, correction limit 1-537 words');
const {swipeIntent,swipeAction,actions}=require('./assets/motion');
const {pronounce,readTerm}=require('./assets/speech');
for(const width of [240,300,350,560,640]){
 assert.equal(swipeIntent(15,2,10,width),0);
 assert.equal(swipeIntent(-110,2,700,width),-1);
 assert.equal(swipeIntent(110,21,600,width),1);
 assert.equal(swipeIntent(101,180,120,width),0);
 assert.equal(swipeIntent(85,9,95,width),1)
}
assert.equal(swipeAction(false,null,0,1),'know');
assert.equal(swipeAction(false,null,5,-1),'forget');
assert.equal(swipeAction(true,2,0,1),'fix');
assert.equal(swipeAction(true,0,0,1),'');
assert.equal(swipeAction(true,0,0,-1),'next');
for(let m=1;m<=4;m++)assert.equal(swipeAction(false,null,m,-1),'');
for(let [row,frames,time] of Object.values(actions)){
 assert.ok(row>=0&&row<=8&&time>=100&&frames.every(n=>n>=0&&n<8))
}
for(let w of words){const t=readTerm(w);assert.ok(t.trim()&&!/undefined|[αβγδερσ′]/.test(t),w.en)}
for(const [a,b] of [['pre-mRNA','pre messenger R N A'],['type II topoisomerase','type two topoisomerase'],['5′ cap','5 prime cap'],['RNA polymerase III','R N A polymerase three'],['30S subunit','thirty S subunit'],['DNA polymerase δ','D N A polymerase delta'],['qPCR','Q P C R']])assert.equal(pronounce(a),b)
console.log('PASS swipe thresholds, direction mappings, sprite indices, 537 TTS inputs and sample terms');

const fs=require('node:fs');
const questions=JSON.parse(fs.readFileSync('assets/exam.js','utf8').trim().slice('const exam='.length,-1));
assert.equal(questions.length,58)
assert.equal(new Set(questions.map(r=>r[1])).size,58);
for(const row of questions)assert.ok(row.length===5&&row[4].length>=20&&/[\u4e00-\u9fff]/.test(row[4]));
for(const w of words){
  for(const k of ['definition','definitionZh','example','translation','collocation','collocationZh'])assert.ok(w[k]?.length>0);
  assert.ok(!('source' in w)&&!('teacher' in w));
  assert.ok(/^[a-f0-9]{16}$/.test(w.id))
}
const x=words[0],updated=merge(words,[{en:x.en,zh:x.zh,definition:'Changed definition'}]).edits[0];
assert.equal(updated.definitionZh,undefined)
assert.equal(updated.collocationZh,x.collocationZh)
for(const id of ['constructor','__proto__','toString',null,[],{},undefined]){
 const edited=merge(words,[{id,en:'inserted',zh:'新增'}]).edits[0]
 assert.equal(typeof edited.id,'string')
 assert.ok(edited.id.startsWith('user_'))
}
assert.throws(()=>merge(words,[{en:'DNA',zh:'甲'},{en:'dna',zh:'乙'}]))
console.log('PASS bilingual entries, 58 exam answers, reserved IDs, import/translation consistency')
