import * as T from 'three'
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { applyModel, models } from '../presets.mjs'
import { ResourceKit, createIndustrialEnv } from './surfaces'
import { makeBrushedCladdingMaps } from './brushedCladding'
import type { Scope } from './device'

export type Finish = 'shell'|'pipe'|'steel'|'rubber'|'paint'|'glass'|'copper'
export function material(scope:Scope, role:Finish) {
  const config = {
    shell:[0xb1c0c8,.82,.32], pipe:[0x087d77,.43,.31], steel:[0xe2e5e7,.95,.35],
    rubber:[0x232629,0,.8], paint:[0x285669,.05,.38], glass:[0xd7f4ff,0,.12], copper:[0xce865d,.95,.31]
  }[role]
  const [color,metalness,roughness] = config
  const m = new T.MeshStandardMaterial({color,metalness,roughness})
  if (role==='glass') Object.assign(m,{transparent:true,opacity:.28,depthWrite:false})
  if (role==='steel') {
    const maps = makeBrushedCladdingMaps()
    for (const texture of new Set([maps.map,maps.bumpMap,maps.roughnessMap])) scope.defer(()=>texture.dispose())
    Object.assign(m,maps,{bumpScale:.025})
  }
  m.userData.finish = role
  return m
}

export function lighting(renderer:T.WebGLRenderer,scene:T.Scene,sky:T.HemisphereLight,sun:T.DirectionalLight) {
  const kit = new ResourceKit()
  const shell = kit.track(new T.MeshStandardMaterial())
  const pipe = kit.track(new T.MeshStandardMaterial())
  let disposed = false
  const request = new AbortController()
  // Draw the lit viewport before filtering environment maps.
  const timer = setTimeout(async()=>{
    if (disposed) return
    try {
      scene.environment = createIndustrialEnv(renderer,kit)
      const url = import.meta.env.VITE_TWIN_HDR
      if (!url) return
      const response = await fetch(url,{signal:request.signal})
      if (!response.ok) throw Error('HDR '+response.status)
      const buffer = await response.arrayBuffer()
      if (disposed) return
      const data = new HDRLoader().parse(buffer)
      const texture = kit.track(new T.DataTexture(data.data,data.width,data.height,T.RGBAFormat,data.type))
      texture.mapping = T.EquirectangularReflectionMapping
      texture.colorSpace = T.LinearSRGBColorSpace
      texture.needsUpdate = true
      scene.environment = texture
    } catch(error) { if(!disposed) console.warn('保留基础照明',error) }
  },80)
  return {
    apply(index:number,root?:T.Group) {
      applyModel(models[index][0],{scene,renderer,sky,sun,shell,pipe})
      root?.traverse(node=>{
        if (!(node instanceof T.Mesh)) return
        for (const m of [node.material].flat()) {
          if (!(m instanceof T.MeshStandardMaterial)) continue
          const role = m.userData.finish
          if (role!=='shell' && role!=='pipe') continue
          const source = role==='shell'?shell:pipe
          m.color.copy(source.color)
          m.emissive.copy(source.emissive)
          for (const field of ['roughness','metalness','opacity'] as const) m[field]=source[field]
          for (const field of ['transparent','depthWrite','wireframe'] as const) m[field]=source[field]
          m.needsUpdate=true
        }
      })
    },
    dispose(){disposed=true; clearTimeout(timer); request.abort(); scene.environment=null; kit.dispose()}
  }
}
