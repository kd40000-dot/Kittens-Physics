/* node phone/test-resource-event-eta.cjs */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'resource-event-eta.js'),'utf8');

function init(options={}) {
  const effects=options.effects||{},tech=options.tech||{},perks=options.perks||{};
  const eventsUnlocked=options.unlocked===undefined?true:!!options.unlocked;
  const game={
    ironWill:options.ironWill===undefined?true:!!options.ironWill,
    isPaused:!!options.offline,
    calendar:{ticksPerDay:10,day:0,festivalDays:options.festival||0,
      getAreAstroEventsUnlocked:()=>eventsUnlocked,
      getAstroEventAutoChance:()=>options.auto===undefined?.25:options.auto},
    workshop:{get:n=>({researched:!!tech[n]}),
      getZebraUpgrade:n=>({researched:!!tech[n]})},
    science:{get:n=>({researched:!!tech[n]})},
    prestige:{getPerk:n=>({researched:!!perks[n]})},
    challenges:{isActive:n=>n==='blackSky'&&!!options.blackSky},
    getEffect:n=>effects[n]||0,
    getTicksPerSecondUI:()=>5,
    getResourcePerTick:()=>options.tick||0,
    getResourcePerDay:()=>0,
    getResourceOnYearProduction:()=>0,
    getLimitedDR:n=>n,
    resPool:{get:n=>({value:0})},
    toDisplaySeconds:s=>s+' seconds',
    getDetailedResMap:r=>'details<br>res.toCap: original'
  };
  const window={game};
  vm.runInNewContext(src,{window,game,$I:x=>x,setTimeout:()=>{},console});
  return {game, eta:window.KittensEventETA};
}
function near(x,y,tolerance=0.0001){assert.ok(Math.abs(x-y)<=tolerance, x+' != '+y);}
let n=0;
function test(label,fn){fn();console.log('PASS',label);n++;}

test('Iron Will astronomical science: 25 base, 25% automatic, 0.25% daily',()=>{
  const {game,eta}=init();const r={name:'science',value:0,maxValue:25};
  const src=eta.sources(game,r,false);
  assert.equal(src.length,1); near(src[0].award,25);near(src[0].p,.000625);
  near(eta.estimate(game,r).seconds,3200);
  assert.match(game.getDetailedResMap(r), /res\.toCap: ~3200 seconds/);
});
test('Celestial Mechanics and science ratio affect expected rewards',()=>{
  const {game,eta}=init({tech:{celestialMechanics:true},effects:{scienceRatio:.2}});
  near(eta.sources(game,{name:'science'},false)[0].award,48);
});
test('Astromancy and Chronomancy increase astronomy event chance',()=>{
  const {game,eta}=init({perks:{chronomancy:true,astromancy:true}});
  near(eta.sources(game,{name:'science'},false)[0].p,.0025*.25*1.1*2);
});
test('Black Sky blocks astronomy; manual observations are not assumed',()=>{
  const a=init({blackSky:true});
  assert.equal(a.eta.sources(a.game,{name:'science'},false).length,0);
  const b=init({auto:0});
  assert.equal(b.eta.sources(b.game,{name:'science'},false).length,0);
});
test('Mining/CM meteor science and offline mineralogy discrepancy',()=>{
 const {game,eta}=init({tech:{mining:true,celestialMechanics:true,prospecting:true},
      effects:{academyMeteorBonus:.5}});
 let fore=eta.sources(game,{name:'science'},false);
 near(fore.find(x=>x.key==='meteor').award,22.5);
 let off=eta.sources(game,{name:'science'},true);
 near(off.find(x=>x.key==='meteor').award,15);
 let iron=eta.sources(game,{name:'iron'},false);
 near(iron[0].award,5);
 near(eta.sources(game,{name:'iron'},true)[0].award,7.5);
});
test('Mining produces meteor minerals while no normal mining income',()=>{
 const {game,eta}=init({tech:{mining:true}});
 near(eta.estimate(game,{name:'minerals',value:0,maxValue:55}).seconds,400);
});
test('Passive and event rate combine; same native labels and time style',()=>{
 const {game,eta}=init({tick:1});
 const r={name:'science',value:0,maxValue:100};
 let x=eta.estimate(game,r);
 assert.ok(x.seconds>0&&x.seconds<=20);
 const html=game.getDetailedResMap(r);
 assert.ok(!html.includes('original'));
 assert.match(html,/details<br>res\.toCap: ~[0-9]+ seconds/);
});
test('Negative passive rate plus events estimates time to zero',()=>{
 const {game,eta}=init({tick:-1});
 let pred=eta.estimate(game,{name:'science',value:100,maxValue:1000});
 assert.equal(pred.direction,'zero'); assert.ok(pred.seconds>0);
 let html=game.getDetailedResMap({name:'science',value:100,maxValue:1000});
 assert.ok(html.includes('res.toZero: ~'));
 assert.ok(!html.includes('res.toCap: original'));
});
test('Unmodified resources retain original native HTML exactly',()=>{
 const {game}=init();
 assert.equal(game.getDetailedResMap({name:'wood',value:1,maxValue:100}),
   'details<br>res.toCap: original');
});
test('Zebra arrivals: first free next-day event then 0.5%/day',()=>{
 const {game,eta}=init({tech:{archery:true}});
 near(eta.estimate(game,{name:'zebras',value:0,maxValue:3}).seconds,802);
});
test('Unicorn birth cannot fill cap above two without rifts',()=>{
 const {game,eta}=init({tech:{archery:true}});
 assert.equal(eta.estimate(game,{name:'unicorns',value:0,maxValue:100}).direction,null);
});
test('Unicorn rift and alicorn arrival use their effect probabilities',()=>{
 const {game,eta}=init({effects:{riftChance:.01,alicornChance:.03}});
 near(eta.sources(game,{name:'unicorns'},false).find(e=>e.key==='rift').p,.01);
 near(eta.estimate(game,{name:'alicorn',value:0,maxValue:1}).seconds,2/.03);
});
test('Ivory meteor expected gain incorporates ivory meteor ratio',()=>{
 const {game,eta}=init({effects:{ivoryMeteorChance:.01,ivoryMeteorRatio:.2}});
 const event=eta.sources(game,{name:'ivory'},false)[0];
 near(event.award,250+749.5*1.2);
});
console.log(n+' resource-event ETA tests passed');
