import type * as T from 'three'
export const faces: string[][]
export const models: string[][]
export function applyUI(index:number, root:HTMLElement):void
export function applyModel(key:string, scene:{
  scene:T.Scene, renderer:T.WebGLRenderer, sky:T.HemisphereLight, sun:T.DirectionalLight,
  shell:T.MeshStandardMaterial, pipe:T.MeshStandardMaterial
}):void
