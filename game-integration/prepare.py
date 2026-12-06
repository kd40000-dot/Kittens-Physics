#!/usr/bin/env python3
"""Reproduce the Alpha48 web-asset overlay against the exact approved Alpha47 APK."""
import argparse, hashlib, pathlib, re, shutil, zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
BASE_SHA="8ec45784c48afaa3096d4c404dea4a115223d08fa86abe0174bc48c70cb2141d"
p=argparse.ArgumentParser()
p.add_argument("baseline",type=pathlib.Path)
p.add_argument("output",type=pathlib.Path)
p.add_argument("--vendor",required=True,type=pathlib.Path,help="Prepared MathLive vendor/mathlive directory")
a=p.parse_args()
assert hashlib.sha256(a.baseline.read_bytes()).hexdigest()==BASE_SHA,"Unexpected baseline APK"
out=a.output
out.mkdir(parents=True,exist_ok=True)
def load(name):
    with zipfile.ZipFile(a.baseline) as z:return z.read("assets/public/"+name).decode()
def write(name,s):
    f=out/name;f.parent.mkdir(parents=True,exist_ok=True);f.write_text(s)
def once(s,old,new):
    assert s.count(old)==1, "Missing or ambiguous anchor: "+old[:100]
    return s.replace(old,new,1)
s=load("mobile/jsx/widgets/widgets.jsx.js")
s=once(s,"KGSymbolic.equivalent(self.state.answer,q.target,q.vars,q.positive)","KGPhysicsMathEditor.equivalent(self.state.answer,q.target,q.vars,q.positive)")
s=once(s,"event.a.map(KGSymbolic.numeric)","event.a.map(function(raw,i){return event.t==='trial'||(event.t==='design'&&i<physicsDesignQuantityCount(KGDiscovery.context(game,selfName,selfPreview).spec))?KGSymbolic.numeric(raw):KGPhysicsMathEditor.numeric(raw);})") if False else s
s=once(s,"var computed=event.a.map(KGSymbolic.numeric);","var spec=this.project().spec;var computed=event.a.map(function(raw,i){return event.t==='trial'||(event.t==='design'&&i<physicsDesignQuantityCount(spec))?KGSymbolic.numeric(raw):KGPhysicsMathEditor.numeric(raw);});")
start=s.index("function physicsMathDraft(");end=s.index("var WPhysicsSymbolicPractice=",start)
s=s[:start]+'''// Design controls are quantities; coefficients and predictions are expressions.
function physicsDesignQuantityCount(spec){return spec.designInputs.length-spec.proposalQuantityOutputCount;}
function physicsNumericSyntax(){return $r('p',{className:'kg-instructional-text kg-symbolic-syntax'},KGText('physics.math.expressionHint','Enter a number or mathematical expression in the requested units. Only supported expressions can be verified.'));}
'''+s[end:]
# The design model has either a discrete choice with predicted outputs or
# explicit geometry variables. Use actual spec metadata rather than labels.
s=s.replace("return spec.designInputs.length-spec.proposalQuantityOutputCount;","return spec.choices?1:spec.designInputs.length-spec.outputs.length;")
s=once(s,"T('syntax','Enter the right-hand expression using {0}. Use *, /, ^, sin(), cos(), exp(); parentheses or function brackets are accepted. Variables are case-sensitive.',[q.vars.join(', ')])","KGText('physics.math.symbolicHint','Enter the right-hand expression using {0}. Variables are case-sensitive.',[q.vars.join(', ')])")
old="$r('label',{className:'kg-physics-answer'},$r('input',{type:'text',inputMode:'text',autoComplete:'off',autoCapitalize:'none',spellCheck:false,maxLength:192,'aria-label':T('symbolicAnswer','Symbolic answer'),placeholder:T('symbolicAnswer','Symbolic answer'),value:self.state.answer,onChange:function(e){self.setState({answer:e.target.value,result:null,show:false});}})),physicsMathDraft(self.state.answer,q.vars)"
s=once(s,old,"KGPhysicsMathEditor.field(T('symbolicAnswer','Symbolic answer'),self.state.answer,function(value){self.setState({answer:value,result:null,show:false});})")
start=s.index("        function inputs(labels,prefix)");end=s.index("\n        function values",start)
s=s[:start]+'''        function inputs(labels,prefix){return $r('div',{},[$r('div',{className:'kg-physics-input-grid'},labels.map(function(label,i){var key=prefix+i,quantity=prefix==='trial'||(prefix==='design'&&i<physicsDesignQuantityCount(s));function update(value){var d=Object.assign({},self.state.draft);d[key]=value;self.setState({draft:d,feedback:''});}return $r('div',{key:key},[$r('div',{className:'kg-instructional-text'},physicsMathText(label)),quantity?$r('label',{className:'kg-physics-answer'},$r('input',{type:'text',inputMode:'numeric',autoComplete:'off',maxLength:32,placeholder:KGText("physics.text.370","Answer"),'aria-label':label,value:draft[key]||'',onChange:function(e){update(e.target.value);}})):KGPhysicsMathEditor.field(label,draft[key]||'',update)]);})),physicsNumericSyntax()]);}'''+s[end:]
s=once(s,"if(KGPhysics.matches(item.questions[index],this.state.answer))","if(KGPhysics.matches(item.questions[index],converted))")
s=once(s,"if(KGPhysics.verify(game,p.type,p.name,index,this.state.answer))","if(KGPhysics.verify(game,p.type,p.name,index,converted))")
s=once(s,"if(this.state.notice||index>=item.questions.length)return;","if(this.state.notice||index>=item.questions.length)return;\n        var converted=KGPhysicsMathEditor.convert(this.state.answer);if(converted===null){this.setState({feedback:KGText('physics.math.unsupported','This expression is incomplete or outside the supported mathematical rules.')});return;}")
old='$r("label",{className:"kg-physics-answer"},[$r("input",{type:"text",inputMode:"text",autoComplete:"off",autoCapitalize:"none",spellCheck:false,maxLength:192,value:this.state.answer,placeholder:KGText("physics.text.370","Answer"), "aria-label":KGText("physics.text.432","Numerical answer"),onChange:function(e){self.setState({answer:e.target.value,feedback:""});}}),$r("span",{},physicsMathText(q.unit))]),\n                physicsMathDraft(this.state.answer),physicsNumericSyntax(),'
s=once(s,old,'$r("div",{className:"kg-physics-answer kg-math-answer-with-unit"},[KGPhysicsMathEditor.field(KGText("physics.text.432","Numerical answer"),this.state.answer,function(value){self.setState({answer:value,feedback:""});}),$r("span",{},physicsMathText(q.unit))]),\n                physicsNumericSyntax(),')
assert "physicsMathDraft(" not in s
write("mobile/jsx/widgets/widgets.jsx.js",s)
for name in ["index.html","index-mobile.html"]:
    s=load(name)
    s=once(s,'<script src="lib/kg-physics-math.js"></script>','''<script src="lib/kg-physics-math.js"></script>
    <script src="lib/mathlive/mathlive.min.js"></script>
    <script src="lib/math-editor.js"></script>
    <script src="lib/math-answer-adapter.js"></script>
    <link rel="stylesheet" href="mobile/css/math-editor.css">''')
    # React must be loaded first; bridge is evaluated within the widgets module.
    s=once(s,"function onPause() {","function onPause() {\n        if(typeof KGPhysicsMathEditor!=='undefined')KGPhysicsMathEditor.pause();")
    s=once(s,"function onResume() {","function onResume() {\n        if(typeof KGPhysicsMathEditor!=='undefined')KGPhysicsMathEditor.resume();")
    write(name,s)
