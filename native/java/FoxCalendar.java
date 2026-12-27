package pl.bartidsigma.foxquest;
import android.content.*; import android.database.Cursor; import android.net.Uri; import android.provider.CalendarContract.*;
import com.getcapacitor.*; import java.time.*;
// kalendarz systemowy: obejmuje też konto Google zsynchronizowane z telefonem
class FoxCalendar {
  static void list(Context x,PluginCall c){
    long now=System.currentTimeMillis(); Uri.Builder u=Instances.CONTENT_URI.buildUpon();
    ContentUris.appendId(u,now); ContentUris.appendId(u,now+604800000L);
    JSArray out=new JSArray();
    try(Cursor q=x.getContentResolver().query(u.build(),new String[]{Instances.TITLE,Instances.BEGIN,Instances.ALL_DAY},null,null,Instances.BEGIN+" ASC")){
      while(q!=null&&q.moveToNext()){ JSObject e=new JSObject(); e.put("title",q.getString(0)); e.put("start",q.getLong(1)); e.put("allDay",q.getInt(2)==1); out.put(e); } }
    JSObject r=new JSObject(); r.put("events",out); c.resolve(r); }
  static void add(Context x,PluginCall c){
    long id=-1;
    try(Cursor q=x.getContentResolver().query(Calendars.CONTENT_URI,new String[]{Calendars._ID},Calendars.CALENDAR_ACCESS_LEVEL+">=500",null,Calendars.IS_PRIMARY+" DESC")){
      if(q!=null&&q.moveToFirst()) id=q.getLong(0); }
    if(id<0){ c.reject("Brak kalendarza z prawem zapisu"); return; }
    try{
      LocalDate d=LocalDate.parse(c.getString("date")); String t=c.getString("time",""); boolean all=t.isEmpty();
      ZoneId zone=all?ZoneOffset.UTC:ZoneId.systemDefault(); // Android wymaga UTC dla wydarzeń całodniowych
      long start=d.atTime(all?LocalTime.MIDNIGHT:LocalTime.parse(t)).atZone(zone).toInstant().toEpochMilli();
      ContentValues v=new ContentValues(); v.put(Events.CALENDAR_ID,id); v.put(Events.TITLE,c.getString("title"));
      v.put(Events.DTSTART,start); v.put(Events.DTEND,start+(all?86400000L:3600000L)); v.put(Events.ALL_DAY,all?1:0); v.put(Events.EVENT_TIMEZONE,zone.getId());
      if(x.getContentResolver().insert(Events.CONTENT_URI,v)==null) c.reject("Nie zapisano"); else c.resolve();
    }catch(Exception e){ c.reject(e.getMessage()); } }
}
