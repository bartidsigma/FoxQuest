package pl.bartidsigma.foxquest;
import android.app.*; import android.content.Intent; import android.graphics.PixelFormat; import android.os.*; import android.view.*; import android.webkit.WebView;
public class FoxOverlay extends Service {
  static boolean running; WindowManager wm; WebView web; WindowManager.LayoutParams p; final Handler h=new Handler(Looper.getMainLooper());
  int dir=1,tick=0; long pause=0; String shown="";
  @Override public IBinder onBind(Intent i){return null;}
  @Override public void onCreate(){ super.onCreate(); running=true;
    getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel("fox","Lisek",NotificationManager.IMPORTANCE_LOW));
    startForeground(1,new Notification.Builder(this,"fox").setSmallIcon(android.R.drawable.star_on).setContentTitle("FoxQuest").setContentText("Lisek spaceruje. Przytrzymaj go, żeby schować.")
      .setContentIntent(PendingIntent.getActivity(this,0,new Intent(this,MainActivity.class),PendingIntent.FLAG_IMMUTABLE)).build());
    wm=getSystemService(WindowManager.class); float d=getResources().getDisplayMetrics().density;
    p=new WindowManager.LayoutParams((int)(130*d),(int)(105*d),WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE,PixelFormat.TRANSLUCENT);
    p.gravity=Gravity.TOP|Gravity.START; p.y=(int)(getResources().getDisplayMetrics().heightPixels*.7);
    web=new WebView(this); web.setBackgroundColor(0); web.getSettings().setJavaScriptEnabled(true);
    // ten sam fox.js co w aplikacji
    web.loadDataWithBaseURL("file:///android_asset/public/","<body style='margin:0'><div id=f></div><script src=fox.js></script><script>function draw(s){f.innerHTML=fox(60,true,s)}</script>","text/html","utf-8",null);
    web.setOnTouchListener(new View.OnTouchListener(){ float sx,sy; int ox,oy; long t; boolean moved;
      public boolean onTouch(View v,MotionEvent e){
        if(e.getAction()==MotionEvent.ACTION_DOWN){sx=e.getRawX();sy=e.getRawY();ox=p.x;oy=p.y;t=e.getEventTime();moved=false;pause=SystemClock.uptimeMillis()+60000;}
        else if(e.getAction()==MotionEvent.ACTION_MOVE){ if(Math.hypot(e.getRawX()-sx,e.getRawY()-sy)>20)moved=true; if(moved){p.x=ox+(int)(e.getRawX()-sx);p.y=oy+(int)(e.getRawY()-sy);wm.updateViewLayout(web,p);} }
        else { pause=SystemClock.uptimeMillis()+2000; if(!moved&&e.getEventTime()-t>700)stopSelf(); else if(!moved)show("pet"); }
        return true; }});
    wm.addView(web,p); h.post(step); }
  void show(String pose){ shown=pose; web.evaluateJavascript("draw('"+pose+"')",null); }
  final Runnable step=new Runnable(){ public void run(){
    boolean on=getSystemService(PowerManager.class).isInteractive(); // przy zgaszonym ekranie nic nie liczymy
    if(on&&SystemClock.uptimeMillis()>pause){ tick=(tick+1)%350;
      int mood=getSharedPreferences("fox",0).getInt("mood",-1);
      String pose=mood>=0&&mood<25?"sleep":tick<250?"walk":"sit"; if(!pose.equals(shown))show(pose);
      if(pose.equals("walk")){ int max=getResources().getDisplayMetrics().widthPixels-p.width; p.x+=dir*3;
        if(p.x>=max){p.x=max;dir=-1;} if(p.x<=0){p.x=0;dir=1;} web.setScaleX(dir); wm.updateViewLayout(web,p); } }
    h.postDelayed(this,on?40:2000); }};
  @Override public void onDestroy(){ running=false; h.removeCallbacksAndMessages(null); wm.removeView(web); web.destroy(); super.onDestroy(); }
}
