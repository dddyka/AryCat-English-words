from playwright.sync_api import sync_playwright
import threading,os
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a): pass
http=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory='assets'))
threading.Thread(target=http.serve_forever,daemon=True).start()
host='http://127.0.0.1:%d/'%http.server_port
print(host)
pw=sync_playwright().start()
browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'),headless=True,args=['--no-sandbox','--autoplay-policy=no-user-gesture-required','--disable-dev-shm-usage'])
errors=[]
def new(width=390,height=844):
 p=browser.new_page(viewport=dict(width=width,height=height),has_touch=True,is_mobile=True)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.add_init_script("""window.calls=[];window.Ary={speak:(s,r)=>calls.push(s),stop:()=>{},widget:v=>window.summary=JSON.parse(v),display:()=>{},pin:()=>{}};""")
 p.goto(host+'index.html')
 p.wait_for_selector('#firstName',timeout=8000)
 return p
def done():
 browser.close();pw.stop();http.shutdown()
def swipe(p,start,end):
 client=p.context.new_cdp_session(p)
 def send(kind,points):
  client.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=points))
 def points(i):
  return [dict(x=start[0]+(end[0]-start[0])*i/5,y=start[1]+(end[1]-start[1])*i/5)]
 send('touchStart',points(0))
 for i in range(1,6):send('touchMove',points(i))
 send('touchEnd',[])
 p.wait_for_timeout(420)
 client.detach()
def poll(page,expr,timeout):
 for i in range(0,timeout,60):
  if page.evaluate(expr):return
  page.wait_for_timeout(60)
 raise AssertionError([expr,page.evaluate('[calls,clipPlayer?.error?.message,playing,audioIndex]')])
def release_checks():
 p=new()
 v=p.evaluate
 assert v("p.intro===1&&splashDuration()===1600&&$('splash').style.getPropertyValue('--duration')==='1600ms'")
 assert v("[0,1,2,3].map(i=>introChoice({intro:i})).join()==='0,1,1,3'")
 assert v("[0,1,2,3].map(i=>introChoice({intro:i,introV2:true})).join()==='0,1,2,3'")
 v("closeSplash(true);onboard(true);go(3);window.links=0;api.openGitHub=()=>window.links++;void 0")
 assert p.locator('#repoLink').get_attribute('href')=='https://github.com/dddyka/AryCat-English-words'
 assert '2.0.0' in p.locator('#root').inner_text()
 p.locator('#repoLink').tap()
 poll(p,"window.links===1",timeout=2500)
 assert v("links===1&&tab===3&&location.pathname.endsWith('index.html')")
 v("menu('look');pref('intro',2)")
 p.reload()
 p.wait_for_selector('.plan')
 assert v("splashDuration()===3200")
 p.close()
 print('PASS 2.0.0, first launch, legacy preferences, manual timing, GitHub tap')
