package com.kittensphysics.trackerprototype;
import android.app.Service;
import android.content.*;
import android.os.*;
public final class TrackerService extends Service {
 private final Handler handler=new Handler(Looper.getMainLooper());
 static TrackerService live;
 private boolean registered,foreground;
 private String previous="";
 private final Runnable tick=()->refresh(false);
 private final BroadcastReceiver screen=new BroadcastReceiver(){@Override public void onReceive(Context c,Intent i){if(Intent.ACTION_SCREEN_OFF.equals(i.getAction()))handler.removeCallbacks(tick);else refresh(true);}};
 @Override public void onCreate(){super.onCreate();live=this;IntentFilter filter=new IntentFilter(Intent.ACTION_SCREEN_ON);filter.addAction(Intent.ACTION_SCREEN_OFF);filter.addAction(Intent.ACTION_USER_PRESENT);if(Build.VERSION.SDK_INT>=33)registerReceiver(screen,filter,Context.RECEIVER_NOT_EXPORTED);else registerReceiver(screen,filter);registered=true;}
 @Override public int onStartCommand(Intent intent,int flags,int startId){Forecast f=TrackerStore.read(this);if(f==null){stopSelf();return START_NOT_STICKY;}Tracker.channels(this);startForeground(Tracker.TRACKER_ID,Tracker.build(this,f.at(SystemClock.elapsedRealtime())));foreground=true;Tracker.arm(this,f);refresh(true);return START_STICKY;}
 void refresh(boolean forced){handler.removeCallbacks(tick);if(!foreground)return;Forecast f=TrackerStore.read(this);if(f==null){stopSelf();return;}Forecast.Snapshot s=f.at(SystemClock.elapsedRealtime());boolean interactive=getSystemService(PowerManager.class).isInteractive();String key=s.chip()+"|"+s.quantityText()+"|"+s.resourceStatus()+"|"+s.offlineStatus();if(forced||(interactive&&!key.equals(previous))||s.limit){Tracker.update(this);previous=key;}if(s.limit){foreground=false;stopForeground(STOP_FOREGROUND_DETACH);stopSelf();}else if(interactive)handler.postDelayed(tick,5000);}
 @Override public void onDestroy(){handler.removeCallbacks(tick);if(registered)unregisterReceiver(screen);if(live==this)live=null;super.onDestroy();}
 @Override public IBinder onBind(Intent intent){return null;}
}
