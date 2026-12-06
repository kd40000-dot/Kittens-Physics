(() => {
 "use strict";
 const byId=id=>document.getElementById(id);
 const ids=["length","width","harvest","expression","symbolic","matrix"];
 const mathIds=ids.slice(3);
 const fields=new Map();
 const examples={length:"6",width:"6",harvest:"72",expression:String.raw`\frac{100}{1+9e^{-3}}`,symbolic:String.raw`\frac{K}{1+Ce^{-rt}}`,matrix:String.raw`\begin{pmatrix}a&b\\c&d\end{pmatrix}`,integral:String.raw`\int_0^T e^{-2at}\,dt`};
 const status=byId("status");
 const basic={label:"123",tooltip:"Numbers and arithmetic",rows:[
  ["[7]","[8]","[9]","[/]","[(]","[)]","[backspace]"],
  ["[4]","[5]","[6]","[*]",{label:"a/b",latex:"\\frac{#@}{#?}"},"#@^{#?}","\\sqrt{#0}"],
  ["[1]","[2]","[3]","[-]","\\pi","e","[left]"],
  ["[0]","[.]","[=]","[+]","[hide-keyboard]","[return]","[right]"]
 ]};
 const functions={label:"ƒ",tooltip:"Functions and calculus",rows:[
  ["\\sin(#0)","\\cos(#0)","\\tan(#0)","\\ln(#0)","\\exp(#0)","[backspace]"],
  [{label:"∫",latex:"\\int_{#?}^{#?} #?\\,d#?"},{label:"d/dx",latex:"\\frac{d}{d#?}#?"},{label:"Σ",latex:"\\sum_{#?}^{#?}#?"},{label:"Π",latex:"\\prod_{#?}^{#?}#?"},"\\infty","[left]"],
  ["\\alpha","\\beta","\\theta","\\lambda","\\mu","[right]"],
  ["\\le","\\ge","\\ne","\\pm","[hide-keyboard]","[return]"]
 ]};
 const letters={label:"abc",tooltip:"Variables",rows:[
  "qwertyuiop".split(""),"asdfghjkl".split(""),
  [..."zxcvbnm".split(""),"[backspace]"],
  ["K","C","B","T","[left]","[right]","[hide-keyboard]","[return]"]
 ]};
 const greek={label:"αβ",tooltip:"Greek symbols",rows:[
  ["\\alpha","\\beta","\\gamma","\\delta","\\epsilon","\\zeta","\\eta"],
  ["\\theta","\\iota","\\kappa","\\lambda","\\mu","\\nu","\\xi"],
  ["\\pi","\\rho","\\sigma","\\tau","\\phi","\\chi","\\psi"],
  ["\\omega","\\Delta","\\Omega","[backspace]","[left]","[right]","[hide-keyboard]"]
 ]};
 let configured=null, paletteTarget=null, paletteSelection=null, suspended=false;
 const palette=byId("insert-palette");
 function refresh(){
  const result={};for(const id of ids){const f=byId(id);result[id]=f?f.value:"";}
  byId("diagnostics").textContent=JSON.stringify(result,null,2);
 }
 function keyboard(){return window.mathVirtualKeyboard;}
 function reveal(el){requestAnimationFrame(()=>{
  if(document.activeElement!==el||suspended)return;
  const r=el.getBoundingClientRect(), k=keyboard();
  const bottom=k&&k.visible?Math.min(window.innerHeight,k.boundingRect.top):window.innerHeight;
  if(r.bottom>bottom-12)window.scrollBy(0,r.bottom-bottom+12);
  else if(r.top<12)window.scrollBy(0,r.top-12);
 });}
 function configure(id){
  const k=keyboard();if(!k||configured===id)return;
  k.layouts=id==="expression"?[basic,functions]:[basic,functions,letters,greek];
  configured=id;
 }
 function focus(id,show=false){
  const el=byId(id);if(!el)return;
  if(mathIds.includes(id)){configure(id);el.focus();if(show&&keyboard()&&!suspended)keyboard().show();}
  else{if(keyboard())keyboard().hide();el.focus();}
  reveal(el);
 }
 function next(id){const index=ids.indexOf(id);if(index>=0&&index+1<ids.length)focus(ids[index+1],mathIds.includes(ids[index+1]));else window.closeMathKeyboard();}
 window.closeMathKeyboard=()=>{
  if(palette.open){palette.close();paletteTarget=null;paletteSelection=null;return true;}
  const k=keyboard(), active=document.activeElement;
  if(k&&k.visible){k.hide();if(active&&active.blur)active.blur();return true;}
  if(active&&mathIds.includes(active.id)){active.blur();return true;}
  return false;
 };
 window.suspendMathInput=()=>{
  suspended=true;
  if(palette.open)palette.close();
  paletteTarget=null;paletteSelection=null;
  if(keyboard())keyboard().hide();
  if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
 };
 window.resumeMathInput=()=>{suspended=false;};
 document.addEventListener("visibilitychange",()=>{
  if(document.hidden)window.suspendMathInput();else window.resumeMathInput();
 });
 function openPalette(id){
  const f=fields.get(id);if(!f)return;
  paletteTarget=f;paletteSelection=f.selection;
  if(keyboard())keyboard().hide();
  palette.showModal();
 }
 function finishPalette(insert){
  const f=paletteTarget, selection=paletteSelection;
  paletteTarget=null;paletteSelection=null;
  if(palette.open)palette.close();
  if(f&&!suspended){focus(f.id,true);if(selection)f.selection=selection;
   if(insert)f.insert(insert,{mode:"math"});refresh();}
 }
 function setExamples(){for(const id of ids){const f=byId(id);if(f)f.value=examples[id];}refresh();}
 function init(){
  const C=customElements.get("math-field");
  if(!C){status.textContent="ERROR: local MathLive library did not register.";return;}
  C.fontsDirectory=new URL("vendor/mathlive/fonts/",document.baseURI).href;
  C.soundsDirectory=null;
  C.keypressSound=null;C.plonkSound=null;
  for(const id of mathIds){
   const f=document.createElement("math-field");f.id=id;f.setAttribute("aria-label",id==="expression"?"Predicted biomass":id==="symbolic"?"Symbolic biomass solution":"Advanced notation");
   f.mathVirtualKeyboardPolicy="manual";
   f.setAttribute("default-mode","math");
    f.setAttribute("inputmode","none");
   f.setAttribute("popover-policy","off");
   f.setAttribute("environment-popover-policy","off");
   f.addEventListener("contextmenu",event=>event.preventDefault());
   f.addEventListener("focus",()=>{configure(id);if(keyboard()&&!suspended&&!palette.open)keyboard().show();reveal(f);});
   f.addEventListener("pointerup",()=>{if(keyboard()&&!suspended&&!palette.open){configure(id);keyboard().show();}});
   f.addEventListener("keydown",event=>{if(event.altKey&&event.key==="="){event.preventDefault();event.stopImmediatePropagation();}},true);
   f.addEventListener("input",refresh);
   f.addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();next(id);}});
   f.addEventListener("move-out",event=>{if(event.detail&&event.detail.direction==="forward"){event.preventDefault();next(id);}});
   byId(id+"-slot").append(f);fields.set(id,f);
   // menuItems is backed by the connected MathLive editor, not the detached host.
   f.menuItems=[];
   f.smartMode=false;
  }
  for(const id of ids.slice(0,3)){
   const f=byId(id);f.addEventListener("focus",()=>{if(keyboard())keyboard().hide();reveal(f);});
   f.addEventListener("input",refresh);f.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();next(id);}});
  }
  const k=keyboard();
  if(k){k.addEventListener("geometrychange",()=>{document.body.style.setProperty("--keyboard-padding",Math.ceil(k.visible?k.boundingRect.height:0)+"px");if(document.activeElement&&mathIds.includes(document.activeElement.id))reveal(document.activeElement);});}
  for(const b of document.querySelectorAll("[data-keyboard]"))b.addEventListener("click",()=>focus(b.dataset.keyboard,true));
  for(const b of document.querySelectorAll("[data-palette]")){
   b.addEventListener("pointerdown",e=>e.preventDefault());
   b.addEventListener("click",()=>openPalette(b.dataset.palette));
  }
  for(const b of palette.querySelectorAll("[data-template]"))b.addEventListener("click",()=>finishPalette(b.dataset.template));
  byId("palette-close").addEventListener("click",()=>finishPalette());
  palette.addEventListener("cancel",e=>{e.preventDefault();finishPalette();});
  document.addEventListener("focusin",e=>{if(!mathIds.includes(e.target.id)&&e.target.matches("input,select")&&keyboard())keyboard().hide();});
  for(const b of document.querySelectorAll("[data-next]"))b.addEventListener("click",()=>focus(b.dataset.next,true));
  for(const b of document.querySelectorAll("[data-insert]")){b.addEventListener("pointerdown",e=>e.preventDefault());b.addEventListener("click",()=>{const f=fields.get("symbolic");focus("symbolic",true);f.insert(b.dataset.insert,{mode:"math"});refresh();});}
  for(const b of document.querySelectorAll("[data-example]"))b.addEventListener("click",()=>{byId("matrix").value=examples[b.dataset.example];refresh();});
  byId("theme").addEventListener("change",e=>{document.documentElement.dataset.theme=e.target.value;});
  byId("fill").addEventListener("click",setExamples);
  byId("clear").addEventListener("click",()=>{for(const id of ids)byId(id).value="";refresh();});
  byId("hide").addEventListener("click",()=>window.closeMathKeyboard());
  status.textContent="MathLive 0.111.4 loaded locally · Offline editor test";
  document.documentElement.dataset.ready="true";
  refresh();
 }
 try{init();}catch(e){document.documentElement.dataset.ready="error";status.textContent="ERROR initializing editor: "+String(e.message||e);console.error(e);}
})();
