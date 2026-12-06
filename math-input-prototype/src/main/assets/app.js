(() => {
 "use strict";
 const byId=id=>document.getElementById(id);
 const ids=["length","width","harvest","expression","symbolic","matrix"];
 const examples={length:"6",width:"6",harvest:"72",expression:"\\frac{100}{1+9e^{-3}}",symbolic:"\\frac{K}{1+Ce^{-rt}}",matrix:"\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}",integral:"\\int_0^T e^{-2at}\\,dt"};
 const status=byId("status");
 function refresh(){
  const result={};for(const id of ids){const f=byId(id);result[id]=f?f.value:"";}
  byId("diagnostics").textContent=JSON.stringify(result,null,2);
 }
 function init(){
  const editor=window.KGMathEditor.create({onChange:refresh});
  window.prototypeMathEditor=editor;
  window.closeMathKeyboard=editor.close;window.suspendMathInput=editor.suspend;window.resumeMathInput=editor.resume;
  for(const id of ids.slice(3)){
   const f=document.createElement("math-field");f.id=id;
   f.setAttribute("aria-label",id==="expression"?"Predicted biomass":id==="symbolic"?"Symbolic biomass solution":"Advanced notation");
   byId(id+"-slot").append(f);editor.registerMath(f);
  }
  for(const id of ids.slice(0,3))editor.registerNative(byId(id));
  for(const b of document.querySelectorAll("[data-insert]")){
   b.addEventListener("pointerdown",e=>e.preventDefault());
   b.addEventListener("click",()=>{editor.focus("symbolic");editor.insert(b.dataset.insert);});
  }
  for(const b of document.querySelectorAll("[data-example]"))b.addEventListener("click",()=>{byId("matrix").value=examples[b.dataset.example];refresh();});
  byId("theme").addEventListener("change",e=>{document.documentElement.dataset.theme=e.target.value;});
  byId("fill").addEventListener("click",()=>{for(const id of ids)byId(id).value=examples[id];refresh();});
  byId("clear").addEventListener("click",()=>{for(const id of ids)byId(id).value="";refresh();});
  status.textContent="MathLive 0.111.4 · Reusable universal editor";
  document.documentElement.dataset.ready="true";refresh();
 }
 try{init();}catch(e){document.documentElement.dataset.ready="error";status.textContent="ERROR initializing editor: "+String(e.message||e);console.error(e);}
})();
