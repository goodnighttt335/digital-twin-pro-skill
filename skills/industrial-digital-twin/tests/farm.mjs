import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||undefined,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
 const page=await browser.newPage({offline:true,viewport:{width:1280,height:800}});
 const errors=[];
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)});
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())});
 await page.goto(pathToFileURL('dist/farm.html').href);
 page.setDefaultTimeout(5000);
 await page.waitForFunction(()=>window.__twin?.debug().state.seconds>0);
 await page.screenshot({path:'dist/desktop.png'});
 await page.click('#play');
 const debug=()=>page.evaluate(()=>window.__twin.debug());
 const s=await debug();
 await page.locator('#dB').press('Home');
 const b=await debug();
 assert.equal(b.id,'B');assert.equal(b.flows.MD,48);
 assert.equal(b.flows.DB,0);assert.ok(!b.edges.includes('DC'));
 assert.equal(b.state.seconds,s.state.seconds);
 await page.click('#map');
 await page.locator('#diagram button').filter({hasText:'混配站'}).click();
 assert.equal((await debug()).id,'M01');
 await page.screenshot({path:'dist/map.png'});
 await page.locator('#diagram button').filter({hasText:'B 区'}).click();
 await page.click('#paths button');
 assert.equal((await debug()).id,'D01');
 for(const preset of await page.locator('#style option').evaluateAll(a=>a.map(o=>o.value))){
   await page.selectOption('#style',preset);
   assert.ok(await page.evaluate(()=>document.body.style.getPropertyValue('--accent')));
 }
 await page.selectOption('#style','night');
 await page.click('#top');
 await page.screenshot({path:'dist/night.png'});
 await page.click('#reset');await page.click('#home');
 await page.setViewportSize({width:390,height:844});
 await page.screenshot({path:'dist/mobile.png',fullPage:true});
 assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.click('#map');
 await page.locator('#diagram button').filter({hasText:'清水罐'}).click();
 assert.equal((await debug()).id,'W01');
 await page.click('#home');
 await page.click('#toggle');assert.equal(await page.locator('aside').isVisible(),false);
 assert.deepEqual(errors,[]);console.log('PASS farm');
}finally{await browser.close()}