f=out/"mobile/jsx/widgets/widgets.jsx.js"
f.write_text((ROOT/"game-integration/physics-math-fields.js").read_text()+"\n"+f.read_text())
assets=ROOT/"math-input-prototype/src/main/assets"
for name in ["math-editor.js","math-answer-adapter.js"]:
    write("lib/"+name,(assets/name).read_text())
write("mobile/css/math-editor.css",(assets/"math-editor.css").read_text()+(ROOT/"game-integration/game.css").read_text())
shutil.copytree(a.vendor,out/"lib/mathlive",dirs_exist_ok=True)
import json
for name in ["en.json","crowdin/es.json","crowdin/esl.json"]:
    d=json.loads(load("res/i18n/"+name))
    english=name=="en.json"
    d.update({"physics.math.expressionHint":"Enter a number or mathematical expression in the requested units. Only supported expressions can be verified." if english else "Introduce un número o expresión matemática en las unidades solicitadas. Solo se pueden verificar expresiones compatibles.","physics.math.symbolicHint":"Enter the right-hand expression using {0}. Variables are case-sensitive." if english else "Introduce la expresión del lado derecho usando {0}. Se distingue entre mayúsculas y minúsculas.","physics.math.unsupported":"This expression is incomplete or outside the supported mathematical rules." if english else "La expresión está incompleta o fuera de las reglas matemáticas compatibles."})
    write("res/i18n/"+name,json.dumps(d,ensure_ascii=False,indent=2)+"\n")
print("Prepared exact-baseline Alpha48 overlay:",out)