def search_checks():
 p=new(360,800)
 v=p.evaluate
 v("closeSplash(true);onboard(true);p.auto=false;go(1)")
 field=p.locator('#wordSearch')
 field.press_sequentially('PCR')
 assert p.locator('#num').inner_text()=='3 词' and p.locator('#list b').first.inner_text()=='PCR'
 field.press("Enter")
 assert v("document.activeElement!==$('wordSearch')")
 for term,first in [('ＰｃＲ','PCR'),('rt PCR','RT-PCR'),('RT－PCR','RT-PCR'),('polymerase chain reaction','PCR'),('  DNA聚合酶  ','DNA polymerase'),('氨基酸','amino acid')]:
  field.fill(term)
  assert p.locator('#list b').first.inner_text()==first,term
 field.fill('不存在的词汇')
 assert '没有匹配' in p.locator('#list').inner_text()
 field.fill('')
 assert p.locator('#num').inner_text()=='537 词'
 field.focus()
 c=p.context.new_cdp_session(p)
 c.send('Input.imeSetComposition',dict(text='juhe',selectionStart=4,selectionEnd=4))
 c.send('Input.insertText',dict(text='聚合酶链式反应'))
 assert p.locator('#list b').first.inner_text()=='PCR'
 c.detach()
 p.locator('#list button').first.tap()
 assert v("detail.en==='PCR'")
 v('back()')
 assert field.input_value()=='聚合酶链式反应'
 p.locator('select[aria-label="章节"]').select_option(index=1)
 assert v('subset().length===0')
 p.locator('#list .link').tap()
 assert v('chapter===0&&filter===0&&subset()[0].en==="PCR"')
 p.locator('#filters button').nth(2).tap()
 assert '没有匹配' in p.locator('#list').inner_text()
 p.locator('#filters button').first.tap()
 assert p.locator('#list b').first.inner_text()=='PCR'
 field.fill('DNA')
 p.locator('#list .link').click()
 assert p.locator('#list b').count()>35
 field.fill('PCR')
 assert p.locator('#list b').count()==3
 v('go(2);showQuestions()')
 examfield=p.locator('#examSearch')
 examfield.fill('核糖体')
 assert 3<p.locator('#questions button').count()<58
 examfield.fill('无匹配结果abc')
 assert '未找到' in p.locator('#questions').inner_text()
 examfield.fill('')
 assert p.locator('#questions button').count()==58
 p.close()
 print('PASS typed search, IME, aliases, normalized forms, exact ranking, paging, filters, detail return, exam search')

def integration():
 p=new()
 v=p.evaluate
 v("closeSplash(true);onboard(true);p.shuffle=false;p.intro=0;p.auto=false;save()")
 for i in [1,2,3]:
  swipe(p,(305,354),(96,355))
  assert v('tab')==i,(i,v('tab'),errors)
 swipe(p,(96,355),(305,350))
 assert v('tab')==2
 print('PASS physical touch events on all tabs, both directions')
 v("go(0);p.full=true;start('daily')")
 swipe(p,(100,87),(298,84))
 assert v('shown&&graded===2&&today().count===1')
 swipe(p,(85,90),(295,96))
 assert v('shown&&graded===0&&today().count===1&&session.queue.length===27')
 swipe(p,(315,115),(95,114))
 assert v('!shown&&session.i===1')
 swipe(p,(285,695),(75,606))
 assert v('shown&&graded===0&&today().count===2')
 swipe(p,(210,648),(201,173))
 assert v('shown&&session.i===1&&today().count===2')
 print('PASS full screen drag, correct, advance, lower region, vertical scroll')
 v("go(2);showQuestions();openExam(0)")
 p.locator('textarea').fill('可以用中文。<b>DNA</b>')
 v('adjacent(1);adjacent(-1)')
 assert p.locator('textarea').input_value()=='可以用中文。<b>DNA</b>'
 p.reload();p.wait_for_selector('.plan')
 v('go(2);showQuestions();openExam(0)')
 assert v("draft.includes('可以用中文')")
 v('revealed=true;render()')
 assert '中文参考答案' in p.locator('body').inner_text()
 assert v('exam.length===58&&exam.every(r=>r.length===5&&r[4].length>20)&&new Set(exam.map(r=>r[1])).size===58')
 v("back();query='核糖体';render()")
 assert v('matches().length>3')
 v("go(3);menu('audio');menu('system');back()")
 assert v("menuPath.join()==='audio'")
 v("back();menu('look');pref('tone',5);p.hue=115;pref('theme',2)")
 assert v("document.documentElement.classList.contains('night')&&summary.dark&&summary.accent===115")
 v("go(1);inspectWord(0)")
 assert v("root.innerText.includes('必需氨基酸')&&root.innerText.includes('含氨基')&&!root.innerText.includes('来源')")
 assert v("words.every(w=>w.definitionZh&&w.collocationZh&&!('source' in w))")
 print('PASS exam answers, Chinese persistence, search, nested back, themes, widget payload, bilingual details')
 v("go(0);resume()")
 assert v('session.i===1&&shown&&session.queue.length===29')
 v("go(0);fromWidget=true;openWidget()")
 assert v("screen==='study'&&session.i===1")
 v("go(3);menu('data');receive(JSON.stringify([{id:'__proto__',en:'new term',zh:'新词',definition:'new',definitionZh:'新的'}]));commit()")
 assert v("words.length===538&&words[537].id!=='__proto__'&&words[537].definitionZh==='新的'&&db.round.queue.length===29")
 v("go(3);menu('data');receive(JSON.stringify([{en:'DNA',zh:'更新'}]));back()")
 assert v('!pending&&words.find(w=>w.en==="DNA").zh!=="更新"')
 v("api.save=s=>window.saved=s;send(true);drafts={};p.hue=0;receive(window.saved);commit()")
 assert v("p.hue===115&&drafts[exam[0][1]].includes('可以用中文')&&db.round.queue.length===29")
 v("receive(JSON.stringify({format:'ary1',words:words.slice(0,1),state:{},logs:{}}));commit()")
 assert v("db.round.queue.length===29&&words.length===538")
 print('PASS backup merge, preferences, answers, active queue retention')
 print('PASS active queue from widget, incremental import, invalid id, cancel import')
 v("p.pack=0;p.rate=1.15;calls.length=0;go(1);inspectWord(158);sayCurrent()")
 poll(p,'clipPlayer&&!clipPlayer.paused&&clipPlayer.currentTime>0',timeout=5000)
 assert v("clipPlayer.playbackRate===1.15&&calls.length===0")
 v("p.pack=1;sayCurrent()")
 poll(p,'clipPlayer&&clipPlayer.currentTime>0',timeout=5000)
 v("speakDefinition()")
 poll(p,'clipPlayer&&clipPlayer.currentTime>0',timeout=5000)
 v("halt();sayCurrent();halt()")
 p.wait_for_timeout(260)
 assert v("!clipPlayer&&calls.length===0")
 v("go(0);resume();p.pause=0;loop()")
 poll(p,'audioIndex===1&&playing',timeout=9000)
 v('back()')
 assert v('!playing&&!clipPlayer&&calls.length===0')
 v("go(2);showQuestions();openExam(0);playQuestion()")
 poll(p,'clipPlayer&&clipPlayer.currentTime>0',timeout=5000)
 v("playQuestion(true)")
 poll(p,'clipPlayer&&clipPlayer.currentTime>0',timeout=5000)
 v("halt()")
 assert v('!calls.length')
 print('PASS exam prompt and answer playback')
 print('PASS both embedded voices, definition playback, speed, cancellation, continuous advance and stop')
 p.close()
