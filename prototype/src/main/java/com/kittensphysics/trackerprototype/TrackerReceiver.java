package com.kittensphysics.trackerprototype;
import android.content.*;
public final class TrackerReceiver extends BroadcastReceiver {
 @Override public void onReceive(Context c,Intent intent){String a=intent.getAction();if(Tracker.STOP.equals(a))Tracker.stop(c);else if(Tracker.FULL.equals(a)||Tracker.LIMIT.equals(a)){if(TrackerService.live!=null)TrackerService.live.refresh(true);else Tracker.update(c);}}
}
