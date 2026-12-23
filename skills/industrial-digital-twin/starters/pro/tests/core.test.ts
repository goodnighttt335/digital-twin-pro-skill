import { expect, test, vi } from 'vitest'
import { Mesh, Vector3, Group } from 'three'
import { Slot, Scope, registry, type Device } from '../src/engine/device'
import { SimClock } from '../src/clock'

const entry:Device = {id:'1', name:'test', async load(){ return {parts:[]} }}
test('duplicate device',()=>expect(()=>registry([entry,entry])).toThrow())
test('clock respects speed, pause and seek',()=>{
  const c = new SimClock()
  c.speedMult = 2
  expect(c.tick(.05).simTime).toBeCloseTo(.1)
  c.setPlaying(false)
  c.seek(3)
  expect(c.tick(.05).simTime).toBe(3)
})
test('shared mesh resources released once',()=>{
  const s = new Scope()
  const m = new Mesh()
  const release = vi.spyOn(m.geometry,'dispose')
  s.root.add(m,m.clone())
  s.dispose()
  s.dispose()
  expect(release).toHaveBeenCalledTimes(1)
})
test('late result cannot replace current device',async()=>{
  const slot = new Slot()
  const cleanup = vi.fn()
  const pending = slot.open({...entry, async load(scope, signal){
    scope.defer(cleanup)
    await Promise.resolve()
    expect(signal.aborted).toBe(true)
    return {parts:[]}
  }})
  expect(await slot.open(entry)).toBeDefined()
  expect(await pending).toBeUndefined()
  expect(cleanup).toHaveBeenCalledOnce()
  slot.clear()
})
test('reject unbound parts and clean up',async()=>{
  const cleanup = vi.fn()
  await expect(new Slot().open({...entry, async load(scope){
    scope.defer(cleanup)
    return {parts:[{id:'a',name:'a',description:'',offset:new Vector3(),node:new Group()}]}
  }})).rejects.toThrow()
  expect(cleanup).toHaveBeenCalledOnce()
})

import { detail,batch,levels } from '../src/engine/scale'
import { highlight } from '../src/engine/motion'
import { BoxGeometry, Matrix4, MeshStandardMaterial, PerspectiveCamera } from 'three'

test('detail changes only outside hysteresis bands',()=>{
  expect(detail(.09,'high')).toBe('high')
  expect(detail(.09,'medium')).toBe('medium')
  expect(detail(.024,'medium')).toBe('medium')
  expect(detail(.024,'far')).toBe('far')
  const s=new Scope(), camera=new PerspectiveCamera(45,1)
  const nodes={high:new Group(),medium:new Group(),far:new Group()}
  levels(s,1,nodes)
  for(const [distance,visible] of [[3,nodes.high],[20,nodes.medium],[500,nodes.far]] as const) {
    camera.position.z=distance
    s.lod.forEach(fn=>fn(camera))
    expect(Object.values(nodes).filter(n=>n.visible)).toEqual([visible])
  }
  s.dispose()
  expect(s.lod.size).toBe(0)
})
test('instancing and reversible highlighting preserve source materials',()=>{
  const s=new Scope(), original=new MeshStandardMaterial()
  const mesh=batch(s,new BoxGeometry(),original,[new Matrix4(),new Matrix4().makeTranslation(1,0,0)])
  expect(mesh.count).toBe(2)
  const tint=highlight()
  tint.set(mesh)
  expect(mesh.material).not.toBe(original)
  tint.clear()
  expect(mesh.material).toBe(original)
  const release=vi.spyOn(mesh,'dispose')
  s.dispose()
  expect(release).toHaveBeenCalledOnce()
})
