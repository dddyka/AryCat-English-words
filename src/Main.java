package com.arycat.molecular;
import android.app.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.content.*;

import android.widget.Toast;
import org.json.JSONObject;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;


public final class Main extends Activity {
 private static final String HOME="https://app.arycat.invalid/";
 private static final String PROJECT="https://github.com/dddyka/AryCat-English-words";
 private WebView web;
 private EnglishSpeech audio;
 private final ExecutorService disk=Executors.newSingleThreadExecutor();
 private String export;
 private boolean widgetLaunch;
 private EnglishSpeech speech(){
  if(audio==null)audio=new EnglishSpeech(this,this::js);
  return audio;
 }
 @Override protected void onNewIntent(Intent intent){
  super.onNewIntent(intent);
  if(StudyWidget.OPEN.equals(intent.getAction()))js("window.fromWidget=true;window.openWidget&&openWidget()");
 }

 private void js(String s){runOnUiThread(()->{if(web!=null)web.evaluateJavascript(s,null);});}
 private void note(String s){runOnUiThread(()->Toast.makeText(this,s,Toast.LENGTH_SHORT).show());}
 @Override public void onCreate(Bundle b){
  super.onCreate(b);
  widgetLaunch=StudyWidget.OPEN.equals(getIntent().getAction());
  web=new WebView(this);setContentView(web);web.setBackgroundColor(0xffe7f5ff);
  WebSettings w=web.getSettings();w.setJavaScriptEnabled(true);w.setDomStorageEnabled(true);
  w.setMediaPlaybackRequiresUserGesture(false);
  w.setAllowFileAccess(false);w.setAllowContentAccess(false);w.setBlockNetworkLoads(true);
  web.addJavascriptInterface(new Bridge(),"Ary");
  web.setWebViewClient(new WebViewClient(){
   @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return true;}
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
    String u=req.getUrl().toString();
    if(u.startsWith(HOME)){
     String path=u.substring(HOME.length());
     if(path.matches("voice/[fmdq]/[0-9a-f]{16}\\.ogg")){
      try{return new WebResourceResponse("audio/ogg",null,getAssets().open(path));}catch(IOException ignored){}
     }
     if(path.matches("index\\.html|panels\\.js|ui\\.css|app\\.js|exam\\.js|words\\.json|core\\.js|motion\\.js|speech\\.js|star\\.png|hello\\.png")){
      String type=path.endsWith("png")?"image/png":path.endsWith("css")?"text/css":path.endsWith("js")?"application/javascript":path.endsWith("json")?"application/json":path.endsWith("svg")?"image/svg+xml":"text/html";
      try{return new WebResourceResponse(type,type.startsWith("image/")?null:"UTF-8",getAssets().open(path));}catch(Exception ignored){}
     }
    }
    return new WebResourceResponse("text/plain","UTF-8",new ByteArrayInputStream(new byte[0]));
   }
  });

  web.loadUrl(HOME+"index.html");
 }
 private final class Bridge{
  @JavascriptInterface public synchronized boolean widgetLaunch(){
   boolean launched=Main.this.widgetLaunch;Main.this.widgetLaunch=false;return launched;
  }
  @JavascriptInterface public void widget(String data){
   if(data.length()<160000)StudyWidget.sync(Main.this,data);
  }
  // Accept no URL from JavaScript. Only this fixed project can leave the WebView.
  @JavascriptInterface public void openGitHub(){runOnUiThread(()->{
   try{
    Intent i=new Intent(Intent.ACTION_VIEW,android.net.Uri.parse(PROJECT));
    i.addCategory(Intent.CATEGORY_BROWSABLE);
    startActivity(i);
   }catch(ActivityNotFoundException|SecurityException e){
    new AlertDialog.Builder(Main.this).setTitle("GitHub 项目")
     .setMessage(PROJECT).setPositiveButton("复制网址",(dialog,which)->{
      ClipboardManager cb=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
      if(cb!=null)cb.setPrimaryClip(ClipData.newPlainText("AryCat",PROJECT));
     }).setNegativeButton("关闭",null).show();
   }
  });}
  @JavascriptInterface public void pin(){
   runOnUiThread(()->StudyWidget.pin(Main.this));
  }
  @JavascriptInterface public void display(boolean dark,boolean full,int hue){runOnUiThread(()->{
   int f=dark?0:View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
   if(full)f|=View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
   getWindow().getDecorView().setSystemUiVisibility(f);
   int color=android.graphics.Color.HSVToColor(new float[]{
    Math.max(0,Math.min(359,hue)),dark?.52f:.071f,dark?.149f:.995f
   });
   getWindow().setStatusBarColor(color);getWindow().setNavigationBarColor(color);
  });}
  @JavascriptInterface public void stop(){runOnUiThread(()->{if(audio!=null)audio.stop();});}
  @JavascriptInterface public void speak(String text,double speed){runOnUiThread(()->speech().speak(text,speed));}
  @JavascriptInterface public void listAudio(){runOnUiThread(()->speech().publish());}
  @JavascriptInterface public void engine(String id){runOnUiThread(()->speech().start(id));}
  @JavascriptInterface public void chooseVoice(String id){runOnUiThread(()->speech().select(id,true));}
  @JavascriptInterface public void voiceSettings(){runOnUiThread(()->speech().manage());}
  @JavascriptInterface public void pick(boolean pic){runOnUiThread(()->{
   Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(pic?"image/*":"*/*");
   try{startActivityForResult(i,pic?3:1);}catch(Exception e){note("无法打开文件选择器");}
  });}
  @JavascriptInterface public void save(String json,boolean backup){runOnUiThread(()->{
   export=json;
   Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("application/json").putExtra(Intent.EXTRA_TITLE,backup?"AryCat-backup.json":"AryCat-words.json");
   try{startActivityForResult(i,2);}catch(Exception e){export=null;note("无法打开保存位置");}
  });}
  @JavascriptInterface public void leave(){runOnUiThread(()->finish());}
 }
 @Override protected void onActivityResult(int code,int result,Intent intent){
  super.onActivityResult(code,result,intent);
  String snapshot=export;export=null;
  if(result!=RESULT_OK||intent==null||intent.getData()==null)return;
  android.net.Uri uri=intent.getData();
  disk.execute(()->{
   try{
    if(code==2){
     if(snapshot==null){note("请重新导出");return;}
     try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){out.write(snapshot.getBytes("UTF-8"));}
     note("导出完成");return;
    }
    ByteArrayOutputStream o=new ByteArrayOutputStream();
    try(InputStream in=getContentResolver().openInputStream(uri)){
     byte[] b=new byte[8192];int n;
     while((n=in.read(b))!=-1){if(o.size()+n>(code==3?2500000:4000000)){note("文件过大，图片限 2.5 MB，词库限 4 MB");return;}o.write(b,0,n);}
    }
    if(code==3){
     byte[] a=o.toByteArray();
     android.graphics.BitmapFactory.Options opts=new android.graphics.BitmapFactory.Options();opts.inJustDecodeBounds=true;
     android.graphics.BitmapFactory.decodeByteArray(a,0,a.length,opts);
     if(opts.outWidth<=0||opts.outHeight<=0||opts.outWidth>2400||opts.outHeight>2400||!Arrays.asList("image/gif","image/webp","image/png","image/jpeg").contains(opts.outMimeType)){note("请选用尺寸不超过 2400 像素的 GIF、WebP、PNG 或 JPEG");return;}
     js("avatar('data:"+opts.outMimeType+";base64,"+android.util.Base64.encodeToString(a,android.util.Base64.NO_WRAP)+"')");
    }else js("receive("+JSONObject.quote(o.toString("UTF-8"))+")");
   }catch(Exception e){note("文件读写失败，请检查文件和目标位置");}
  });
 }
 @Override public void onBackPressed(){js("back()");}
 @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();if(audio!=null)audio.wake();js("window.wake&&wake()");}
 @Override protected void onPause(){if(audio!=null)audio.stop();js("window.halt&&halt()");web.onPause();super.onPause();}
 @Override protected void onDestroy(){if(audio!=null)audio.close();disk.shutdown();web.destroy();web=null;super.onDestroy();}
}
