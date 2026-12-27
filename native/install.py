# android/ powstaje od zera przy każdym buildzie, więc nasz kod dokładamy po "cap add android"
import shutil
base='android/app/src/main/'
shutil.copytree('native/java', base+'java/pl/bartidsigma/foxquest', dirs_exist_ok=True)
shutil.copytree('native/res', base+'res', dirs_exist_ok=True)
receivers=''.join(f'<receiver android:name=".FoxWidget${c}" android:label="{label}" android:exported="false"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE"/></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/widget_{k}_info"/></receiver>' for c,k,label in [('Quests','quests','FoxQuest: questy'),('Fox','fox','FoxQuest: lisek'),('Water','water','FoxQuest: woda')])
app='''<service android:name=".FoxOverlay" android:exported="false" android:foregroundServiceType="specialUse"><property android:name="android.app.PROPERTY_SPECIAL_USE_FGS_SUBTYPE" android:value="floating pet"/></service>
<activity-alias android:name=".HealthRationale" android:exported="true" android:targetActivity=".MainActivity" android:permission="android.permission.START_VIEW_PERMISSION_USAGE"><intent-filter><action android:name="android.intent.action.VIEW_PERMISSION_USAGE"/><category android:name="android.intent.category.HEALTH_PERMISSIONS"/></intent-filter></activity-alias>
'''+receivers
perms=''.join(f'<uses-permission android:name="android.permission.{p}"/>' for p in ['SYSTEM_ALERT_WINDOW','FOREGROUND_SERVICE','FOREGROUND_SERVICE_SPECIAL_USE','health.READ_SLEEP','READ_CALENDAR','WRITE_CALENDAR'])
f=base+'AndroidManifest.xml'; s=open(f).read()
assert '</application>' in s
open(f,'w').write(s.replace('</application>',app+'</application>').replace('</manifest>',perms+'</manifest>'))
