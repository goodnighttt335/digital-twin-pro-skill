import { chromium } from 'playwright'
import { createServer, preview } from 'vite'
import assert from 'node:assert/strict'

const browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || undefined,
  args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']})
try {
  for (const dev of [false,true]) {
    const options = {host:'127.0.0.1',port:0}
    const server = dev ? await createServer({server:options}) : await preview({preview:options})
    if(dev) await server.listen()
    try {
      const page = await browser.newPage({viewport:{width:900,height:650}})
      const errors = []
      page.on('pageerror',e=>errors.push(e.message))
      page.setDefaultTimeout(10000)
      await page.goto(server.resolvedUrls.local[0])
      await page.getByText('尚未注册设备').waitFor()
      await page.waitForFunction(()=>document.querySelector('canvas').width>300)
      if(dev) {
        // Inject a test-only mesh into the running registry. Never shipped in dist.
        await page.evaluate(async()=>{
          const {devices} = await import('/src/devices/index.ts')
          const {useTwin} = await import('/src/store.ts')
          const THREE = await import(performance.getEntriesByType('resource').find(r=>r.name.includes('/deps/three.js?')).name)
          devices.set('test',{id:'test',name:'test',async load(scope){
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshNormalMaterial())
            scope.root.add(mesh)
            window.mesh = mesh
            return {parts:[{id:'a',name:'测试件',description:'说明文字',node:mesh,offset:new THREE.Vector3(1,0,0)}]}
          }})
          useTwin.setState({device:'test'})
        })
        await page.getByText('测试件').waitFor()
        await page.mouse.click(450,325)
        await page.locator('[aria-pressed=true]').waitFor()
        await page.getByText('说明文字').waitFor()
        const label = page.locator('output')
        await label.waitFor()
        const origin = await label.boundingBox()
        await page.getByText('爆炸拆解').click()
        await page.waitForFunction(()=>window.mesh.position.x===1)
        assert.ok((await label.boundingBox()).x > origin.x)
        await page.getByText('复装').click()
        await page.waitForFunction(()=>window.mesh.position.x===0)
        await page.getByText('暂停').click()
        await page.getByText('播放').waitFor()
      }
      assert.deepEqual(errors,[])
      await page.close()
      console.log(dev?'Interaction OK':'Production shell OK')
    } finally { await server.close() }
  }
} finally { await browser.close() }
