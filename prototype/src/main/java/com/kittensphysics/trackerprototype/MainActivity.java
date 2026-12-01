package com.kittensphysics.trackerprototype;
import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.*;
import android.provider.Settings;
import android.service.notification.StatusBarNotification;
import android.widget.*;
public final class MainActivity extends Activity {
 private LinearLayout layout;private TextView status;private CheckBox alertFull,alertLimit;
 private final Handler handler=new Handler(Looper.getMainLooper());
 private final Runnable refresh=new Runnable(){public void run(){render();handler.postDelayed(this,1000);}};
 @Override public void onCreate(Bundle state){
  super.onCreate(state);Tracker.channels(this);
  ScrollView scroll=new ScrollView(this);layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);int pad=(int)(20*getResources().getDisplayMetrics().density);layout.setPadding(pad,pad,pad,pad);scroll.setFillViewport(true);scroll.addView(layout);setContentView(scroll);
  if(Build.VERSION.SDK_INT>=30){scroll.setOnApplyWindowInsetsListener((view,insets)->{android.graphics.Insets bars=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout());view.setPadding(bars.left,bars.top,bars.right,bars.bottom);return insets;});scroll.requestApplyInsets();}
  text("Resource Tracker Prototype",24);text("Standalone test. Simulated resources; no game save access.",15);status=text("",15);
  alertFull=check("Alert when resource is full",true);alertLimit=check("Alert when offline limit is reached",true);
  button("Start capped test · full in 70s, limit in 3m",()->start("Catnip",30,100,1,180));
  button("Start uncapped test · limit in 3m",()->start("Unicorns",1234,0,12,180));
  button("Start simultaneous milestones · 60s",()->start("Minerals",40,100,1,60));
  button("Start longer lock-screen test · full in 12m, limit in 24m",()->start("Catnip",28,100,.1,1440));
  button("Stop tracking and clear alerts",()->{Tracker.stop(this);render();});
  button("Request notification permission",this::permission);
  button("Allow exact milestone alarms",()->{if(Build.VERSION.SDK_INT>=31)launch(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,Uri.parse("package:"+getPackageName())));});
  button("Live Updates settings",()->{if(Build.VERSION.SDK_INT>=36)launch(new Intent(Settings.ACTION_APP_NOTIFICATION_PROMOTION_SETTINGS).setData(Uri.parse("package:"+getPackageName())).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName()).putExtra(Intent.EXTRA_PACKAGE_NAME,getPackageName()));else settings();});
  button("Android notification settings",this::settings);
  text("Start a test, leave the app or lock the phone. Routine screen-off updates stop; only milestone alarms can wake the CPU. Unlocking refreshes the projection. Android controls promotion and sound.",14);
 }
 private TextView text(String value,int size){TextView t=new TextView(this);t.setText(value);t.setTextSize(size);t.setPadding(0,8,0,8);layout.addView(t);return t;}
 private CheckBox check(String value,boolean checked){CheckBox c=new CheckBox(this);c.setText(value);c.setChecked(checked);layout.addView(c);return c;}
 private void button(String value,Runnable task){Button b=new Button(this);b.setText(value);b.setAllCaps(false);b.setOnClickListener(v->task.run());layout.addView(b);}
 private void settings(){launch(new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE,getPackageName()));}
 private void launch(Intent i){try{startActivity(i);}catch(RuntimeException e){status.setText("Settings screen unavailable: "+e.getClass().getSimpleName());}}
 private void permission(){if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS)!=PackageManager.PERMISSION_GRANTED)requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS},7);else settings();}
 private void start(String name,double value,double max,double rate,long seconds){if(!Tracker.manager(this).areNotificationsEnabled()){permission();return;}Tracker.cancelAlarms(this);Tracker.manager(this).cancel(Tracker.ALERT_ID);TrackerStore.start(this,new Forecast(name,value,max,rate,SystemClock.elapsedRealtime(),seconds*1000,alertFull.isChecked(),alertLimit.isChecked()));try{startForegroundService(new Intent(this,TrackerService.class));}catch(RuntimeException e){Tracker.stop(this);status.setText("Cannot start tracking: "+e);return;}render();}
 @Override protected void onResume(){super.onResume();handler.removeCallbacks(refresh);handler.post(refresh);Forecast f=TrackerStore.read(this);if(f!=null&&Tracker.manager(this).areNotificationsEnabled()){Tracker.arm(this,f);if(TrackerService.live!=null)TrackerService.live.refresh(true);else if(!f.at(SystemClock.elapsedRealtime()).limit){try{startForegroundService(new Intent(this,TrackerService.class));}catch(RuntimeException e){Tracker.update(this);}}else Tracker.update(this);}}
 @Override protected void onPause(){handler.removeCallbacks(refresh);super.onPause();}
 private void render(){Forecast f=TrackerStore.read(this);StringBuilder b=new StringBuilder("Android API: ").append(Build.VERSION.SDK_INT).append("\nNotification permission: ").append(Tracker.manager(this).areNotificationsEnabled()).append("\nExact alarms allowed: ").append(Tracker.exact(this));if(Build.VERSION.SDK_INT>=36)b.append("\nLive Updates allowed: ").append(Tracker.manager(this).canPostPromotedNotifications());else b.append("\nLive Updates require Android 16");int trackers=0,alerts=0;boolean promoted=false,eligible=false;for(StatusBarNotification n:Tracker.manager(this).getActiveNotifications()){if(n.getId()==Tracker.TRACKER_ID){trackers++;if(Build.VERSION.SDK_INT>=36){promoted|=(n.getNotification().flags&Notification.FLAG_PROMOTED_ONGOING)!=0;eligible|=n.getNotification().hasPromotableCharacteristics();}}if(n.getId()==Tracker.ALERT_ID)alerts++;}b.append("\nActive trackers: ").append(trackers).append(" · Alerts: ").append(alerts).append("\nEligible for promotion: ").append(eligible).append("\nPromoted status: ").append(promoted).append("\nService running: ").append(TrackerService.live!=null);if(f!=null){Forecast.Snapshot s=f.at(SystemClock.elapsedRealtime());b.append("\n\n").append(s.f.name).append(": ").append(s.quantityText()).append("\nExpected chip: ").append(s.chip()).append("\n").append(s.resourceStatus()).append("\n").append(s.offlineStatus());}else b.append("\n\nNo tracking session.");status.setText(b.toString());}
}
