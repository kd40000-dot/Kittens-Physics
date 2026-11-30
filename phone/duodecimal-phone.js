/* Kittens Game phone display-only numeral preferences, Draft A glyph font.
 * Two independent local preferences: base 10/12 and standard/custom digits.
 * Actual resources, saves, costs, input and sync remain ordinary numbers.
 */
(function(global){
 'use strict';
 var markers=['','K','M','G','T','P','E','Z','Y'];
 var GLYPH_FONT='KittensDraftA';
 var KEY_BASE='com.nuclearunicorn.kittengame.numerals.base';
 var KEY_STYLE='com.nuclearunicorn.kittengame.numerals.style';
 var DIGITS='0123456789AB';
 var textStates=new WeakMap(),pendingNodes=[],flushPending=false,observerInstalled=false;
 var base='12',style='custom',originalDisplay=null,originalExt=null;
 function read(key,otherwise){
   try{return global.localStorage.getItem(key)||otherwise;}catch(e){return otherwise;}
 }
 function store(key,v){try{global.localStorage.setItem(key,v);}catch(e){}}
 base=read(KEY_BASE,'12')==='10'?'10':'12';
 style=read(KEY_STYLE,'custom')==='standard'?'standard':'custom';
 function glyph(n){return String.fromCharCode(0xE000+n);}
 function glyphIndex(c){return c.charCodeAt(0)-0xE000;}
 function plainDigit(c){return c==='A'||c==='↊'?10:c==='B'||c==='↋'?11:c.charCodeAt(0)-48;}
 function mapDozenDigits(s){return String(s).replace(/[0-9↊↋]/g,function(c){return glyph(plainDigit(c));});}
 function mapDecimalDigits(s){return String(s).replace(/[0-9]/g,function(c){return glyph(c.charCodeAt(0)-48);});}
 function glyphToStandard(s){return String(s).replace(/[\uE000-\uE00B]/g,function(c){return DIGITS[glyphIndex(c)];});}
 function unsigned12(n){
   n=Math.floor(n);
   if(n===0)return glyph(0);
   var result='';
   while(n>0){result=glyph(n%12)+result;n=Math.floor(n/12);}
   return result;
 }
 function format12(value,precision,plus){
   value=Number(value);
   if(!isFinite(value))return value===Infinity?'+∞':value===-Infinity?'−∞':'NaN';
   var sign=value<0?'−':plus&&value>0?'+':'';
   value=Math.abs(value);
   var digits=precision===undefined?2:Math.max(0,Math.min(8,Math.floor(Number(precision)||0)));
   if(value>=Number.MAX_SAFE_INTEGER){
     var exponent=Math.floor(Math.log(value)/Math.log(12));
     return sign+format12(value/Math.pow(12,exponent),digits,false)+'e'+unsigned12(exponent);
   }
   var factor=Math.pow(12,digits),scaled=Math.round(value*factor);
   if(!isFinite(scaled)||!Number.isSafeInteger(scaled))return sign+format12(value/12,2,false)+'e'+glyph(1);
   var whole=Math.floor(scaled/factor),fraction=scaled%factor;
   var result=unsigned12(whole);
   if(digits&&fraction){
     var f=unsigned12(fraction);
     while(f.length<digits)f=glyph(0)+f;
     while(f.endsWith(glyph(0)))f=f.slice(0,-1);
     if(f)result+='.'+f;
   }
   return sign+result;
 }
 function extended12(value,prefix,usePerTickHack,precision,postfix){
   if(typeof value!=='number')return typeof value==='string'?value:String(value);
   if(!isFinite(value))return format12(value,precision,prefix);
   var perTick=!!(usePerTickHack&&this.opts&&this.opts.usePerSecondValues);
   if(perTick)value*=Number(this.ticksPerSecond)||1;
   var magnitude=Math.abs(value),tier=0;
   while(magnitude>=1728&&tier<markers.length-1){magnitude/=1728;value/=1728;tier++;}
   var suf=tier?markers[tier]:'';
   if(tier&&magnitude>=1728){
     var exponent=Math.floor(Math.log(magnitude)/Math.log(12))+tier*3;
     value=Number(value)/Math.pow(12,exponent-tier*3);
     suf='e'+unsigned12(exponent);
   }
   return format12(value,precision===undefined?(this.opts&&this.opts.forceHighPrecision?3:2):precision,prefix)+(postfix||'')+suf+(perTick?'/'+(global.$I?global.$I('unit.sec'):'sec'):'');
 }
 function decimalFromGlyphRun(token){
   var bits=token.split('.'),n=0;
   for(var i=0;i<bits[0].length;i++)n=n*12+glyphIndex(bits[0][i]);
   if(bits[1])for(var k=0;k<bits[1].length;k++)n+=glyphIndex(bits[1][k])/Math.pow(12,k+1);
   if(bits[1])return String(Number(n.toFixed(Math.min(8,bits[1].length+2))));
   return String(n);
 }
 function decodeGlyphNumbers(s){
   return String(s).replace(/[\uE000-\uE00B]+(?:\.[\uE000-\uE00B]+)?/g,decimalFromGlyphRun);
 }
 function convertPlainNumber(lexeme){
   var clean=lexeme.replace(/,/g,''),n=Number(clean);
   if(!isFinite(n))return lexeme;
   if(base==='10')return style==='custom'?mapDecimalDigits(lexeme):lexeme;
   var dot=clean.indexOf('.'),precision=dot<0?0:Math.min(6,clean.length-dot-1);
   if(!precision&&n<=Number.MAX_SAFE_INTEGER)return unsigned12(n);
   return format12(n,precision,false);
 }
 function convertRenderedText(s){
   var text=String(s);
   // A direct game.getDisplayValue call already produced base-12 glyphs.
   // In base 12, translate those to standard digits only *after* handling
   // plain decimal tokens from calendar, React lists, queue counts etc.
   // In base 10, decode older glyph strings while UI updates/re-renders.
   if(base==='10')text=decodeGlyphNumbers(text);
   text=text.replace(/(^|[^\p{L}\p{N}_\uE000-\uE00B])([0-9]{1,3}(?:,[0-9]{3})+|[0-9]+)(?:\.([0-9]+))?(?![\p{L}\p{N}_])/gu,
     function(match,before,integer,fraction){
       return before+convertPlainNumber(integer+(fraction===undefined?'':'.'+fraction));
     });
   // Native decimal getDisplayValueExt often appends an SI suffix (e.g.
   // 24K or 3.2M). Those numerals are intentionally not matched by the
   // general text-token rule above because they touch a letter.
   if(base==='10'&&style==='custom'){
     text=text.replace(/(^|[^\p{L}\p{N}_])([0-9]+(?:\.[0-9]+)?)([KMGTPEZY]|e[+-]?[0-9]+)(?=$|[^\p{L}\p{N}_])/gu,
       function(all,before,value,suffix){
         return before+mapDecimalDigits(value)+(suffix.charAt(0)==='e'?'e'+mapDecimalDigits(suffix.slice(1)):suffix);
       });
   }
   return base==='12'&&style==='standard'?glyphToStandard(text):text;
 }
 function shouldSkip(node){
   var parent=node.parentElement;
   if(!parent)return true;
   // Original app exception for six-digit watch pairing code and status.
   return !!parent.closest('script,style,noscript,textarea,input,option,select,code,pre,[contenteditable=""],[contenteditable="true"],[data-dozenal-skip]');
 }
 function renderTextNode(node,externalChange){
   if(!node||node.nodeType!==3||shouldSkip(node))return;
   var current=node.nodeValue;
   if(!current)return;
   var state=textStates.get(node);
   // Preserve the *unconverted* React/DOM content across preference changes.
   // A characterData event caused by React is always a fresh input, even if
   // it coincidentally equals our previous rendered text (e.g. decimal 10
   // following decimal 12, whose duodecimal display was also "10").
   var raw=state&&current===state.output&&!externalChange?state.raw:current;
   var output=convertRenderedText(raw);
   var pending=state?state.pendingWrites:0;
   textStates.set(node,{raw:raw,output:output,pendingWrites:pending+(output!==current?1:0)});
   if(output!==current)node.nodeValue=output;
 }
 function queueNode(node,externalChange){
   if(!node)return;
   pendingNodes.push({node:node,external:!!externalChange});
   if(flushPending)return;
   flushPending=true;
   (global.requestAnimationFrame||function(fn){setTimeout(fn,15);})(function(){
     flushPending=false;
     var nodes=pendingNodes;pendingNodes=[];
     for(var k=0;k<nodes.length;k++){
       var item=nodes[k].node,external=nodes[k].external;
       if(item.nodeType===3){renderTextNode(item,external);continue;}
       if(item.nodeType!==1&&item.nodeType!==9&&item.nodeType!==11)continue;
       if(item.nodeType===1&&item.matches('script,style,noscript,textarea,input,option,select,code,pre'))continue;
       var walk=document.createTreeWalker(item,NodeFilter.SHOW_TEXT),n;
       while((n=walk.nextNode()))renderTextNode(n,external);
     }
   });
 }
 function installTextObserver(){
   if(!document.body||observerInstalled)return;
   observerInstalled=true;queueNode(document.body);
   var observer=new MutationObserver(function(changes){
     for(var i=0;i<changes.length;i++){
       var change=changes[i];
       if(change.type==='characterData'){
         var state=textStates.get(change.target);
         if(state&&state.pendingWrites>0){state.pendingWrites--;continue;}
         queueNode(change.target,true);
       }else for(var j=0;j<change.addedNodes.length;j++)queueNode(change.addedNodes[j]);
     }
   });
   observer.observe(document.body,{subtree:true,childList:true,characterData:true});
 }
 function updateStyle(){
   var el=document.getElementById('kittens-draft-a-style');
   if(style==='standard'){
     if(el&&el.parentNode)el.parentNode.removeChild(el);
     return;
   }
   if(el)return;
   el=document.createElement('style');el.id='kittens-draft-a-style';
   el.textContent="@font-face{font-family:'KittensDraftA';src:url('phone/duo-draft-a.ttf') format('truetype');font-weight:normal;font-style:normal;unicode-range:U+E000-E00B;} body,body *:not(i):not([class*='icon']):not([class*='fa-']),input,button,textarea{font-family:'KittensDraftA',system-ui,-apple-system,'Roboto','Noto Sans',sans-serif!important;}";
   document.head.appendChild(el);
 }
 function getPreferences(){return {base:base,style:style};}
 function setPreferences(next){
   var newBase=next&&next.base==='10'?'10':next&&next.base==='12'?'12':base;
   var newStyle=next&&next.style==='standard'?'standard':next&&next.style==='custom'?'custom':style;
   if(newBase===base&&newStyle===style)return getPreferences();
   base=newBase;style=newStyle;
   store(KEY_BASE,base);store(KEY_STYLE,style);
   updateStyle();
   if(document.body)queueNode(document.body);
   // Recompute native formatted strings after changing radix, rather than
   // only transliterating the old formatted text (important for SI suffixes).
   try{if(global.game&&game.ui&&typeof game.ui.update==='function')game.ui.update();}
   catch(e){console.warn('Kittens numeral UI update failed:',e);}
   if(document.body)queueNode(document.body);
   return getPreferences();
 }
 function installGame(){
   var game=global.game;
   if(!game||typeof game.getDisplayValueExt!=='function'||typeof game.getDisplayValue!=='function')return false;
   if(game.__draftADuodecimalInstalled)return true;
   originalDisplay=game.getDisplayValue;originalExt=game.getDisplayValueExt;
   game.getDisplayValue=function(value,prefix,precision){
     if(base==='10'){
       var native=originalDisplay.call(this,value,prefix,precision);
       // In decimal mode return normal text. The reversible DOM layer applies
       // custom digits *once*; returning PUA here would be reinterpreted as a
       // base-12 quantity by the DOM observer and corrupt displayed values.
       return native;
     }
     if(typeof value!=='number')return value==null?'':String(value);
     return format12(value,precision===undefined?(this.opts.forceHighPrecision?3:2):precision,prefix);
   };
   game.getDisplayValueExt=function(value,prefix,usePerTickHack,precision,postfix){
     if(base==='10')return originalExt.call(this,value,prefix,usePerTickHack,precision,postfix);
     return extended12.call(this,value,prefix,usePerTickHack,precision,postfix);
   };
   game.__draftADuodecimalInstalled=true;
   return true;
 }
 function install(){updateStyle();installTextObserver();return installGame();}
 global.KittensDuodecimal={
   format:function(v,precision,plus){
     if(base==='12'){
       var result=format12(v,precision,plus);
       return style==='standard'?glyphToStandard(result):result;
     }
     var g=global.game;
     var result=g&&originalDisplay?originalDisplay.call(g,v,plus,precision):String(v);
     return result; // DOM layer handles decimal glyph styling.
   },
   renderDigit:glyph,mapDozenDigits:mapDozenDigits,
   convertRenderedText:convertRenderedText,renderTextNode:renderTextNode,
   getPreferences:getPreferences,setPreferences:setPreferences,
   install:install,refresh:function(){if(document.body)queueNode(document.body);}
 };
 (function ready(){
   try{if(install())return;}catch(e){console.error('Kittens numeral display setup:',e);}
   setTimeout(ready,250);
 })();
})(window);
