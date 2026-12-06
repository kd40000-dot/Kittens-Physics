const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm"),assert=require("node:assert/strict");
const root=path.resolve(process.argv[2]);
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(root,"js/science.js"),"utf8").split("/**\n * Weird cat science")[0],ctx);
const S=ctx.KGSymbolic,A=require(path.join(root,"lib/math-answer-adapter.js"));
const keys=[["buildings:field",0],["buildings:field",1],["buildings:field",2],["buildings:field",3],["buildings:field",4],["buildings:hut",0],["buildings:library",0],["tech:math",2],["tech:construction",2],["tech:engineering",3]];
for(const [key,level] of keys){
 const t=S.task(key,level),latex=S.preview(t.target,t.vars),a=A.translate(latex,t.vars);
 assert.ok(a.ok,key+" "+latex);assert.equal(S.equivalent(a.expression,t.target,t.vars,t.positive),"equivalent",key);
}
const engineering=S.task("tech:engineering",3),indexed=A.translate("\\frac{A_{1}v_{1}}{A_{2}}",engineering.vars);
assert.ok(indexed.ok);assert.equal(S.equivalent(indexed.expression,engineering.target,engineering.vars,engineering.positive),"equivalent");
const logistic=S.task("buildings:field",3),exp=A.translate("\\frac{K}{1+Ce^{-rt}}",logistic.vars);
assert.ok(exp.ok);assert.equal(S.equivalent(exp.expression,logistic.target,logistic.vars,logistic.positive),"equivalent");
assert.equal(A.translate("\\int_0^1 x\\,dx").ok,false);
assert.equal(A.translate("A_{1}").ok,false);
console.log("PASS all ten actual Alpha47 symbolic tasks, indexed variables and logistic notation");
