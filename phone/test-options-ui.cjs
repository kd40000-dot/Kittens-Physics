'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const installer=fs.readFileSync(__dirname+'/patch-numeral-preferences.py','utf8');
const match=installer.match(/component = '''([\s\S]*?)'''/);
assert.ok(match,'installer contains the numeral Options component');
const src=match[1]+"\nWOptionsPopup = React.createClass({displayName:'WOptionsPopup',render:function(){return $r(WNumeralDisplayOpt,{});}});";
const prefs={base:'12',style:'custom'};
const ds={getPreferences:()=>({...prefs}),setPreferences:x=>{Object.assign(prefs,x);return {...prefs}}};
const components={};
const React={createClass:o=>{components[o.displayName]=o;return o}};
const context={React,window:{KittensDuodecimal:ds},KittensDuodecimal:ds,
 $r:(type,props,children)=>({type,props,children}),WSmartSelect:'WSmartSelect',
 game:{opts:{},colorScheme:'dracula',ui:{fontSize:16},useWorkers:false},
 $I:s=>s,dojo:{},i18nLang:{},fw7App:{},setInterval:()=>0,clearInterval:()=>{}};
vm.runInNewContext(src,context);
const opt=components.WNumeralDisplayOpt;
assert.ok(opt, 'numeral control exists');
const instance={state:opt.getInitialState(),setState:p=>Object.assign(instance.state,p)};
const root=opt.render.call(instance);
assert.equal(root.props['data-dozenal-skip'],'numeral-preferences');
const selects=[];
function visit(n){if(!n||typeof n!=='object')return;if(n.type==='WSmartSelect')selects.push(n.props);if(Array.isArray(n.children))n.children.forEach(visit);else visit(n.children)}
visit(root);assert.equal(selects.length,2);
assert.equal(selects[0].title,'Number base');
assert.equal(selects[1].title,'Numeral style');
assert.deepEqual(Array.from(selects[0].items.map(x=>x.value)),['10','12']);
assert.deepEqual(Array.from(selects[1].items.map(x=>x.value)),['standard','custom']);
opt._baseChange.call(instance,{target:{value:'10'}});
opt._styleChange.call(instance,{target:{value:'standard'}});
assert.equal(instance.state.base,'10');assert.equal(instance.state.style,'standard');
const parent=components.WOptionsPopup;
assert.ok(installer.includes("row = '                        $r(WNumeralDisplayOpt, {}),'"));
console.log('PASS option controls, independent state, skip marker, Options insertion');
