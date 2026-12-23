import { create } from 'zustand'
import { devices } from './devices'

export const useTwin = create(() => ({
  device: devices.keys().next().value ?? '',
  history:[] as number[], layout:'L01', ui:0, model:0, stats:'', monitor:false, tracking:false, orbit:false,
  status: '', selected: '', hover: '', spread: 0, speed: 1, playing: true,
  parts: [] as {id:string, name:string, description:string}[]
}))
