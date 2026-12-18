import * as T from "three";

/**
 * Style F (Industrial PBR × Blueprint Ghost) — Procedural Brushed Cladding & Copper PBR Factory.
 * Generates 512x512 Albedo + Bump + Roughness canvas maps for stainless steel jacketing sheets
 * with horizontal riveted seams, vertical overlap joints, and anisotropic micro-brushing.
 */
export interface IndustrialCladdingMaterials {
  towerMetal: T.MeshStandardMaterial;
  vesselStainless: T.MeshStandardMaterial;
  copperBundle: T.MeshStandardMaterial;
  darkSteel: T.MeshStandardMaterial;
  cryoSphere: T.MeshStandardMaterial;
  solarPanel: T.MeshStandardMaterial;
}

export function makeBrushedCladdingMaps(
  baseHex = "#dde6ec",
  seamHex = "#1b2b38",
  repeatX = 4,
  repeatY = 7,
) {
  const size = 512;

  const cMap = document.createElement("canvas");
  cMap.width = cMap.height = size;
  const ctx = cMap.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const rows = 8;
  const cols = 4;
  const rh = size / rows;
  const cw = size / cols;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = ((r * 17 + c * 31) % 11) - 5;
      ctx.fillStyle =
        shade > 0
          ? `rgba(255,255,255,${shade * 0.012})`
          : `rgba(15,28,38,${-shade * 0.015})`;
      ctx.fillRect(c * cw, r * rh, cw, rh);
    }
  }

  for (let y = 0; y < size; y += 2) {
    const a = ((y * 73) % 19) / 19;
    ctx.fillStyle =
      a > 0.5
        ? `rgba(255,255,255,${(a - 0.5) * 0.08})`
        : `rgba(10,22,32,${(0.5 - a) * 0.07})`;
    ctx.fillRect(0, y, size, 1);
  }

  for (let r = 0; r < rows; r++) {
    const y = Math.round(r * rh);
    ctx.fillStyle = seamHex;
    ctx.fillRect(0, y, size, 3);
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(0, y + 3, size, 2);
    ctx.fillStyle = "rgba(20,34,46,0.52)";
    for (let rx = 12; rx < size; rx += 24) {
      ctx.fillRect(rx, y + 6, 3, 3);
    }
  }
  for (let c = 0; c < cols; c++) {
    const x = Math.round(c * cw);
    ctx.fillStyle = "rgba(18,30,42,0.45)";
    ctx.fillRect(x, 0, 2, size);
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.fillRect(x + 2, 0, 1, size);
  }

  const bMap = document.createElement("canvas");
  bMap.width = bMap.height = size;
  const bctx = bMap.getContext("2d")!;
  bctx.fillStyle = "#808080";
  bctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 2) {
    const v = 122 + ((y * 41) % 14);
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.fillRect(0, y, size, 1);
  }
  for (let r = 0; r < rows; r++) {
    const y = Math.round(r * rh);
    bctx.fillStyle = "#222222";
    bctx.fillRect(0, y, size, 3);
    bctx.fillStyle = "#e0e0e0";
    bctx.fillRect(0, y + 3, size, 2);
    for (let rx = 12; rx < size; rx += 24) {
      bctx.fillStyle = "#ffffff";
      bctx.fillRect(rx, y + 6, 3, 3);
    }
  }
  for (let c = 0; c < cols; c++) {
    const x = Math.round(c * cw);
    bctx.fillStyle = "#363636";
    bctx.fillRect(x, 0, 2, size);
  }

  const rMap = document.createElement("canvas");
  rMap.width = rMap.height = size;
  const rctx = rMap.getContext("2d")!;
  rctx.fillStyle = "#3c3c3c";
  rctx.fillRect(0, 0, size, size);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const rv = 46 + ((r * 23 + c * 13) % 24);
      rctx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rctx.fillRect(c * cw, r * rh, cw, rh);
    }
    const y = Math.round(r * rh);
    rctx.fillStyle = "#a8a8a8";
    rctx.fillRect(0, y, size, 4);
  }

  const wrap = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new T.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  };

  return {
    map: wrap(cMap, true),
    bumpMap: wrap(bMap, false),
    roughnessMap: wrap(rMap, false),
  };
}

function makeSolarTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0e2948";
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = "#3e78a8";
  g.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const p = i * 32;
    g.beginPath();
    g.moveTo(p, 0);
    g.lineTo(p, 256);
    g.stroke();
    g.beginPath();
    g.moveTo(0, p);
    g.lineTo(256, p);
    g.stroke();
  }
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(6, 3);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}

export function createIndustrialCladdingMaterials(): IndustrialCladdingMaterials {
  const towerMaps = makeBrushedCladdingMaps("#dde6ec", "#1b2b38", 4, 7);
  const vesselMaps = makeBrushedCladdingMaps("#e4ebf0", "#223342", 3, 4);
  return {
    towerMetal: new T.MeshStandardMaterial({
      color: 0xeef5fa,
      map: towerMaps.map,
      bumpMap: towerMaps.bumpMap,
      bumpScale: 0.048,
      roughnessMap: towerMaps.roughnessMap,
      metalness: 0.94,
      roughness: 0.78,
      envMapIntensity: 1.72,
    }),
    vesselStainless: new T.MeshStandardMaterial({
      color: 0xf1f6fa,
      map: vesselMaps.map,
      bumpMap: vesselMaps.bumpMap,
      bumpScale: 0.042,
      roughnessMap: vesselMaps.roughnessMap,
      metalness: 0.95,
      roughness: 0.76,
      envMapIntensity: 1.78,
    }),
    copperBundle: new T.MeshStandardMaterial({
      color: 0xe38f4f,
      metalness: 0.96,
      roughness: 0.17,
      envMapIntensity: 1.85,
    }),
    darkSteel: new T.MeshStandardMaterial({
      color: 0x223342,
      metalness: 0.78,
      roughness: 0.32,
      envMapIntensity: 1.38,
    }),
    cryoSphere: new T.MeshStandardMaterial({
      color: 0xf2f8fc,
      metalness: 0.52,
      roughness: 0.18,
      envMapIntensity: 1.58,
    }),
    solarPanel: new T.MeshStandardMaterial({
      map: makeSolarTexture(),
      metalness: 0.72,
      roughness: 0.15,
      envMapIntensity: 1.65,
    }),
  };
}
