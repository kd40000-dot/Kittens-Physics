package com.kittensphysics.trackerprototype;
import java.util.Random;
public final class ForecastTest {
 static int assertions;
 static void check(boolean value,String label){assertions++;if(!value)throw new AssertionError(label);}
 public static void main(String[] args){
  Forecast f=new Forecast("Catnip",30,100,1,1000,180000,true,true);
  check(f.at(1000).chip().equals("30%"),"initial");
  check(f.at(70999).percent()==99,"not prematurely full");
  check(f.at(71000).chip().equals("100%"),"full");
  check(f.at(71000).newlyReached(false,false)==1,"full transition");
  check(f.at(72000).newlyReached(true,false)==0,"full realert prevented");
  check(f.at(181000).chip().equals("LIMIT"),"limit priority");
  check(f.at(181000).newlyReached(true,false)==2,"limit transition");
  check(f.at(181001).newlyReached(true,true)==0,"limit realert prevented");
  check(f.at(9999999).quantity==100&&f.at(9999999).remaining()==0,"frozen");
  Forecast both=new Forecast("Minerals",40,100,1,1000,60000,true,true);
  check(both.at(61000).newlyReached(false,false)==3,"combined");
  Forecast disabled=new Forecast("Minerals",40,100,1,1000,60000,false,true);
  check(disabled.at(61000).enabledAlerts(3)==2,"disabled full");
  Forecast uncapped=new Forecast("Unicorns",1234,0,12,1000,180000,true,true);
  check(uncapped.at(1000).chip().equals("1.2K"),"uncapped");
  check(uncapped.at(2000).percent()==-1,"no bar");
  check(uncapped.at(181000).newlyReached(false,false)==2,"no full");
  check(uncapped.at(9999999).quantity==3394,"freeze");
  Forecast tooSlow=new Forecast("Wood",0,100,1,1000,2000,true,true);
  check(tooSlow.fullAt()==Long.MAX_VALUE,"unreachable");
  check(tooSlow.at(3000).quantity==2&&!tooSlow.at(3000).full,"limit below cap");
  check(Forecast.time(61001).equals("1m 2s"),"ceil ETA");
  Random random=new Random(37);
  for(int i=0;i<1000;i++){
   double cap=i%2==0?100+random.nextInt(100000):0;
   double initial=cap>0?random.nextDouble()*cap:random.nextInt(100000);
   double rate=random.nextDouble()*100;long duration=1000+random.nextInt(1000000);
   Forecast g=new Forecast("Test",initial,cap,rate,10000,duration,true,true);
   Forecast.Snapshot before=g.at(10000),middle=g.at(10000+duration/2),end=g.at(g.end()),later=g.at(g.end()+999999);
   check(before.quantity<=middle.quantity&&middle.quantity<=end.quantity,"monotonic");
   check(end.quantity==later.quantity&&end.limit&&later.limit,"freeze");
   check(end.chip().equals("LIMIT"),"priority");
   check(middle.offlinePercent()>=0&&middle.offlinePercent()<100,"range");
   check(cap==0||(end.quantity<=cap&&end.percent()<=100),"cap");
   check(middle.chip().length()<=7,"compact");
   if(g.fullAt()!=Long.MAX_VALUE&&g.fullAt()>g.start)check(!g.at(g.fullAt()-1).full&&g.at(g.fullAt()).full,"milestone");
  }
  System.out.println("Passed "+assertions+" forecast assertions");
 }
}
