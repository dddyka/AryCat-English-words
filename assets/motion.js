'use strict';
const motionOff=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const actions={
 idle:[0,[0,0,0,0,0,0,1,2,3,4,5,5,5,5,0,0,0,0,0,0],165],
 'running-right':[1,[0,1,2,3,4,5,6,7],138],
 'running-left':[2,[0,1,2,3,4,5,6,7],138],
 waving:[3,[0,0,1,2,3,2,1,0,0,0,0],210],
 jumping:[4,[0,1,2,3,4,0],160],
 failed:[5,[0,1,2,3,4,5,6,7],200],
 waiting:[6,[0,0,0,1,2,3,4,5,0,0,0,0,0,0],215],
 running:[7,[0,1,2,3,4,5],150],
 review:[8,[0,1,2,3,4,5,0,0,0,0,0],245]
};
function pet(pose,size='mini'){
 return `<span role="img" class="buddy sprite ${size}" data-pose="${pose}" aria-label="星曦"></span>`
}
function frame(el,row,col){
 el.style.backgroundPosition=`${col*100/7}% ${row*10}%`
}
function animatePet(el,pose=el.dataset.pose){
 el._move?.cancel();el._move=null;
 let [row,seq,ms]=actions[pose]||actions.idle;
 frame(el,row,0);if(!el.animate||motionOff())return;
 let once=pose==='jumping'||pose==='failed'||pose==='waving';
 let frames=seq.map(col=>({backgroundPosition:`${col*100/7}% ${row*10}%`,easing:'steps(1,end)'}));
 frames.push(frames[0]);
 let move=el.animate(frames,{duration:ms*seq.length,iterations:once?1:Infinity});
 el._move=move;
 if(once)move.onfinish=()=>{if(el.isConnected&&el._move===move)animatePet(el,'idle')}
}
function hydrate(scope=document){labelPickers(scope);scope.querySelectorAll('.sprite').forEach(el=>animatePet(el))}
function cheer(el){
 const old=el.querySelector('img');
 if(old){old.hidden=true;old.style.display='none';if(!el.querySelector('.sprite'))el.insertAdjacentHTML('beforeend',pet('jumping','large'));
 clearTimeout(el._revert);el._revert=setTimeout(()=>{el.querySelector('.sprite')?.remove();old.hidden=false;old.style.display=''},1250)}
 animatePet(el.querySelector('.sprite'),'jumping');
 toast('慢慢来，每记住一个词都是进步。')
}
function gaze(el,dx,dy){
 if(!el||motionOff())return;
 el._move?.cancel();el._move=null;
 let angle=(Math.round(Math.atan2(dx,-dy)*8/Math.PI)+16)%16;
 frame(el,angle<8?9:10,angle%8)
}
function splashDuration(){return [0,1600,3200,5000][p.intro]??1600}
function mountSplash(){
 const el=$('splash');if(!el)return;
 theme();
 const length=splashDuration();
 if(!length){closeSplash(true);return}
 root.inert=true;bar.inert=true;
 el.style.setProperty('--duration',length+'ms');
 el.querySelector('.hello').classList.add('greet');
 el.onclick=()=>closeSplash();
 setTimeout(()=>closeSplash(),length)
}
function closeSplash(immediate=false){
 const el=$('splash');if(!el||el.classList.contains('leaving'))return;
 el.classList.add('leaving');root.inert=false;bar.inert=false;
 if(immediate||motionOff())el.remove();else setTimeout(()=>el.remove(),200)
}
function swipeIntent(dx,dy,ms,width){
 const dist=Math.abs(dx);
 if(dist<Math.abs(dy)*1.6)return 0;
 const threshold=Math.max(58,Math.min(104,width*.245));
 const quick=dist>=Math.max(44,width*.125)&&ms<=235&&dist/Math.max(1,ms)>.55;
 return dist>=threshold||quick?Math.sign(dx):0
}
function swipeAction(answer,grade,mode,direction){
 if(!direction)return '';
 if(answer)return direction<0?'next':grade===2?'fix':'';
 return mode===0||mode===5?(direction<0?'forget':'know'):''
}
const commandText={next:'下一词',fix:'记错了',know:'已经记住',forget:'忘记'};
let resetGestures=()=>{},suppressClickUntil=0;
if(typeof document!=='undefined'){
 document.addEventListener('click',e=>{
  if(e.detail&&performance.now()<suppressClickUntil){e.preventDefault();e.stopImmediatePropagation()}
 },true)
}
function wire(){
 const studyPage=screen==='study',card=$('card'),c=studyPage?card:root;
 if(!c||studyPage&&!shown&&![0,5].includes(p.mode))return;
 let drag=null,locked=false,anim=null;
 const events=[],petEl=card?.querySelector('.sprite');
 const hint=document.createElement('div');
 hint.className='gestureTip';hint.setAttribute('aria-hidden','true');document.body.appendChild(hint);
 if(studyPage){
  card.classList.add('swipeable');
  commandText.next=session.i===session.queue.length-1?'本轮小结':'下一词';
  const desc=document.createElement('div');desc.className='directions';
  desc.innerHTML=`<span>← ${shown?commandText.next:'忘记'}</span>${!shown||graded===2?'<span>'+(shown?'记错了':'已经记住')+' →</span>':''}`;
  card.before(desc)
 }
 function on(name,fn){events.push([name,fn]);document.addEventListener(name,fn,true)}
 function clear(){
  drag=null;hint.textContent='';c.classList.remove('dragging','armed','red','green');c.style.transform='';
  if(petEl&&petEl.isConnected&&!petEl._move)animatePet(petEl,'idle')
 }
 resetGestures=()=>{
  for(let [k,fn] of events)document.removeEventListener(k,fn,true);
  if(anim){anim.onfinish=anim.oncancel=null;anim.cancel()}
  clear();hint.remove();resetGestures=()=>{}
 };
 const action=d=>studyPage?swipeAction(shown,graded,p.mode,d):d&&tab-d>=0&&tab-d<tabs.length?'tab':'';
 on('pointerdown',e=>{
  if(drag&&drag.id!==e.pointerId){clear();return}
  if(!e.isPrimary||e.button!==0||locked||pending||root.inert)return;
  suppressClickUntil=0;
  if(e.clientX<17||e.clientX>innerWidth-17||e.target.closest('input,select,textarea,summary,details,a,nav,#splash,[contenteditable],#fav,.circle'))return;
  if(window.getSelection()?.toString())return;
  drag={x:e.clientX,y:e.clientY,t:e.timeStamp,id:e.pointerId,h:false,width:Math.min(innerWidth,600),peak:0}
 });
 on('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y,x=Math.abs(dx),y=Math.abs(dy);
  if(!drag.h){
   if(Math.max(x,y)<10)return;
   if(x<y*1.5){clear();return}
   drag.h=true;c.classList.add('dragging');
   try{root.setPointerCapture(e.pointerId)}catch{}
  }
  suppressClickUntil=performance.now()+380;
  if(y>Math.max(32,x*1.15)){clear();return}
  let d=Math.sign(dx),cmd=action(d);
  drag.peak=Math.max(x,drag.peak);
  let armed=!!cmd&&x>=drag.peak*.6&&!!swipeIntent(dx,dy,1000,drag.width);
  c.classList.toggle('armed',armed);c.classList.toggle('red',cmd==='forget'||cmd==='fix');c.classList.toggle('green',cmd==='know'||cmd==='next');
  const slide=cmd?d*Math.min(106,x*(studyPage?.57:.36)):dx*.075;
  if(!motionOff())c.style.transform=`translate3d(${slide}px,0,0) rotate(${studyPage?slide*.014:0}deg)`;
  hint.textContent=cmd?(cmd==='tab'?tabs[tab-d]:(armed?'松手 · ':'')+commandText[cmd]):'';
  hint.classList.toggle('ready',armed);hint.classList.toggle('negative',cmd==='forget'||cmd==='fix');
  if(petEl){let box=petEl.getBoundingClientRect();gaze(petEl,e.clientX-box.left-box.width/2,e.clientY-box.top-box.height/2)}
 });
 on('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  let d=swipeIntent(dx,dy,e.timeStamp-drag.t,drag.width),cmd=action(d);
  if(drag.h)suppressClickUntil=performance.now()+380;
  if(!drag.h||Math.abs(dx)<drag.peak*.6||!cmd){clear();return}
  locked=true;drag=null;c.classList.remove('dragging');hint.textContent='';
  const commit=()=>{
   if(!studyPage){go(tab-d);if(!motionOff())root.animate([{transform:'translateX('+(-d*40)+'px)',opacity:.65},{transform:'none',opacity:1}],{duration:150,easing:'ease-out'});return}
   if($('card')!==card||screen!=='study')return;
   if(cmd==='next')next();else if(cmd==='fix')record(0,true);else record(cmd==='know'?2:0)
  };
  if(!motionOff()&&c.animate){
   anim=c.animate([{transform:c.style.transform||'none',opacity:1},{transform:'translateX('+(d*(studyPage?36:17))+'%)',opacity:.15}],{duration:105,fill:'forwards',easing:'ease-out'});
   anim.onfinish=commit;anim.oncancel=()=>{locked=false;clear()}
  }else commit()
 });
 for(let event of ['pointercancel','lostpointercapture'])on(event,e=>{if(drag?.id===e.pointerId&&(event==='pointercancel'||e.target===root))clear()})
}
if(typeof module!=='undefined')module.exports={swipeIntent,swipeAction,actions};
