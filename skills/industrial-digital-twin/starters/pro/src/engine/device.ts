import { Group, Mesh, type Object3D, type PerspectiveCamera, type Vector3 } from 'three'

export interface Part {
  id: string
  name: string
  description: string
  node: Object3D
  offset: Vector3
}

// Each device owns its mesh geometry and materials. Register textures and external handles separately.
export class Scope {
  readonly lod = new Set<(camera:PerspectiveCamera)=>void>()
  readonly root = new Group()
  private cleanup = new Set<() => void>()
  private closed = false
  defer(fn: () => void) {
    if (this.closed) fn()
    else this.cleanup.add(fn)
  }
  dispose() {
    if (this.closed) return
    this.closed = true
    this.root.removeFromParent()
    const owned = new Set<{dispose(): void}>()
    this.root.traverse(node => {
      if (node instanceof Mesh) {
        owned.add(node.geometry)
        for (const m of [node.material].flat()) owned.add(m)
      }
    })
    for (const fn of [...this.cleanup, ...Array.from(owned, item => () => item.dispose())]) {
      try { fn() } catch (e) { console.error(e) }
    }
    this.cleanup.clear()
    this.lod.clear()
    this.root.clear()
  }
}
export interface Device {
  id: string
  name: string
  load(scope: Scope, signal: AbortSignal): Promise<{parts: Part[], update?: (seconds: number) => void}>
}
export function registry(entries: Device[]) {
  const devices = new Map<string, Device>()
  for (const entry of entries) {
    if (!entry.id.trim() || devices.has(entry.id)) throw new Error('设备编号缺失或重复 ' + entry.id)
    devices.set(entry.id, entry)
  }
  return devices
}

export class Slot {
  private request?: AbortController
  private active?: Scope
  clear() {
    this.request?.abort()
    this.active?.dispose()
    this.active = undefined
  }
  async open(device: Device) {
    this.clear()
    const request = this.request = new AbortController()
    const scope = new Scope()
    try {
      const model = await device.load(scope, request.signal)
      if (request.signal.aborted) { scope.dispose(); return }
      const ids = new Set<string>()
      const nodes = new Set<Object3D>()
      const parts = model.parts.map(part => {
        if (!part.id.trim() || ids.has(part.id) || nodes.has(part.node) ||
            part.node === scope.root || !scope.root.getObjectById(part.node.id))
          throw new Error('部件编号、节点归属或绑定错误 ' + part.id)
        ids.add(part.id)
        nodes.add(part.node)
        return {...part, origin: part.node.position.clone()}
      })
      this.active = scope
      return {lod:scope.lod, root: scope.root, parts, update: model.update}
    } catch (error) {
      scope.dispose()
      if (!request.signal.aborted) throw error
    }
  }
}
