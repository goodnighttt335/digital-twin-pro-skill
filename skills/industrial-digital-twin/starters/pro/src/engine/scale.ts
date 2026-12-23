import * as T from 'three'
import type { Scope } from './device'

// Normalized projected height, with hysteresis at both boundaries.
export type Detail = 'far'|'medium'|'high'
export function detail(fraction:number, last:Detail):Detail {
  if (fraction > (last==='high' ? .075 : .11)) return 'high'
  return fraction > (last==='far' ? .028 : .018) ? 'medium':'far'
}
export function levels(scope:Scope, height:number, nodes:Record<Detail,T.Object3D>) {
  const group = new T.Group()
  group.add(nodes.far,nodes.medium,nodes.high)
  scope.root.add(group)
  const world = new T.Vector3()
  let last:Detail='far'
  function update(camera:T.PerspectiveCamera) {
    const distance = group.getWorldPosition(world).distanceTo(camera.position)
    last = detail(height/(2*distance*Math.tan(T.MathUtils.degToRad(camera.getEffectiveFOV()/2))),last)
    for (const node of group.children) node.visible = node===nodes[last]
  }
  scope.lod.add(update)
  return group
}

export function batch(scope:Scope, geometry:T.BufferGeometry, material:T.Material, matrices:T.Matrix4[]) {
  const mesh = new T.InstancedMesh(geometry,material,matrices.length)
  matrices.forEach((matrix,i)=>mesh.setMatrixAt(i,matrix))
  mesh.instanceMatrix.needsUpdate=true
  scope.root.add(mesh)
  scope.defer(()=>mesh.dispose())
  return mesh
}
