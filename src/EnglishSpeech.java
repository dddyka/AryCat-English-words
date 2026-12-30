package com.arycat.molecular;

import android.app.Activity;
import android.content.*;
import android.content.pm.ResolveInfo;
import android.media.AudioAttributes;
import android.os.*;
import android.speech.tts.*;
import android.widget.Toast;
import java.util.*;
import org.json.*;

final class EnglishSpeech {
 interface Callback { void run(String script); }
 private final Activity activity;
 private final Callback callback;
 private final SharedPreferences prefs;
 private final Handler ui=new Handler(Looper.getMainLooper());
 private final Map<String,String> engines=new LinkedHashMap<>();
 private final List<Voice> voices=new ArrayList<>();
 private TextToSpeech synth;
 private boolean loading,closed,refreshAfterInstall;
 private String engine="",active="",error="";
 private int generation,ticket;
 private Runnable queued;
 EnglishSpeech(Activity activity,Callback cb){
  this.activity=activity;callback=cb;
  prefs=activity.getSharedPreferences("english.audio",0);
  discover();start(prefs.getString("engine",""));
 }
 private void discover(){
  engines.clear();engines.put("","跟随系统");
  Intent find=new Intent(TextToSpeech.Engine.INTENT_ACTION_TTS_SERVICE);
  for(ResolveInfo r:activity.getPackageManager().queryIntentServices(find,0)){
   if(r.serviceInfo!=null)engines.put(r.serviceInfo.packageName,String.valueOf(r.loadLabel(activity.getPackageManager())));
  }
 }
 void start(String id){
  if(closed)return;
  stop(); int version=++generation;
  if(synth!=null){synth.shutdown();synth=null;}
  engine=engines.containsKey(id)?id:"";
  prefs.edit().putString("engine",engine).apply();
  voices.clear();active="";error="";loading=true;publish();
  try{
   TextToSpeech.OnInitListener listener=status->ui.post(()->{
    if(version!=generation||closed)return;
    if(status==TextToSpeech.SUCCESS&&synth!=null)initialize(version);
    else error="此引擎未就绪，请切换语音引擎";
    loading=false;publish();
    if(queued!=null)queued.run();
   });
   synth=engine.isEmpty()?new TextToSpeech(activity,listener):new TextToSpeech(activity,listener,engine);
   ui.postDelayed(()->{
    if(version==generation&&loading&&!closed){
     loading=false;error="引擎响应较慢，请切换引擎或重试";publish();
     if(queued!=null)queued.run();
    }
   },6500);
  }catch(RuntimeException e){loading=false;error="无法启动语音服务";publish();}
 }
 private int score(Voice v){
  String n=v.getName().toLowerCase(Locale.ROOT),country=v.getLocale().getCountry();
  int quality=v.getQuality()*10;
  if(n.matches(".*(neural|natural|premium|enhanced|high.quality|[-_]hq).*"))quality+=200;
  if(n.matches(".*(compact|low.quality|legacy|[-_]lq).*"))quality-=200;
  return quality+("US".equals(country)?6:"GB".equals(country)?4:0);
 }
 private boolean offline(Voice v){
  return v!=null&&"en".equals(v.getLocale().getLanguage())&&!v.isNetworkConnectionRequired()
   &&(v.getFeatures()==null||!v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED));
 }
 private void initialize(int version){
  try{
   for(TextToSpeech.EngineInfo e:synth.getEngines())engines.put(e.name,e.label);
   Set<Voice> list=synth.getVoices();
   if(list!=null)for(Voice v:list)if(offline(v))voices.add(v);
   if(voices.isEmpty()&&offline(synth.getVoice()))voices.add(synth.getVoice());
   voices.sort((a,b)->score(a)==score(b)?a.getName().compareTo(b.getName()):Integer.compare(score(b),score(a)));
   synth.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
       .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
   synth.setOnUtteranceProgressListener(new UtteranceProgressListener(){
    public void onStart(String id){}
    public void onDone(String id){finish(id,true);}
    public void onError(String id){finish(id,false);}
    private void finish(String id,boolean ok){
     ui.post(()->{if(!closed&&version==generation&&id.equals(String.valueOf(ticket)))notifyResult(ok);});
    }
   });
   select(prefs.getString("voice."+engine,""),false);
  }catch(RuntimeException e){error="未能读取离线音色，请切换引擎";}
 }
 private boolean use(Voice v){
  try{
   if(synth!=null&&synth.setVoice(v)==TextToSpeech.SUCCESS&&offline(synth.getVoice())){
    active=synth.getVoice().getName();return true;
   }
  }catch(RuntimeException ignored){}
  return false;
 }
 void select(String name,boolean manual){
  if(closed||manual&&loading)return;
  if(manual)stop();
  active="";error="";
  for(Voice v:voices)if(v.getName().equals(name)&&use(v))break;
  if(active.isEmpty())for(Voice v:voices)if(use(v))break;
  if(active.isEmpty())error="没有可用的离线英语音色，请在系统中安装英语语音包";
  else if(manual){
   if(!name.isEmpty()&&!active.equals(name))error="所选音色暂不可用，已换用其他离线音色";
   prefs.edit().putString("voice."+engine,name.isEmpty()?"":active).apply();
  }
  if(manual)publish();
 }
 void publish(){
  if(closed)return;
  try{
   JSONObject o=new JSONObject();
   JSONArray es=new JSONArray(),vs=new JSONArray();
   for(Map.Entry<String,String> e:engines.entrySet())es.put(new JSONObject().put("id",e.getKey()).put("label",e.getValue()));
   for(Voice v:voices){
    String locale=v.getLocale().getDisplayCountry(Locale.SIMPLIFIED_CHINESE);
    vs.put(new JSONObject().put("id",v.getName()).put("label",(locale.isEmpty()?"英语":locale)+" · "+v.getName()));
   }
   String choice=prefs.getString("voice."+engine,"");
   o.put("engines",es).put("voices",vs).put("engine",engine).put("active",active)
    .put("selected",active.equals(choice)?choice:"").put("error",error).put("loading",loading);
   callback.run("window.audioOptions&&audioOptions("+o.toString()+")");
  }catch(JSONException ignored){}
 }
 void stop(){
  ticket++;queued=null;
  if(synth!=null)try{synth.stop();}catch(RuntimeException ignored){}
 }
 private void notifyResult(boolean ok){callback.run("window.spoken&&spoken("+ok+")");}
 void speak(String text,double speed){
  if(closed)return;
  int token=++ticket;
  if(loading){
   queued=()->{if(token==ticket&&!closed){queued=null;speak(text,speed);}};
   return;
  }
  if(active.isEmpty()||synth==null||text==null||text.trim().isEmpty()){notifyResult(false);return;}
  try{
   if(!offline(synth.getVoice())){notifyResult(false);return;}
   synth.setSpeechRate((float)Math.max(0.5,Math.min(1.5,speed)));
   synth.setPitch(1.0f);
   if(synth.speak(text,TextToSpeech.QUEUE_FLUSH,null,String.valueOf(token))==TextToSpeech.ERROR)notifyResult(false);
  }catch(RuntimeException e){notifyResult(false);}
 }
 void manage(){
  stop();
  try{
   Intent i=new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
   String pkg=engine.isEmpty()&&synth!=null?synth.getDefaultEngine():engine;
   if(pkg!=null&&!pkg.isEmpty())i.setPackage(pkg);
   activity.startActivity(i);refreshAfterInstall=true;
  }catch(RuntimeException ex){
   try{activity.startActivity(new Intent("com.android.settings.TTS_SETTINGS"));refreshAfterInstall=true;}
   catch(RuntimeException e){Toast.makeText(activity,"请在系统设置搜索“文字转语音”，安装英语语音包",Toast.LENGTH_LONG).show();}
  }
 }
 void wake(){if(refreshAfterInstall){refreshAfterInstall=false;discover();start(engine);}}
 void close(){closed=true;generation++;stop();ui.removeCallbacksAndMessages(null);if(synth!=null)synth.shutdown();}
}
