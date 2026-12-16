import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const browser = await chromium.launch({channel:process.env.BROWSER_CHANNEL || undefined,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try {
  const page = await browser.newPage({offline:true,viewport:{width:1440,height:900}});
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  page.on('console', m=>{if(m.type()==='error') errors.push(m.text())});
  page.on('request', r=>{if(/^https?:/.test(r.url())) errors.push(r.url())});
  await page.goto(pathToFileURL('dist/twin.html').href);
  await page.waitForFunction(()=>window.__twin?.debug().drawCalls>0);
  const debug = ()=>page.evaluate(()=>window.__twin.debug());
  const click = name=>page.locator('#btn-'+name).click();
  await click('play');
  await page.evaluate(()=>window.__twin.seek(12));
  await click('dash');
  await page.waitForFunction(()=>document.querySelector('#kpi-wip').textContent==='5');
  assert.equal(await page.locator('#kpi-good').innerText(),'0');
  assert.equal((await debug()).simTime,12);
  for(const [id,key] of [['xray','xrayOn'],['explode','explodeTarget']]) {
    await click(id);
    assert.ok((await debug())[key]);
    await click(id);
    assert.ok(!(await debug())[key]);
  }
  await click('play');
  await click('estop');
  await page.waitForFunction(()=>window.__twin.debug().rate===0);
  await click('alarm');
  assert.equal((await debug()).lineState,'ESTOP');
  await click('reset');
  await page.waitForFunction(()=>window.__twin.debug().lineState==='RUNNING');
  assert.deepEqual(errors,[]);
  console.log('PASS offline WebGL, pause, seek, KPI, X-ray, explode, alarm lockout, reset');
} finally { await browser.close(); }
