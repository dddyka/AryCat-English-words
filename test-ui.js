// Temporary isolated Chromium test page only. The host provides a mock voice and widget API.
function testUI(){
 let ok=[],assert=(v,s)=>{if(!v)throw Error(s);ok.push(s)};
 try{
 assert(!!$('firstName')&&!bar.innerHTML,'onboarding');
 $('firstName').value='Ary Cat';$('firstName').closest('form').requestSubmit();
 assert(p.named&&root.innerText.includes('Ary Cat'),'name saved');
 p.pack=2;let name=p.name;p.shuffle=false;p.goal=10;
 start('daily');let w=current(),one=w.id;
 assert(calls.at(-1)===w.speak,'auto voice');
 assert(!shown&&root.innerText.includes('已经记住'),'two choices');
 fav(w);record(2);assert(graded===2&&state(w).step===1&&session.queue.length===10,'first pass');
 record(0,true);assert(state(w).wrong&&state(w).step===0&&state(w).fav&&today().good===0&&today().count===1,'undo + favorite');
 assert(summary.again===2&&session.queue.length===12,'widget pending');
 assert(JSON.parse(localStorage.getItem('ary.v1')).round.queue.length===12,'persist queue');
 back();resume();assert(shown&&graded===0,'resume result');
 next();let seen=[];
 while(screen==='study'){seen.push(current().id);record(2);next()}
 assert(seen.filter(id=>id===one).length===2&&new Set(seen).size===10,'two retries');
 assert(today().fresh===10&&today().count===12&&summary.again===0,'count');
 assert(state(w).due>Date.now()&&state(w).wrong,'next day');
 go(0);start('daily');assert(!screen,'no automatic repeats');
 openLib(2);assert(subset().length===1&&filters.length===5,'five filters');
 p.mode=1;start('group');check(choices.findIndex(t=>t.id!==one));assert(graded===0,'wrong choice');
 next();record(0);next();record(0);next();assert(screen==='done'&&session.total===3,'bounded errors');
 for(let mode of [1,2,3,4,5]){
  openLib(2);p.mode=mode;let before=calls.length;start('group');
  assert(calls.length===before+([1,4].includes(mode)?1:0),'speech '+mode);
  if(mode===3)check(w.en);else if(mode===5)record(2);else check(choices.indexOf(w));
  assert(graded===2&&session.queue.length===1,'correct '+mode);next()
 }
 go(0);p.mode=0;p.auto=false;let old=calls.length;start('rush');assert(calls.length===old,'mute');
 loop();assert(playing&&calls.length===old+1,'continuous');halt();
 openLib(0);$('wordSearch').value='Pribnow';$('wordSearch').dispatchEvent(new Event('input'));assert(subset().length===1,'search');
 go(3);receive(JSON.stringify([{en:w.en,zh:'测试'}]));commit();assert(state(w).fav,'merge');
 for(let size of [14,16,22]){p.size=size;for(let t of [0,1,2,3]){go(t);if(document.documentElement.scrollWidth>innerWidth+1)throw Error('overflow '+t+' '+size)}}
 assert(true,'layout');
 document.body.innerHTML='<h1>PASS '+ok.length+'</h1><div style="font-size:14px">'+ok.join('<br>')+'</div>'
 }catch(e){document.body.innerText='FAIL '+e.message+' '+e.stack}
}
function gestureTest(){
 let results=[];
 const ok=(test,msg)=>{if(!test)throw Error(msg);results.push(msg)};
 try{
  const initial=$('splash');ok(initial&&initial.style.getPropertyValue('--duration')==='1600ms','default 1.6 seconds');
  initial.querySelector('button').click();ok(initial.classList.contains('leaving'),'skip button');
  initial.remove();onboard(true);p.shuffle=false;start('daily');
  function drag(points,source='#card'){
   const c=$('card'),target=document.querySelector(source);
   for(let j=0;j<points.length;j++){
    let [x,y,type,id]=points[j];
    target.dispatchEvent(new PointerEvent(type||(j===0?'pointerdown':j===points.length-1?'pointerup':'pointermove'),{bubbles:true,clientX:x,clientY:y,pointerId:id||1,isPrimary:!id||id===1,button:0,pointerType:'touch'}))
   }
   // Commit an animation deterministically like the browser's finish event.
   for(let anim of c.getAnimations())if(anim.onfinish){let f=anim.onfinish;anim.onfinish=null;anim.finish();f()}
  }
  let right=[[110,260],[180,258],[238,260]],left=[[240,260],[175,251],[94,252]];
  drag([[125,320],[142,320],[155,320]]);ok(!shown,'short drag');
  drag([[12,255],[122,255],[190,250]]);ok(!shown,'system edge');
  drag([[101,320],[118,405],[225,420]]);ok(!shown,'scroll lock');
  drag([[101,320],[180,411],[200,425]]);ok(!shown,'diagonal');
  drag([[110,210],[227,211],[144,215],[140,214]]);ok(!shown,'return to center');
  drag([[125,320],[230,320],[231,322,'pointercancel'],[240,320]]);ok(!shown,'cancel');
  drag([[125,320],[220,321],[145,325,'pointerdown',2],[262,320]]);ok(!shown,'multitouch');
  drag(right,'#fav');ok(!shown,'button excluded');
  drag(right);ok(graded===2&&today().count===1,'right remembers');
  drag(right);ok(graded===0&&today().count===1&&session.queue.length===27,'right corrects once');
  drag(right);ok(session.i===0&&session.queue.length===27,'blocked duplicate');
  drag(left);ok(!shown&&session.i===1,'left advances');
  drag(left);ok(graded===0&&session.queue.length===29,'left forgets');
  drag(left);ok(!shown&&session.i===2,'next after mistake');
  go(3);audioOptions({loading:false,error:'',engines:[{id:'',label:'default'}],engine:'',voices:[{id:'A',label:'UK'},{id:'B',label:'US'}],active:'A',selected:''});
  let sample;api.chooseVoice=id=>sample=id;pickVoice(2);ok(sample==='B','manual voice choice');
  audioOptions({...sound,active:'B',selected:'B'});ok(calls.at(-1).includes('polymerase three'),'sample after voice change');
  document.body.innerHTML='<h1>PASS '+results.length+'</h1>'+results.join('<br>')
 }catch(e){document.body.innerText="FAIL "+e.message+" "+e.stack}
}

