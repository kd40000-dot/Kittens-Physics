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
  await page.locator('[data-keyboard="expression"]').click();
  await page.waitForFunction(()=>window.mathVirtualKeyboard.visible);
  assert.equal(await page.evaluate(()=>window.closeMathKeyboard()),true);
  // Real mathfield focus, a narrow mobile viewport and the replacement palette.
  await page.setViewportSize({width:320,height:680});
  await page.locator("#expression").tap();
  await page.waitForFunction(()=>window.mathVirtualKeyboard.visible);
  assert.equal(await page.locator("#expression").evaluate(el=>el.menuItems.length),0);
  assert.equal(await page.locator("#expression").evaluate(el=>el.mathVirtualKeyboardPolicy),"manual");
  for(let i=0;i<3;i++)await page.locator("#expression").tap();
  assert.equal(await page.evaluate(()=>window.mathVirtualKeyboard.visible),true);
  const kb=await page.evaluate(()=>{const r=window.mathVirtualKeyboard.boundingRect;return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};});
  assert.ok(kb.width>0&&kb.height>0,"keyboard has geometry");
  assert.ok(kb.left>=-1&&kb.right<=321,"keyboard stays horizontally inside viewport");
  await page.evaluate(()=>window.closeMathKeyboard());
  await page.locator('[data-palette="expression"]').click();
  await page.waitForFunction(()=>document.getElementById("insert-palette").open);
  assert.equal(await page.evaluate(()=>window.mathVirtualKeyboard.visible),false);
  const bounds=await page.locator("#insert-palette").boundingBox();
  assert.ok(bounds.x>=0&&bounds.y>=0&&bounds.x+bounds.width<=320&&bounds.y+bounds.height<=680,"palette inside mobile viewport");
  await page.locator('#insert-palette button[data-template*="overline"]').scrollIntoViewIfNeeded();
  await page.locator('#insert-palette button[data-template*="overline"]').click();
  await page.waitForFunction(()=>!document.getElementById("insert-palette").open&&window.mathVirtualKeyboard.visible);
  assert.match(await page.locator("#expression").evaluate(el=>el.value),/overline/);
  const saved=await page.locator("#expression").evaluate(el=>el.value);
  await page.evaluate(()=>window.suspendMathInput());
  await page.waitForFunction(()=>!window.mathVirtualKeyboard.visible);
  await page.evaluate(()=>window.resumeMathInput());
  assert.equal(await page.evaluate(()=>window.mathVirtualKeyboard.visible),false);
  assert.equal(await page.locator("#expression").evaluate(el=>el.value),saved);
  await page.locator("#expression").tap();
  await page.waitForFunction(()=>window.mathVirtualKeyboard.visible);
  await page.locator("#length").tap();
  await page.waitForFunction(()=>!window.mathVirtualKeyboard.visible);
  await page.setViewportSize({width:393,height:852});
  await page.locator("#clear").click();
  for(const id of ["length","width","harvest","expression","symbolic","matrix"])assert.equal(await page.locator("#"+id).evaluate(el=>el.value),"");
  await page.evaluate(()=>document.fonts.ready);
  assert.deepEqual(external,[],"no external requests");
  assert.deepEqual(errors,[],"no script errors");
  // Browsers may request favicon automatically; all editor assets must succeed.
  assert.deepEqual(bad.filter(u=>!u.includes("/favicon.ico")),[]);
  console.log("MathLive smoke tests passed: local registration, stable layout, Next, structured export, examples, theme, keyboard, clear and no external network requests.");
 }finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;});
