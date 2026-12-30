'use strict';
const $=id=>document.getElementById(id),root=$('root'),bar=$('bar'),api=window.Ary;
const esc=v=>String(v??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const icons=['M3 5Q8 3 12 6Q16 3 21 5V19Q16 17 12 20Q8 17 3 19ZM12 6V20','M3 4H7V20H3ZM10 4H14V20H10ZM16 5L19 4L22 19L19 20Z','M3 11A9 9 0 1 1 6 19M3 4V11H10M12 7V12L15 14','M4 6H12M16 6H20M4 18H8M12 18H20M4 12H15M19 12H20M12 6a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M8 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M15 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0','M4 9H8L13 5V19L8 15H4ZM16 9Q19 12 16 15M19 6Q24 12 19 18','M15 5L8 12L15 19'];
const icon=i=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg>`;
const btn=(s,fn,c='soft')=>`<button class="${c}" onclick="${fn}">${s}</button>`;
const options=(items,x)=>items.map((a,i)=>`<option value="${i}" ${i===x?'selected':''}>${esc(a)}</option>`).join('');
const tabs=['学习','词库','复习','设置'],modes=['单词卡','英选中','中选英','拼写','听音辨词','定义背诵'];
const defaults={name:'Ary',goal:25,mode:0,shuffle:true,rate:1,size:16,theme:0,full:false,auto:true,intro:1,tone:0,hue:210,pack:0,pause:1};
let db=JSON.parse(localStorage.getItem('ary.v1')||'{"prefs":{},"state":{},"logs":{},"custom":[]}'),p={...defaults,...db.prefs};
// v1 saved the old default (index 2) even when the setting was never changed.
function introChoice(settings){
 const i=settings?.intro;
 return Number.isInteger(i)&&i>=0&&i<=3&&(i!==2||settings.introV2===true)?i:defaults.intro
}
p.intro=introChoice(p);p.introV2=true;
if(!p.voiceV2){p.auto=true;p.voiceV2=true}
let words=[],chapters=[],tab=0,screen='',filter=0,chapter=0,q='',limit=35,session,detail,shown=false,graded=null,choices=[],playing=false,timer,blink,quiz=0,revealed=false,attempt='',draft='',saveFail=false;
const state=w=>db.state[w.id]||{}, due=w=>state(w).due<=Date.now(),today=()=>db.logs[day()]||{fresh:0,count:0,good:0};
function toast(t){clearTimeout(blink);$('notice').textContent=t;blink=setTimeout(()=>$('notice').textContent='',2600)}
function save(){
 db.prefs=p;
 try{localStorage.setItem('ary.v1',JSON.stringify(db));saveFail=false;sync();return true}catch(e){saveFail=true;toast('空间不足，保存失败。请导出备份并释放空间');return false}
}
function pref(k,v){
 if(screen==='study')halt();
 if(k==='mode'&&active())db.round.mode=v;
 p[k]=v;theme();save();render();
 if(k==='auto'&&v&&screen==='study'&&(shown||p.mode<2||p.mode===4))sayCurrent()
}
const night=matchMedia('(prefers-color-scheme:dark)');
function theme(){
 let dark=p.theme===2||(p.theme===0&&night.matches);
 document.documentElement.classList.toggle('night',dark);
 document.documentElement.style.fontSize=p.size+'px';
 applyColors(dark);
 api?.display(dark,screen==='study'&&p.full,paletteHue())
}
night.addListener(theme)
function init(w){
 words=w;wordIndex=words.map(indexWord);byId=new Map(words.map(t=>[t.id,t]));
 if(db.round&&(!active()||db.round.queue.some(t=>!byId.has(t.id))))delete db.round;
 theme();sync();chapters=['全部章节',...new Set(w.map(t=>t.chapter))];render();openWidget()
}
let stock=new Map();
mountSplash();
fetch('words.json').then(x=>x.json()).then(w=>{
 stock=new Map(w.map(v=>[v.id,v]));
 let merged;
 try{merged=db.custom.length?merge(w,db.custom).words:w}
 catch(_){merged=w;toast('自定义词库无法合并，已保留本地副本')}
 init(merged)
}).catch(()=>{root.textContent='词库载入失败，请保留数据并检查安装包。'})
function halt(){clearNarration();cancelClip();clearTimeout(timer);if(playing)$('notice').textContent='';playing=false;api?.stop();if($('loop'))$('loop').textContent='连续听'}
function go(t){pending=null;halt();tab=t;screen='';render(true)}
function back(){
 if($('splash')){closeSplash(true);return}
 if(pending){pending=null;render(true);return}
 if(screen==='menu'){halt();if(menuPath.length>1){menuPath.pop();render(true)}else go(tab);return}
 if(screen==='exam'){showQuestions(false);return}
 if(screen==='questions'){go(tab);return}
 if(screen==='detail'){go(tab);window.scrollTo(0,listY);return}
 if(screen==='study'||screen==='done')go(tab);
 else if(tab)go(0);else api?.leave()
}
function render(top=false){
 resetGestures();
 root.querySelectorAll('.sprite').forEach(el=>el._move?.cancel());
 theme();
 if(!p.named){root.className='';bar.innerHTML='';root.innerHTML=welcome();const wave=$('wave');
  const settle=()=>{if(wave?.isConnected){wave.outerHTML=pet('idle','welcomeCat');hydrate(root)}};
  if(motionOff())settle();else setTimeout(settle,1450+(document.getElementById('splash')?splashDuration():0));
  return}
 root.className=screen?'study':'';
 bar.innerHTML=screen?'':tabs.map((s,i)=>btn(icon(i)+s,'go('+i+')',tab===i?'soft':'')).join('');
 root.innerHTML=screen==='study'?study():screen==='done'?finish():screen==='detail'?view():screen==='exam'?paper():screen==='questions'?questionPage():screen==='menu'?menuPage():[home,library,review,settings][tab]();
 hydrate(root);if(top)window.scrollTo(0,0);
 if(!screen&&tab===1){
  bindSearch($('wordSearch'),value=>{q=value;limit=35;renderWords()});
  renderWords()
 }
 if(screen==='questions')bindSearch($('examSearch'),value=>{query=value;$('questions').innerHTML=questionList()});
 if(screen==='study'||!screen)wire();
}
function header(t,n=''){return `<div class="head"><div class="flex">${pet(['idle','running-right','review','waiting'][tab])}<h1>${t}</h1></div><span class="small">${n}</span></div>`}
function stats(){let learnt=words.filter(w=>state(w).last).length,master=words.filter(w=>state(w).step>=3).length;
 return `<div class="stats"><div><b>${learnt} / ${words.length}</b><small>已学</small></div><div><b>${Math.round(100*master/words.length)}%</b><small>全库掌握率</small></div><div><b>${words.filter(due).length}</b><small>到期待复习</small></div></div>`}
function modeRow(){return `<div class="modes">${modes.map((s,i)=>btn(s,`pref('mode',${i})`,p.mode===i?'selected':'')).join('')}</div>`}
let byId=new Map(),todayKey=day();
function sync(){
 if(!words.length||!api?.widget)return;
 let again=active()?db.round.queue.slice(db.round.i+(db.round.result!==null?1:0)).filter(t=>t.retry).length:0;
 api.widget(JSON.stringify({day:day(),goal:p.goal,dark:document.documentElement.classList.contains('night'),accent:paletteHue(),fresh:today().fresh,again,
  due:words.map(w=>state(w).due).filter(Boolean),unseen:words.filter(w=>!state(w).last).length}))
}
function wake(){
 if(!words.length)return;
 if(todayKey!==day()){
  todayKey=day();delete db.round;save();if((!screen&&tab===0)||screen==='study')go(0)
 }else if(!screen&&[0,2].includes(tab)&&p.named&&!pending)render()
}
function welcome(){
 return `<div class="welcome"><div class="brand">AryCat　/　Molecular Biology</div>
 <div class="sky"><img id="wave" class="buddy welcomeCat" src="hello.png" alt="星曦挥爪"></div><h1>你好，我是星曦！</h1>
 <p>以后我陪你背分子生物学单词。<br>我该怎么称呼你呢？</p>
 <form class="glass" onsubmit="event.preventDefault();onboard()">
 <input id="firstName" aria-label="你的昵称" maxlength="18" placeholder="输入你的昵称" autocomplete="off" required>
 <button class="cta">和星曦一起学习</button></form>
 ${btn('直接叫我 Ary','onboard(true)','link')}
 <small>以后可以在设置里修改昵称</small></div>`
}
function onboard(useDefault=false){
 let name=useDefault?'Ary':$('firstName').value.trim();
 if(!name)return toast('写一个你喜欢的称呼吧');
 p.name=name;p.named=true;save();go(0)
}
function home(){
 let t=today(),n=words.filter(due).length,left=Math.max(0,Math.min(p.goal-t.fresh,words.filter(w=>!state(w).last).length));
 let action=active()?'继续上次练习　›':n?'先复习 '+n+' 词　›':left?'开始学习　›':'今日已完成 · 查看记录';
 return `<div class="brand">AryCat　/　Molecular Biology</div>
 <div class="heroTitle"><h1>你好，${esc(p.name)}！</h1><p>今天也一起学习吧。</p></div>
 <section class="glass plan">
 <div class="row"><div><small>今日新词</small><div class="big">${t.fresh}<span> / ${p.goal} 词</span></div>
 ${btn('调整计划',"menu('plan')",'link')}</div>
 <button class="mascot" aria-label="星曦" onclick="cheer(this)">${localStorage.getItem('cat')?`<img class="buddy large" src="${localStorage.getItem('cat')}">`:pet(!left&&!n?'jumping':'idle','large')}</button></div>
 <progress max="${p.goal}" value="${t.fresh}"></progress>
 <div class="row small"><span>待复习 <b>${n}</b> 词</span><span>已掌握 <b>${words.filter(w=>state(w).step>=3).length}</b> 词</span></div>
 ${btn(action,active()?'resume()':left||n?"start('daily')":"go(2)",'cta')}</section>
 <div class="row"><h2>练习方式</h2>${btn(p.shuffle?'⇄ 乱序':'按顺序',"pref('shuffle',!p.shuffle)",'link')}</div>
 ${modeRow()}
 ${active()?`<div class="row small">上次练到 · ${modes[db.round.mode]} ${db.round.i+1}/${db.round.queue.length} ${btn('按当前模式继续','db.round.mode=p.mode;resume()','link')}</div>`:''}
 <h2>期末复习</h2>
 <div class="grid tiles">${btn('重点词汇<small>'+words.filter(w=>w.level===3).length+' 个重点</small>',"openLib(1)",'')+btn('章节学习<small>'+ (chapters.length-1)+' 个章节</small>',"openLib(0)",'')+btn('考前突击<small>优先错词和重点</small>',"start('rush')",'')+btn('简答与机制<small>'+exam.length+' 题 · 中英作答</small>',"showQuestions()",'')}</div>`
}
function nameForm(){return `<form class="row" onsubmit="event.preventDefault();p.named=true;pref('name',$('nickname').value.trim()||'Ary')"><input id="nickname" maxlength="18" value="${esc(p.name)}" aria-label="昵称"><button class="soft" style="flex-shrink:0">保存</button></form>`}
const filters=['全部','重点','收藏','错词','掌握'];
function accept(w,f){let s=state(w);return [true,w.level===3,s.fav,s.wrong,s.step>=3][f]}
// Use explicit listeners. An input's native list property hides an inline list() handler.
function bindSearch(el,update){
 let previous=el.value;
 const apply=()=>{if(previous!==el.value){previous=el.value;update(previous)}};
 el.addEventListener('input',e=>{if(!e.isComposing)apply()});
 el.addEventListener('compositionend',apply);
 el.addEventListener('search',apply);
 el.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229){apply();el.blur()}
 })
}
let wordIndex=[];
function indexWord(w){
 return {w,names:[w.en,w.zh,...(w.aliases||[])].map(searchKey),
  notes:[w.definition,w.definitionZh,w.collocation,w.collocationZh].map(searchKey)}
}
function subset(){
 const term=searchKey(q),groups=[[],[],[],[]];
 for(const {w,names,notes} of wordIndex){
  if((chapter&&w.chapter!==chapters[chapter])||!accept(w,filter))continue;
  if(!term||names.includes(term))groups[0].push(w);
  else if(names.some(x=>x.startsWith(term)))groups[1].push(w);
  else if(names.some(x=>x.includes(term)))groups[2].push(w);
  else if(notes.some(x=>x.includes(term)))groups[3].push(w)
 }
 return groups.flat()
}
function openLib(f){filter=f;chapter=0;q='';limit=35;go(1)}
function library(){
 return header('词库',words.length+' 个词条')+`<input type="search" placeholder="查英文、缩写、中文或定义" value="${esc(q)}" id="wordSearch" aria-label="搜索词库" enterkeyhint="search" autocomplete="off" autocapitalize="none" spellcheck="false">
 <div class="scroll" id="filters">${filters.map((a,i)=>btn(a,'setFilter('+i+')',filter===i?'on':'')).join('')}</div>
 <select aria-label="章节" style="width:100%" onchange="chapter=+this.value;limit=35;renderWords()">${options(chapters,chapter)}</select>
 <div class="row" style="margin-top:10px"><span id="num" aria-live="polite"></span><select aria-label="练习方式" onchange="p.mode=+this.value;save()">${options(modes,p.mode)}</select>${btn('练习本组',"start('group')",'on')}</div><div id="list" class="glass"></div>`
}
function searchEverywhere(){filter=chapter=0;limit=35;render(true)}
function setFilter(i){filter=i;limit=35;renderWords()}
function renderWords(){
 let a=subset();$('num').textContent=a.length+' 词';
 Array.from($('filters').children).forEach((b,i)=>{b.className=i===filter?'on':'';});
 $('list').innerHTML=a.slice(0,limit).map(w=>btn(`<span><b>${esc(w.en)}</b><small>${esc(w.zh)}</small></span><span class="small">${state(w).fav?'★ ':''}${w.level===3?'重点 ':''}›</span>`,'inspectWord('+words.indexOf(w)+')','item')).join('')+(a.length>limit?btn('更多词条','limit+=50;renderWords()','link'):a.length?'':`<p class="tip">没有匹配的词条</p>${filter||chapter?btn('在全部词库中查找','searchEverywhere()','link'):''}`)
}
let listY=0;
function inspectWord(i){listY=scrollY;screen='detail';detail=words[i];render(true);if(p.auto)sayCurrent()}
function fav(w){db.state[w.id]={...state(w),fav:!state(w).fav};save();$('fav').textContent=state(w).fav?'★ 已收藏':'☆ 收藏'}
function toolbar(w){return `<div class="row"><button class="circle" aria-label="发音" onclick="sayCurrent()">${icon(4)}</button><button id="fav" class="link" onclick="fav(current())">${state(w).fav?'★ 已收藏':'☆ 收藏'}</button></div>`}
function info(w){
 return `<div class="detail"><h3>${esc(w.zh)}</h3>${w.aliases.length?`<small>${esc(w.aliases.join(' · '))}</small>`:''}
 ${w.definition?`<label>英文定义</label>${esc(w.definition)} ${btn('朗读',"speakDefinition()",'link')}<small class="cn">${esc(w.definitionZh)}</small>`:''}
 ${w.example?`<label>语境例句</label>${esc(w.example)}<small>${esc(w.translation)}</small>`:''}
 ${w.collocation?`<label>常用搭配</label>${esc(w.collocation)}<small class="cn">${esc(w.collocationZh)}</small>`:''}
 <div class="line"></div>${[w.chapter,['','拓展','常用','重点'][w.level]].map(a=>`<span class="pill">${esc(a)}</span>`).join('')}
 </div>`
}
function view(){let w=detail;return '<div class="row">'+btn(icon(5),'back()','circle')+pet('running-left')+'</div>' +`<section class="glass card">${toolbar(w)}<div class="word">${esc(w.en)}</div>${esc(w.ipa)}${info(w)}</section>`}
function review(){
 let logs=Object.keys(db.logs).sort().reverse();
 return header('复习','间隔记忆')+`<div class="glass">${stats()}${btn('复习到期词',"start('due')",'cta')}<p class="small">按期答对 3 次计为掌握。答错后本轮加练两次，次日再复习。</p></div>
 <div class="grid">${[3,2,1,4].map(i=>btn(filters[i]+'<small>'+words.filter(w=>accept(w,i)).length+' 词</small>','openLib('+i+')','')).join('')}</div>
 <h2>期末练习</h2><div class="glass examEntry">${btn('<span><b>英文简答与机制</b><small>'+exam.length+' 题 · 可用中文或英文回答</small></span>›','showQuestions()','item')}</div>
 <h2>每日学习记录</h2><div class="glass">${logs.map(d=>`<div class="item"><span>${d}</span><small>新词 ${db.logs[d].fresh}　作答 ${db.logs[d].count}　认识 ${db.logs[d].good}</small></div>`).join('')||'完成第一张卡片后显示记录。'}</div>`
}
function start(kind){
 let mix=a=>p.shuffle?shuffle(a):a.slice(),arr=mix(words);
 if(kind==='group')arr=mix(subset());
 if(kind==='rush')arr=shuffle(words.filter(w=>state(w).wrong||w.level===3)).sort((a,b)=>Number(!!state(b).wrong)-Number(!!state(a).wrong)).slice(0,Math.max(30,p.goal));
 if(kind==='due')arr=arr.filter(due).sort((a,b)=>state(a).due-state(b).due);
 if(kind==='daily'){
  let pending=arr.filter(due).sort((a,b)=>state(a).due-state(b).due);
  let fresh=arr.filter(w=>!state(w).last).slice(0,Math.max(0,p.goal-today().fresh));
  arr=pending.concat(fresh);
 }
 if(!arr.length)return toast(kind==='due'?'现在没有到期词':kind==='daily'?'今天已完成，明天见！':'本组还没有词条');
 if(active()&&kind==='rush'&&db.round.mode===p.mode&&kind===db.round.kind)return resume();
 if(active()){
  let prior=db.round;
  let left=prior.queue.slice(prior.i+(prior.result!==null?1:0)).filter(t=>t.retry);
  if(left.length){
   let booked=new Set(left.map(t=>t.id));
   arr=arr.filter(w=>!booked.has(w.id));
  }
  db.round=makeRound(arr,kind,p.mode);
  left.forEach((item,index)=>db.round.queue.splice(Math.min(2+3*index,db.round.queue.length),0,item));
 }else db.round=makeRound(arr,kind,p.mode);
 session=db.round;screen='study';enter()
}
function active(){return !!(db.round&&db.round.date===day()&&db.round.i<db.round.queue.length)}
function resume(){
 if(!active()){go(0);return}
 session=db.round;screen='study';p.mode=session.mode;enter()
}
function current(){return screen==='detail'?detail:byId.get(session.queue[session.i].id)}
function enter(){
 halt();graded=session.result;shown=graded!==null;attempt=session.attempt||'';
 let w=current(),field=p.mode===1?'zh':'en';
 choices=[];
 if([1,2,4].includes(p.mode)){
  let pool=shuffle(words.filter(t=>t.chapter===w.chapter)).concat(shuffle(words));
  choices=[w];for(let a of pool){if(choices.every(v=>v[field]!==a[field]&&v.zh!==a.zh))choices.push(a);if(choices.length===4)break}
  choices=shuffle(choices)
 }
 save();render(true);
 if(!shown&&(p.mode===4||p.auto&&p.mode<2))sayCurrent()
}
function next(){
 if(session&&session.date!==day()){wake();return}
 if(!shown||screen!=='study')return;
 halt();session.i++;session.result=null;delete session.attempt;delete session.undo;
 if(session.i>=session.queue.length){screen='done';delete db.round;save();render(true);return}
 enter()
}
function record(g,correcting=false){
 if(session&&session.date!==day()){wake();return}
 if(screen!=='study'||(shown&&!correcting)||correcting&&(graded!==2||!session.undo))return;
 halt();
 let w=current(),t=today(),entry=session.queue[session.i],old=state(w);
 let date=day();
 if(!correcting){
  session.undo={before:{...old},date};t.count++;if(!old.last)t.fresh++;if(g===2)t.good++;
  db.logs[date]=t;session.total++;
 }else{
  let log=db.logs[session.undo.date];if(log)log.good=Math.max(0,log.good-1);
  old={...session.undo.before,fav:old.fav};session.ok--
 }
 if(g===0){
  if(!entry.retry)repeatTwice(session,w.id);
  if(!session.errors.includes(w.id))session.errors.push(w.id)
 }else session.ok++;
 db.state[w.id]=schedule(old,g,Date.now(),entry.retry);
 session.result=graded=g;shown=true;session.attempt=attempt;save();render(true);
 if(p.auto&&!correcting&&[2,3,4,5].includes(p.mode))sayCurrent()
}
function check(v){
 if(shown||screen!=='study')return;let w=current();
 let ok=p.mode===3?[w.en,...w.aliases].some(t=>key(t)===key(v)):choices[v]===w;
 attempt=p.mode===3?v:choices[v][p.mode===1?'zh':'en'];record(ok?2:0)
}
function study(){
 let w=current(),m=p.mode,i=session.i,n=session.queue.length,entry=session.queue[i];
 let face=m===4?'听发音，选英文':m===2||m===3?w.zh:m===5?w.definition||w.zh:w.en;
 let top=`<div class="row studyTop">${btn(icon(5),'back()','circle')}<b>${modes[m]} · ${i+1} / ${n}</b>${btn(p.full?'退出全屏':'全屏',"pref('full',!p.full)",'link')}</div>
 <progress max="${n}" value="${i+(shown?1:0)}"></progress>
 <div class="row small"><span>${esc(w.chapter)}${entry.retry?' · 加练 '+entry.retry+'/2':''}</span>${m===0?'<button id="loop" class="link" onclick="loop()">连续听</button>':btn(p.auto?'自动朗读开':'自动朗读关',"pref('auto',!p.auto)",'link')}</div>`
 if(shown){
  let again=session.queue.slice(i+1).filter(x=>x.id===w.id).length;
  let msg=graded===0?'记错啦，跟我再看一遍':entry.retry?'越来越熟练了！':'记住啦！';
  let hint=again?'本轮还会出现 '+again+' 次':'下次复习 · '+new Date(state(w).due).toLocaleDateString('zh-CN');
  return top+`<section class="glass card" id="card"><div class="reply">${pet(graded===0?'failed':'jumping')}<div><b class="${graded===0?'bad':'good'}">${msg}</b><small>${hint}</small></div></div>
  ${attempt?`<small>你的答案　${esc(attempt)}</small>`:''}
  <div class="word">${esc(w.en)}</div>${toolbar(w)}<div class="line"></div>${info(w)}</section>
  <div class="dock">${graded===2?btn('记错了','record(0,true)','bad'):''}${btn(i===n-1?'本轮小结':'下一词　›','next()','on')}</div>`
 }
 let card=`<section class="glass card front" id="card" onclick="if(p.mode===0&&!event.target.closest('button'))peek(this.querySelector('.peek'))">${pet(entry.retry?'review':m===4?'running':'waiting','studycat')}
 <small>${entry.retry?'星曦陪你再练一次':m===0?'还记得这个词吗？':m===5?'根据定义，回忆术语':'星曦陪你一起想'}</small>
 <div class="word" style="${m===5?'font-size:1.22rem':''}">${esc(face)}</div>`;
 if(m===0)card+=`${btn('点击查看释义',"peek(this)",'link peek')}<small>${esc(w.ipa)}</small>${toolbar(w)}${btn(p.auto?'自动朗读已开启':'开启自动朗读',"pref('auto',!p.auto)",'link')}`;
 if(m===5&&w.definition)card+=btn('朗读英文定义','speakDefinition()','link');
 if(m===4)card+=btn(icon(4)+' 再听一次','sayCurrent()');
 if([1,2,4].includes(m))card+=choices.map((v,j)=>btn('ABCD'[j]+'　'+esc(v[m===1?'zh':'en']),'check('+j+')','answer')).join('');
 if(m===3)card+=`<form onsubmit="event.preventDefault();check($('spell').value)"><input id="spell" maxlength="200" lang="en" autocomplete="off" autocorrect="off" autocapitalize="none" spellcheck="false" placeholder="输入英文，注意大小写"><button class="cta">核对拼写</button></form>${btn('听提示','sayCurrent()','link')}`;
 return top+card+'</section>'+([0,5].includes(m)?`<div class="dock">${btn('忘记','record(0)','bad')+btn('已经记住','record(2)','on')}</div>`:btn('忘记，查看答案','record(0)','link'))
}
function finish(){
 return `<section class="glass card">${pet('jumping','studycat')}<h1>这一轮完成啦！</h1><p>${esc(p.name)}，辛苦啦。</p><div class="stats">${[['练习次数',session.total],['答对',session.ok],['错词',session.errors.length]].map(([k,v])=>`<div><b>${v}</b>${k}</div>`).join('')}</div><p class="small">后续复习已经按记忆间隔安排好。</p>${btn('返回学习','go(0)','cta')+btn('查看错词','openLib(3)','link')}</section>`
}
let audioIndex=0,playlist=[];
function voice(t){halt();if(t)systemSpeak(pronounce(t))}
function sayCurrent(){halt();playWord(current())}
function loop(){
 if(playing)return halt();clearTimeout(blink);
 playlist=[...new Set(session.queue.slice(session.i).map(t=>t.id))];audioIndex=0;playing=true;playOne()
}
function playOne(){
 if(!playing||screen!=='study'||!$('loop'))return halt();
 let w=byId.get(playlist[audioIndex]);if(!w)return halt();
 $('loop').textContent='停止连听';$('notice').textContent='♫  '+w.en;playWord(w)
}
function spoken(ok){
 clearNarration();
 if(!ok){halt();if(!sound.warned){sound.warned=true;toast('朗读暂不可用，请在设置中切换英语音色')}return}
 if(playing)timer=setTimeout(()=>{audioIndex++;playOne()},[600,1200,2000,3000][p.pause])
}

function avatar(data){try{localStorage.setItem('cat',data);go(0)}catch(e){toast('空间不足，请选择更小的图片')}}
function send(backup){if(!api)return;let value=JSON.stringify(backup?{format:'ary1',words,state:db.state,logs:db.logs,prefs:p,drafts}:words);if(new Blob([value]).size>4000000)return toast('超出 4 MB 导入上限，请精简自定义词库');api.save(value,backup)}
function receive(raw){
 try{
  const data=JSON.parse(raw.replace(/^\uFEFF/,'')),restore=data?.format==='ary1',result=merge(words,restore?data.words:data);
  let custom=new Map(db.custom.map(w=>[key(w.en).toLowerCase(),w]));
  for(let w of result.edits)custom.set(key(w.en).toLowerCase(),w);
  let next={...db,custom:[...custom.values()],logs:{...db.logs},state:{...db.state}};
  if(result.words.length>3500||next.custom.length>3500||new Blob([JSON.stringify(result.words)]).size>3400000)throw Error('词库容量超限');
  const recovered={};
  if(restore){
   if(!data.state||!data.logs)throw Error('备份缺少学习记录');
   for(let [,prompt] of exam){
    const value=data.drafts?.[prompt];
    if(!drafts[prompt]&&typeof value==='string'&&value.trim()&&value.length<=2500)recovered[prompt]=value
   }
   let ids=new Map(result.words.map(w=>[key(w.en).toLowerCase(),w.id]));
   for(let w of data.words){
    if(typeof w.id!=='string'||(w.id in Object.prototype))throw Error('备份中的编号无效');
    let id=ids.get(key(w.en).toLowerCase()),s=data.state[w.id],old=next.state[id]||{};
    if(!s)continue;
    let clean={fav:!!s.fav||!!old.fav,wrong:!!s.wrong};
    for(let k of ['last','due','step','misses'])if(Number.isSafeInteger(s[k])&&s[k]>=0)clean[k]=s[k];
    if((clean.step||0)>8||clean.due>8640000000000000||clean.last>8640000000000000)throw Error('复习等级无效');
    next.state[id]=(old.last||0)>(clean.last||0)?{...old,fav:clean.fav}:clean
   }
   for(let d in data.logs)if(/^\d{4}-\d\d-\d\d$/.test(d)){
    let a=data.logs[d];if(!['fresh','good','count'].every(k=>Number.isSafeInteger(a[k])&&a[k]>=0))throw Error('学习记录无效');
    if(!next.logs[d]||a.count>next.logs[d].count)next.logs[d]=a
   }
   if(typeof data.prefs?.name==='string'&&Number.isInteger(data.prefs.goal)&&data.prefs.goal>0&&data.prefs.goal<=500)next.prefs={...p,name:data.prefs.name.slice(0,18),goal:data.prefs.goal,named:true};
   if(next.prefs!==p)for(const [k,lo,hi] of [['size',14,22],['theme',0,2],['mode',0,5],['tone',0,5],['hue',0,359],['pause',0,3],['pack',0,2],['rate',.5,1.5]]){
    let v=data.prefs[k];if(Number.isFinite(v)&&v>=lo&&v<=hi&&(k==='rate'||Number.isInteger(v)))next.prefs[k]=v
   }
   if(next.prefs!==p&&data.prefs.intro!=null)next.prefs.intro=introChoice(data.prefs);
   if(next.prefs!==p)for(let k of ['auto','shuffle','full'])if(typeof data.prefs[k]==='boolean')next.prefs[k]=data.prefs[k]
  }
  let delta=result.words.length-words.length;
  if(!restore&&!result.edits.length)return toast('词库已是最新，无需更新');
  resetGestures();pending={next,words:result.words,recovered};root.innerHTML=`<div class="glass"><h2>${restore?'合并备份与记录':'确认导入'}</h2><p>新增 ${delta} 词，更新 ${result.edits.length-delta} 词。</p><small>${restore?'合并较新的单词记录与每日记录，恢复偏好并补回缺失的简答草稿。':'已有学习记录不会清除。'}</small>${btn('确认合并','commit()','cta')+btn('取消','pending=null;render()','link')}</div>`
 }catch(e){toast('未导入 · '+(e instanceof SyntaxError?'JSON 格式错误':e.message.slice(0,50)))}
}
let pending;
function peek(el){if(el){el.textContent=current().zh;el.classList.add("revealed")}}
function commit(){if(!pending)return;let prev=db;db=pending.next;p=db.prefs;if(!save()){db=prev;p=db.prefs;return}let warn=false;
 if(Object.keys(pending.recovered).length){
  let all={...drafts,...pending.recovered};
  try{localStorage.setItem('ary.answers',JSON.stringify(all));drafts=all}catch{warn=true}
 }
 init(pending.words);pending=null;openLib(0);toast(warn?'词库已合并，空间不足，草稿未恢复':'已合并，学习进度已保留')
}

function openWidget(){
 if(!words.length)return;
 const launch=api?.widgetLaunch?.();
 if(!launch&&!window.fromWidget)return;
 window.fromWidget=false;
 if(!p.named||pending||screen==='study'||screen==='exam')return;
 closeSplash(true);go(0);
 if(active())resume();else if(words.some(due)||today().fresh<p.goal&&words.some(w=>!state(w).last))start('daily');else go(2)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)halt();else wake()});
night.addListener(()=>{if(words.length)sync()});
