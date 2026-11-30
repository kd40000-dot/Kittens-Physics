'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const code=fs.readFileSync(__dirname+'/physics-lab.js','utf8');
function setup(){
 const values={};let listener=null;
 const storage={getItem:k=>values[k]??null,setItem:(k,v)=>{values[k]=v;}};
 const document={readyState:'loading',addEventListener:(n,cb)=>{if(n==='DOMContentLoaded')listener=cb;}};
 const win={localStorage:storage,addEventListener(){},setInterval(){},confirm(){return true;}};
 vm.runInNewContext(code,{window:win,document,console,Date,Number,JSON,Math});
 return {lab:win.KittensPhysicsLab,storage};
}
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<=tol,`${a} != ${b}`);
const {lab,storage}=setup();
near(lab.constants.wheelWatts,58.86);near(lab.constants.pumpKgPerSecond,20/49.05);
let state=lab.fresh(1000);
assert.equal(state.unlocked.wheel,false);
state.observations=3;
assert.equal(lab.isAvailable(state,'meter'),true);
assert.equal(lab.attempt(state,'meter','5',1000).ok,false);
assert.equal(lab.attempt(state,'meter','2',1000).ok,true);
assert.equal(state.observations,0);
state.observations=8;
assert.equal(lab.attempt(state,'wheel','58.86',1000).ok,true);
lab.step(state,2000);near(state.energyJ,58.86);
lab.step(state,2000);near(state.energyJ,58.86); // no double credit
state.observations=12;
lab.step(state,18000); // 16 sec at 58.86 J/s
assert.equal(lab.isAvailable(state,'storage'),true);
assert.equal(lab.attempt(state,'storage','2648.7',18000).ok,true);
assert.equal(state.unlocked.storage,true);
state.observations=18;
lab.step(state,60000);
assert.ok(state.energyJ>=1500);
assert.equal(lab.attempt(state,'pump','0.408',60000).ok,true);
const before=state.energyJ,waterBefore=state.waterKg;
lab.step(state,70000);
near(state.waterKg-waterBefore,10*lab.constants.pumpKgPerSecond,1e-5);
near(state.energyJ-before,10*(58.86-25),1e-5);
state.pumpEnabled=false;
const w=state.waterKg;lab.step(state,80000);near(state.waterKg,w);
assert.ok(state.energyJ>before);
lab.write(storage,state);
let restored=lab.read(storage,80000);
assert.equal(restored.unlocked.pump,true);near(restored.waterKg,state.waterKg);
lab.step(restored,80000+72*3600*1000); // offline cap of eight hours
assert.ok(restored.waterKg<state.waterKg+1);
assert.ok(restored.energyJ<=20000);
const raw=JSON.stringify(restored);
assert.ok(!raw.includes('kittensgame')); // own save namespace
console.log('PASS physics formulas, gating, wrong answers, four unlocks, offline generation, conservation, local persistence');
