package pl.bartidsigma.foxquest;
import android.app.PendingIntent; import android.appwidget.*; import android.content.*; import android.widget.RemoteViews;
public class FoxWidget extends AppWidgetProvider {
  public static class Quests extends FoxWidget {}
  public static class Fox extends FoxWidget {}
  public static class Water extends FoxWidget {}
  @Override public void onReceive(Context x,Intent i){
    if(!"fox.WATER".equals(i.getAction())){ super.onReceive(x,i); return; }
    SharedPreferences s=x.getSharedPreferences("fox",0); String k="w_"+java.time.LocalDate.now();
    s.edit().putInt(k,s.getInt(k,0)+1).apply(); refresh(x); }
  @Override public void onUpdate(Context x,AppWidgetManager m,int[] ids){ refresh(x); }
  static void refresh(Context x){
    SharedPreferences s=x.getSharedPreferences("fox",0);
    boolean today=java.time.LocalDate.now().toString().equals(s.getString("date",""));
    int mood=today?s.getInt("mood",-1):-1; String bat=mood<0?"🔋 –":"🔋 "+mood+"%";
    PendingIntent open=PendingIntent.getActivity(x,0,new Intent(x,MainActivity.class),PendingIntent.FLAG_IMMUTABLE);
    RemoteViews q=new RemoteViews(x.getPackageName(),R.layout.widget_quests);
    q.setTextViewText(R.id.title,"Questy na dziś  "+bat);
    q.setTextViewText(R.id.body,today?s.getString("quests",""):"Otwórz FoxQuest, żeby odświeżyć.");
    RemoteViews f=new RemoteViews(x.getPackageName(),R.layout.widget_fox);
    f.setImageViewResource(R.id.img,mood>=0&&mood<25?R.drawable.fox_sleep:R.drawable.fox_sit);
    f.setTextViewText(R.id.body,bat+"  🌙 "+(today?s.getString("sleep","–"):"–"));
    int glasses=(today?s.getInt("water",0):0)+s.getInt("w_"+java.time.LocalDate.now(),0);
    RemoteViews w=new RemoteViews(x.getPackageName(),R.layout.widget_water);
    w.setTextViewText(R.id.title,"💧 "+glasses+" / 8");
    w.setTextViewText(R.id.body,"Dotknij: +250 ml");
    w.setOnClickPendingIntent(R.id.root,PendingIntent.getBroadcast(x,1,new Intent(x,Water.class).setAction("fox.WATER"),PendingIntent.FLAG_IMMUTABLE));
    AppWidgetManager m=AppWidgetManager.getInstance(x);
    m.updateAppWidget(new ComponentName(x,Water.class),w);
    q.setOnClickPendingIntent(R.id.root,open); f.setOnClickPendingIntent(R.id.root,open);
    m.updateAppWidget(new ComponentName(x,Quests.class),q); m.updateAppWidget(new ComponentName(x,Fox.class),f);
  }
}
