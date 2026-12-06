/* React 0.13-compatible bridge. All mathematical answers remain raw LaTeX until submit. */
var KGPhysicsMathEditor=(function(){
    var editor=null,serial=0;
    function get(){
        if(!editor)editor=KGMathEditor.create({fontsDirectory:new URL('lib/mathlive/fonts/',document.baseURI).href,scrollContainer:function(el){return el.closest('.page-content');}});
        return editor;
    }
    function convert(raw,vars){var out=KGMathAnswerAdapter.translate(raw,vars);return out.ok?out.expression:null;}
    function numeric(raw){var result=convert(raw);return result===null?NaN:KGSymbolic.numeric(result);}
    function equivalent(raw,target,vars,positive){var result=convert(raw,vars);return result===null?'unsupported':KGSymbolic.equivalent(result,target,vars,positive);}
    function pause(){if(editor)editor.suspend();}
    function resume(){if(editor)editor.resume();}
    function close(){return editor?editor.close():false;}
    var Field=React.createClass({
        displayName:'KGPhysicsMathField',
        componentDidMount:function(){
            var self=this,field=document.createElement('math-field');
            field.id='kg-math-answer-'+(++serial);
            field.setAttribute('aria-label',this.props.label||'Mathematical answer');
            this.getDOMNode().appendChild(field);
            this.field=field;
            this.editor=get();
            this.unregister=this.editor.registerMath(field,{onInput:function(value){self.props.onChange(value);}});
            this.editor.setValue(field,this.props.value||'');
        },
        componentDidUpdate:function(prev){
            if(prev.label!==this.props.label)this.field.setAttribute('aria-label',this.props.label);
            if(prev.value!==this.props.value&&this.field.value!==(this.props.value||''))this.editor.setValue(this.field,this.props.value||'');
        },
        componentWillUnmount:function(){if(this.unregister)this.unregister();},
        render:function(){return $r('div',{className:'math-slot kg-math-field-slot'});}
    });
    function field(label,value,onChange){return $r(Field,{label:label,value:value,onChange:onChange});}
    return {field:field,numeric:numeric,equivalent:equivalent,convert:convert,pause:pause,resume:resume,close:close};
})();
