import * as T from "three";

/**
 * Style F — Tactical Night-Vision Locator Overlay.
 * Applies a low-saturation cyan NVG filter to the WebGL canvas, projects a 3D target reticle,
 * and places the lock readout centered beneath the top title so it never collides with side HUD wings.
 */
export interface LocatorTarget {
  active: boolean;
  alarm?: boolean;
  worldPos: T.Vector3;
  code: string;
  label: string;
}

export function createNvgLocator(canvas: HTMLCanvasElement, camera: T.PerspectiveCamera) {
  const style = document.createElement("style");
  style.textContent = `
    .dt-nvg-canvas { filter: grayscale(1) brightness(0.9) contrast(1.2) sepia(0.6) hue-rotate(155deg) saturate(2.1); }
    #dt-nvg-locator { position:fixed; inset:0; pointer-events:none; z-index:12; --hot:#54ffe4;
      background: repeating-linear-gradient(0deg,rgba(3,23,48,.16) 0 1px,transparent 1px 4px),
                  radial-gradient(ellipse,rgba(8,73,133,.08),rgba(0,25,54,.46) 69%,rgba(0,9,24,.85)); }
    #dt-nvg-locator.alarm { --hot:#ff4a36; }
    #dt-nvg-locator .reticle { position:absolute; width:7vw; height:7vw; transform:translate(-50%,-50%);
      border:1px solid var(--hot); border-radius:50%;
      background:radial-gradient(circle,#ffffffc9 0 2%,var(--hot) 3%,transparent 16%); }
    #dt-nvg-locator .reticle span { position:absolute; left:50%; bottom:118%; transform:translateX(-50%);
      white-space:nowrap; font:600 0.92vw "Microsoft YaHei",sans-serif; color:#eaf9ff;
      background:rgba(2,14,31,.88); border-left:2px solid var(--hot); padding:0.28vw 0.7vw; }
    #dt-nvg-locator .geo, #dt-nvg-locator .readout { position:absolute; left:50%; transform:translateX(-50%);
      font:700 1.2vw Consolas,monospace; color:var(--hot); letter-spacing:.12em; white-space:nowrap;
      background:rgba(2,14,31,.9); border:1px solid rgba(84,255,228,.45); padding:.26vw .9vw; }
    #dt-nvg-locator .geo { top:11.4%; }
    #dt-nvg-locator .readout { top:15.6%; font-size:.9vw; color:#c0ebff; border-color:rgba(86,200,255,.35); }
  `;
  document.head.append(style);

  const panel = document.createElement("div");
  panel.id = "dt-nvg-locator";
  panel.hidden = true;
  panel.innerHTML = `<div class="reticle"><span></span></div><div class="geo"></div><div class="readout"></div>`;
  document.body.append(panel);

  const reticle = panel.querySelector(".reticle") as HTMLElement;
  const note = panel.querySelector("span") as HTMLElement;
  const geo = panel.querySelector(".geo") as HTMLElement;
  const readout = panel.querySelector(".readout") as HTMLElement;
  const projected = new T.Vector3();

  return function update(target: LocatorTarget) {
    panel.hidden = !target.active;
    canvas.classList.toggle("dt-nvg-canvas", target.active);
    if (!target.active) return;

    panel.classList.toggle("alarm", !!target.alarm);
    const dist = camera.position.distanceTo(target.worldPos);
    note.textContent = target.label;
    geo.textContent = target.code;
    readout.textContent = `X ${target.worldPos.x.toFixed(1)}   Z ${target.worldPos.z.toFixed(1)}  |  ${dist.toFixed(1)} m`;

    projected.copy(target.worldPos).project(camera);
    const visible = projected.z > 0 && projected.z < 1 && Math.abs(projected.x) < 0.96 && Math.abs(projected.y) < 0.9;
    reticle.hidden = !visible;
    if (visible) {
      reticle.style.left = `${((1 + projected.x) * 50).toFixed(2)}%`;
      reticle.style.top = `${((1 - projected.y) * 50).toFixed(2)}%`;
    }
  };
}
