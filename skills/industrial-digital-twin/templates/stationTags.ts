/**
 * Industrial Digital Twin Pro — 磨砂圆角胶囊悬浮牌与屏幕空间双列避让引擎
 * 特性：
 * 1. 纯 DOM + SVG 折线引线直操，完全绕过 React 重渲染，拖拽 3D 零掉帧；
 * 2. 屏幕空间碰撞检测：当沿产线轴向低角观察锚点扎堆时，自动切为奇偶双列对称排布；
 * 3. 作用域净化：进入单机/跟随/爆炸模式时强制隐藏无关悬浮牌，绝不漂浮在空地上。
 */
import * as THREE from 'three';

export type StationTagStatus = 'RUNNING' | 'TESTING' | 'TRANSFER' | 'FAULT';

export interface StationTagSpec {
  id: string;
  code: string;
  title: string;
  anchor: THREE.Vector3;
}

export interface StationTagState {
  status: StationTagStatus;
  partId: string;
  progress: number; // 0 ~ 1
}

const STATUS_COLOR: Record<StationTagStatus, string> = {
  RUNNING: '#1f9d55',
  TESTING: '#1c7ed6',
  TRANSFER: '#e67700',
  FAULT: '#e03131',
};

export class StationTagOverlay {
  private readonly root: HTMLDivElement;
  private readonly svg: SVGSVGElement;
  private readonly cards = new Map<string, HTMLDivElement>();
  private readonly lines = new Map<string, SVGPolylineElement>();
  private readonly dots = new Map<string, SVGCircleElement>();
  private readonly proj = new THREE.Vector3();
  private visible = true;

  constructor(container: HTMLElement, private readonly specs: StationTagSpec[]) {
    this.root = document.createElement('div');
    this.root.style.cssText =
      'position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:12;user-select:none;';

    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('style', 'position:absolute;inset:0;width:100%;height:100%;');
    this.root.appendChild(this.svg);

    for (const s of specs) {
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
      line.setAttribute('fill', 'none');
      line.setAttribute('stroke', 'rgba(37,44,51,0.55)');
      line.setAttribute('stroke-width', '1.4');
      this.svg.appendChild(line);
      this.lines.set(s.id, line);

      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('r', '3.5');
      this.svg.appendChild(dot);
      this.dots.set(s.id, dot);

      const card = document.createElement('div');
      card.style.cssText = [
        'position:absolute;left:0;top:0;min-width:132px;padding:6px 10px;border-radius:10px;',
        'background:rgba(255,255,255,0.88);backdrop-filter:blur(8px);',
        'border:1px solid rgba(37,44,51,0.16);box-shadow:0 4px 14px rgba(15,23,42,0.12);',
        'font:600 12px/1.35 system-ui,sans-serif;color:#1e293b;will-change:transform;',
      ].join('');
      card.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <span>${s.code} · ${s.title}</span>
          <span data-badge style="font-size:10px;padding:1px 6px;border-radius:999px;color:#fff;background:#1f9d55;">RUN</span>
        </div>
        <div data-part style="font:500 11px/1.3 monospace;color:#475569;margin-top:2px;">--</div>
        <div style="height:3px;background:#e2e8f0;border-radius:2px;margin-top:4px;overflow:hidden;">
          <div data-bar style="height:100%;width:0%;background:#f4c524;"></div>
        </div>`;
      this.root.appendChild(card);
      this.cards.set(s.id, card);
    }

    container.appendChild(this.root);
  }

  /** 作用域净化：仅在整线总览显示，单机/跟随/爆炸自动隐藏 */
  setOverviewVisible(isOverview: boolean): void {
    this.visible = isOverview;
    this.root.style.display = isOverview ? 'block' : 'none';
  }

  update(
    camera: THREE.Camera,
    width: number,
    height: number,
    states: Record<string, StationTagState>
  ): void {
    if (!this.visible) return;

    const projected = this.specs.map((s, idx) => {
      this.proj.copy(s.anchor).project(camera);
      const inView = this.proj.z >= -1 && this.proj.z <= 1;
      const ax = (this.proj.x * 0.5 + 0.5) * width;
      const ay = (-this.proj.y * 0.5 + 0.5) * height;
      return { spec: s, idx, ax, ay, inView };
    });

    // 判断是否轴向密集（相邻锚点平均 X 间距 < 145px 则启用双列避让）
    const xs = projected.filter((p) => p.inView).map((p) => p.ax);
    const spanX = xs.length > 1 ? Math.max(...xs) - Math.min(...xs) : 9999;
    const denseMode = xs.length >= 3 && spanX / xs.length < 145;

    projected.forEach((p, order) => {
      const card = this.cards.get(p.spec.id)!;
      const line = this.lines.get(p.spec.id)!;
      const dot = this.dots.get(p.spec.id)!;
      const st = states[p.spec.id];

      if (!p.inView || !st) {
        card.style.display = 'none';
        line.style.display = 'none';
        dot.style.display = 'none';
        return;
      }

      card.style.display = 'block';
      line.style.display = 'block';
      dot.style.display = 'block';

      const color = STATUS_COLOR[st.status];
      const badge = card.querySelector('[data-badge]') as HTMLSpanElement;
      const partEl = card.querySelector('[data-part]') as HTMLDivElement;
      const barEl = card.querySelector('[data-bar]') as HTMLDivElement;
      badge.textContent = st.status;
      badge.style.background = color;
      partEl.textContent = st.partId;
      barEl.style.width = `${Math.round(Math.max(0, Math.min(1, st.progress)) * 100)}%`;

      // 计算卡片目标左上角坐标
      let cx: number;
      let cy: number;
      if (denseMode) {
        const isLeft = order % 2 === 0;
        const row = Math.floor(order / 2);
        cx = isLeft ? 18 : Math.max(18, width - 178);
        cy = Math.min(height - 96, 76 + row * 72);
      } else {
        cx = Math.max(16, Math.min(width - 172, p.ax - 72));
        cy = Math.max(64, Math.min(height - 96, p.ay - 74));
      }

      card.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;

      // 绘制折线引线与锚点圆点
      const attachX = denseMode ? (order % 2 === 0 ? cx + 148 : cx) : cx + 72;
      const attachY = denseMode ? cy + 24 : cy + 54;
      const elbowX = denseMode ? (attachX + p.ax) * 0.5 : p.ax;
      line.setAttribute(
        'points',
        `${p.ax.toFixed(1)},${p.ay.toFixed(1)} ${elbowX.toFixed(1)},${attachY.toFixed(1)} ${attachX.toFixed(1)},${attachY.toFixed(1)}`
      );
      dot.setAttribute('cx', p.ax.toFixed(1));
      dot.setAttribute('cy', p.ay.toFixed(1));
      dot.setAttribute('fill', color);
    });
  }

  dispose(): void {
    this.root.remove();
  }
}
