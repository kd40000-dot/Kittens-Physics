package com.kittensphysics.trackerprototype;
import android.content.Context;
import android.content.SharedPreferences;
import android.provider.Settings;
import android.os.SystemClock;
final class TrackerStore {
 private static SharedPreferences prefs(Context c){return c.getSharedPreferences("session",Context.MODE_PRIVATE);}
 static int boot(Context c){return Settings.Global.getInt(c.getContentResolver(),Settings.Global.BOOT_COUNT,-1);}
 static void start(Context c,Forecast f){prefs(c).edit().clear().putBoolean("active",true).putInt("boot",boot(c)).putString("name",f.name).putString("initial",Double.toString(f.initial)).putString("cap",Double.toString(f.cap)).putString("rate",Double.toString(f.perSecond)).putLong("start",f.start).putLong("duration",f.duration).putBoolean("alertFull",f.alertFull).putBoolean("alertLimit",f.alertLimit).putBoolean("fullHandled",f.capped()&&f.initial>=f.cap).commit();}
 static Forecast read(Context c){SharedPreferences p=prefs(c);if(!p.getBoolean("active",false))return null;long start=p.getLong("start",-1);if(p.getInt("boot",-2)!=boot(c)||start<0||start>SystemClock.elapsedRealtime())return null;try{return new Forecast(p.getString("name","Resource"),Double.parseDouble(p.getString("initial","0")),Double.parseDouble(p.getString("cap","0")),Double.parseDouble(p.getString("rate","0")),start,p.getLong("duration",0),p.getBoolean("alertFull",true),p.getBoolean("alertLimit",true));}catch(IllegalArgumentException ex){return null;}}
 static int claimReached(Context c,Forecast.Snapshot s){SharedPreferences p=prefs(c);int reached=s.newlyReached(p.getBoolean("fullHandled",false),p.getBoolean("limitHandled",false));if(reached!=0){SharedPreferences.Editor e=p.edit();if((reached&1)!=0)e.putBoolean("fullHandled",true);if((reached&2)!=0)e.putBoolean("limitHandled",true);if(!e.commit())return 0;}return s.enabledAlerts(reached);}
 static boolean fullHandled(Context c){return prefs(c).getBoolean("fullHandled",false);}
 static boolean limitHandled(Context c){return prefs(c).getBoolean("limitHandled",false);}
 static void clear(Context c){prefs(c).edit().clear().commit();}
}
