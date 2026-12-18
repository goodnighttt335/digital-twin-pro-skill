import * as T from "three";

/**
 * Style F (Industrial PBR × Blueprint Ghost) — In-Place Engineering Blueprint & Ghost Context Controller.
 *
 * Replaces harsh neon glow with a calm Prussian-blue engineering coordinate grid floor (10m / 2.5m),
 * subtle translucent architectural ghost silhouettes (discarding flat ground slabs below y=0.48m),
 * and a fast 0.40s radial wipe transition when entering or exiting in-place disassembly.
 */
export function createBlueprintGhost(scene: T.Scene, floorSize = 1400) {
  const uClock = { value: 0 };
  const uMix = { value: 0 };
  const uCenter = { value: new T.Vector3(0, 4, 0) };

  const ghostMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.FrontSide,
    blending: T.NormalBlending,
    uniforms: { uClock, uMix, uCenter },
    vertexShader: `
      varying vec3 wp;
      varying float rim;
      void main() {
        vec4 q = vec4(position, 1.0);
        vec3 n = normal;
        #ifdef USE_INSTANCING
        q = instanceMatrix * q;
        n = mat3(instanceMatrix) * n;
        #endif
        wp = (modelMatrix * q).xyz;
        vec4 eye = viewMatrix * vec4(wp, 1.0);
        rim = 1.0 - abs(dot(normalize(normalMatrix * n), normalize(eye.xyz)));
        gl_Position = projectionMatrix * eye;
      }
    `,
    fragmentShader: `
      varying vec3 wp;
      varying float rim;
      uniform float uMix;
      uniform vec3 uCenter;
      void main() {
        if (wp.y < 0.48 || uMix <= 0.005) discard;
        float dist = length(wp.xz - uCenter.xz);
        float edge = pow(clamp(rim, 0.0, 1.0), 2.3);
        float falloff = smoothstep(2.2, 7.5, dist) * (1.0 - smoothstep(65.0, 195.0, dist));
        float alpha = (0.03 + 0.17 * edge) * falloff * uMix;
        vec3 baseCol = vec3(0.08, 0.34, 0.56);
        vec3 hiCol = vec3(0.56, 0.88, 1.0);
        vec3 col = mix(baseCol, hiCol, clamp(edge * 0.85, 0.0, 1.0));
        gl_FragColor = vec4(col, clamp(alpha, 0.01, 0.24));
      }
    `,
  });

  const floorMat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: { uMix, uCenter },
    vertexShader: `
      varying vec3 wp;
      void main() {
        wp = (modelMatrix * vec4(position, 1.0)).xyz;
        gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 wp;
      uniform float uMix;
      uniform vec3 uCenter;
      void main() {
        if (uMix <= 0.005) discard;
        vec2 rel = wp.xz - uCenter.xz;
        float dist = length(rel);
        float radius = uMix * uMix * 460.0;
        if (dist > radius + 14.0) discard;
        float waveAlpha = 1.0 - smoothstep(radius - 6.0, radius + 12.0, dist);
        float ring = exp(-pow((dist - radius) * 0.25, 2.0)) * (1.0 - smoothstep(0.85, 1.0, uMix));

        vec2 gMaj = abs(fract(wp.xz / 10.0 - 0.5) - 0.5) / max(fwidth(wp.xz / 10.0), vec2(1e-4));
        float majLine = 1.0 - min(min(gMaj.x, gMaj.y), 1.0);
        vec2 gMin = abs(fract(wp.xz / 2.5 - 0.5) - 0.5) / max(fwidth(wp.xz / 2.5), vec2(1e-4));
        float minLine = (1.0 - min(min(gMin.x, gMin.y), 1.0)) * (1.0 - smoothstep(28.0, 95.0, dist));

        float farFade = smoothstep(10.0, 220.0, dist);
        vec3 floorCol = mix(vec3(0.055, 0.245, 0.415), vec3(0.028, 0.135, 0.255), farFade);
        vec3 gridCol = vec3(0.46, 0.80, 0.96);
        vec3 col = mix(floorCol, gridCol, clamp(majLine * 0.36 + minLine * 0.13, 0.0, 0.52));
        col += vec3(0.32, 0.78, 0.98) * ring * 0.55;
        gl_FragColor = vec4(col, clamp(waveAlpha * min(1.0, uMix * 2.2), 0.0, 0.98));
      }
    `,
  });

  const floorMesh = new T.Mesh(
    new T.PlaneGeometry(floorSize, floorSize).rotateX(-Math.PI / 2),
    floorMat,
  );
  floorMesh.position.y = 0.08;
  floorMesh.renderOrder = -8;
  floorMesh.visible = false;
  scene.add(floorMesh);

  let blend = 0;

  function setObjectGhost(root: T.Object3D, enable: boolean) {
    root.traverse((o: any) => {
      if (!o.isMesh || !o.material) return;
      if (enable) {
        if (!o.userData.__origMat) {
          o.userData.__origMat = o.material;
          o.userData.__origCast = o.castShadow;
          o.userData.__origOrder = o.renderOrder;
        }
        if (o.material !== ghostMat) {
          o.material = ghostMat;
          o.castShadow = false;
          o.renderOrder = -4;
        }
      } else if (o.userData.__origMat) {
        o.material = o.userData.__origMat;
        o.castShadow = o.userData.__origCast;
        o.renderOrder = o.userData.__origOrder ?? 0;
      }
    });
  }

  function step(dt: number, targetOn: boolean, center: T.Vector3, timeSec: number) {
    uClock.value = timeSec;
    uCenter.value.copy(center);
    const target = targetOn ? 1 : 0;
    const rate = dt * 2.6;
    if (blend < target) blend = Math.min(target, blend + rate);
    else if (blend > target) blend = Math.max(target, blend - rate);
    const smooth = blend * blend * (3 - 2 * blend);
    uMix.value = smooth;
    floorMesh.visible = smooth > 0.015;
    return smooth;
  }

  return {
    ghostMat,
    floorMesh,
    ghostColor: new T.Color(0x092a47),
    setObjectGhost,
    step,
  };
}
