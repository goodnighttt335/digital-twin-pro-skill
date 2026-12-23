import * as T from 'three'
import type { OrbitControls } from 'three/addons/controls/OrbitControls.js'

export function motion(camera:T.PerspectiveCamera,controls:OrbitControls) {
  const center = new T.Vector3(), delta = new T.Vector3(), dest = new T.Vector3()
  const box = new T.Box3(), sphere = new T.Sphere()
  let target:T.Object3D|undefined
  const stop = ()=>{target=undefined}
  controls.addEventListener('start',stop)
  return {
    stop, dispose:()=>controls.removeEventListener('start',stop),
    focus(node?:T.Object3D){
      if (!node) return
      target=node
      box.setFromObject(node).getBoundingSphere(sphere)
      dest.subVectors(camera.position,controls.target).setLength(Math.max(camera.near*4,3.4*sphere.radius/Math.min(1,camera.aspect)))
    },
    tick(dt:number,selected:T.Object3D|undefined,tracking:boolean,orbit:boolean) {
      if (target!==selected) stop()
      if ((target || tracking) && selected) {
        box.setFromObject(selected).getCenter(center)
        const alpha=1-Math.exp(-7*dt)
        delta.subVectors(center,controls.target).multiplyScalar(alpha)
        controls.target.add(delta)
        camera.position.add(delta)
        if(target) {
          delta.addVectors(center,dest)
          camera.position.lerp(delta,alpha)
          if(camera.position.distanceTo(delta)<.0001) stop()
        }
      }
      controls.autoRotate=orbit && !target
      controls.update(dt)
      camera.updateMatrixWorld()
    }
  }
}

// Keep textures and original assignments intact, including multi-material meshes.
export function highlight() {
  let active:T.Object3D|undefined
  const undo:(()=>void)[]=[]
  function clear(){ for(const reset of undo) reset(); undo.length=0; active=undefined }
  return {clear,set(node?:T.Object3D){
    if(active===node) return
    clear()
    active=node
    node?.traverse(mesh=>{
      if(!(mesh instanceof T.Mesh)) return
      const original=mesh.material
      const copies=[original].flat().map(m=>{
        const copy=m.clone()
        if(copy.emissive) copy.emissive.set(0xff8400).multiplyScalar(.62)
        else if(copy.color) copy.color.lerp(new T.Color(0xffae36),.55)
        return copy
      })
      mesh.material=Array.isArray(original)?copies:copies[0]
      undo.push(()=>{mesh.material=original; copies.forEach(m=>m.dispose())})
    })
  }}
}
