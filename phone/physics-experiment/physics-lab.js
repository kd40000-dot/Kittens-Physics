/* Physics Kittens Lab - experimental phone-only teaching/idle layer.
 * Never changes Kittens Game resources or saves. SI numeric answers are base 10.
 * Copyright: original project experiment; no upstream physics game's assets.
 */
(function (global) {
  'use strict';
  var KEY = 'physics.kittens.lab.v1';
  var G = 9.81, RHO = 1000, FLOW = 0.002, HEAD = 4, WHEEL_EFF = 0.75;
  var WHEEL_WATTS = RHO * G * FLOW * HEAD * WHEEL_EFF;
  var PUMP_WATTS = 25, PUMP_EFF = 0.8, PUMP_HEIGHT = 5;
  var PUMP_KG_PER_SEC = PUMP_EFF * PUMP_WATTS / (G * PUMP_HEIGHT);
  var MAX_OFFLINE_SECONDS = 8 * 60 * 60;
  var stageDefs = [
    {id:'meter', name:'1. Measure the river', requireData:3, requireEnergy:0,
     question:'You collect 20 L of water in 10 s. What is the average volumetric flow rate, in L/s?',
     answer:2, unit:'L/s', hint:'Flow rate is volume divided by elapsed time: Q = V/t.',
     explain:'Q = 20 L / 10 s = 2 L/s = 0.002 m³/s. The waterwheel uses the river flow you just measured.',
     effect:'Observations earned per measurement double (1 → 2).'},
    {id:'wheel', name:'2. Build a waterwheel', requireData:8, requireEnergy:0,
     question:'Water falls through 4 m at 0.002 m³/s. With ρ = 1000 kg/m³, g = 9.81 m/s² and 75% efficiency, what useful mechanical power is produced, in watts?',
     answer:WHEEL_WATTS, unit:'W', hint:'Use P = ηρgQh. Check that kg/m³ × m/s² × m³/s × m = J/s.',
     explain:'P = 0.75 × 1000 × 9.81 × 0.002 × 4 = 58.86 W. Energy is produced at 58.86 J each second.',
     effect:'The wheel produces 58.86 J/s automatically, including offline progress.'},
    {id:'storage', name:'3. Design energy storage', requireData:12, requireEnergy:300,
     question:'A 58.86 W generator runs for 45 s. How much energy does it deliver, in joules (ignore losses and capacity limits for this calculation)?',
     answer:WHEEL_WATTS * 45, unit:'J', hint:'Power is energy per time: E = P t. A watt is exactly one joule per second.',
     explain:'E = (58.86 J/s) × 45 s = 2648.7 J. Capacity limits how much of that energy can be stored.',
     effect:'Increase stored-energy capacity from 1,000 J to 20,000 J.'},
    {id:'pump', name:'4. Lift water with a pump', requireData:18, requireEnergy:1500,
     question:'A pump uses 25 W with 80% efficiency to lift water 5 m. With g = 9.81 m/s², what mass of water can it raise per second, in kg/s?',
     answer:PUMP_KG_PER_SEC, unit:'kg/s', hint:'Useful power goes into gravitational potential energy: ηP = (dm/dt)gh.',
     explain:'dm/dt = ηP/(gh) = (0.8 × 25)/(9.81 × 5) ≈ 0.408 kg/s. The pump consumes 25 J/s while running.',
     effect:'Automatically convert 25 J/s to approximately 0.408 kg/s of lifted water.'}
  ];
  function fresh(t) {
    return {version:1, observations:0, energyJ:0, waterKg:0, lastAt:t||Date.now(),
            unlocked:{meter:false,wheel:false,storage:false,pump:false},
            pumpEnabled:true, mastered:0};
  }
  function finite(x, fallback) { var n=Number(x); return Number.isFinite(n)?n:(fallback||0); }
  function read(storage, at) {
    var s;
    try { s=JSON.parse(storage.getItem(KEY)||'null'); } catch(e) { s=null; }
    if (!s || s.version !== 1 || !s.unlocked) return fresh(at);
    var f=fresh(at); f.observations=Math.max(0,finite(s.observations));
    f.energyJ=Math.max(0,finite(s.energyJ)); f.waterKg=Math.max(0,finite(s.waterKg));
    f.lastAt=Math.max(0,finite(s.lastAt,at));
    for (var i=0;i<stageDefs.length;i++) f.unlocked[stageDefs[i].id]=!!s.unlocked[stageDefs[i].id];
    f.pumpEnabled=s.pumpEnabled!==false;
    f.mastered=stageDefs.filter(function(d){return f.unlocked[d.id];}).length;
    f.energyJ=Math.min(f.energyJ,f.unlocked.storage?20000:1000);
    return f;
  }
  function write(storage,s) { try { storage.setItem(KEY,JSON.stringify(s)); return true; } catch(e) { return false; } }
  function step(state, now) {
    now=Math.max(0,finite(now,Date.now()));
    var elapsed=Math.min(MAX_OFFLINE_SECONDS,Math.max(0,(now-state.lastAt)/1000));
    if (elapsed<=0) { state.lastAt=Math.max(state.lastAt,now); return state; }
    var produced=state.unlocked.wheel ? WHEEL_WATTS*elapsed : 0;
    var available=state.energyJ+produced;
    var consumed=state.unlocked.pump&&state.pumpEnabled ? Math.min(PUMP_WATTS*elapsed,available) : 0;
    state.waterKg+=consumed*PUMP_EFF/(G*PUMP_HEIGHT);
    state.energyJ=Math.min(state.unlocked.storage?20000:1000,Math.max(0,available-consumed));
    state.lastAt=now;
    return state;
  }
  function isAvailable(s,id) {
    var idx=stageDefs.findIndex(function(d){return d.id===id;});
    if(idx<0||s.unlocked[id])return false;
    if(idx>0&&!s.unlocked[stageDefs[idx-1].id])return false;
    var d=stageDefs[idx];
    return s.observations>=d.requireData && s.energyJ>=d.requireEnergy;
  }
  function attempt(s,id,text,now) {
    step(s,now);
    var d=stageDefs.find(function(q){return q.id===id;});
    if (!d) return {ok:false,message:'Unknown experiment.'};
    if(s.unlocked[id]) return {ok:false,message:'Already understood and built.'};
    if(!isAvailable(s,id)) return {ok:false,message:'Complete the preceding experiment and gather the required resources.'};
    var answer=Number(String(text).trim().replace(',','.'));
    if(!String(text).trim()||!Number.isFinite(answer))return {ok:false,message:'Enter a numeric answer in the stated SI units.'};
    var tolerance=Math.max(0.005,Math.abs(d.answer)*0.015);
    if(Math.abs(answer-d.answer)>tolerance)return {ok:false,message:'Not quite. Check the equation, numerical substitution and units. You can open the hint.'};
    s.observations-=d.requireData;
    s.energyJ-=d.requireEnergy;
    s.unlocked[id]=true;
    s.mastered++;
    return {ok:true,message:d.explain};
  }
  var storage;
  try { storage=global.localStorage; } catch(e) { storage=null; }
  if(!storage)storage={getItem:function(){return null;},setItem:function(){}};
  var state=read(storage,Date.now()), root=null, panel=null, statSlots={}, currentFeedback='', revealedHint='';
  function fixed(n,digits){return finite(n).toLocaleString('en-US',{maximumFractionDigits:digits===undefined?1:digits});}
  function completeCount(){return stageDefs.filter(function(d){return state.unlocked[d.id];}).length;}
  function sync(){step(state,Date.now());write(storage,state);}
  function renderStats(){
    var values={observations:fixed(state.observations,0),energy:fixed(state.energyJ,1),water:fixed(state.waterKg,2),
      energyRate:(state.unlocked.wheel?WHEEL_WATTS:0)-(state.unlocked.pump&&state.pumpEnabled?PUMP_WATTS:0),
      waterRate:state.unlocked.pump&&state.pumpEnabled?PUMP_KG_PER_SEC:0};
    for(var key in statSlots){
      var slot=statSlots[key];if(slot){var output=values[key];slot.textContent=typeof output==='number'?fixed(output,2):output;}
    }
  }
  function style(){
    var css=document.getElementById('physics-lab-style');if(css)return;
    css=document.createElement('style');css.id='physics-lab-style';css.textContent=
      '#physics-lab-open{position:fixed;right:12px;bottom:12px;z-index:2147483640;border:1px solid #bd93f9;background:#44475a;color:#f8f8f2;border-radius:18px;padding:9px 13px;font:600 13px sans-serif;box-shadow:0 3px 14px #0009}' +
      '#physics-lab-root{position:fixed;inset:0;z-index:2147483642;background:#282a36;color:#f8f8f2;font:15px/1.45 system-ui,Arial,sans-serif;overflow-y:auto;overscroll-behavior:contain;padding:0 0 20px;box-sizing:border-box}' +
      '#physics-lab-root *{box-sizing:border-box}#physics-lab-root button,#physics-lab-root input{font:inherit}' +
      '#physics-lab-root header{position:sticky;top:0;background:#282a36;border-bottom:1px solid #6272a4;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;z-index:1}' +
      '#physics-lab-root h1{font-size:19px;margin:0;color:#bd93f9}#physics-lab-root h2{font-size:17px;margin:0 0 8px;color:#8be9fd}#physics-lab-root p{margin:6px 0 10px}' +
      '#physics-lab-root main{padding:12px;max-width:640px;margin:auto}#physics-lab-root .lab-note{font-size:12px;color:#f1fa8c}' +
      '#physics-lab-root .lab-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:12px 0}' +
      '#physics-lab-root .lab-stat,#physics-lab-root article{background:#343746;border:1px solid #6272a4;border-radius:9px;padding:10px}' +
      '#physics-lab-root .lab-stat{min-width:0;font-size:12px}#physics-lab-root .lab-stat strong{font-size:16px;color:#50fa7b;display:block;word-break:break-word}' +
      '#physics-lab-root article{margin-bottom:10px}#physics-lab-root button{background:#44475a;color:#f8f8f2;border:1px solid #bd93f9;padding:10px 13px;border-radius:8px;margin:4px 7px 4px 0;cursor:pointer}' +
      '#physics-lab-root button:disabled{opacity:.48}#physics-lab-root button.primary{background:#6272a4;border-color:#8be9fd}' +
      '#physics-lab-root .lab-secondary{font-size:13px;color:#c6c7d0}#physics-lab-root .lab-done{color:#50fa7b}' +
      '#physics-lab-root .lab-feedback{border-left:3px solid #f1fa8c;padding:7px 10px;background:#44475a;margin:7px 0;white-space:pre-line}' +
      '#physics-lab-root .lab-answer{width:100%;max-width:240px;background:#282a36;color:white;border:1px solid #8be9fd;padding:10px;border-radius:7px}' +
      '#physics-lab-root .lab-stage{color:#ffb86c;font-weight:bold;font-size:12px;text-transform:uppercase;letter-spacing:.3px}';
    document.head.appendChild(css);
  }
  function render(){
    if(!panel)return;
    sync();
    var steps='';for(var i=0;i<stageDefs.length;i++){
      var d=stageDefs[i],done=state.unlocked[d.id],prev=i===0||state.unlocked[stageDefs[i-1].id],ready=isAvailable(state,d.id);
      var stateText=done?'Completed':!prev?'Locked: finish previous experiment':ready?'Ready to investigate':'Need '+d.requireData+' observations'+(d.requireEnergy?' + '+fixed(d.requireEnergy,0)+' J':'');
      steps+='<article><div class="lab-stage'+(done?' lab-done':'')+'">'+stateText+'</div><h2>'+d.name+'</h2>';
      if(done){steps+='<p class="lab-secondary">'+d.explain+'</p><p class="lab-done">'+d.effect+'</p>';}
      else if(prev){steps+='<p>'+d.question+'</p><p class="lab-secondary">Cost after a correct solution: '+d.requireData+' observations'+(d.requireEnergy?' and '+fixed(d.requireEnergy,0)+' J':'')+'</p>';
        steps+='<input class="lab-answer" inputmode="decimal" type="text" aria-label="Answer for '+d.name+'" data-answer="'+d.id+'" placeholder="Answer in '+d.unit+'"><div><button data-hint="'+d.id+'">Show hint</button><button class="primary" data-solve="'+d.id+'"'+(!ready?' disabled':'')+'>Check &amp; build</button></div>';
        if(revealedHint===d.id)steps+='<p class="lab-feedback">'+d.hint+'</p>';
        if(currentFeedback&&currentFeedback.indexOf(d.id+':')===0)steps+='<p class="lab-feedback">'+currentFeedback.slice(d.id.length+1)+'</p>';
      }else{steps+='<p class="lab-secondary">'+d.effect+'</p>';}
      steps+='</article>';
    }
    panel.innerHTML='<header><h1>⚛ Physics Kittens Lab</h1><button data-close="1">Close</button></header>'+
      '<main><p class="lab-note">Experimental local-only progression. No connection to your main Kittens Game save. Equations and answers use decimal SI units.</p>'+
      '<p>Study physics to unlock machines. Every answer must be numerically correct; hints and explanations build intuition. Offline generation is credited when this lab runs again.</p>'+
      '<div class="lab-cards"><div class="lab-stat">Observations<strong id="lab-data"></strong></div><div class="lab-stat">Stored work (J)<strong id="lab-energy"></strong></div><div class="lab-stat">Water raised (kg)<strong id="lab-water"></strong></div></div>'+
      '<article><h2>Field notebook</h2><p>Look at the river and take a measurement to collect observations. Your meter can eventually improve the quality of each reading.</p>'+
      '<button class="primary" data-observe="1">Take measurement (+'+(state.unlocked.meter?2:1)+')</button>'+
      '<p class="lab-secondary">Wheel: <span id="lab-energy-rate"></span> J/s net · Pump: <span id="lab-water-rate"></span> kg/s · Energy storage: '+fixed(state.unlocked.storage?20000:1000,0)+' J</p>'+
      '<button data-pump="1"'+(!state.unlocked.pump?' disabled':'')+'>Pump: '+(state.pumpEnabled?'ON':'OFF')+'</button> <small>'+completeCount()+'/4 concepts mastered</small></article>'+
      steps+'<p class="lab-secondary">A physical model: the wheel converts falling water’s potential energy into work. The pump spends that work to raise water. It never creates energy for free.</p>'+
      '<button data-reset="1">Reset experimental physics lab</button></main>';
    statSlots={observations:document.getElementById('lab-data'),energy:document.getElementById('lab-energy'),water:document.getElementById('lab-water'),energyRate:document.getElementById('lab-energy-rate'),waterRate:document.getElementById('lab-water-rate')};
    renderStats();
  }
  function open(){
    style();if(!panel){panel=document.createElement('div');panel.id='physics-lab-root';panel.setAttribute('data-dozenal-skip','physics-lab-decimal-si');panel.addEventListener('click',clicked);document.body.appendChild(panel);}
    render();
  }
  function close(){sync();if(panel){panel.remove();panel=null;}statSlots={};}
  function clicked(ev){
    var el=ev.target.closest('button');if(!el)return;
    if(el.hasAttribute('data-close')){close();return;}
    sync();
    if(el.hasAttribute('data-observe')){state.observations+=state.unlocked.meter?2:1;currentFeedback='';}
    else if(el.hasAttribute('data-hint')){revealedHint=el.dataset.hint;}
    else if(el.hasAttribute('data-pump')){state.pumpEnabled=!state.pumpEnabled;}
    else if(el.hasAttribute('data-solve')){
      var id=el.dataset.solve,inp=panel.querySelector('[data-answer="'+id+'"]');
      var result=attempt(state,id,inp?inp.value:'',Date.now());currentFeedback=id+':'+result.message;
      if(result.ok)revealedHint='';
    }
    else if(el.hasAttribute('data-reset')){
      if(!global.confirm('Reset only the experimental physics lab progress? The original Kittens Game data is unaffected.'))return;
      state=fresh(Date.now());currentFeedback='';revealedHint='';
    }
    write(storage,state);render();
  }
  function mount(){
    if(!document.body||document.getElementById('physics-lab-open'))return;
    style();var button=document.createElement('button');button.id='physics-lab-open';button.textContent='⚛ Physics Lab';button.setAttribute('aria-label','Open experimental physics idle lab');button.onclick=open;document.body.appendChild(button);
    global.addEventListener('pagehide',sync);document.addEventListener('visibilitychange',function(){if(document.hidden)sync();});
    global.setInterval(function(){sync();if(panel)renderStats();},1500);
  }
  global.KittensPhysicsLab={open:open,close:close,step:step,attempt:attempt,read:read,write:write,fresh:fresh,
    isAvailable:isAvailable,stageDefs:stageDefs,constants:{gravity:G,rho:RHO,flow:FLOW,head:HEAD,wheelWatts:WHEEL_WATTS,pumpWatts:PUMP_WATTS,pumpKgPerSecond:PUMP_KG_PER_SEC,maxOfflineSeconds:MAX_OFFLINE_SECONDS},getState:function(){return state;}};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})(window);
