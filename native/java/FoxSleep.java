package pl.bartidsigma.foxquest;
import android.annotation.TargetApi; import android.content.Context; import android.os.OutcomeReceiver;
import android.health.connect.*; import android.health.connect.datatypes.SleepSessionRecord;
import com.getcapacitor.*; import java.time.*; import java.util.*;
// wbudowane API Health Connect (Android 14+), więc bez dodatkowych bibliotek
@TargetApi(34) class FoxSleep {
  static void read(Context x,PluginCall c){
    Instant now=Instant.now();
    ReadRecordsRequestUsingFilters<SleepSessionRecord> q=new ReadRecordsRequestUsingFilters.Builder<>(SleepSessionRecord.class)
      .setTimeRangeFilter(new TimeInstantRangeFilter.Builder().setStartTime(now.minus(Duration.ofDays(8))).setEndTime(now).build()).build();
    x.getSystemService(HealthConnectManager.class).readRecords(q,x.getMainExecutor(),new OutcomeReceiver<ReadRecordsResponse<SleepSessionRecord>,HealthConnectException>(){
      @Override public void onResult(ReadRecordsResponse<SleepSessionRecord> r){
        List<SleepSessionRecord> list=new ArrayList<>(r.getRecords()); list.sort(Comparator.comparing(SleepSessionRecord::getStartTime));
        Map<String,Long> sec=new HashMap<>(); Instant end=Instant.MIN;
        for(SleepSessionRecord s:list){ // nakładające się wpisy liczymy tylko raz
          Instant from=s.getStartTime().isAfter(end)?s.getStartTime():end; if(!s.getEndTime().isAfter(from))continue; end=s.getEndTime();
          sec.merge(end.atZone(ZoneId.systemDefault()).toLocalDate().toString(),Duration.between(from,end).getSeconds(),Long::sum); }
        JSObject days=new JSObject(); for(Map.Entry<String,Long> e:sec.entrySet()) days.put(e.getKey(),Math.round(e.getValue()/360.0)/10.0);
        JSObject out=new JSObject(); out.put("days",days); c.resolve(out); }
      @Override public void onError(HealthConnectException e){ c.reject(e.getMessage()); }
    });
  }
}
