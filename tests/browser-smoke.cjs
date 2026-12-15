const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {createServer}=require('node:http');
const {readFile}=require('node:fs/promises');
(async()=>{
  const files={'/':'index.html','/main.js':'main.js','/paragraphs.js':'paragraphs.js','/style.css':'style.css'};
  const server=createServer(async(req,res)=>{
    const file=files[req.url];if(!file){res.writeHead(404).end();return;}
    res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html');
    res.end(await readFile(file));
  });
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  let browser;
  try{
    browser=await chromium.launch();
    const page=await browser.newPage();
    const origin='http://127.0.0.1:'+server.address().port;
    await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.clock.install();
    await page.goto(origin);
    assert.equal(await page.locator('#textInput').isDisabled(),true);
    await page.locator('#timerLimit').selectOption('300');
    assert.equal(await page.locator('#timer').textContent(),'300');
    await page.locator('#timerLimit').selectOption('60');
    await page.locator('#startBtn').click();
    const passage=await page.locator('#textDisplay').textContent();
    await page.locator('#textInput').fill(passage.slice(0,20));
    await page.clock.fastForward(61000);
    assert.equal(await page.locator('#timer').textContent(),'0');
    assert.equal(await page.locator('#wpm').textContent(),'4');
    assert.equal(await page.locator('#accuracy').textContent(),'100');
    assert.equal(await page.locator('#textInput').isDisabled(),true);
    await page.locator('#startBtn').click();
    await page.locator('#resetBtn').click();
    assert.equal(await page.locator('#timer').textContent(),'60');
    assert.equal(await page.locator('#wpm').textContent(),'0');
    assert.equal(await page.locator('#textInput').inputValue(),'');
    assert.equal(await page.locator('#textInput').isDisabled(),true);
    await page.clock.fastForward(61000);
    assert.equal(await page.locator('#timer').textContent(),'60');
    await page.locator('#startBtn').click();
    const next=await page.locator('#textDisplay').textContent();
    await page.locator('#textInput').fill(next);
    assert.ok((await page.locator('#textDisplay').textContent()).length>next.length);
    await page.locator('#resetBtn').click();
    assert.deepEqual(errors,[]);
    console.log('Typing browser workflow passed');
  }finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
