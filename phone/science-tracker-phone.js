/* Offline science model for Kittens Game 1.6.1. Display-only, not game saves. */
(function(global) {
  'use strict';
  function finite(v, fallback){var n=Number(v);return isFinite(n)?n:(fallback||0);}
  function snapshot(){
    var g=global.game;
    if(!g||!g.calendar||!g.resPool||!g.workshop||!g.science)return null;
    var c=g.calendar;
    var scienceRatio=1+finite(g.getEffect('scienceRatio'));
    var celestial=g.workshop.get('celestialMechanics').researched;
    var chronomancy=g.prestige.getPerk('chronomancy').researched;
    var astromancy=g.prestige.getPerk('astromancy').researched;
    var chanceRatio=(chronomancy?1.1:1)*(1+finite(g.getEffect('timeRatio'))*0.25);
    var astroUnlocked=c.getAreAstroEventsUnlocked()&&!g.challenges.isActive('blackSky');
    var eventChance=(0.0025+finite(g.getEffect('starEventChance')))*chanceRatio*(astromancy?2:1);
    var autoChance=c.getAstroEventAutoChance();
    var meteorChance=g.science.get('mining').researched?(10*chanceRatio+(g.ironWill?40:0))/10000:0;
    var perAstro=25*(celestial?(g.ironWill?1.6:1.2):1)*scienceRatio;
    var perMeteor=celestial?15*scienceRatio:0;
    var status=null;
    try{
      if(global.KittensLiveSyncPhone&&typeof global.KittensLiveSyncPhone.getStatus==='function'){
        status=global.KittensLiveSyncPhone.getStatus();
      }
    }catch(e){return null;}
    var owner=!status||!status.configured||status.role==='owner';
    if(!owner)return null;
    var yearDays=finite(c.daysPerSeason,100)*finite(c.seasonsPerYear,4);
    var maxYears=c.year>=1000||g.resPool.get('paragon').value>0?40:10;
    return {
      enabled:!!document.hidden,
      astronomyRate:astroUnlocked?Math.max(0,eventChance*autoChance):0,
      meteorRate:Math.max(0,meteorChance),
      astronomyCredit:finite(c.kittensAstroCredit),
      meteorCredit:finite(c.kittensMeteorCredit),
      sciencePerAstronomy:Math.max(0,perAstro),
      sciencePerMeteor:Math.max(0,perMeteor),
      maxOfflineDays:maxYears*yearDays
    };
  }
  global.KittensScienceTracker={snapshot:snapshot};
})(window);
