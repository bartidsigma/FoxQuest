package pl.bartidsigma.foxquest;
import android.content.*; import android.net.Uri; import android.os.Build; import android.provider.Settings;
import com.getcapacitor.*; import com.getcapacitor.annotation.CapacitorPlugin;
// most między stroną (JS) a Androidem
@CapacitorPlugin(name="FoxNative")
public class FoxPlugin extends Plugin {
  static final String SLEEP="android.permission.health.READ_SLEEP";
  @PluginMethod public void update(PluginCall c){ // zapis danych dla widżetów i liska
    getContext().getSharedPreferences("fox",0).edit().putString("date",c.getString("date","")).putString("quests",c.getString("quests",""))
      .putInt("mood",c.getInt("mood",-1)).putString("sleep",c.getString("sleep","–")).apply();
    FoxWidget.refresh(getContext()); c.resolve(); }
  @PluginMethod public void overlay(PluginCall c){
    Context x=getContext();
    if(Build.VERSION.SDK_INT<26){c.reject("Android 8+");return;}
    if(!Settings.canDrawOverlays(x)){ getActivity().startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+x.getPackageName()))); c.resolve(); return; }
    Intent i=new Intent(x,FoxOverlay.class);
    if(FoxOverlay.running) x.stopService(i); else x.startForegroundService(i);
    c.resolve(); }
  @PluginMethod public void sleep(PluginCall c){
    if(Build.VERSION.SDK_INT<34){c.reject("Android 14+");return;}
    if(getContext().checkSelfPermission(SLEEP)!=0){
      if(c.getBoolean("ask",false)) getActivity().requestPermissions(new String[]{SLEEP},77);
      c.reject("permission"); return; }
    FoxSleep.read(getContext(),c); }
}
