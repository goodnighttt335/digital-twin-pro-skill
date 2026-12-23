import { useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { mount } from './engine/viewer'
import { devices } from './devices'
import { useTwin } from './store'
import { applyUI, faces, models } from './presets.mjs'
import { layouts } from './layouts'
import styles from './viewer.module.css'

import './layouts.css'

function App() {
  const root = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<ReturnType<typeof mount> | null>(null)
  const s = useTwin()
  const set = useTwin.setState
  const part = s.parts.find(p=>p.id===(s.hover || s.selected))
  const layout = layouts.find(([id])=>id===s.layout)!
  const variant = Number(layout[0].slice(1))
  const position = s.parts.findIndex(p=>p.id===part?.id)
  const percent = Math.round(s.spread*100)
  const choose = (i:number)=>set({selected:s.parts[(i+s.parts.length)%s.parts.length].id,hover:''})
  useEffect(()=>applyUI(s.ui,root.current!),[s.ui])
  useEffect(()=>{
    try { viewer.current = mount(canvas.current!) }
    catch(error) { set({status:String(error)}) }
    return ()=>viewer.current?.dispose()
  },[])
  return <main ref={root} data-layout={s.layout} className={styles.stage}>
    <canvas ref={canvas} aria-label="三维场景"/>
    <header><span>{layout[0]}　{layout[1]}</span> {devices.size>0 && <select aria-label="设备" value={s.device}
      onChange={e=>set({device:e.target.value})}>
      {[...devices.values()].map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
    </select>}</header>
    <details>
      <summary>视图设置</summary>
      <div>
        <label>布局<select value={s.layout} onChange={e=>set({layout:e.target.value})}>
          {layouts.map(([id,name])=><option key={id} value={id}>{id} {name}</option>)}
        </select></label>
        <label>界面<select value={s.ui} onChange={e=>set({ui:Number(e.target.value)})}>
          {faces.map(([name],i)=><option key={i} value={i}>U{i+1} {name}</option>)}
        </select></label>
        <label>材质<select value={s.model} onChange={e=>set({model:Number(e.target.value)})}>
          {models.map(([key,name],i)=><option key={key} value={i}>M{i+1} {name}</option>)}
        </select></label>
        <button aria-pressed={s.monitor} onClick={()=>set({monitor:!s.monitor})}>性能统计</button>
      </div>
    </details>
    {s.monitor && <footer>{s.stats || '采样中'}</footer>}
    {s.status && <section role="status">{s.status}
      {!devices.size ? <small>在 src/devices/index.ts 注册首台设备</small> :
        s.status!=='加载中' && <button onClick={()=>viewer.current?.retry()}>重试</button>}
    </section>}
    <div className="guide" aria-hidden="true"/>
    <div className="readout">
      <b>{layout[2]}</b>
      {variant===12 && <meter min="0" max="100" value={percent}/>}
      {variant===15 && <svg viewBox="0 0 300 38" preserveAspectRatio="none" aria-label="最近帧率趋势">
        <polyline points={s.history.map((v,i)=>[i*5,38-36*Math.min(1,v/120)].join(',')).join(' ')}
          fill="none" stroke="currentColor" strokeWidth="1.5"/>
      </svg>}
      <span>{variant===15 ? '渲染 '+(s.history.at(-1)??0)+' FPS' : s.parts.length+' 部件'}　/　展开 {percent}%</span>
    </div>
    {variant===12 && <div className="meter"><meter min="0" max="2" value={s.playing?s.speed:0}/>播放 {s.playing?s.speed:0}×</div>}
    {s.parts.length>0 && <aside>
      {variant===14 && <div className="fields">序号　部件名称　　编号</div>}
      {s.parts.map((p,i)=><button title={p.name} aria-label={p.name} key={p.id} aria-pressed={s.selected===p.id}
      onPointerEnter={()=>set({hover:p.id})} onPointerLeave={()=>set({hover:''})}
      onClick={()=>set({selected:s.selected===p.id?'':p.id})}><i>{variant===10 && s.selected===p.id?'› ':''}{String(i+1).padStart(2,'0')}</i><span>{p.name}</span>
        {variant===14 && <code>{p.id}</code>}{variant===13 && i<s.parts.length-1 && <em>↓</em>}</button>)}
    </aside>}
    {part && <article>
      {[5,13,16,17,19,20].includes(variant) && <div className="steps">
        <button aria-label="上一部件" onClick={()=>choose(position-1)}>‹</button>
        {position+1} / {s.parts.length}
        <button aria-label="下一部件" onClick={()=>choose(position+1)}>›</button>
        <progress value={position+1} max={s.parts.length}/>
      </div>}<strong>{part.name}</strong><small>{part.description}</small>
      <button disabled={!s.selected} onClick={()=>viewer.current?.focus()}>聚焦</button>
      <button disabled={!s.selected} aria-pressed={s.tracking} onClick={()=>set({tracking:!s.tracking})}>跟随</button>
    </article>}
    <nav>
      <button aria-pressed={s.orbit} onClick={()=>set({orbit:!s.orbit})}>环绕</button>
      <button onClick={()=>{set({tracking:false,orbit:false}); viewer.current?.fit()}}>复位</button>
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
