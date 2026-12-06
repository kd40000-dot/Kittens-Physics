const assert=require("node:assert/strict");
const {translate,validate}=require("../src/main/assets/math-answer-adapter.js");
const L=String.raw;
const cases=[
 ["2+3*4","2+3*4"],
 [L`\frac{1}{2}`,"((1)/(2))"],
 [L`\frac{K}{1+Ce^{-rt}}`,"((K)/(1+C*exp(-r*t)))"],
 [L`2\pi r`,"2*pi*r"],
 [L`\sqrt{9}+\sin\left(\frac{\pi}{2}\right)`,"sqrt(9)+sin((((pi)/(2))))"],
 [L`\left|x-1\right|`,"abs(x-1)"],
 [L`2\times 3\div 4`,"2*3/4"],
 [L`(x+1)^2`,"((x+1))^(2)"],
 [L`\ln(x)+\exp{x}`,"ln((x))+exp((x))"],
 [L`-\frac{3}{2}`,"-((3)/(2))"]
];
for(const [latex,expression] of cases)assert.deepEqual(translate(latex),{ok:true,expression},latex);
const bad=["", " ",L`\int_0^1 x\,dx`,L`\placeholder{}`,L`\frac{1}{}`,L`\sqrt[3]{8}`,L`\begin{pmatrix}1&2\end{pmatrix}`,L`\sum_{i=1}^{n} i`,L`\text{alert(1)}`,"1=2","x_1","2**3","2.3.4","2/","(2+3","2;3","2<3",L`\unknown{1}`,"(".repeat(25)+"1"+")".repeat(25),"1+".repeat(300)+"1","1".repeat(2049),null];
let calls=0;
for(const latex of bad){
 assert.equal(translate(latex).ok,false,String(latex));
 assert.equal(validate(latex,()=>{calls++;}).ok,false);
}
assert.equal(calls,0,"unsupported notation never reaches validator");
assert.deepEqual(validate(L`\frac{1}{2}`,s=>{calls++;assert.equal(s,"((1)/(2))");return {accepted:true};}),{ok:true,expression:"((1)/(2))",result:{accepted:true}});
assert.equal(calls,1);
console.log("Answer adapter tests passed: supported syntax, bounds and fail-closed delegation.");
