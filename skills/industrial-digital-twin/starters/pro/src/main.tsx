import { useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { mount } from './engine/viewer'
import { devices } from './devices'
import { useTwin } from './store'
import styles from './viewer.module.css'

function App() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<ReturnType<typeof mount> | null>(null)
  const s = useTwin()
  const set = useTwin.setState
  const part = s.parts.find(p=>p.id===(s.hover || s.selected))
  useEffect(()=>{
    try { viewer.current = mount(canvas.current!) }
    catch(error) { set({status:String(error)}) }
    return ()=>viewer.current?.dispose()
  },[])
  return <main className={styles.stage}>
    <canvas ref={canvas} aria-label="三维场景"/>
    <header>工业三维工作台 {devices.size>0 && <select aria-label="设备" value={s.device}
      onChange={e=>set({device:e.target.value})}>
      {[...devices.values()].map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
    </select>}</header>
    {s.status && <section role="status">{s.status}
      {!devices.size ? <small>在 src/devices/index.ts 注册首台设备</small> :
        s.status!=='加载中' && <button onClick={()=>viewer.current?.retry()}>重试</button>}
    </section>}
    {s.parts.length>0 && <aside>{s.parts.map(p=><button key={p.id} aria-pressed={s.selected===p.id}
      onPointerEnter={()=>set({hover:p.id})} onPointerLeave={()=>set({hover:''})}
      onClick={()=>set({selected:s.selected===p.id?'':p.id})}>{p.name}</button>)}
      {part && <article><strong>{part.name}</strong><small>{part.description}</small></article>}
    </aside>}
    <nav>
      <button onClick={()=>viewer.current?.fit()}>复位</button>
      {s.device && <>
        <button onClick={()=>set({playing:!s.playing})}>{s.playing?'暂停':'播放'}</button>
        <button aria-label="切换倍速" onClick={()=>set({speed:s.speed === 2 ? 0.5 : s.speed*2})}>{s.speed}×</button>
      </>}
      {!!s.parts.length && <>
        <button onClick={()=>set({spread:s.spread?0:1})}>{s.spread?'复装':'爆炸拆解'}</button>
        <input aria-label="拆解进度" type="range" min="0" max="1" step=".01" value={s.spread}
          onChange={e=>set({spread:Number(e.target.value)})}/>
      </>}
    </nav>
  </main>
}
createRoot(document.getElementById('root')!).render(<App/>)
