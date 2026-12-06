const assert=require("node:assert/strict");
const path=require("node:path"), fs=require("node:fs"),http=require("node:http");
const { chromium }=require("playwright");
(async()=>{
 const root=path.resolve(__dirname,"../build/assets");
 const server=http.createServer((req,res)=>{
  const rel=decodeURIComponent(new URL(req.url,"http://127.0.0.1").pathname).replace(/^\//,"")||"index.html";
  const file=path.resolve(root,rel);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404);res.end();return;}
  const ext=path.extname(file);res.setHeader("Content-Type",({".html":"text/html",".css":"text/css",".js":"text/javascript",".woff2":"font/woff2",".mp3":"audio/mpeg"})[ext]||"application/octet-stream");fs.createReadStream(file).pipe(res);
 });
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const origin="http://127.0.0.1:"+server.address().port;
 const executablePath=process.env.CHROME_BIN||undefined;
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath,args:["--no-sandbox"]});
  const page=await browser.newPage({viewport:{width:393,height:852},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const errors=[],external=[],bad=[];
  page.on("pageerror",e=>errors.push(String(e)));
  page.on("console",m=>{if(m.type()==="error")console.error("Browser:",m.text());});
  page.on("response",r=>{if(r.status()>=400)bad.push(r.url()+" "+r.status());});
  await page.route("**/*",route=>{if(route.request().url().startsWith(origin+"/"))return route.continue();external.push(route.request().url());return route.abort();});
  await page.goto(origin+"/");
  try{
   await page.waitForFunction(()=>["true","error"].includes(document.documentElement.dataset.ready),{},{timeout:10000});
   assert.equal(await page.locator("html").getAttribute("data-ready"),"true",await page.locator("#status").textContent());
  }catch(e){console.error("Editor initialization:",await page.locator("#status").textContent(),errors);throw e;}
  assert.equal(await page.locator("math-field").count(),3);
  const position=async()=>page.locator("#width").evaluate(el=>({x:el.offsetLeft,y:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight}));
  const before=await position();
  await page.locator("#length").fill("6");
  assert.deepEqual(await position(),before,"numeric input must not move neighbor");
  await page.locator("#length").press("Enter");
  assert.equal(await page.locator("#width").evaluate(el=>document.activeElement===el),true);
  const old=await page.locator("#symbolic-slot").evaluate(el=>({x:el.offsetLeft,y:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight}));
  await page.locator("#expression").evaluate(el=>{el.value="\\frac{1}{2}";el.dispatchEvent(new Event("input",{bubbles:true}));});
  assert.deepEqual(await page.locator("#symbolic-slot").evaluate(el=>({x:el.offsetLeft,y:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight})),old,"expression must not change later field position");
  assert.match(await page.locator("#diagnostics").textContent(),/frac/);
  await page.locator("#fill").click();
  assert.match(await page.locator("#symbolic").evaluate(el=>el.value),/frac/);
  assert.match(await page.locator("#matrix").evaluate(el=>el.value),/begin/);
  await page.locator('[data-example="integral"]').click();
  assert.match(await page.locator("#matrix").evaluate(el=>el.value),/int/);
  await page.locator("#theme").selectOption("light");assert.equal(await page.locator("html").getAttribute("data-theme"),"light");
  await page.locator("#theme").selectOption("dracula");
  const kb=page.locator("#game-keyboard");
  const open=async id=>{await page.locator("#"+id).tap();await kb.waitFor({state:"visible"});};
  const close=async()=>{assert.equal(await page.evaluate(()=>window.closeMathKeyboard()),true);await kb.waitFor({state:"hidden"});};
  const tab=async id=>page.locator('[data-tab="'+id+'"]').tap();
  const key=async label=>page.locator("#key-grid").getByRole("button",{name:label,exact:true}).tap();
  const tool=async id=>page.locator('[data-tool="'+id+'"]').tap();
  const nav=async id=>page.locator('#key-navigation [data-command="'+id+'"]').tap();
  const value=async id=>page.locator("#"+id).evaluate(el=>el.value);
  const positionOf=async selector=>page.locator(selector).boundingBox();
  await page.setViewportSize({width:320,height:680});
  // Every math field must have the same capabilities, including variables inside integrals.
  for(const id of ["expression","symbolic","matrix"]){
   await page.locator("#"+id).evaluate(el=>el.value="");
   await open(id);
   assert.equal(await page.locator("#"+id).evaluate(el=>el.menuItems.length),0);
   assert.equal(await page.locator("#"+id).evaluate(el=>el.mathVirtualKeyboardPolicy),"manual");
   assert.equal(await page.evaluate(()=>window.mathVirtualKeyboard.visible),false);
   const anchor=await positionOf("#key-navigation");
   for(const name of ["numeric","letters","greek","functions"]){
    await tab(name);
    assert.deepEqual(await positionOf("#key-navigation"),anchor,"navigation must not move when changing pages");
    assert.equal(await page.locator("#keyboard-tabs button").count(),4);
    assert.equal(await page.locator("#key-grid button").evaluateAll(els=>els.every(e=>e.scrollWidth<=e.clientWidth+1)),true,"no clipped key labels");
   }
   await key("∫");
   await tab("letters");await key("f");
   assert.match(await value(id),/\\int/);
   assert.match(await value(id),/f/);
   await tool("selectAll");
   await tab("letters");await key("f");await key("(");await key("x");await key(")");
   assert.match(await value(id),/f.*x/);
   await nav("deleteBackward");await tool("undo");
   assert.match(await value(id),/f.*x/);
   await tab("greek");await key("α");
   assert.match(await value(id),/alpha/);
   await tool("selectAll");await tab("letters");await key("Toggle uppercase");await key("D");await key("Toggle uppercase");
   assert.match(await value(id),/D/);
   await tab("numeric");
   await close();
  }
  await open("expression");
  const bounds=await kb.boundingBox();
  assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=320&&bounds.y+bounds.height<=680,"keyboard inside mobile viewport");
  await tool("palette");await page.locator("#insert-palette").waitFor({state:"visible"});
  await kb.waitFor({state:"hidden"});
  const dialog=await positionOf("#insert-palette");
  assert.ok(dialog.x>=0&&dialog.y>=0&&dialog.x+dialog.width<=320&&dialog.y+dialog.height<=680,"palette inside mobile viewport");
  await page.locator('#insert-palette button[data-template*="overline"]').click();
  await kb.waitFor({state:"visible"});
  assert.match(await value("expression"),/overline/);
  const saved=await value("expression");
  await page.evaluate(()=>window.suspendMathInput());await kb.waitFor({state:"hidden"});
  await page.evaluate(()=>window.resumeMathInput());
  assert.equal(await kb.isVisible(),false);assert.equal(await value("expression"),saved);
  const focused=async id=>{
   await page.waitForFunction(id=>document.activeElement===document.getElementById(id)&&document.getElementById("game-keyboard").dataset.target===id,id,{timeout:3000});
  };
  await open("expression");
  await focused("expression");
  const sourceBefore=await value("expression");
  await page.locator("#symbolic").evaluate(el=>el.value="");
  await nav("next");
  await focused("symbolic");
  await tab("numeric");await key("7");
  assert.equal(await value("symbolic"),"7","virtual input after Next must reach the destination");
  assert.equal(await value("expression"),sourceBefore,"Next must not change the previous field");
  await page.keyboard.press("8");
  assert.equal(await value("symbolic"),"78","physical input after Next must reach the destination");
  await page.locator("#matrix").evaluate(el=>el.value="");
  await page.keyboard.press("Enter");
  await focused("matrix");
  await key("9");
  assert.equal(await value("matrix"),"9","physical Enter transfers editing target");
  assert.equal(await value("symbolic"),"78");
  await nav("next");await kb.waitFor({state:"hidden"});
  await open("expression");await nav("next");await focused("symbolic");
  await page.locator("#length").tap();await kb.waitFor({state:"hidden"});
  assert.equal(await page.locator("#length").evaluate(el=>document.activeElement===el),true);
  await page.setViewportSize({width:393,height:852});
  await page.locator("#clear").click();
  for(const id of ["length","width","harvest","expression","symbolic","matrix"])assert.equal(await page.locator("#"+id).evaluate(el=>el.value),"");
  // Research widgets mount/unmount while the shared keyboard persists.
  await page.evaluate(()=>{
   const section=document.createElement("section");section.id="dynamic-investigation";
   const slot=document.createElement("div");slot.className="math-slot";
   const field=document.createElement("math-field");field.id="dynamic-answer";
   slot.append(field);section.append(slot);document.getElementById("content").append(section);
   window.dynamicEdits=[];
   window.removeDynamic=window.prototypeMathEditor.registerMath(field,{onInput:latex=>window.dynamicEdits.push(latex)});
  });
  await open("dynamic-answer");await tab("numeric");await key("3");
  assert.equal(await value("dynamic-answer"),"3");
  assert.deepEqual(await page.evaluate(()=>window.dynamicEdits),["3"]);
  await page.evaluate(()=>document.getElementById("dynamic-investigation").remove());
  await kb.waitFor({state:"hidden"});
  assert.equal(await kb.getAttribute("data-target"),null,"unmount must discard the active editing target");
  await open("expression");await key("4");
  assert.equal(await value("expression"),"4");
  await page.evaluate(()=>window.prototypeMathEditor.destroy());
  assert.equal(await kb.count(),0,"destroy removes the singleton keyboard");
  assert.equal(await page.locator("#insert-palette").count(),0);
  assert.equal(await page.evaluate(()=>document.body.style.getPropertyValue("--keyboard-padding")),"");
  await page.evaluate(()=>document.fonts.ready);
  assert.deepEqual(external,[],"no external requests");
  assert.deepEqual(errors,[],"no script errors");
  // Browsers may request favicon automatically; all editor assets must succeed.
  assert.deepEqual(bad.filter(u=>!u.includes("/favicon.ico")),[]);
  console.log("MathLive smoke tests passed: local registration, stable layout, Next, structured export, examples, theme, keyboard, clear and no external network requests.");
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;});
