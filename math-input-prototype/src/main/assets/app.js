(() => {
 "use strict";
 const byId=id=>document.getElementById(id);
 const ids=["length","width","harvest","expression","symbolic","matrix"];
 const mathIds=ids.slice(3);
 const fields=new Map();
 const examples={length:"6",width:"6",harvest:"72",expression:String.raw`\frac{100}{1+9e^{-3}}`,symbolic:String.raw`\frac{K}{1+Ce^{-rt}}`,matrix:String.raw`\begin{pmatrix}a&b\\c&d\end{pmatrix}`,integral:String.raw`\int_0^T e^{-2at}\,dt`};
 const status=byId("status");
 function refresh(){
  const result={};for(const id of ids){const f=byId(id);result[id]=f?f.value:"";}
  byId("diagnostics").textContent=JSON.stringify(result,null,2);
 }
 function keyboard(){return window.mathVirtualKeyboard;}
 function reveal(el){requestAnimationFrame(()=>el.scrollIntoView({block:"nearest",inline:"nearest",behavior:"auto"}));}
 function configure(id){
  const k=keyboard();if(!k)return;
  k.layouts=id==="expression"?["numeric","symbols"]:["numeric","symbols","alphabetic","greek"];
 }
 function focus(id,show=false){
  const el=byId(id);if(!el)return;
  if(mathIds.includes(id)){configure(id);el.focus();if(show&&keyboard())keyboard().show();}
  else{if(keyboard())keyboard().hide();el.focus();}
  reveal(el);
 }
 function next(id){const index=ids.indexOf(id);if(index>=0&&index+1<ids.length)focus(ids[index+1],mathIds.includes(ids[index+1]));else window.closeMathKeyboard();}
 window.closeMathKeyboard=()=>{const k=keyboard();if(k&&k.visible){k.hide();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();return true;}return false;};
 function setExamples(){for(const id of ids){const f=byId(id);if(f)f.value=examples[id];}refresh();}
 function init(){
  const C=customElements.get("math-field");
  if(!C){status.textContent="ERROR: local MathLive library did not register.";return;}
  C.fontsDirectory=new URL("vendor/mathlive/fonts/",document.baseURI).href;
  C.soundsDirectory=null;
  C.keypressSound=null;C.plonkSound=null;
  for(const id of mathIds){
   const f=document.createElement("math-field");f.id=id;f.setAttribute("aria-label",id==="expression"?"Predicted biomass":id==="symbolic"?"Symbolic biomass solution":"Advanced notation");
   f.mathVirtualKeyboardPolicy="auto";
   f.addEventListener("focus",()=>{configure(id);reveal(f);});
   f.addEventListener("input",refresh);
   f.addEventListener("keydown",event=>{if(event.key==="Enter"&&!event.shiftKey){event.preventDefault();next(id);}});
   f.addEventListener("move-out",event=>{if(event.detail&&event.detail.direction==="forward"){event.preventDefault();next(id);}});
   byId(id+"-slot").append(f);fields.set(id,f);
  }
  for(const id of ids.slice(0,3)){
   const f=byId(id);f.addEventListener("focus",()=>{if(keyboard())keyboard().hide();reveal(f);});
   f.addEventListener("input",refresh);f.addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();next(id);}});
  }
  const k=keyboard();
  if(k){k.addEventListener("geometrychange",()=>{document.body.style.setProperty("--keyboard-padding",Math.ceil(k.visible?k.boundingRect.height:0)+"px");if(document.activeElement&&mathIds.includes(document.activeElement.id))reveal(document.activeElement);});}
  for(const b of document.querySelectorAll("[data-keyboard]"))b.addEventListener("click",()=>focus(b.dataset.keyboard,true));
  for(const b of document.querySelectorAll("[data-next]"))b.addEventListener("click",()=>focus(b.dataset.next,true));
  for(const b of document.querySelectorAll("[data-insert]")){b.addEventListener("pointerdown",e=>e.preventDefault());b.addEventListener("click",()=>{const f=fields.get("symbolic");f.focus();f.insert(b.dataset.insert);refresh();});}
  for(const b of document.querySelectorAll("[data-example]"))b.addEventListener("click",()=>{byId("matrix").value=examples[b.dataset.example];refresh();});
  byId("theme").addEventListener("change",e=>{document.documentElement.dataset.theme=e.target.value;});
  byId("fill").addEventListener("click",setExamples);
  byId("clear").addEventListener("click",()=>{for(const id of ids)byId(id).value="";refresh();});
  byId("hide").addEventListener("click",()=>window.closeMathKeyboard());
  status.textContent="MathLive 0.111.4 loaded locally · Offline editor test";
  document.documentElement.dataset.ready="true";
  refresh();
 }
 try{init();}catch(e){status.textContent="ERROR initializing editor: "+String(e.message||e);console.error(e);}
})();
