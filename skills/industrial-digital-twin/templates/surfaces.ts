/**
 * Industrial Digital Twin Pro — 去塑料感 PBR 材质与模糊工业环境贴图工厂
 * 核心原则：
 * 1. 涂装漆面 paint() 强制 metalness=0、禁用 clearcoat，彻底消灭塑料感；
 * 2. 真实金属 metal() 强制 metalness>=0.92 + 横向拉丝粗糙度贴图；
 * 3. 室内环境贴图采用 PMREMGenerator 模糊卷积（sigma=0.08），防曲面高光闪烁；
 * 4. 所有材质/贴图/几何体统一注册到 ResourceKit，切换场景一键 dispose 防显存泄漏；
 * 5. 自动兼容 Node 无头测试环境（typeof document === 'undefined' 时安全降级）。
 */
import * as THREE from 'three';

export interface Disposable {
  dispose(): void;
}

export class ResourceKit {
  private items = new Set<Disposable>();
  private matCache = new Map<string, THREE.Material>();
  private texCache = new Map<string, THREE.Texture>();
  private geoCache = new Map<string, THREE.BufferGeometry>();

  track<T extends Disposable>(item: T): T {
    this.items.add(item);
    return item;
  }

  memoMat<T extends THREE.Material>(key: string, factory: () => T): T {
    const hit = this.matCache.get(key);
    if (hit) return hit as T;
    const mat = this.track(factory());
    this.matCache.set(key, mat);
    return mat;
  }

  memoTex<T extends THREE.Texture>(key: string, factory: () => T): T {
    const hit = this.texCache.get(key);
    if (hit) return hit as T;
    const tex = this.track(factory());
    this.texCache.set(key, tex);
    return tex;
  }

  memoGeo<T extends THREE.BufferGeometry>(key: string, factory: () => T): T {
    const hit = this.geoCache.get(key);
    if (hit) return hit as T;
    const geo = this.track(factory());
    this.geoCache.set(key, geo);
    return geo;
  }

  dispose(): void {
    for (const item of this.items) {
      try {
        item.dispose();
      } catch {
        // ignore double dispose
      }
    }
    this.items.clear();
    this.matCache.clear();
    this.texCache.clear();
    this.geoCache.clear();
  }
}

/** 70/20/10 定型工业调色板 */
export const INDUSTRIAL_PALETTE = {
  // 70% 中性工业基底
  bgLight: 0xd9dfe2,
  bgGraphite: 0x181c22,
  floorEpoxy: 0xcfd5da,
  panelWhite: 0xeef1f3,
  steelCharcoal: 0x252c33,
  frameSlate: 0x47525d,
  // 20% 功能与设备重色
  robotOrange: 0xe85d1a,
  walkwayGreen: 0x2c9e5b,
  machineBlue: 0x1d6fb8,
  craneOrange: 0xe86a1f,
  // 10% 安全与状态点缀
  safetyYellow: 0xf4c524,
  fireRed: 0xd63031,
  statusRun: 0x1f9d55,
  statusTest: 0x1c7ed6,
  statusWarn: 0xe67700,
  statusFault: 0xe03131,
} as const;

function makeCanvas(w: number, h: number): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

