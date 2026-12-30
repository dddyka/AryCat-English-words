package com.arycat.molecular;
import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.os.*;
import android.widget.*;
import java.io.InputStream;
import java.text.SimpleDateFormat;
import java.util.*;
import org.json.*;

public final class StudyWidget extends AppWidgetProvider {
 static final String OPEN="com.arycat.molecular.OPEN_STUDY";
 private static final String PREF="widget", KEY="summary";
 private static final Handler MAIN=new Handler(Looper.getMainLooper());
 private static Runnable pending;
 public static void sync(Context context,String json){
  Context c=context.getApplicationContext();
  SharedPreferences prefs=c.getSharedPreferences(PREF,0);
  if(json.equals(prefs.getString(KEY,"")))return;
  prefs.edit().putString(KEY,json).apply();
  MAIN.post(()->{
   if(pending!=null)MAIN.removeCallbacks(pending);
   pending=()->{
    AppWidgetManager m=AppWidgetManager.getInstance(c);
    refresh(c,m,m.getAppWidgetIds(new ComponentName(c,StudyWidget.class)));
   };
   MAIN.postDelayed(pending,450);
  });
 }
 public static void pin(Context c){
  String hint="请长按桌面，打开小组件列表，找到 AryCat · 星曦陪读";
  try{
   AppWidgetManager m=AppWidgetManager.getInstance(c);
   if(m.isRequestPinAppWidgetSupported()&&m.requestPinAppWidget(new ComponentName(c,StudyWidget.class),null,null))
    hint="已请求添加。若没有弹窗，请长按桌面，在小组件中选择 AryCat";
  }catch(RuntimeException ignored){}
  Toast.makeText(c,hint,Toast.LENGTH_LONG).show();
 }
 public void onUpdate(Context c,AppWidgetManager m,int[] ids){refresh(c,m,ids);}
 private static void refresh(Context c,AppWidgetManager m,int[] ids){
  if(ids==null||ids.length==0)return;
  JSONObject v;
  try{v=new JSONObject(c.getSharedPreferences(PREF,0).getString(KEY,"{}"));}catch(Exception e){v=new JSONObject();}
  boolean today=new SimpleDateFormat("yyyy-MM-dd",Locale.US).format(new Date()).equals(v.optString("day"));
  int goal=Math.max(1,v.optInt("goal",25)),n=today?v.optInt("fresh"):0,due=0;
  JSONArray dates=v.optJSONArray("due");
  long now=System.currentTimeMillis();
  if(dates!=null)for(int i=0;i<dates.length();i++)if(dates.optLong(i,Long.MAX_VALUE)<=now)due++;
  int remaining=Math.min(Math.max(0,goal-n),v.optInt("unseen",goal));
  int again=today?v.optInt("again"):0;
  String title=again>0?"错词加练 "+again+" 次":due>0?"待复习 "+due+" 词":remaining>0?"还差 "+remaining+" 个新词":"今日计划完成";
  RemoteViews r=new RemoteViews(c.getPackageName(),R.layout.widget);
  boolean dark=v.optBoolean("dark",false);
  float hue=Math.max(0,Math.min(359,v.optInt("accent",210)));
  int strong=Color.HSVToColor(new float[]{hue,dark?.34f:.8f,dark?1f:.38f});
  int soft=Color.HSVToColor(new float[]{hue,dark?.20f:.45f,dark?.91f:.48f});
  r.setInt(R.id.widget,"setBackgroundResource",dark?R.drawable.widget_dark:R.drawable.widget_bg);
  r.setTextViewText(R.id.next,title);
  r.setTextColor(R.id.next,strong);
  r.setTextColor(R.id.amount,soft);
  r.setTextViewText(R.id.amount,"新词  "+n+" / "+goal);
  int row=again>0||due>0?8:remaining>0?6:4;
  int col=row==4?2:0;
  try(InputStream in=c.getAssets().open("star.png")){
   BitmapRegionDecoder decoder=BitmapRegionDecoder.newInstance(in,false);
   try{
    Rect tile=new Rect(col*192,row*208,(col+1)*192,(row+1)*208);
    Bitmap frame=decoder.decodeRegion(tile,null);
    if(frame!=null)r.setImageViewBitmap(R.id.cat,frame);
   }finally{decoder.recycle();}
  }catch(Exception ignored){}
  Intent i=new Intent(c,Main.class).setAction(OPEN).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
  r.setOnClickPendingIntent(R.id.widget,PendingIntent.getActivity(c,10,i,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT));
  m.updateAppWidget(ids,r);
 }
}
