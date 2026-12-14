/**
 * Industrial Digital Twin Pro — 三层工业生态高密度预制件库
 * 直接复用本文件即可告别“灰地板摆白盒子”，一键补齐：
 * 前景层（翠绿人行道、黄钢管护栏、PLC弯管柜、双屏HMI、巡检员）
 * 中景层（镂空钢丝网围栏、三色安灯塔）
 * 背景层（蓝柱橙梁货架、平衡重叉车、高空双梁桥式行车）
 * 所有几何/材质自动注册到 ResourceKit，严禁在预制件内写死场景世界坐标。
 */
import * as THREE from 'three';
import {
  INDUSTRIAL_PALETTE as P,
  ResourceKit,
  epoxyFloorMaterial,
  metal,
  paint,
  wireMeshMaterial,
} from './surfaces';

/** 1. 细纹环氧灰地坪 + 南侧翠绿人行安全走廊 + 亮黄安全边线 */
export function buildEpoxyFloor(
  kit: ResourceKit,
  opts: { width: number; depth: number; walkwayZ: number; walkwayWidth?: number }
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'prefab:epoxyFloor';
  const ww = opts.walkwayWidth ?? 2.0;

  const floorGeo = kit.memoGeo(`floor:${opts.width}x${opts.depth}`, () =>
    new THREE.PlaneGeometry(opts.width, opts.depth)
  );
  const floor = new THREE.Mesh(floorGeo, epoxyFloorMaterial(kit, opts.width, opts.depth));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);

  // 翠绿人行通道（高出地坪 3mm 防止 Z-fighting 共面闪烁）
  const walkGeo = kit.memoGeo(`walk:${opts.width - 4}x${ww}`, () =>
    new THREE.PlaneGeometry(opts.width - 4, ww)
  );
  const walk = new THREE.Mesh(walkGeo, paint(kit, P.walkwayGreen, 0.65));
  walk.rotation.x = -Math.PI / 2;
  walk.position.set(0, 0.003, opts.walkwayZ);
  walk.receiveShadow = true;
  g.add(walk);

  // 两侧黄色安全标线
  const lineGeo = kit.memoGeo(`line:${opts.width - 4}`, () =>
    new THREE.PlaneGeometry(opts.width - 4, 0.12)
  );
  const yellowMat = paint(kit, P.safetyYellow, 0.55);
  for (const dir of [-1, 1]) {
    const line = new THREE.Mesh(lineGeo, yellowMat);
    line.rotation.x = -Math.PI / 2;
    line.position.set(0, 0.005, opts.walkwayZ + dir * (ww / 2 + 0.08));
    g.add(line);
  }
  return g;
}

/** 2. 镂空金属丝网安全围栏（亮黄立柱 + 100% 通透细网，禁投影防闪烁） */
export function buildSafetyFence(
  kit: ResourceKit,
  opts: { length: number; height?: number; postStep?: number }
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'prefab:safetyFence';
  const h = opts.height ?? 1.9;
  const step = opts.postStep ?? 2.2;
  const count = Math.max(1, Math.round(opts.length / step));
  const segLen = opts.length / count;

  const postGeo = kit.memoGeo(`post:${h}`, () => new THREE.BoxGeometry(0.08, h, 0.08));
  const railGeo = kit.memoGeo(`rail:${segLen.toFixed(2)}`, () => new THREE.BoxGeometry(segLen, 0.05, 0.05));
  const meshGeo = kit.memoGeo(`mesh:${segLen.toFixed(2)}x${(h - 0.25).toFixed(2)}`, () =>
    new THREE.PlaneGeometry(segLen - 0.1, h - 0.25)
  );
  const yellowMat = paint(kit, P.safetyYellow, 0.48);
  const netMat = wireMeshMaterial(kit);

  for (let i = 0; i <= count; i++) {
    const x = -opts.length / 2 + i * segLen;
    const post = new THREE.Mesh(postGeo, yellowMat);
    post.position.set(x, h / 2, 0);
    g.add(post);

    if (i < count) {
      const cx = x + segLen / 2;
      const topRail = new THREE.Mesh(railGeo, yellowMat);
      topRail.position.set(cx, h - 0.05, 0);
      g.add(topRail);

      const net = new THREE.Mesh(meshGeo, netMat);
      net.position.set(cx, h / 2 + 0.05, 0);
      net.castShadow = false; // 钢网禁投影防闪烁
      g.add(net);
    }
  }
  return g;
}