/** 生成低频拉丝金属粗糙度贴图（杜绝高频闪烁） */
function getBrushedRoughnessTex(kit: ResourceKit): THREE.Texture | null {
  if (typeof document === 'undefined') return null;
  return kit.memoTex('tex:brushedRough', () => {
    const c = makeCanvas(256, 256)!;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) {
      const v = 112 + Math.floor(Math.sin(y * 0.37) * 14 + Math.cos(y * 0.13) * 10);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(0, y, 256, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return tex;
  });
}

/** 涂装工业漆面：强制 metalness=0、无 clearcoat，消灭塑料玩具感 */
export function paint(
  kit: ResourceKit,
  color: number,
  roughness = 0.52
): THREE.MeshStandardMaterial {
  return kit.memoMat(`paint:${color}:${roughness.toFixed(2)}`, () =>
    new THREE.MeshStandardMaterial({
      color,
      metalness: 0.0,
      roughness,
      envMapIntensity: 0.75,
    })
  );
}

/** 真实工业金属：强制 metalness>=0.92 + 拉丝粗糙度贴图 */
export function metal(
  kit: ResourceKit,
  color = 0xc8d0d8,
  roughness = 0.34,
  metalness = 0.96
): THREE.MeshStandardMaterial {
  const roughMap = getBrushedRoughnessTex(kit);
  return kit.memoMat(`metal:${color}:${roughness.toFixed(2)}:${metalness.toFixed(2)}`, () =>
    new THREE.MeshStandardMaterial({
      color,
      metalness,
      roughness,
      roughnessMap: roughMap ?? undefined,
      envMapIntensity: 1.15,
    })
  );
}

/** 细纹环氧灰地坪（世界 UV 2m 重复分隔缝，禁镜面反光） */
export function epoxyFloorMaterial(
  kit: ResourceKit,
  widthM: number,
  depthM: number
): THREE.MeshStandardMaterial {
  return kit.memoMat(`floor:${widthM}x${depthM}`, () => {
    let map: THREE.CanvasTexture | undefined;
    const c = makeCanvas(256, 256);
    if (c) {
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#cfd5da';
      ctx.fillRect(0, 0, 256, 256);
      // 柔和细微水泥斑纹（低对比，避免远景闪烁）
      ctx.fillStyle = 'rgba(120,130,140,0.06)';
      for (let i = 0; i < 180; i++) {
        const x = (i * 73) % 256;
        const y = (i * 137) % 256;
        ctx.fillRect(x, y, 8, 8);
      }
      // 2m 施工分隔缝
      ctx.strokeStyle = 'rgba(90,100,110,0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(1, 1, 254, 254);
      map = kit.track(new THREE.CanvasTexture(c));
      map.colorSpace = THREE.SRGBColorSpace;
      map.wrapS = map.wrapT = THREE.RepeatWrapping;
      map.repeat.set(Math.max(1, widthM / 2), Math.max(1, depthM / 2));
      map.anisotropy = 4;
    }
    return new THREE.MeshStandardMaterial({
      color: map ? 0xffffff : INDUSTRIAL_PALETTE.floorEpoxy,
      map,
      metalness: 0.0,
      roughness: 0.78,
      envMapIntensity: 0.45,
    });
  });
}

/** 100% 镂空编织金属丝网围栏（alphaTest 穿透，零遮挡视线） */
export function wireMeshMaterial(kit: ResourceKit): THREE.MeshStandardMaterial {
  return kit.memoMat('mat:wireMesh', () => {
    let alphaMap: THREE.CanvasTexture | undefined;
    const c = makeCanvas(64, 64);
    if (c) {
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, 64, 64);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      for (let i = 0; i <= 64; i += 16) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 64);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(64, i);
        ctx.stroke();
      }
      alphaMap = kit.track(new THREE.CanvasTexture(c));
      alphaMap.wrapS = alphaMap.wrapT = THREE.RepeatWrapping;
      alphaMap.repeat.set(6, 4);
    }
    return new THREE.MeshStandardMaterial({
      color: 0x22282f,
      metalness: 0.8,
      roughness: 0.45,
      alphaMap,
      alphaTest: 0.08,
      transparent: !alphaMap,
      opacity: alphaMap ? 1 : 0.25,
      side: THREE.DoubleSide,
    });
  });
}

/** 超透视窗玻璃（不写深度缓冲，不遮挡内部工件与机器人） */
export function clearGlassMaterial(kit: ResourceKit): THREE.MeshPhysicalMaterial {
  return kit.memoMat('mat:clearGlass', () =>
    new THREE.MeshPhysicalMaterial({
      color: 0xdbeafe,
      metalness: 0.0,
      roughness: 0.12,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
      envMapIntensity: 1.0,
    })
  );
}

/**
 * 模糊室内工业厂房 PMREM 环境贴图（sigma=0.08）
 * 务必使用模糊环境，避免锐利灯带在曲面金属上产生高频高光闪烁。
 */
export function createIndustrialEnv(
  renderer: THREE.WebGLRenderer,
  kit: ResourceKit
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xcfd6dc);

  // 顶部柔和工矿灯带
  const stripGeo = new THREE.PlaneGeometry(18, 1.8);
  const stripMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
  for (const z of [-6, 0, 6]) {
    const strip = new THREE.Mesh(stripGeo, stripMat);
    strip.position.set(0, 10, z);
    strip.rotation.x = Math.PI / 2;
    envScene.add(strip);
  }
  // 侧面暖白采光窗
  const winGeo = new THREE.PlaneGeometry(24, 4);
  const winMat = new THREE.MeshBasicMaterial({ color: 0xe6f0fa, side: THREE.DoubleSide });
  const win = new THREE.Mesh(winGeo, winMat);
  win.position.set(0, 5, -14);
  envScene.add(win);

  const rt = kit.track(pmrem.fromScene(envScene, 0.08));
  stripGeo.dispose();
  stripMat.dispose();
  winGeo.dispose();
  winMat.dispose();
  pmrem.dispose();
  return rt.texture;
}

/** 渲染器工业级默认初始化（锁定 NeutralToneMapping + 0.85 曝光） */
export function configureIndustrialRenderer(renderer: THREE.WebGLRenderer): void {
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.85;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}