def layout():
 sizes=[(320,620),(360,800),(384,854),(412,915),(432,960),(690,368)]
 for width,height in sizes:
  p=new(width,height)
  p.evaluate("closeSplash(true);onboard(true);p.auto=false;p.shuffle=false;p.intro=0;save()")
  output=p.evaluate("""()=>{
   let bad=[],n=0;
   function check(name){n++;if(document.documentElement.scrollWidth>innerWidth+1)bad.push([name,innerWidth,document.documentElement.scrollWidth]);}
   for(let s of [16,22]){
    p.size=s;p.theme=s===16?1:2;
    for(let t of [0,1,2,3]){go(t);check(t)}
    for(let m of Object.keys(menus)){go(3);menu(m);check(m)}
    go(2);showQuestions();check('list');openExam(0);revealed=true;render();check('answer');
    go(1);inspectWord(97);check('detail');
    go(0);p.mode=0;start('daily');check('card');record(2);check('review');next();back();
    for(let m=1;m<6;m++){p.mode=m;start('daily');check('mode'+m);back()}
   }
   return {bad,n}
  }""")
  assert not output['bad'], (width,output)
  print('PASS',width,height,output['n'],'layouts')
  p.close()
try:
 for fn in ['testUI','gestureTest']:
  page=new()
  if fn=='testUI':page.evaluate('closeSplash(true)')
  page.evaluate(open('test-ui.js').read()+'\n'+fn+'()')
  result=page.locator('body').inner_text()
  assert result.startswith('PASS'),result
  print(fn,result.splitlines()[0]);page.close()
 release_checks()
 search_checks()
 integration()
 layout()
 assert not errors,errors
finally:
 done()
