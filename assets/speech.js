'use strict';
// Keep visible spellings and imported data intact. Only change the string sent to TTS.
const spokenNames={
 'pre-mRNA':'pre messenger R N A','pre-rRNA':'pre ribosomal R N A','pre-tRNA':'pre transfer R N A',
 'mtDNA':'mitochondrial D N A','ssDNA':'single stranded D N A','dsDNA':'double stranded D N A',
 'ssRNA':'single stranded R N A','dsRNA':'double stranded R N A','siRNA':'S I R N A','miRNA':'micro R N A',
 'scRNA':'S C R N A','snRNA':'S N R N A','snoRNA':'small nucleolar R N A','asRNA':'antisense R N A',
 'hnRNA':'H N R N A','tmRNA':'T M R N A','snRNP':'snurp','RNP':'R N P','rRNA':'R R N A',
 'mRNA':'M R N A','tRNA':'T R N A','cDNA':'C D N A','DNA':'D N A','RNA':'R N A','RNAi':'R N A interference',
 'DNA polymerase III':'D N A polymerase three','DNA polymerase I':'D N A polymerase one',
 'RNA polymerase III':'R N A polymerase three','RNA polymerase II':'R N A polymerase two','RNA polymerase I':'R N A polymerase one',
 'Pol I':'polymerase one','Pol II':'polymerase two','Pol III':'polymerase three',
 'DNase I':'deoxyribonuclease one','RNase P':'ribonuclease P','type I':'type one','type II':'type two',
 'group I':'group one','group II':'group two','Rho':'roe','GTPase':'G T P ase',
 'TATA box':'Tata box','CpG':'C P G','cAMP':'cyclic A M P','ATP':'A T P','GTP':'G T P','ADP':'A D P','GDP':'G D P',
 'AMP':'A M P','dNTP':'D N T P','dNTPs':'deoxynucleotide triphosphates','PPi':'inorganic pyrophosphate',
 'RecA':'reck A','RecBCD':'reck B C D','oriC':'ori C','DnaA':'D N A A','DnaB':'D N A B','DnaC':'D N A C','DnaG':'D N A G',
 'lacI':'lack I','lacZ':'lack Z','lacY':'lack Y','lacA':'lack A','lac':'lack','trp':'tryptophan',
 'bZIP':'bee zip','bHLH':'B H L H','RISC':'risk','fMet':'formyl methionine','SmpB':'S M P B',
 'EF-Tu':'E F too','EF-Ts':'E F T S','EF-G':'E F G','qPCR':'Q P C R','PCR':'P C R','RT-PCR':'R T P C R',
 '30S':'thirty S','40S':'forty S','50S':'fifty S','60S':'sixty S','70S':'seventy S','80S':'eighty S',
 '5S':'five S','5.8S':'five point eight S','16S':'sixteen S','18S':'eighteen S','23S':'twenty three S','28S':'twenty eight S',
 'SL1':'S L one','A260':'A two sixty','UAA':'U A A','UAG':'U A G','AUG':'A U G','UGA':'U G A',
 'poly(A)':'poly A','A site':'A site','E site':'E site','P site':'P site','CstF':'C S T F','TFIIIC':'transcription factor three C'
};
for(const id of ['RF1','RF2','RF3','IF1','IF2','IF3','eRF1','eRF3','eIF4F','eIF4E','eIF4G','eIF4A','eIF2','eIF3','eEF1A','eEF2'])spokenNames[id]=id.toUpperCase().split('').join(' ');
for(const id of ['TFIIA','TFIIB','TFIID','TFIIE','TFIIF','TFIIH','TFIIJ','TFIIIA','TFIIIB'])spokenNames[id]='transcription factor '+(id.startsWith('TFIII')?'three ':'two ')+id.slice(-1);
Object.assign(spokenNames,{
 'RNA polymerases I, II and III':'R N A polymerases one, two and three',
 'polymerase II':'polymerase two','polymerase III':'polymerase three','Type I':'type one','Type II':'type two','RNase III':'ribonuclease three',
 'UV':'U V','AT':'A T','GC':'G C','CTD':'C T D','SSLP':'S S L P','TBP':'T B P','CCA':'C C A',
 'HLH':'H L H','LacI':'lack I','LexA':'leks A','TTGACA':'T T G A C A','CCAAT':'C C A A T','Taq':'Tack',
 'LTR':'L T R','SOS':'S O S','TFIIJ':'transcription factor two J','BER':'B E R','NER':'N E R','SSB':'S S B'
});
const bioPattern=new RegExp('(^|[^a-zA-Z0-9])('+Object.keys(spokenNames).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![a-zA-Z0-9])','g');
function pronounce(text){
 return String(text).replace(/([235])['′’]/g,'$1 prime ').replace(/−/g,'minus ').replace(/[αβγδεσρ]/g,c=>({α:' alpha ',β:' beta ',γ:' gamma ',δ:' delta ',ε:' epsilon ',σ:' sigma ',ρ:' rho '})[c])
 .replace(/→/g,', then ').replace(bioPattern,(_,prefix,word)=>prefix+spokenNames[word]).replace(/\s*[-–]\s*/g,' ').replace(/\s+/g,' ').trim()
}
function readTerm(w){
 let result=pronounce(w.en);
 if(result===w.en&&w.speak)result=w.speak;
 return result.replace(/\s+/g,' ').trim()
}
let sound={engines:[],voices:[],loading:true},autoPreview=false;
function audioOptions(data){
 sound=data;
 if($('sounds')){$('sounds').innerHTML=soundPanel();hydrate($('sounds'))}
 if(!data.loading&&autoPreview){autoPreview=false;if(data.active)trySound()}
}
function pickEngine(i){
 halt();autoPreview=false;
 if(sound.engines[i])api?.engine?.(sound.engines[i].id)
}
function pickVoice(i){
 halt();autoPreview=true;
 api?.chooseVoice?.(i?sound.voices[i-1].id:'')
}
function trySound(){voice('Molecular biology. DNA polymerase III. The ribosome reads messenger RNA.')}
const packs=['清澈女声','沉稳男声','系统离线'];
let clipId=0,clipPlayer=null,clipUrl='',clipAbort=null;
function cancelClip(){
 clipId++;clipAbort?.abort();clipAbort=null;
 if(clipPlayer){
  clipPlayer.onended=clipPlayer.onerror=null;
  clipPlayer.pause();clipPlayer.removeAttribute('src');clipPlayer.load();clipPlayer=null
 }
 if(clipUrl){URL.revokeObjectURL(clipUrl);clipUrl=''}
}
function systemSpeak(t){
 if(!t)return;
 if(api?.speak)api.speak(t,p.rate);else spoken(false)
}
async function playWord(w,def=false){
 cancelClip();
 const original=stock.get(w.id),text=def?pronounce(w.definition||w.zh):readTerm(w);
 if(p.pack===2||!original||original.en!==w.en||def&&original.definition!==w.definition||!def&&w.speak!==original.speak)return systemSpeak(text);
 return playClip(def?'d':p.pack===1?'m':'f',w.id,text)
}
let narrated=null;
function clearNarration(){
 if(narrated){narrated.textContent=narrated.dataset.label;narrated=null}
}
function playQuestion(answer=false,button){
 if(button&&button===narrated){halt();return}
 halt();
 if(button){narrated=button;button.dataset.label=button.textContent;button.textContent='停止朗读'}

 let t=pronounce(exam[quiz][answer?3:1]);
 if(p.pack===2)return systemSpeak(t);
 return playClip('q',(quiz+1+(answer?exam.length:0)).toString(16).padStart(16,'0'),t)
}
async function playClip(bank,id,text){
 const seq=clipId;
 const fallback=()=>{if(seq===clipId){cancelClip();systemSpeak(text)}};
 try{
  clipAbort=new AbortController();
  const res=await fetch(`voice/${bank}/${id}.ogg`,{signal:clipAbort.signal});
  if(!res.ok)throw Error('no clip');
  const b=await res.blob();if(seq!==clipId)return;
  if(!b.size)throw Error('empty clip');
  const player=clipPlayer=new Audio();
  player.onended=()=>{if(seq===clipId){cancelClip();spoken(true)}};
  player.onerror=fallback;
  player.src=clipUrl=URL.createObjectURL(b);
  player.preservesPitch=true;player.playbackRate=p.rate;
  await player.play()
 }catch{fallback()}
}
function speakDefinition(){halt();playWord(current(),true)}
function previewPack(){
 halt();const w=words.find(x=>x.en==='DNA polymerase III');if(w)playWord(w)
}
function packPanel(){
 return `<h3>单词音色</h3>
 <div class="voices">${packs.map((v,i)=>btn(`<span>${v}</span>${p.pack===i?'✓':''}`,`pref('pack',${i});previewPack()`,p.pack===i?'soft':'')).join('')}</div>
 <small>两套美式合成发音均可离线使用。定义、题干与参考答案使用内置女声。新增词条可用系统离线英语。</small>
 ${toggle('auto','自动朗读单词')}
 <label class="item"><span>语速　<output id="speedVal">${p.rate}×</output></span><input aria-label="语速" type="range" min=".5" max="1.5" step=".05" value="${p.rate}" oninput="$('speedVal').textContent=this.value+'×'" onchange="p.rate=+this.value;save();previewPack()"></label>
 ${selectPref('连听间隔','pause',['0.6 秒','1.2 秒','2 秒','3 秒'])}
 ${btn('试听 DNA polymerase III','previewPack()','cta')+menuLink('system','离线引擎与音色')}`
}
function soundPanel(){
 return `<h3>系统离线英语</h3>
 <label>引擎<select aria-label="语音引擎" onchange="pickEngine(+this.value)">${options(sound.engines.length?sound.engines.map(e=>e.label):['跟随系统'],sound.engines.findIndex(e=>e.id===sound.engine))}</select></label>
 <label>音色<select aria-label="离线音色" ${sound.loading||!sound.voices.length?'disabled':''} onchange="pickVoice(+this.value)">${options(['优先高音质',...sound.voices.map(v=>v.label)],1+sound.voices.findIndex(v=>v.id===sound.selected))}</select></label>
 <small>${esc(sound.loading?'正在查找英语音色…':sound.error||(sound.active?'当前使用 '+sound.active:'尚未安装英语音色'))}</small>
 <div class="row">${btn('试听系统发音','trySound()')+btn('管理语音包','api?.voiceSettings?.()','link')}</div>`
}
if(typeof module!=='undefined')module.exports={pronounce,readTerm};
