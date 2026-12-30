'use strict';
const colors=[['晴空蓝',210],['薄荷绿',166],['暮光紫',262],['蔷薇粉',336],['杏子橙',26],['自定义',0]];
const paletteHue=()=>p.tone===5?p.hue:colors[p.tone]?.[1]??210;
function applyColors(dark){
 let h=paletteHue(),style=document.documentElement.style;
 // Keep foreground contrast even in the yellow-green range.
 let light=h>=43&&h<=193;
 let palette=dark?{bg:[35,11],ink:[60,94],muted:[31,76],blue:[88,79],tint:[37,23],solid:[32,17],sheet:[32,17,.88],line:[31,70,.2]}:
 {bg:[88,96],ink:[50,19],muted:[23,37],blue:[76,light?26:37],tint:[84,93],solid:[50,100],sheet:[50,100,.8],line:[42,48,.19]};
 Object.entries({...palette,action:[73,light?27:39],accent:[72,light?31:43],glow:[93,65,dark?.13:.19],shine:[92,69,dark?.21:.34]}).forEach(([k,[s,l,a=1]])=>style.setProperty('--'+k,`hsla(${h},${s}%,${l}%,${a})`));
}
let menuPath=[];
const menus={plan:'学习计划',look:'颜色与显示',audio:'发音与连听',system:'系统语音',profile:'昵称与星曦',pet:'首页形象',data:'词库与备份',widget:'桌面小组件'};
function menu(id){
 halt();if(screen!=='menu')menuPath=[];menuPath.push(id);screen='menu';render(true);
 if(id==='system')api?.listAudio?.()
}
const menuLink=(id,caption='')=>btn(`<span>${menus[id]}</span><span class="small">${esc(caption)}　›</span>`,`menu('${id}')`,'item menuLink');
const optionRow=(a,b)=>`<label class="item"><span>${a}</span>${b}</label>`;
const toggle=(k,t)=>optionRow(t,`<input type="checkbox" ${p[k]?'checked':''} onchange="pref('${k}',this.checked)">`);
const selectPref=(name,k,choices)=>optionRow(name,`<select onchange="pref('${k}',+this.value)">${options(choices,p[k])}</select>`);
function settings(){
 return header('设置','AryCat  2.0.0')+`<section class="glass profile">${pet('waving','studycat')}${menuLink('profile',p.name)}</section>
 <section class="glass">${menuLink('plan',p.goal+' 个新词 / 天')+menuLink('audio',packs[p.pack])+menuLink('look',colors[p.tone][0])}</section>
 <section class="glass">${menuLink('widget')+menuLink('data')}</section>
 <section class="glass repoPanel">
  <a id="repoLink" class="item menuLink" href="https://github.com/dddyka/AryCat-English-words" rel="noreferrer" onclick="if(api?.openGitHub){event.preventDefault();api.openGitHub()}">
   <span><b>GitHub 项目</b><small>dddyka/AryCat-English-words</small></span>
   <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4L10 14M10 5H5a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h13a1 1 0 0 0 1-1v-5"/></svg>
  </a>
 </section>
 <p class="small center">学习记录仅保存在本机</p>`
}
function topBar(t,extra=''){return `<div class="row studyTop"><button aria-label="返回" class="circle" onclick="back()">${icon(5)}</button><b>${t}</b>${extra||pet('idle')}</div>`}
function menuPage(){
 let id=menuPath[menuPath.length-1],content='';
 switch(id){
 case 'plan':content=optionRow('每日新词',`<input aria-label="每日新词" type="number" min="1" max="500" value="${p.goal}" onchange="p.goal=Math.max(1,Math.min(500,Math.round(+this.value)||25));this.value=p.goal;save()">`)+toggle('shuffle','乱序学习')+toggle('full','全屏学习')+`<p class="small">新目标从下一轮生效。答错的词在本轮加练两次。复习间隔为 1、2、4、7、15、30、60、90 天。</p>`;break;
 case 'profile':content='<h3>我该怎么称呼你？</h3>'+nameForm()+menuLink('pet','更换形象');break;
 case 'pet':content=`<div class="center">${pet('waving','studycat')}<p>可使用 GIF、WebP、PNG 或 JPEG。</p><small>文件最大 2.5 MB，长边不超过 2400 像素。</small>${btn('选择图片','api?.pick(true)','cta')+btn('恢复星曦',"avatar('')",'link')}</div>`;break;
 case 'look':content=`<h3>主题色</h3><div class="swatches">${colors.map(([name,h],i)=>btn(`<i style="background:hsl(${i===5?p.hue:h},68%,47%)">${p.tone===i?'✓':''}</i>${name}`,`pref('tone',${i})`,p.tone===i?'soft':'')).join('')}</div>
 ${p.tone===5?`<input aria-label="色相" class="hues" type="range" min="0" max="359" value="${p.hue}" oninput="p.hue=+this.value;theme();document.querySelector('.swatches .soft i').style.background='hsl('+p.hue+',68%,47%)'" onchange="save()">`:''}
 ${selectPref('显示模式','theme',['跟随系统','浅色','深色'])}
 ${optionRow('字号 '+p.size,`<input aria-label="字号" type="range" min="14" max="22" value="${p.size}" onchange="pref('size',+this.value)">`)}
 ${selectPref('启动展示','intro',['关闭','1.6 秒','3.2 秒','5 秒'])}
 <div class="themePreview"><b>DNA replication</b><small>DNA 复制</small><progress max="100" value="68"></progress></div>`;break;
 case 'audio':content=packPanel();break;
 case 'system':content='<div id="sounds">'+soundPanel()+'</div>';break;
 case 'widget':content=`<div class="row widgetPreview"><div><b>${words.filter(due).length?'待复习 '+words.filter(due).length+' 词':'今日新词'}</b><small>${today().fresh} / ${p.goal} 词</small></div>${pet('review','studycat')}</div>${btn('添加到桌面','sync();api?.pin()','cta')}<p class="small">也可长按桌面，在小组件中选择 AryCat。轻点桌面的星曦即可继续学习。</p>`;break;
 case 'data':content=`<h3>本地文件</h3>${btn('备份学习数据','send(true)','item')+btn('导出完整词库','send(false)','item')+btn('导入词库或合并备份','api?.pick(false)','item')}<p class="small">JSON 词库按英文合并。备份含偏好、词库、简答草稿和学习记录。合并时保留进度较新的记录，已有草稿优先。卸载前请先备份。</p>`;break
 }
 return topBar(menus[id])+`<section class="glass">${content}</section>`
}
const topics=['全部主题',...new Set(exam.map(x=>x[0]))];
let topic=0,query='',questionY=0;
const answers=()=>{try{return JSON.parse(localStorage.getItem('ary.answers')||'{}')}catch{return {}}};
let drafts=answers();
function keepAnswer(v){
 draft=v;let k=exam[quiz][1];if(v.trim())drafts[k]=v;else delete drafts[k];
 try{localStorage.setItem('ary.answers',JSON.stringify(drafts))}catch{toast('草稿暂存于本次打开期间')}
}
function showQuestions(reset=true){
 halt();if(reset){topic=0;query='';questionY=0}
 screen='questions';render(true);window.scrollTo(0,questionY)
}
const examIndex=exam.map(row=>row.map(searchKey));
function matches(){
 const term=searchKey(query);
 return examIndex.map((_,i)=>i).filter(i=>(!topic||exam[i][0]===topics[topic])&&(!term||examIndex[i].some(field=>field.includes(term))))
}
function questionList(){
 let a=matches();
 return a.map(i=>btn(`<span><small>${exam[i][0]}　·　${String(i+1).padStart(2,'0')}${drafts[exam[i][1]]?'　已作答':''}</small>${esc(exam[i][1])}</span>›`,'openExam('+i+')','item')).join('')||'<p class="tip">未找到相关题目</p>'
}
function questionPage(){
 return topBar('简答与机制',`<b>${exam.length} 题</b>`)+`<input type="search" class="questionSearch" placeholder="搜索英文题干或中文要点" value="${esc(query)}" id="examSearch" aria-label="搜索简答题" enterkeyhint="search" autocomplete="off"><select aria-label="按主题选题" style="width:100%" onchange="topic=+this.value;$('questions').innerHTML=questionList()">${options(topics,topic)}</select><section id="questions" class="glass">${questionList()}</section>`
}
function openExam(i){
 if(screen==='questions')questionY=scrollY;
 quiz=i;halt();screen='exam';revealed=false;draft=drafts[exam[i][1]]||'';render(true)
}
function adjacent(n){let a=matches();openExam(a[(a.indexOf(quiz)+a.length+n)%a.length])}
function paper(){
 let [topicName,b,c,d,e]=exam[quiz],a=matches();
 return topBar('英文简答',`<b>${a.indexOf(quiz)+1} / ${a.length}</b>`)+`<section class="glass question"><div class="row"><span class="flex">${pet(revealed?'jumping':'review')}<small>${topicName}</small></span>${btn('听题','playQuestion(false,this)','soft')}</div><h2>${esc(b)}</h2>
 <textarea maxlength="2500" placeholder="用中文或英文写下你的答案…" oninput="keepAnswer(this.value)">${esc(draft)}</textarea>
 <small>草稿自动保存在本机　${btn('清空',"keepAnswer('');root.querySelector('textarea').value=''",'link')}</small>
 ${revealed?`<div class="themePreview"><b>${esc(c)}</b></div><h3>中文参考答案</h3><p>${esc(e)}</p><details><summary>英文参考答案</summary><p lang="en">${esc(d)}</p>${btn('朗读英文答案','playQuestion(true,this)','link')}</details>${btn('收起答案','halt();revealed=false;render(true)','link')}`:btn('核对参考答案','halt();revealed=true;render()','cta')}</section>
 ${a.length>1?`<div class="row">${btn('上一题','adjacent(-1)')+btn('下一题','adjacent(1)','on')}</div>`:''}`
}
// Use a native picker for accessibility and draw its label outside the platform control.
function labelPickers(scope){
 for(const picker of scope.querySelectorAll('select')){
  if(picker.parentElement.classList.contains('picker'))continue;
  const shell=document.createElement('span'),label=document.createElement('span');
  shell.className='picker'+(picker.style.width||picker.closest('#sounds')?' wide':'');
  label.setAttribute('aria-hidden','true');picker.before(shell);shell.append(label,picker);
  const show=()=>{label.textContent=picker.selectedOptions[0]?.textContent||'请选择'};
  show();picker.addEventListener('change',show)
 }
}
