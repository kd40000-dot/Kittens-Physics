(() => {
 "use strict";
 window.KGMathEditor=Object.freeze({create: function create(options={}){
 const byId=id=>document.getElementById(id);
 const fields=new Map(), nativeFields=new Map(), notifications=new Map(), disposers=[];
 if(byId("game-keyboard")||byId("insert-palette"))throw Error("Only one shared mathematical keyboard may be mounted");
 const host=document.createElement("div");host.className="kg-math-editor-host";host.innerHTML="<aside id=\"game-keyboard\" hidden aria-label=\"Mathematical keyboard\">\n <div class=\"keyboard-inner\">\n  <div class=\"keyboard-tools\" aria-label=\"Editing tools\">\n   <button type=\"button\" data-tool=\"undo\" aria-label=\"Undo\">↶</button>\n   <button type=\"button\" data-tool=\"redo\" aria-label=\"Redo\">↷</button>\n   <button type=\"button\" data-tool=\"selectAll\" aria-label=\"Select all\">All</button>\n   <button type=\"button\" data-tool=\"copyToClipboard\" aria-label=\"Copy\">Copy</button>\n   <button type=\"button\" data-tool=\"pasteFromClipboard\" aria-label=\"Paste\">Paste</button>\n   <button type=\"button\" data-tool=\"palette\" aria-label=\"Insert notation\">Insert</button>\n   <button type=\"button\" data-tool=\"hide\" aria-label=\"Hide keyboard\">⌄</button>\n  </div>\n  <div id=\"keyboard-tabs\" role=\"tablist\" aria-label=\"Keyboard pages\">\n   <button type=\"button\" role=\"tab\" data-tab=\"numeric\" aria-selected=\"true\">123</button>\n   <button type=\"button\" role=\"tab\" data-tab=\"letters\" aria-selected=\"false\">abc</button>\n   <button type=\"button\" role=\"tab\" data-tab=\"greek\" aria-selected=\"false\">αβγ</button>\n   <button type=\"button\" role=\"tab\" data-tab=\"functions\" aria-selected=\"false\">ƒ(x)</button>\n  </div>\n  <div id=\"key-grid\" aria-label=\"Mathematical keys\"></div>\n  <div id=\"key-navigation\" aria-label=\"Cursor and editing keys\"></div>\n </div>\n</aside>\n<dialog id=\"insert-palette\" aria-labelledby=\"palette-title\">\n <div class=\"palette-header\"><h2 id=\"palette-title\">Insert mathematical notation</h2><button type=\"button\" id=\"palette-close\" aria-label=\"Close insert palette\">Close</button></div>\n <div class=\"palette-grid\">\n  <button data-template=\"\\frac{#@}{#?}\">a/b · Fraction</button>\n  <button data-template=\"#@^{#?}\">xⁿ · Power</button>\n  <button data-template=\"\\sqrt{#0}\">√ · Square root</button>\n  <button data-template=\"\\sqrt[#?]{#0}\">ⁿ√ · nth root</button>\n  <button data-template=\"\\left|#0\\right|\">|x| · Absolute value</button>\n  <button data-template=\"\\log_{#?}(#?)\">log · Logarithm</button>\n  <button data-template=\"\\int_{#?}^{#?}#?\\,d#?\">∫ · Integral</button>\n  <button data-template=\"\\frac{d}{d#?}#?\">d/dx · Derivative</button>\n  <button data-template=\"\\frac{d^{#?}}{d#?^{#?}}#?\">dⁿ/dxⁿ · Higher derivative</button>\n  <button data-template=\"\\sum_{#?}^{#?}#?\">Σ · Sum</button>\n  <button data-template=\"\\prod_{#?}^{#?}#?\">Π · Product</button>\n  <button data-template=\"\\lim_{#?\\to#?}#?\">lim · Limit</button>\n  <button data-template=\"\\begin{pmatrix}#?&amp;#?\\\\#?&amp;#?\\end{pmatrix}\">2 × 2 matrix</button>\n  <button data-template=\"\\arg(#0)\">arg · Argument</button>\n  <button data-template=\"\\Re(#0)\">Re · Real part</button>\n  <button data-template=\"\\Im(#0)\">Im · Imaginary part</button>\n  <button data-template=\"\\overline{#0}\">z̄ · Conjugate</button>\n </div>\n</dialog>";document.body.append(host);
 const keyboard=byId("game-keyboard"),palette=byId("insert-palette");
 const key=(label,latex=label)=>({label,latex}), cmd=(label,command,name)=>({label,command,name});
 const pages={
  numeric:{cols:6,rows:[
   ["7","8","9",key("÷","\\div"),"(",")"],
   ["4","5","6",key("×","\\times"),key("a/b","\\frac{#@}{#?}"),key("xⁿ","#@^{#?}")],
   ["1","2","3","-",key("√","\\sqrt{#0}"),key("π","\\pi")],
   ["0",".","=","+","e",key("±","\\pm")]
  ]},
  letters:{cols:10,rows:[
   [..."qwertyuiop"],[..."asdfghjkl",key("′","'")],[..."zxcvbnm","(",")",key("ₙ","#@_{#?}")],
   [cmd("⇧","shift","Toggle uppercase"),key(","," ,"),key("·","\\cdot"),key("□","\\placeholder{}"),key("∞","\\infty"),key("i","i"),key("∂","\\partial"),key("!","!"),key("[","["),key("]","]")]
  ]},
  greek:{cols:7,rows:[
   ["α","β","γ","δ","ε","ζ","η"],["θ","ι","κ","λ","μ","ν","ξ"],["π","ρ","σ","τ","φ","χ","ψ"],["ω","Γ","Δ","Θ","Λ","Σ","Ω"]
  ].map(row=>row.map(label=>key(label,"\\"+({"α":"alpha","β":"beta","γ":"gamma","δ":"delta","ε":"epsilon","ζ":"zeta","η":"eta","θ":"theta","ι":"iota","κ":"kappa","λ":"lambda","μ":"mu","ν":"nu","ξ":"xi","π":"pi","ρ":"rho","σ":"sigma","τ":"tau","φ":"phi","χ":"chi","ψ":"psi","ω":"omega","Γ":"Gamma","Δ":"Delta","Θ":"Theta","Λ":"Lambda","Σ":"Sigma","Ω":"Omega"}[label]))))},
  functions:{cols:6,rows:[
   [key("sin","\\sin\\left(#0\\right)"),key("cos","\\cos\\left(#0\\right)"),key("tan","\\tan\\left(#0\\right)"),key("ln","\\ln\\left(#0\\right)"),key("log","\\log\\left(#0\\right)"),key("exp","e^{#?}")],
   [key("∫","\\int_{#?}^{#?}#?\\,d#?"),key("∂","\\partial"),key("d/dx","\\frac{d}{d#?}#?"),key("Σ","\\sum_{#?}^{#?}#?"),key("Π","\\prod_{#?}^{#?}#?"),key("lim","\\lim_{#?\\to#?}#?")],
   [key("∞","\\infty"),key("|x|","\\left|#0\\right|"),key("ⁿ√","\\sqrt[#?]{#0}"),key("∇","\\nabla"),key("·","\\cdot"),key("×","\\times")],
   [key("≤","\\le"),key("≥","\\ge"),key("≠","\\ne"),key("≈","\\approx"),key("∈","\\in"),key("∝","\\propto")]
  ]}
 };
 let active=null, tab="numeric", uppercase=false, suspended=false, paletteTarget=null, paletteSelection=null, pendingFocus=null, focusEpoch=0;
 const grid=byId("key-grid"), tabs=byId("keyboard-tabs"), navigation=byId("key-navigation");
 function refresh(){options.onChange?.();}
 // MathLive's public insert/executeCommand methods do not consistently emit
 // input events. Reconcile all edit paths against the last published value.
 // Record before invoking the host to make synchronous re-renders safe.
 function publish(el){
  const state=notifications.get(el);
  if(!state||!el.isConnected)return;
  const value=el.value;
  if(value===state.last)return;
  state.last=value;
  state.onInput?.(value,el);
  refresh();
 }
 function edit(el,action){
  const state=notifications.get(el);
  if(!state||!el.isConnected)return;
  // Flush any preceding native edit before applying the controller command.
  publish(el);
  action();
  publish(el);
  reconcileLater(el);
 }
 // MathLive handles keyboard input through an internal focus sink. Its
 // mutation can happen after capture listeners and their microtasks.
 // Reconcile at the end of the task and on the next paint, even if a
 // shadow-DOM event was consumed by the editor. Deduplicate by value.
 function reconcileLater(el){
  const state=notifications.get(el);
  if(!state||!el.isConnected)return;
  if(state.timer===undefined)state.timer=setTimeout(()=>{
   state.timer=undefined;if(notifications.get(el)===state)publish(el);
  },0);
  if(state.frame===undefined)state.frame=requestAnimationFrame(()=>{
   state.frame=undefined;if(notifications.get(el)===state)publish(el);
  });
 }
 function nativeTarget(event){
  const el=event.composedPath().find(node=>registered(node));
  if(el)return el;
  // Some browser/MathLive combinations retarget keyboard events to a
  // hidden input. Only use the active editor while it owns DOM focus.
  return active&&document.activeElement===active?active:null;
 }
 function listen(target,name,handler,settings){
  target.addEventListener(name,handler,settings);
  const remove=()=>target.removeEventListener(name,handler,settings);
  disposers.push(remove);return remove;
 }
 function connected(){return [...fields.keys(),...nativeFields.keys()].filter(el=>el.isConnected).sort((a,b)=>a===b?0:a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);}
 function registered(el){return fields.has(el);}

 function hideVendor(){if(window.mathVirtualKeyboard?.visible)window.mathVirtualKeyboard.hide();}
 let paddedContainer=null,originalPadding="";
 function syncPadding(){
  const height=keyboard.hidden?0:Math.ceil(keyboard.getBoundingClientRect().height);
  document.body.style.setProperty("--keyboard-padding",height+"px");
  const container=height&&active&&options.scrollContainer?.(active)||null;
  if(paddedContainer!==container){
   if(paddedContainer)paddedContainer.style.paddingBottom=originalPadding;
   paddedContainer=container;
   if(container)originalPadding=container.style.paddingBottom;
  }
  if(container){
   container.style.paddingBottom=originalPadding;
   const base=parseFloat(getComputedStyle(container).paddingBottom)||0;
   container.style.paddingBottom=(base+height)+"px";
  }
 }
 function reveal(el){
  requestAnimationFrame(()=>{
   if(suspended||document.activeElement!==el)return;
   const r=el.getBoundingClientRect(), bottom=keyboard.hidden?window.innerHeight:keyboard.getBoundingClientRect().top;
   const container=options.scrollContainer?.(el);
   const area=container?.getBoundingClientRect();
   const top=area?Math.max(12,area.top+12):12;
   const limit=area?Math.min(bottom,area.bottom)-12:bottom-12;
   const delta=r.bottom>limit?r.bottom-limit:r.top<top?r.top-top:0;
   if(delta){if(container)container.scrollTop+=delta;else window.scrollBy(0,delta);}
  });
 }
 function show(f){
  if(suspended||palette.open||(pendingFocus&&pendingFocus!==f))return;
  hideVendor();active=f;keyboard.dataset.target=f.id;keyboard.hidden=false;syncPadding();reveal(f);
 }
 function hide(blur=false){
  focusEpoch++;pendingFocus=null;
  keyboard.hidden=true;delete keyboard.dataset.target;syncPadding();hideVendor();
  const old=active;active=null;
  if(blur&&old&&document.activeElement===old)old.blur();
 }
 function focus(id){
  const el=byId(id);if(!el)return;
  if(!registered(el)){hide();el.focus();reveal(el);return;}
  if(suspended||palette.open)return;
  // Release the previous MathLive editor before requesting focus in the next.
  // Its internal focus handling may settle after the current touch event.
  const epoch=++focusEpoch;
  pendingFocus=el;
  const previous=document.activeElement;
  if(previous&&previous!==el&&previous.blur)previous.blur();
  show(el);
  el.focus();
  function settle(retries){
   if(epoch!==focusEpoch||active!==el||suspended||palette.open)return;
   if(document.activeElement!==el){
    el.focus();
    if(retries>0){requestAnimationFrame(()=>settle(retries-1));return;}
   }
   pendingFocus=null;reveal(el);
  }
  requestAnimationFrame(()=>settle(2));
 }
 function next(id){
  const list=connected(),i=list.indexOf(byId(id));
  if(i>=0&&i+1<list.length)focus(list[i+1].id);else close();
 }
 function makeButton(def){
  const b=document.createElement("button");b.type="button";b.className="math-key";
  b.textContent=def.label;b.setAttribute("aria-label",def.name||def.label);
  if(def.command)b.dataset.command=def.command;
  else b.dataset.latex=def.latex;
  b.addEventListener("click",()=>perform(def));
  return b;
 }
 function render(){
  const page=pages[tab];grid.style.setProperty("--columns",page.cols);grid.replaceChildren();
  for(const item of page.rows.flat()){
   let def=typeof item==="string"?key(item):item;
   if(tab==="letters"&&uppercase&&/^[a-z]$/.test(def.label))def=key(def.label.toUpperCase());
   grid.append(makeButton(def));
  }
  for(const b of tabs.querySelectorAll("button"))b.setAttribute("aria-selected",String(b.dataset.tab===tab));
 }
 function perform(def){
  if(!active||suspended)return;
  const f=active;
  if(def.command==="shift"){uppercase=!uppercase;render();return;}
  if(def.command==="hide"){close();return;}
  if(def.command==="next"){next(f.id);return;}
  if(def.command==="palette"){openPalette();return;}
  f.focus();
  edit(f,()=>{
   if(def.command)f.executeCommand(def.command);
   else f.insert(def.latex,{mode:"math"});
  });
  reveal(f);
 }
 function openPalette(){
  if(!active)return;
  paletteTarget=active;paletteSelection=active.selection;
  hide();palette.showModal();
 }
 function finishPalette(insert){
  const f=paletteTarget, selection=paletteSelection;
  paletteTarget=null;paletteSelection=null;
  if(palette.open)palette.close();
  if(f&&!suspended){focus(f.id);if(selection)f.selection=selection;
   if(insert)edit(f,()=>f.insert(insert,{mode:"math"}));}
 }
 function close(){
  if(palette.open){paletteTarget=null;paletteSelection=null;palette.close();hide(true);return true;}
  if(!keyboard.hidden||active){hide(true);return true;}
  return false;
 };
 function suspend(){
  suspended=true;
  paletteTarget=null;paletteSelection=null;
  if(palette.open)palette.close();
  hide(true);
  if(document.activeElement?.blur)document.activeElement.blur();
 };
 function resume(){suspended=false;}
 listen(document,"visibilitychange",()=>{if(document.hidden)suspend();else resume();});
 function init(){
  const C=customElements.get("math-field");if(!C)throw Error("local MathLive library did not register");
  C.fontsDirectory=options.fontsDirectory||new URL("vendor/mathlive/fonts/",document.baseURI).href;
  C.soundsDirectory=null;C.keypressSound=null;C.plonkSound=null;
  keyboard.addEventListener("pointerdown",e=>{if(e.target.closest("button"))e.preventDefault();});
  for(const b of tabs.querySelectorAll("button"))b.addEventListener("click",()=>{tab=b.dataset.tab;render();});
  for(const def of [cmd("↑","moveUp","Cursor up"),cmd("↓","moveDown","Cursor down"),cmd("←","moveToPreviousChar","Cursor left"),cmd("→","moveToNextChar","Cursor right"),cmd("⌫","deleteBackward","Backspace"),cmd("↵","next","Next field")])navigation.append(makeButton(def));
  for(const b of keyboard.querySelectorAll("[data-tool]"))b.addEventListener("click",()=>perform({command:b.dataset.tool}));
  render();
  for(const b of palette.querySelectorAll("[data-template]"))b.addEventListener("click",()=>finishPalette(b.dataset.template));
  byId("palette-close").addEventListener("click",()=>finishPalette());
  palette.addEventListener("cancel",e=>{e.preventDefault();finishPalette();});
  for(const name of ["keydown","keyup","input","compositionend","paste","cut"]){
   listen(document,name,event=>{
    const el=nativeTarget(event);
    if(el)reconcileLater(el);
   },true);
  }
  listen(document,"keyup",event=>{
   const el=nativeTarget(event);
   if(el)publish(el);
  },true);
  listen(document,"focusin",e=>{if(!registered(e.target)&&e.target.matches("input,select")&&!palette.open)hide();});
  listen(document,"pointerdown",e=>{
   if(active&&!keyboard.contains(e.target)&&!palette.contains(e.target)&&!e.target.closest("math-field")&&!e.target.closest("[data-insert]"))hide(true);
  });
  const resizeObserver=new ResizeObserver(()=>{syncPadding();if(active)reveal(active);});
  resizeObserver.observe(keyboard);disposers.push(()=>resizeObserver.disconnect());
  listen(window,"resize",()=>{syncPadding();if(active)reveal(active);});
  // React and other dynamic hosts can unmount fields independently.
  const mutationObserver=new MutationObserver(()=>{
   for(const el of fields.keys())if(!el.isConnected)unregister(el);
   for(const el of nativeFields.keys())if(!el.isConnected)unregister(el);
  });
  mutationObserver.observe(document.body,{childList:true,subtree:true});disposers.push(()=>mutationObserver.disconnect());
 }
 function unregister(el){
  const cleanup=fields.get(el)||nativeFields.get(el);
  if(!cleanup)return;
  if(active===el)hide(true);
  if(paletteTarget===el){paletteTarget=null;paletteSelection=null;if(palette.open)palette.close();hide(true);}
  const state=notifications.get(el);
  if(state){clearTimeout(state.timer);cancelAnimationFrame(state.frame);}
  cleanup();fields.delete(el);nativeFields.delete(el);notifications.delete(el);
 }
 function registerMath(el,config={}){
  if(!el?.isConnected||el.localName!=="math-field"||!el.id)throw Error("Register a connected math-field with a unique id");
  if(fields.has(el))throw Error("Math field already registered");
  el.mathVirtualKeyboardPolicy="manual";el.setAttribute("default-mode","math");
  el.setAttribute("inputmode","none");el.setAttribute("popover-policy","off");el.setAttribute("environment-popover-policy","off");
  el.menuItems=[];el.smartMode=false;
  const abort=new AbortController(),on=(name,fn,capture=false)=>el.addEventListener(name,fn,{signal:abort.signal,capture});
  fields.set(el,()=>abort.abort());
  notifications.set(el,{last:el.value,onInput:config.onInput});
  on("contextmenu",e=>e.preventDefault());
  on("pointerdown",()=>{focusEpoch++;pendingFocus=null;});
  on("focus",()=>show(el));on("pointerup",()=>show(el));
  on("input",()=>{publish(el);reconcileLater(el);});
  on("change",()=>{publish(el);reconcileLater(el);});
  on("keyup",()=>{publish(el);reconcileLater(el);});
  on("keydown",e=>{
   if(e.key==="Enter"&&!e.shiftKey){publish(el);e.preventDefault();e.stopImmediatePropagation();next(el.id);return;}
   if(e.altKey&&e.key==="="){e.preventDefault();e.stopImmediatePropagation();return;}
   reconcileLater(el);
  },true);
  on("move-out",e=>e.preventDefault());
  return ()=>unregister(el);
 }
 function registerNative(el,config={}){
  if(!el?.isConnected||!el.id||nativeFields.has(el))throw Error("Register a connected native input with a unique id");
  const abort=new AbortController(),on=(name,fn)=>el.addEventListener(name,fn,{signal:abort.signal});
  nativeFields.set(el,()=>abort.abort());
  on("focus",()=>{hide();reveal(el);});on("input",()=>{config.onInput?.(el.value,el);refresh();});
  on("keydown",e=>{if(e.key==="Enter"){e.preventDefault();next(el.id);}});
  return ()=>unregister(el);
 }
 function destroy(){
  close();suspend();
  for(const el of [...fields.keys(),...nativeFields.keys()])unregister(el);
  for(const dispose of disposers.splice(0))dispose();
  host.remove();document.body.style.removeProperty("--keyboard-padding");
 }
 try{init();}catch(e){destroy();throw e;}
 function setValue(el,latex){
  const state=notifications.get(el);
  if(!state)throw Error("Math field is not registered");
  const value=String(latex);
  clearTimeout(state.timer);cancelAnimationFrame(state.frame);state.timer=undefined;state.frame=undefined;
  if(el.value!==value)el.setValue(value,{silenceNotifications:true});
  state.last=el.value;
 }
 return Object.freeze({registerMath,registerNative,unregister,focus,close,suspend,resume,destroy,setValue,insert(latex){perform({latex});}});
 }});
})();
