package com.kittensphysics.trackerprototype;
import java.util.Locale;
public final class Forecast {
 public final String name;
 public final double initial, cap, perSecond;
 public final long start,duration;
 public final boolean alertFull,alertLimit;
 public Forecast(String name,double initial,double cap,double perSecond,long start,long duration,boolean alertFull,boolean alertLimit) {
  if(name==null || name.isEmpty() || !Double.isFinite(initial)||!Double.isFinite(cap)||!Double.isFinite(perSecond)||initial<0||cap<0||perSecond<0||start<0||duration<=0||start>Long.MAX_VALUE-duration||(cap>0&&initial>cap)||!Double.isFinite(initial+perSecond*duration/1000.0)) throw new IllegalArgumentException("Invalid forecast");
  this.name=name;this.initial=initial;this.cap=cap;this.perSecond=perSecond;this.start=start;this.duration=duration;this.alertFull=alertFull;this.alertLimit=alertLimit;
 }
 public long end(){return start+duration;}
 public boolean capped(){return cap>0;}
 public long fullAt(){
  if(!capped())return Long.MAX_VALUE;
  if(initial>=cap)return start;
  if(perSecond==0)return Long.MAX_VALUE;
  double delay=Math.ceil((cap-initial)*1000/perSecond);
  return delay>duration?Long.MAX_VALUE:start+(long)delay;
 }
 public Snapshot at(long now){
  long elapsed=now<=start?0:Math.min(duration,now-start);
  boolean full=capped()&&fullAt()<=start+elapsed;
  double quantity=initial+perSecond*(elapsed/1000.0);
  if(capped())quantity=full?cap:Math.min(cap,quantity);
  return new Snapshot(this,elapsed,quantity,full);
 }
 public static final class Snapshot {
  public final Forecast f;public final long elapsed;public final double quantity;public final boolean full,limit;
  Snapshot(Forecast f,long elapsed,double quantity,boolean full){this.f=f;this.elapsed=elapsed;this.quantity=quantity;this.full=full;this.limit=elapsed>=f.duration;}
  public int percent(){return !f.capped()?-1:full?100:Math.min(99,(int)Math.floor(100*(quantity/f.cap)));}
  public int offlinePercent(){return limit?100:Math.min(99,(int)Math.floor(100.0*elapsed/f.duration));}
  public long remaining(){return f.duration-elapsed;}
  public String chip(){return limit?"LIMIT":f.capped()?percent()+"%":compact(quantity);}
  public String quantityText(){return amount(quantity)+(f.capped()?" / "+amount(f.cap):"");}
  public String resourceStatus(){if(!f.capped())return "Uncapped resource";if(full)return "Resource full";if(f.fullAt()==Long.MAX_VALUE)return "Cannot fill within this session";return "To cap: "+time(f.fullAt()-(f.start+elapsed));}
  public String offlineStatus(){return limit?"Offline limit reached": "Offline: "+offlinePercent()+"% · "+time(remaining())+" left";}
  public int newlyReached(boolean fullHandled,boolean limitHandled){return (full&&!fullHandled?1:0)|(limit&&!limitHandled?2:0);}
  public int enabledAlerts(int reached){return reached&((f.alertFull?1:0)|(f.alertLimit?2:0));}
 }
 public static String time(long millis){long seconds=Math.max(0,millis/1000+(millis%1000>0?1:0)),hours=seconds/3600,minutes=seconds/60%60;return (hours>0?hours+"h ":"")+(minutes>0||hours>0?minutes+"m ":"")+seconds%60+"s";}
 public static String amount(double value){return value>=10000?compact(value):String.format(Locale.US,"%,.0f",Math.floor(value));}
 public static String compact(double value){if(value<1000)return Long.toString((long)Math.floor(value));String[] units={"","K","M","B","T","Q"};int unit=0;while(value>=1000&&unit<units.length-1){value/=1000;unit++;}if(value>=1000)return String.format(Locale.US,"%.0e",value*Math.pow(1000,unit));double rounded=Math.floor(value*10)/10;return (rounded==Math.floor(rounded)?String.format(Locale.US,"%.0f",rounded):String.format(Locale.US,"%.1f",rounded))+units[unit];}
}
