/* Convert the supported subset of MathLive LaTeX into legacy KGSymbolic input.
 * This module performs syntax translation only. The existing game validator
 * retains sole authority over evaluation, equivalence, tolerance and rewards.
 * Unsupported notation is rejected rather than approximated or stripped.
 */
(function(root,factory){
 "use strict";
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else root.KGMathAnswerAdapter=api;
})(typeof globalThis==="object"?globalThis:this,function(){
 "use strict";
 const MAX_LENGTH=2048,MAX_TOKENS=256,MAX_DEPTH=24;
 const functions=new Set(["sin","cos","tan","exp","ln","log"]);
 class Unsupported extends Error{}
 const fail=()=>{throw new Unsupported("Unsupported or incomplete mathematical expression");};
 function translate(latex,vars=[]){
  const names=new Set(Array.isArray(vars)?vars.filter(v=>typeof v==="string"&&/^[A-Za-z][A-Za-z0-9_]*$/.test(v)&&v.length<=32):[]);
  if(typeof latex!=="string"||latex.length>MAX_LENGTH)return {ok:false,reason:"unsupported"};
  let i=0,tokens=0,depth=0;
  const count=()=>{if(++tokens>MAX_TOKENS)fail();};
  function skip(){while(i<latex.length&&/\s/.test(latex[i]))i++;}
  function command(){
   const match=/^\\([A-Za-z]+|[,;! ])/.exec(latex.slice(i));
   if(!match)fail();
   i+=match[0].length;count();return match[1];
  }
  function peekCommand(name){
   return latex.slice(i).startsWith("\\"+name)&&!/[A-Za-z]/.test(latex[i+name.length+1]||"");
  }
  function nested(read){
   if(++depth>MAX_DEPTH)fail();
   try{return read();}finally{depth--;}
  }
  function group(open,close){
   skip();if(latex[i]!==open)fail();i++;
   const value=nested(()=>expr(close));
   skip();if(latex[i]!==close)fail();i++;return value;
  }
  function exponent(){
   skip();
   if(latex[i]==="{")return group("{","}");
   if(/[0-9A-Za-z]/.test(latex[i]||"")){count();return latex[i++];}
   fail();
  }
  function primary(){
   skip();count();
   let value="";
   const c=latex[i];
   if(c==="{"){value="("+group("{","}")+")";}
   else if(c==="("){value="("+group("(",")")+")";}
   else if(c==="["){value="("+group("[","]")+")";}
   else if(c==="\\"){
    const name=command();
    if(name==="left"){
     skip();
     if(latex[i]!=="("&&latex[i]!=="["&&latex[i]!=="|")fail();
     const open=latex[i++],close=open==="("?")":open==="["?"]":"|";
     const inner=nested(()=>expr("right"));
     skip();if(!peekCommand("right"))fail();command();skip();
     if(latex[i++]!==close)fail();
     value=open==="|"?"abs("+inner+")":"("+inner+")";
    }else if(name==="frac"||name==="dfrac"||name==="tfrac"){
     const numerator=group("{","}"),denominator=group("{","}");
     value="(("+numerator+")/("+denominator+"))";
    }else if(name==="sqrt"){
     skip();if(latex[i]==="[")fail();
     value="sqrt("+group("{","}")+")";
    }else if(name==="pi")value="pi";
    else if(functions.has(name)){
     skip();
     let argument;
     if(peekCommand("left"))argument=primary();
     else if(latex[i]==="(")argument="("+group("(",")")+")";
     else if(latex[i]==="[")argument="("+group("[","]")+")";
     else if(latex[i]==="{")argument="("+group("{","}")+")";
     else fail();
     value=name+"("+argument+")";
    }else fail();
   }else if(/[0-9.]/.test(c||"")){
    const m=/^(?:\d+(?:\.\d*)?|\.\d+)/.exec(latex.slice(i));
    if(!m)fail();value=m[0];i+=value.length;
   }else if(/[A-Za-z]/.test(c||"")){
    // Multi-character identifiers are meaningful only when the question
    // explicitly declares them. Preserve ordinary adjacent letter multiplication.
    const indexed=/^([A-Za-z])_(?:\{(\d+)\}|(\d))/.exec(latex.slice(i));
    if(indexed&&names.has(indexed[1]+(indexed[2]||indexed[3]))){value=indexed[1]+(indexed[2]||indexed[3]);i+=indexed[0].length;}
    else{
     const named=[...names].filter(v=>v.length>1&&latex.startsWith(v,i)).sort((a,b)=>b.length-a.length)[0];
     if(named){value=named;i+=named.length;}else{value=c;i++;}
    }
   }
   else fail();
   skip();
   if(latex[i]==="^"){i++;const power=exponent();value=value==="e"?"exp("+power+")":"("+value+")^("+power+")";skip();}
   if(latex[i]==="_"||latex[i]==="^")fail();
   return value;
  }
  function expr(end){
   let result="",needValue=true;
   while(true){
    skip();
    if(i===latex.length||(end==="right"&&peekCommand("right"))||(end&&latex[i]===end))break;
    if(peekCommand("quad")||peekCommand("qquad")){command();continue;}
    if(/^\\[,;! ]/.test(latex.slice(i))){command();continue;}
    const c=latex[i];
    if(c==="+"||c==="-"){
     count();result+=c;i++;needValue=true;continue;
    }
    if(!needValue&&(c==="*"||c==="/"||peekCommand("cdot")||peekCommand("times")||peekCommand("div"))){
     count();result+=c==="*"||c==="/"?latex[i++]:command()==="div"?"/":"*";needValue=true;continue;
    }
    if(needValue&&(c==="*"||c==="/"||peekCommand("cdot")||peekCommand("times")||peekCommand("div")))fail();
    if(!needValue&&/[0-9.]/.test(c||""))fail();
    const part=primary();
    if(!needValue)result+="*";
    result+=part;needValue=false;
   }
   if(needValue||!result)fail();
   return result;
  }
  try{
   skip();if(i===latex.length)return {ok:false,reason:"empty"};
   const expression=expr(null);skip();if(i!==latex.length||expression.length>MAX_LENGTH*2)fail();
   return {ok:true,expression};
  }catch(error){if(error instanceof Unsupported)return {ok:false,reason:"unsupported"};throw error;}
 }
 // Never send rejected LaTeX to a legacy parser; callers must handle status.
 function validate(latex,legacyValidator){
  if(typeof legacyValidator!=="function")throw TypeError("Existing validator is required");
  const converted=translate(latex);
  if(!converted.ok)return converted;
  return {ok:true,expression:converted.expression,result:legacyValidator(converted.expression)};
 }
 return Object.freeze({translate,validate});
});
