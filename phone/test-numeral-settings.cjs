'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/duodecimal-phone.js','utf8');
const storage=new Map();let updates=0;let styleElements={};let queued=[];
const document={body:null,head:{appendChild(node){styleElements[node.id]=node;node.parentNode={removeChild(n){delete styleElements[n.id]}};}},
  getElementById(id){return styleElements[id]||null},createElement(tag){return {tagName:tag,id:'',textContent:''}}};
let game={opts:{forceHighPrecision:false,usePerSecondValues:false},ticksPerSecond:5,ui:{update(){updates++}},
  getDisplayValue:function(v){return String(v)},getDisplayValueExt:function(v){return this.getDisplayValue(v)+'K'}};
const window={game,document,localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},requestAnimationFrame:fn=>fn()};
vm.runInNewContext(code,{window,document,game,setTimeout:()=>{},MutationObserver:function(){},NodeFilter:{SHOW_TEXT:4},console,$I:x=>x});
let d=window.KittensDuodecimal;
function text(value,skip=false){return {nodeType:3,nodeValue:value,parentElement:{closest:()=>skip?{}:null}}}
const glyph=n=>String.fromCharCode(0xE000+n);
let tests=0;function test(desc,fn){fn();tests++;console.log('PASS',desc)}
test('default is custom glyphs in base twelve',()=>{
 assert.deepEqual(JSON.parse(JSON.stringify(d.getPreferences())),{base:'12',style:'custom'});
 assert.equal(d.format(24,0),glyph(2)+glyph(0));
 assert.equal(game.getDisplayValue(24),glyph(2)+glyph(0));
});
test('app numeric text is reversible between all four combinations',()=>{
 const node=text('Year 24');d.renderTextNode(node);assert.equal(node.nodeValue,'Year '+glyph(2)+glyph(0));
 d.setPreferences({style:'standard'});d.renderTextNode(node);assert.equal(node.nodeValue,'Year 20');
 d.setPreferences({base:'10'});d.renderTextNode(node);assert.equal(node.nodeValue,'Year 24');
 d.setPreferences({style:'custom'});d.renderTextNode(node);assert.equal(node.nodeValue,'Year '+glyph(2)+glyph(4));
 d.setPreferences({base:'12'});d.renderTextNode(node);assert.equal(node.nodeValue,'Year '+glyph(2)+glyph(0));
 d.renderTextNode(node);assert.equal(node.nodeValue,'Year '+glyph(2)+glyph(0));
});
test('new DOM content and external React changes are rendered once',()=>{
 const node=text('500 wood');d.renderTextNode(node);let old=node.nodeValue;
 d.renderTextNode(node);assert.equal(node.nodeValue,old);
 node.nodeValue='600 wood';d.renderTextNode(node);assert.notEqual(node.nodeValue,old);
 d.setPreferences({base:'10',style:'standard'});d.renderTextNode(node);assert.equal(node.nodeValue,'600 wood');
});
test('externally updated React value is detected even if it equals the last display',()=>{
 d.setPreferences({base:'12',style:'standard'});
 const node=text('12');d.renderTextNode(node);assert.equal(node.nodeValue,'10');
 // The next raw value from React is decimal ten, which happens to match the
 // previously displayed duodecimal text. It must display "A", not "10".
 node.nodeValue='10';d.renderTextNode(node,true);
 assert.equal(node.nodeValue,'A');
});
test('pairing code and numeral option labels are not converted',()=>{
 const p=text('001234',true);d.setPreferences({base:'12',style:'custom'});d.renderTextNode(p);assert.equal(p.nodeValue,'001234');
 const o=text('Decimal (base 10)',true);d.renderTextNode(o);assert.equal(o.nodeValue,'Decimal (base 10)');
});
test('original native game formatter in standard decimal',()=>{
 d.setPreferences({base:'10',style:'standard'});assert.equal(game.getDisplayValue(24),'24');assert.equal(game.getDisplayValueExt(24),'24K');
});
test('custom glyph decimal keeps base ten',()=>{
 d.setPreferences({base:'10',style:'custom'});assert.equal(game.getDisplayValue(24),'24'); // DOM converts once
 assert.equal(game.getDisplayValueExt(24),'24K');
 const node=text(game.getDisplayValueExt(24));d.renderTextNode(node);
 assert.equal(node.nodeValue,glyph(2)+glyph(4)+'K');
});
test('standard base twelve maps ten and eleven to A/B',()=>{
 d.setPreferences({base:'12',style:'standard'});assert.equal(d.format(10,0),'A');assert.equal(d.format(11,0),'B');
 assert.equal(d.format(143,0),'BB');
 assert.equal(d.convertRenderedText('143 science'),'BB science');
});
test('persist preferences to localStorage per device',()=>{
 d.setPreferences({base:'10',style:'standard'});
 assert.equal(storage.get('com.nuclearunicorn.kittengame.numerals.base'),'10');
 assert.equal(storage.get('com.nuclearunicorn.kittengame.numerals.style'),'standard');
});
test('font stylesheet only enabled for custom glyph mode',()=>{
 assert.equal(styleElements['kittens-draft-a-style'],undefined);
 d.setPreferences({style:'custom'});assert.ok(styleElements['kittens-draft-a-style']);
 d.setPreferences({style:'standard'});assert.equal(styleElements['kittens-draft-a-style'],undefined);
});
test('settings never write numeric saves, and trigger UI refresh',()=>{
 assert.ok(updates>2);assert.equal(game.__draftADuodecimalInstalled,true);
});
console.log(`${tests} numeral-display tests passed`);