/** 3. 双开门 PLC 配电柜 + 弧形黑色穿线弯管直连高空桥架 */
export function buildPlcCabinet(kit: ResourceKit, conduitTopY = 5.4): THREE.Group {
  const g = new THREE.Group();
  g.name = 'prefab:plcCabinet';
  const body = new THREE.Mesh(
    kit.memoGeo('plc:body', () => new THREE.BoxGeometry(1.15, 2.05, 0.58)),
    paint(kit, P.panelWhite, 0.5)
  );
  body.position.y = 1.08;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const plinth = new THREE.Mesh(
    kit.memoGeo('plc:plinth', () => new THREE.BoxGeometry(1.18, 0.12, 0.62)),
    paint(kit, P.steelCharcoal, 0.6)
  );
  plinth.position.y = 0.06;
  g.add(plinth);

  // 顶部弧形黑色电缆穿线管
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.2, 2.1, 0),
    new THREE.Vector3(-0.2, conduitTopY - 0.4, 0),
    new THREE.Vector3(-0.2, conduitTopY, -0.35),
  ]);
  const pipeGeo = kit.track(new THREE.TubeGeometry(curve, 14, 0.045, 8, false));
  const pipe = new THREE.Mesh(pipeGeo, paint(kit, P.steelCharcoal, 0.55));
  pipe.castShadow = false;
  g.add(pipe);

  return g;
}

/** 4. 斜置双联屏 HMI 工控操作台 */
export function buildHmiConsole(kit: ResourceKit): THREE.Group {
  const g = new THREE.Group();
  g.name = 'prefab:hmiConsole';
  const stand = new THREE.Mesh(
    kit.memoGeo('hmi:stand', () => new THREE.BoxGeometry(0.18, 1.25, 0.18)),
    paint(kit, P.steelCharcoal, 0.55)
  );
  stand.position.y = 0.625;
  g.add(stand);

  const head = new THREE.Group();
  head.position.set(0, 1.32, 0.06);
  head.rotation.x = -0.35;
  const bezel = new THREE.Mesh(
    kit.memoGeo('hmi:bezel', () => new THREE.BoxGeometry(0.92, 0.38, 0.08)),
    paint(kit, P.steelCharcoal, 0.5)
  );
  head.add(bezel);

  const screenMat = kit.memoMat('hmi:screen', () =>
    new THREE.MeshBasicMaterial({ color: 0x162436 })
  );
  for (const sx of [-0.21, 0.21]) {
    const scr = new THREE.Mesh(
      kit.memoGeo('hmi:scr', () => new THREE.PlaneGeometry(0.38, 0.28)),
      screenMat
    );
    scr.position.set(sx, 0, 0.042);
    head.add(scr);
  }
  g.add(head);
  return g;
}

/** 5. 三色安灯塔（返回 setState 句柄，支持故障演练红闪联动） */
export function buildAndonTower(kit: ResourceKit): {
  group: THREE.Group;
  setState: (state: 'run' | 'warn' | 'fault', blinkOn?: boolean) => void;
} {
  const group = new THREE.Group();
  group.name = 'prefab:andonTower';

  const pole = new THREE.Mesh(
    kit.memoGeo('andon:pole', () => new THREE.CylinderGeometry(0.03, 0.03, 1.1, 10)),
    metal(kit, 0x9aa5b1, 0.35)
  );
  pole.position.y = 0.55;
  group.add(pole);

  const segGeo = kit.memoGeo('andon:seg', () => new THREE.CylinderGeometry(0.065, 0.065, 0.14, 14));
  const redMat = kit.track(new THREE.MeshStandardMaterial({ color: 0x551111, emissive: P.statusFault, emissiveIntensity: 0 }));
  const yelMat = kit.track(new THREE.MeshStandardMaterial({ color: 0x554411, emissive: P.statusWarn, emissiveIntensity: 0 }));
  const grnMat = kit.track(new THREE.MeshStandardMaterial({ color: 0x114422, emissive: P.statusRun, emissiveIntensity: 1.4 }));

  const segs: [THREE.MeshStandardMaterial, number][] = [
    [grnMat, 1.18],
    [yelMat, 1.33],
    [redMat, 1.48],
  ];
  for (const [m, y] of segs) {
    const mesh = new THREE.Mesh(segGeo, m);
    mesh.position.y = y;
    group.add(mesh);
  }

  return {
    group,
    setState(state, blinkOn = true) {
      grnMat.emissiveIntensity = state === 'run' ? 1.5 : 0;
      yelMat.emissiveIntensity = state === 'warn' && blinkOn ? 1.8 : 0;
      redMat.emissiveIntensity = state === 'fault' && blinkOn ? 2.4 : 0;
    },
  };
}

