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
      await page.getByText('视图设置').click()
      await page.getByLabel('界面').selectOption('2')
      await page.locator('[data-ui=U3]').waitFor()
      await page.getByLabel('布局').selectOption('L05')
      await page.locator('[data-layout=L05]').waitFor()
      await page.getByText('性能统计').click()
      await page.waitForFunction(()=>document.querySelector('canvas').dataset.metrics)
      const metrics = JSON.parse(await page.locator('canvas').getAttribute('data-metrics'))
      assert.ok(metrics.calls>0 && metrics.calls <= Number(process.env.MAX_CALLS || 100))
      assert.ok(metrics.triangles <= Number(process.env.MAX_TRIANGLES || 200000))
      console.log(metrics)
      await page.getByText('视图设置').click()
      if(dev) {
        // Inject a test-only mesh into the running registry. Never shipped in dist.
        await page.evaluate(async()=>{
          const {devices} = await import('/src/devices/index.ts')
          const {useTwin} = await import('/src/store.ts')
          const THREE = await import(performance.getEntriesByType('resource').find(r=>r.name.includes('/deps/three.js?')).name)
          const {material} = await import('/src/engine/finish.ts')
          devices.set('test',{id:'test',name:'test',async load(scope){
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(),material(scope,'shell'))
            scope.root.add(mesh)
            window.mesh = mesh
            return {parts:[{id:'a',name:'测试件',description:'说明文字',node:mesh,offset:new THREE.Vector3(1,0,0)}]}
          }})
          useTwin.setState({device:'test'})
        })
        await page.getByRole('button',{name:'测试件'}).waitFor()
        await page.getByText('视图设置').click()
        await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.metrics).triangles===12)
        await page.getByLabel('材质').selectOption('5')
        await page.waitForFunction(()=>window.mesh.material.wireframe)
        await page.getByLabel('界面').selectOption('3')
        assert.ok(await page.evaluate(()=>window.mesh.material.wireframe))
        await page.getByText('视图设置').click()
        await page.waitForFunction(()=>JSON.parse(document.querySelector('canvas').dataset.metrics).lines>62)
        await page.mouse.click(450,325)
        await page.waitForFunction(()=>window.mesh.material.emissive.r>0)
        await page.locator('aside [aria-pressed=true]').waitFor()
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
        await page.getByText('聚焦').click()
        await page.getByText('跟随').click()
        await page.setViewportSize({width:1920,height:1080})
        for(const size of [{width:1920,height:1080},{width:390,height:844}]){
          await page.setViewportSize(size)
          for(let i=1;i<=20;i++){
            const id='L'+String(i).padStart(2,'0')
            await page.getByText('视图设置').click()
            await page.getByLabel('布局').selectOption(id)
            await page.getByText('视图设置').click()
            await page.locator('main[data-layout="'+id+'"] aside [aria-pressed=true]').waitFor()
            await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
            assert.ok(await page.evaluate(()=>window.mesh.material.wireframe))
            const visible = await page.locator('canvas,nav,aside,article,header,details').evaluateAll(nodes=>nodes.every(n=>{
              const r=n.getBoundingClientRect()
              return r.width>0 && r.height>0 && r.left>=-1 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1
            }))
            assert.ok(visible,id+' at '+size.width)
          }
          console.log('20 layouts OK',size.width)
        }
        await page.getByText('复位').click()
        await page.evaluate(()=>document.fonts.ready)
        await page.locator('article button[aria-pressed=false]').waitFor()
        const rectangles = await page.locator('nav,aside,article,header,details,footer').evaluateAll(nodes=>
          nodes.map(n=>n.getBoundingClientRect().toJSON()))
        for(const [i,r] of rectangles.entries()){
          assert.ok(r.left>=0 && r.right<=391 && r.bottom<=845)
          for(const b of rectangles.slice(i+1))
            assert.ok(r.right<=b.left||r.left>=b.right||r.bottom<=b.top||r.top>=b.bottom,JSON.stringify([r,b]))
        }
      }
      assert.deepEqual(errors,[])
      await page.close()
      console.log(dev?'Interaction OK':'Production shell OK')
    } finally { await server.close() }
  }
} finally { await browser.close() }
