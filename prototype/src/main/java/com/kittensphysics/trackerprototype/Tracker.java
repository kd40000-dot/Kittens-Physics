package com.kittensphysics.trackerprototype;
import android.app.*;
import android.content.*;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import java.util.Collections;
final class Tracker {
 static final int TRACKER_ID=101, ALERT_ID=102;
 static final String TRACK_CHANNEL="tracking_v1", ALERT_CHANNEL="milestones_v1";
 static final String STOP="com.kittensphysics.trackerprototype.STOP",FULL="com.kittensphysics.trackerprototype.FULL",LIMIT="com.kittensphysics.trackerprototype.LIMIT";
 static NotificationManager manager(Context c){return c.getSystemService(NotificationManager.class);}
 static AlarmManager alarms(Context c){return c.getSystemService(AlarmManager.class);}
 static void channels(Context c){
  NotificationChannel tracking=new NotificationChannel(TRACK_CHANNEL,"Live tracker",NotificationManager.IMPORTANCE_LOW);
  tracking.setDescription("Silent resource tracking updates");tracking.setSound(null,null);tracking.enableVibration(false);tracking.enableLights(false);tracking.setShowBadge(false);
  NotificationChannel alert=new NotificationChannel(ALERT_CHANNEL,"Milestone alerts",NotificationManager.IMPORTANCE_DEFAULT);alert.enableVibration(true);
  manager(c).createNotificationChannel(tracking);manager(c).createNotificationChannel(alert);
 }
 static PendingIntent open(Context c){return PendingIntent.getActivity(c,1,new Intent(c,MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);}
 static PendingIntent action(Context c,String a){return PendingIntent.getBroadcast(c,0,new Intent(c,TrackerReceiver.class).setAction(a),PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);}
 static Notification build(Context c,Forecast.Snapshot s){
  int color=s.limit?Color.rgb(220,147,45):s.full?Color.rgb(35,155,90):Color.rgb(64,159,180);
  String detail=s.resourceStatus()+" · "+s.offlineStatus();
  Notification.Builder b=new Notification.Builder(c,TRACK_CHANNEL).setSmallIcon(R.drawable.ic_tracker).setContentTitle(s.f.name+": "+s.quantityText()).setContentText(detail).setSubText("Simulated offline estimate").setContentIntent(open(c)).setDeleteIntent(action(c,STOP)).setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false).setColor(color).setCategory(Notification.CATEGORY_PROGRESS).setVisibility(Notification.VISIBILITY_PUBLIC).addAction(new Notification.Action.Builder((android.graphics.drawable.Icon)null,"Stop tracking",action(c,STOP)).build());
  if(Build.VERSION.SDK_INT>=31)b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
  if(s.f.capped()){
   if(Build.VERSION.SDK_INT>=36){Notification.ProgressStyle style=new Notification.ProgressStyle().setProgressSegments(Collections.singletonList(new Notification.ProgressStyle.Segment(100).setColor(color))).setProgress(s.percent());b.setStyle(style);}
   else b.setProgress(100,s.percent(),false);
  }else b.setStyle(new Notification.BigTextStyle().bigText(detail));
  if(Build.VERSION.SDK_INT>=36){Bundle extras=new Bundle();extras.putBoolean("android.requestPromotedOngoing",true);b.addExtras(extras).setShortCriticalText(s.chip());}
  return b.build();
 }
 static void alert(Context c,Forecast.Snapshot s,int flags){
  if(flags==0||!manager(c).areNotificationsEnabled())return;
  String title=flags==3?"Resource full · Offline limit reached":flags==1?s.f.name+" is full":"Offline production limit reached";
  String body=flags==1?"Offline tracking continues.":"Open the app to review the finished test session.";
  manager(c).notify(ALERT_ID,new Notification.Builder(c,ALERT_CHANNEL).setSmallIcon(R.drawable.ic_tracker).setContentTitle(title).setContentText(body).setStyle(new Notification.BigTextStyle().bigText(body)).setContentIntent(open(c)).setAutoCancel(true).setCategory(Notification.CATEGORY_REMINDER).build());
 }
 static boolean exact(Context c){return Build.VERSION.SDK_INT<31||alarms(c).canScheduleExactAlarms();}
 static void schedule(Context c,long at,String a){if(at==Long.MAX_VALUE||at<=SystemClock.elapsedRealtime())return;PendingIntent p=action(c,a);try{if(exact(c))alarms(c).setExactAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP,at,p);else alarms(c).setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP,at,p);}catch(SecurityException ex){alarms(c).setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP,at,p);}}
 static void cancelAlarms(Context c){alarms(c).cancel(action(c,FULL));alarms(c).cancel(action(c,LIMIT));}
 static void arm(Context c,Forecast f){cancelAlarms(c);if(!TrackerStore.fullHandled(c)&&f.fullAt()!=f.end())schedule(c,f.fullAt(),FULL);if(!TrackerStore.limitHandled(c))schedule(c,f.end(),LIMIT);}
 static void update(Context c){Forecast f=TrackerStore.read(c);if(f==null)return;Forecast.Snapshot s=f.at(SystemClock.elapsedRealtime());manager(c).notify(TRACKER_ID,build(c,s));alert(c,s,TrackerStore.claimReached(c,s));if(s.limit)cancelAlarms(c);}
 static void stop(Context c){TrackerStore.clear(c);cancelAlarms(c);c.stopService(new Intent(c,TrackerService.class));manager(c).cancel(TRACKER_ID);manager(c).cancel(ALERT_ID);}
}
