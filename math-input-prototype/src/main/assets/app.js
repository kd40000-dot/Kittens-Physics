(() => {
 "use strict";
 const byId=id=>document.getElementById(id);
 const ids=["length","width","harvest","expression","symbolic","matrix"], mathIds=ids.slice(3);
 const fields=new Map(), status=byId("status"), keyboard=byId("game-keyboard"), palette=byId("insert-palette");
 const examples={length:"6",width:"6",harvest:"72",expression:"\\frac{100}{1+9e^{-3}}",symbolic:"\\frac{K}{1+Ce^{-rt}}",matrix:"\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}",integral:"\\int_0^T e^{-2at}\\,dt"};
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
 function refresh(){
  const result={};for(const id of ids){const f=byId(id);result[id]=f?f.value:"";}
  byId("diagnostics").textContent=JSON.stringify(result,null,2);
 }
 function hideVendor(){if(window.mathVirtualKeyboard?.visible)window.mathVirtualKeyboard.hide();}
 function syncPadding(){
  document.body.style.setProperty("--keyboard-padding",keyboard.hidden?"0px":Math.ceil(keyboard.getBoundingClientRect().height)+"px");
 }
 function reveal(el){
  requestAnimationFrame(()=>{
   if(suspended||document.activeElement!==el)return;
   const r=el.getBoundingClientRect(), bottom=keyboard.hidden?window.innerHeight:keyboard.getBoundingClientRect().top;
   if(r.bottom>bottom-12)window.scrollBy(0,r.bottom-bottom+12);
   else if(r.top<12)window.scrollBy(0,r.top-12);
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
  if(!mathIds.includes(id)){hide();el.focus();reveal(el);return;}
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
  const i=ids.indexOf(id);
  if(i>=0&&i+1<ids.length)focus(ids[i+1]);else window.closeMathKeyboard();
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
  if(def.command==="hide"){window.closeMathKeyboard();return;}
  if(def.command==="next"){next(f.id);return;}
  if(def.command==="palette"){openPalette();return;}
  f.focus();
  if(def.command)f.executeCommand(def.command);
  else f.insert(def.latex,{mode:"math"});
  refresh();reveal(f);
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
   if(insert)f.insert(insert,{mode:"math"});refresh();}
 }
 window.closeMathKeyboard=()=>{
  if(palette.open){paletteTarget=null;paletteSelection=null;palette.close();hide(true);return true;}
  if(!keyboard.hidden||active){hide(true);return true;}
  return false;
 };
 window.suspendMathInput=()=>{
  suspended=true;
  paletteTarget=null;paletteSelection=null;
  if(palette.open)palette.close();
  hide(true);
  if(document.activeElement?.blur)document.activeElement.blur();
 };
 window.resumeMathInput=()=>{suspended=false;};
 document.addEventListener("visibilitychange",()=>{if(document.hidden)window.suspendMathInput();else window.resumeMathInput();});
 function init(){
  const C=customElements.get("math-field");if(!C)throw Error("local MathLive library did not register");
  C.fontsDirectory=new URL("vendor/mathlive/fonts/",document.baseURI).href;
  C.soundsDirectory=null;C.keypressSound=null;C.plonkSound=null;
  for(const id of mathIds){
   const f=document.createElement("math-field");f.id=id;
   f.setAttribute("aria-label",id==="expression"?"Predicted biomass":id==="symbolic"?"Symbolic biomass solution":"Advanced notation");
   f.mathVirtualKeyboardPolicy="manual";f.setAttribute("default-mode","math");
   f.setAttribute("inputmode","none");f.setAttribute("popover-policy","off");f.setAttribute("environment-popover-policy","off");
   f.addEventListener("contextmenu",e=>e.preventDefault());
   f.addEventListener("pointerdown",()=>{focusEpoch++;pendingFocus=null;});
   f.addEventListener("focus",()=>show(f));f.addEventListener("pointerup",()=>show(f));
   f.addEventListener("input",refresh);
   f.addEventListener("keydown",e=>{
    if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();next(id);}
    if(e.altKey&&e.key==="="){e.preventDefault();e.stopImmediatePropagation();}
   },true);
   // Cursor navigation must not accidentally change answer fields.
   f.addEventListener("move-out",e=>e.preventDefault());
   byId(id+"-slot").append(f);fields.set(id,f);f.menuItems=[];f.smartMode=false;
  }
  for(const id of ids.slice(0,3)){
   const f=byId(id);f.addEventListener("focus",()=>{hide();reveal(f);});
   f.addEventListener("input",refresh);f.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();next(id);}});
  }
  keyboard.addEventListener("pointerdown",e=>{if(e.target.closest("button"))e.preventDefault();});
  for(const b of tabs.querySelectorAll("button"))b.addEventListener("click",()=>{tab=b.dataset.tab;render();});
  for(const def of [cmd("↑","moveUp","Cursor up"),cmd("↓","moveDown","Cursor down"),cmd("←","moveToPreviousChar","Cursor left"),cmd("→","moveToNextChar","Cursor right"),cmd("⌫","deleteBackward","Backspace"),cmd("↵","next","Next field")])navigation.append(makeButton(def));
  for(const b of keyboard.querySelectorAll("[data-tool]"))b.addEventListener("click",()=>perform({command:b.dataset.tool}));
  render();
  for(const b of palette.querySelectorAll("[data-template]"))b.addEventListener("click",()=>finishPalette(b.dataset.template));
  byId("palette-close").addEventListener("click",()=>finishPalette());
  palette.addEventListener("cancel",e=>{e.preventDefault();finishPalette();});
  document.addEventListener("focusin",e=>{if(!mathIds.includes(e.target.id)&&e.target.matches("input,select")&&!palette.open)hide();});
  document.addEventListener("pointerdown",e=>{
   if(active&&!keyboard.contains(e.target)&&!palette.contains(e.target)&&!e.target.closest("math-field")&&!e.target.closest("[data-insert]"))hide(true);
  });
  for(const b of document.querySelectorAll("[data-insert]")){
   b.addEventListener("pointerdown",e=>e.preventDefault());
   b.addEventListener("click",()=>{focus("symbolic");perform({latex:b.dataset.insert});});
  }
  for(const b of document.querySelectorAll("[data-example]"))b.addEventListener("click",()=>{byId("matrix").value=examples[b.dataset.example];refresh();});
  byId("theme").addEventListener("change",e=>{document.documentElement.dataset.theme=e.target.value;});
  byId("fill").addEventListener("click",()=>{for(const id of ids)byId(id).value=examples[id];refresh();});
  byId("clear").addEventListener("click",()=>{for(const id of ids)byId(id).value="";refresh();});
  new ResizeObserver(()=>{syncPadding();if(active)reveal(active);}).observe(keyboard);
  window.addEventListener("resize",()=>{syncPadding();if(active)reveal(active);});
  status.textContent="MathLive 0.111.4 · Universal offline editor";
  document.documentElement.dataset.ready="true";refresh();
 }
 try{init();}catch(e){document.documentElement.dataset.ready="error";status.textContent="ERROR initializing editor: "+String(e.message||e);console.error(e);}
})();
