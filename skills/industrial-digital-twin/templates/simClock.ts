/**
 * Industrial Digital Twin Pro — 确定性双时钟、工业状态机与真实数据接入契约
 * 零 Three.js 依赖，可直接运行于 Node.js 自动化测试与浏览器渲染主循环。
 */

export type LineState = 'RUNNING' | 'ALARM_SLOW' | 'ESTOP' | 'RAMP_UP';

export interface SimClockSnapshot {
  simTime: number;
  wallTime: number;
  playing: boolean;
  speedMult: number;
  lineState: LineState;
  effectiveRate: number; // 0.0 ~ 1.0（综合急停/降速/爬坡系数）
  pauseReason: string | null;
}

/**
 * 确定性双时钟：
 * - simTime 驱动全部产线逻辑（支持暂停/Seek/倍速/故障降至60%/急停0.6s刹停/2.5s S曲线爬坡）
 * - wallTime 匀速推进（保证急停时报警安灯依然闪烁）
 * - dt 严格夹紧在 [0, 0.1] 秒，彻底杜绝后台切回或首帧负值导致的动画崩塌
 */
export class SimClock {
  public simTime = 0;
  public wallTime = 0;
  public playing = true;
  public speedMult = 1.0;
  private lineState: LineState = 'RUNNING';
  public pauseReason: string | null = null;

  private effectiveRate = 1.0;
  private rampStart = 0;
  private rampElapsed = 0;
  private readonly estopDecelSec = 0.6;
  private readonly rampUpSec = 2.5;

  tick(rawDtSec: number): SimClockSnapshot {
    const dt = Math.max(0, Math.min(0.1, Number.isFinite(rawDtSec) ? rawDtSec : 0));
    this.wallTime += dt;

    // 更新状态机有效速度倍率
    if (this.lineState === 'RUNNING') {
      this.effectiveRate = 1.0;
    } else if (this.lineState === 'ALARM_SLOW') {
      this.effectiveRate = 0.6;
    } else if (this.lineState === 'ESTOP') {
      this.effectiveRate = Math.max(0, this.effectiveRate - dt / this.estopDecelSec);
    } else if (this.lineState === 'RAMP_UP') {
      this.rampElapsed += dt;
      const u = Math.min(1, this.rampElapsed / this.rampUpSec);
      // 平滑 S 曲线爬坡回额定速度
      this.effectiveRate = this.rampStart + (1 - this.rampStart) * u * u * (3 - 2 * u);
      if (u >= 1) {
        this.lineState = 'RUNNING';
        this.effectiveRate = 1.0;
      }
    }

    if (this.playing) {
      this.simTime += dt * this.speedMult * this.effectiveRate;
    }

    return this.snapshot();
  }

  seek(targetSec: number): void {
    this.simTime = Math.max(0, Number.isFinite(targetSec) ? targetSec : 0);
  }

  setPlaying(play: boolean, reason: string | null = null): void {
    this.playing = play;
    this.pauseReason = play ? null : (reason ?? '用户手动暂停');
  }

  triggerAlarmSlow(): void {
    if (this.lineState === 'RUNNING') this.lineState = 'ALARM_SLOW';
  }

  triggerEstop(): void {
    this.lineState = 'ESTOP';
  }

  resetAndRampUp(): void {
    if (this.lineState !== 'ESTOP' && this.lineState !== 'ALARM_SLOW') return;
    if (this.lineState === 'ESTOP' && this.effectiveRate > 1e-9) return;
    this.rampStart = this.effectiveRate;
    this.lineState = 'RAMP_UP';
    this.rampElapsed = 0;
    this.playing = true;
    this.pauseReason = null;
  }

  snapshot(): SimClockSnapshot {
    return {
      simTime: this.simTime,
      wallTime: this.wallTime,
      playing: this.playing,
      speedMult: this.speedMult,
      lineState: this.lineState,
      effectiveRate: this.effectiveRate,
      pauseReason: this.pauseReason,
    };
  }
}

/**
 * 真实工业数据接入统一契约（解耦离线演示与现场 PLC / MES / SCADA）
 */
export interface TelemetryPayload {
  source: 'demo' | 'live';
  timestamp: number;
  oee: number;
  goodCount: number;
  ngCount: number;
  stationStatuses: Record<string, 'RUNNING' | 'TESTING' | 'TRANSFER' | 'FAULT'>;
}

export interface DataSourceAdapter {
  readonly mode: 'demo' | 'live';
  connect(): void;
  disconnect(): void;
  getLatest(): TelemetryPayload | null;
}

/** 默认离线演示适配器（数据 100% 源自纯函数仿真，禁止 Math.random） */
export class MockSimAdapter implements DataSourceAdapter {
  readonly mode = 'demo' as const;
  private latest: TelemetryPayload | null = null;
  connect(): void {}
  disconnect(): void {}
  publish(payload: Omit<TelemetryPayload, 'source'>): void {
    this.latest = { ...payload, source: 'demo' };
  }
  getLatest(): TelemetryPayload | null {
    return this.latest;
  }
}

/** 现场 WebSocket 适配器骨架（接 FastAPI / Node-RED / OPC UA 网关） */
export class LiveWsAdapter implements DataSourceAdapter {
  readonly mode = 'live' as const;
  private ws: WebSocket | null = null;
  private latest: TelemetryPayload | null = null;

  private readonly url: string;
  private readonly maxAgeMs: number;

  // Contract: epoch milliseconds, OEE percent, absolute counters.
  constructor(url: string, maxAgeMs = 5000) {
    if (!Number.isFinite(maxAgeMs) || maxAgeMs <= 0) throw Error('Invalid maxAgeMs');
    this.url = url;
    this.maxAgeMs = maxAgeMs;
  }

  connect(): void {
    if (typeof WebSocket === 'undefined') return;
    this.disconnect();
    const socket = new WebSocket(this.url);
    this.ws = socket;
    socket.onclose = socket.onerror = () => {
      if (this.ws === socket) this.disconnect();
    };
    socket.onmessage = (ev) => {
      if (this.ws !== socket) return;
      let p;
      try { p = JSON.parse(String(ev.data)); } catch { return; }
      if (!p || !Number.isSafeInteger(p.timestamp) || p.timestamp > Date.now() ||
          Date.now() - p.timestamp > this.maxAgeMs ||
          (this.latest && p.timestamp <= this.latest.timestamp) ||
          !Number.isFinite(p.oee) || p.oee < 0 || p.oee > 100 ||
          ![p.goodCount, p.ngCount].every(n => Number.isSafeInteger(n) && n >= 0) ||
          !p.stationStatuses || typeof p.stationStatuses !== 'object' ||
          Array.isArray(p.stationStatuses) ||
          !Object.values(p.stationStatuses).every(s =>
            typeof s === 'string' && ['RUNNING','TESTING','TRANSFER','FAULT'].includes(s))) return;
      this.latest = { ...p, source: 'live' };
    };
  }

  disconnect(): void {
    const socket = this.ws;
    this.ws = null;
    this.latest = null;
    socket?.close();
  }

  getLatest(): TelemetryPayload | null {
    if (!this.latest || Date.now() - this.latest.timestamp > this.maxAgeMs) return null;
    return this.latest;
  }
}
