import * as T from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { SimClock } from '../clock'
import { Slot } from './device'
import { devices } from '../devices'
import { useTwin as state } from '../store'

export function mount(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({canvas, antialias:true})
  renderer.toneMapping = T.NeutralToneMapping
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const scene = new T.Scene()
  scene.background = new T.Color(0x101922)
  const camera = new T.PerspectiveCamera(42, 1, .01, 1000)
  const controls = new OrbitControls(camera, canvas)
  const grid = new T.GridHelper(30, 30, 0x418691, 0x263845)
  const key = new T.DirectionalLight(0xffffff, 3)
  key.position.set(4,8,6)
  const mark = new T.BoxHelper(new T.Group(), 0xffb638)
  mark.visible = false
  scene.add(grid, key, new T.HemisphereLight(0xe6f6ff,0x98a1b0,1.8), mark)
  const resize = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w,h,false)
    camera.aspect = w/h
    camera.updateProjectionMatrix()
  })
  resize.observe(canvas)
  const slot = new Slot()
  const clock = new SimClock()
  let amount = 0
  let current: Awaited<ReturnType<Slot['open']>>
  let closed = false
  function fit() {
    const bounds = current && new T.Box3().setFromObject(current.root)
    const sphere = bounds?.getBoundingSphere(new T.Sphere())
    const r = sphere && sphere.radius > 0 ? sphere.radius : 3
    controls.target.copy(sphere?.center ?? new T.Vector3())
    const distance = 3.3*r/Math.min(1,canvas.clientWidth/(canvas.clientHeight||1)||1)
    camera.position.set(5,3,7).setLength(distance).add(controls.target)
    camera.near = r/1000
    camera.far = Math.max(100,distance*100)
    camera.updateProjectionMatrix()
    controls.update()
  }
  async function show(id:string) {
    current = undefined
    amount = 0
    const device = devices.get(id)
    state.setState({parts:[], selected:'', hover:'', spread:0, status:device?'加载中':'尚未注册设备'})
    if (!device) { slot.clear(); fit(); return }
    try {
      const result = await slot.open(device)
      if (!result || closed || state.getState().device !== id) return
      current = result
      scene.add(result.root)
      clock.seek(0)
      fit()
      state.setState({status:'',parts:result.parts.map(({id,name,description})=>({id,name,description}))})
    } catch(e) { if (!closed) state.setState({status:String(e)}) }
  }
  const unsubscribe = state.subscribe((next,old) => {
    if (next.device !== old.device) void show(next.device)
  })
  void show(state.getState().device)
  const ray = new T.Raycaster()
  function pick(e:PointerEvent) {
    if (!current) return ''
    const b = canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2(2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height),camera)
    const hit = ray.intersectObject(current.root,true)[0]
    for (let obj:T.Object3D|null = hit?.object; obj; obj=obj.parent) {
      const part = current.parts.find(p=>p.node===obj)
      if (part) return part.id
    }
    return ''
  }
  const events = new AbortController()
  const opts = {signal:events.signal}
  let start = new T.Vector2()
  canvas.addEventListener('pointerdown',e=>start.set(e.clientX,e.clientY),opts)
  canvas.addEventListener('pointermove',e=>{
    const hover = e.buttons ? '' : pick(e)
    if (hover !== state.getState().hover) state.setState({hover})
  },opts)
  canvas.addEventListener('pointerleave',()=>state.setState({hover:''}),opts)
  canvas.addEventListener('pointerup',e=>{
    if (Math.hypot(start.x-e.clientX,start.y-e.clientY)<5) state.setState({selected:pick(e)})
  },opts)
  const label = document.createElement('output')
  canvas.after(label)
  const point = new T.Vector3()
  let last = performance.now()
  renderer.setAnimationLoop(now=>{
    const s = state.getState()
    const dt = Math.min(.1,Math.max(0,(now-last)/1000))
    last = now
    clock.setPlaying(s.playing)
    clock.speedMult = s.speed
    const {simTime} = clock.tick(dt)
    amount = current ? T.MathUtils.damp(amount,s.spread,9,dt) : 0
    if (Math.abs(amount-s.spread)<.001) amount=s.spread
    current?.update?.(simTime)
    mark.visible = false
    label.hidden = true
    for (const p of current?.parts ?? []) {
      p.node.position.copy(p.origin).addScaledVector(p.offset,amount)
      if (p.id === (s.hover || s.selected)) {
        mark.setFromObject(p.node)
        mark.visible = true
        const center = mark.geometry.boundingSphere?.center
        if (center) {
          point.copy(center).project(camera)
          if (Math.max(Math.abs(point.x),Math.abs(point.y),Math.abs(point.z)) <= 1) {
            label.hidden = false
            if (label.textContent !== p.name) label.textContent = p.name
            label.style.left = (1+point.x)*50+'%'
            label.style.top = (1-point.y)*50+'%'
          }
        }
      }
    }
    renderer.render(scene,camera)
  })
  return {fit, retry:()=>show(state.getState().device), dispose(){
    closed = true
    renderer.setAnimationLoop(null)
    unsubscribe()
    label.remove()
    events.abort()
    resize.disconnect()
    controls.dispose()
    slot.clear()
    grid.dispose()
    mark.dispose()
    renderer.dispose()
  }}
}