/** 6. 1.75m 真实比例反光背心巡检员 */
export function buildInspector(kit: ResourceKit, vestColor = 0xc8e620): THREE.Group {
  const g = new THREE.Group();
  g.name = 'prefab:inspector';
  const legs = new THREE.Mesh(
    kit.memoGeo('insp:legs', () => new THREE.BoxGeometry(0.32, 0.82, 0.18)),
    paint(kit, 0x263242, 0.75)
  );
  legs.position.y = 0.41;
  g.add(legs);

  const torso = new THREE.Mesh(
    kit.memoGeo('insp:torso', () => new THREE.BoxGeometry(0.38, 0.56, 0.22)),
    paint(kit, vestColor, 0.55)
  );
  torso.position.y = 1.1;
  torso.castShadow = true;
  g.add(torso);

  const head = new THREE.Mesh(
    kit.memoGeo('insp:head', () => new THREE.SphereGeometry(0.115, 12, 10)),
    paint(kit, 0xe8c3a8, 0.65)
  );
  head.position.y = 1.51;
  g.add(head);

  const helmet = new THREE.Mesh(
    kit.memoGeo('insp:helmet', () => new THREE.SphereGeometry(0.135, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55)),
    paint(kit, P.safetyYellow, 0.4)
  );
  helmet.position.y = 1.53;
  g.add(helmet);
  return g;
}

/** 7. 蓝柱橙梁多层重型货架（北侧背景生态核心） */
export function buildStorageRack(kit: ResourceKit, bays = 3, levels = 3): THREE.Group {
  const g = new THREE.Group();
  g.name = 'prefab:storageRack';
  const bayW = 2.4;
  const depth = 1.1;
  const levelH = 1.45;
  const totalW = bays * bayW;
  const totalH = levels * levelH + 0.4;

  const blueMat = paint(kit, P.machineBlue, 0.5);
  const orangeMat = paint(kit, P.craneOrange, 0.48);
  const boxMat = paint(kit, 0xc49a6c, 0.78);

  const postGeo = kit.memoGeo(`rackPost:${totalH.toFixed(1)}`, () => new THREE.BoxGeometry(0.09, totalH, 0.09));
  const beamGeo = kit.memoGeo(`rackBeam:${totalW.toFixed(1)}`, () => new THREE.BoxGeometry(totalW, 0.1, 0.07));
  const boxGeo = kit.memoGeo('rackBox', () => new THREE.BoxGeometry(0.92, 0.68, 0.85));

  for (let i = 0; i <= bays; i++) {
    const x = -totalW / 2 + i * bayW;
    for (const z of [-depth / 2, depth / 2]) {
      const post = new THREE.Mesh(postGeo, blueMat);
      post.position.set(x, totalH / 2, z);
      g.add(post);
    }
  }
  for (let l = 1; l <= levels; l++) {
    const y = l * levelH;
    for (const z of [-depth / 2, depth / 2]) {
      const beam = new THREE.Mesh(beamGeo, orangeMat);
      beam.position.set(0, y, z);
      g.add(beam);
    }
    for (let i = 0; i < bays; i++) {
      const bx = -totalW / 2 + (i + 0.5) * bayW;
      const crate = new THREE.Mesh(boxGeo, boxMat);
      crate.position.set(bx - 0.5, y + 0.39, 0);
      g.add(crate);
    }
  }
  return g;
}

/** 8. 工业黄平衡重叉车（可挂接纯时间往返路径） */
export function buildForklift(kit: ResourceKit): THREE.Group {
  const g = new THREE.Group();
  g.name = 'prefab:forklift';
  const body = new THREE.Mesh(
    kit.memoGeo('fk:body', () => new THREE.BoxGeometry(1.7, 0.75, 1.1)),
    paint(kit, P.safetyYellow, 0.48)
  );
  body.position.set(-0.2, 0.62, 0);
  body.castShadow = true;
  g.add(body);

  const mast = new THREE.Mesh(
    kit.memoGeo('fk:mast', () => new THREE.BoxGeometry(0.16, 2.2, 0.75)),
    paint(kit, P.steelCharcoal, 0.55)
  );
  mast.position.set(0.75, 1.2, 0);
  g.add(mast);

  const forkGeo = kit.memoGeo('fk:fork', () => new THREE.BoxGeometry(1.0, 0.05, 0.12));
  for (const z of [-0.25, 0.25]) {
    const fork = new THREE.Mesh(forkGeo, metal(kit, 0x555e68, 0.4));
    fork.position.set(1.25, 0.2, z);
    g.add(fork);
  }
  return g;
}

/** 9. 高空双梁橙色桥式行车 */
export function buildOverheadBridgeCrane(kit: ResourceKit, span = 22, height = 8.4): THREE.Group {
  const g = new THREE.Group();
  g.name = 'prefab:bridgeCrane';
  const girderGeo = kit.memoGeo(`crane:${span}`, () => new THREE.BoxGeometry(0.55, 0.95, span));
  const orangeMat = paint(kit, P.craneOrange, 0.48);
  for (const x of [-0.7, 0.7]) {
    const girder = new THREE.Mesh(girderGeo, orangeMat);
    girder.position.set(x, height, 0);
    g.add(girder);
  }
  return g;
}
