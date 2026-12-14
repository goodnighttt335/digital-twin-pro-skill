#!/usr/bin/env node
/**
 * Industrial Digital Twin Pro — 纯函数仿真防穿模与守恒自动验证模板
 * 用法：
 *   node verify_sim_template.mjs                # 正常验证（>= 1000 时刻采样）
 *   VERIFY_MUTATE=1 node verify_sim_template.mjs # 变异测试（故意改坏间距验证能拦截）
 *
 * 将下方的 evaluateSim 替换为你项目中的真实纯逻辑 sim.js/sim.ts 导出函数即可。
 */

const MUTATE = process.env.VERIFY_MUTATE === '1';

// === 示例纯函数仿真（替换为 import { evaluateSim } from '../src/core/sim.js'） ===
const SPEC = {
  taktSec: 2.0,
  pitchM: 1.2,
  beltSpeed: 1.2 / 2.0, // 由节拍和间距推导
  lineLength: 18.0,
  minClearance: 0.9,    // 工件最小中心距（米）
};

function evaluateSim(t) {
  const speed = MUTATE ? SPEC.beltSpeed * 0.5 : SPEC.beltSpeed; // 变异测试故意减半速度导致追尾重叠
  const latestIdx = Math.floor(t / SPEC.taktSec);
  const workpieces = [];
  let finished = 0;

  for (let idx = 0; idx <= latestIdx; idx++) {
    const age = t - idx * SPEC.taktSec;
    const x = age * speed;
    if (x > SPEC.lineLength) {
      finished++;
    } else {
      const progress = Math.min(1, x / SPEC.lineLength);
      workpieces.push({ id: `WP-${idx}`, x, y: 1.0, z: 0, progress });
    }
  }
  return { totalSpawned: latestIdx + 1, finished, workpieces };
}

// === 自动采样断言引擎 ===
const SAMPLES = 1200;
const DT = 0.05;
const MAX_SPEED = SPEC.beltSpeed * 1.15;

let assertions = 0;
let failures = 0;
const prevState = new Map();

function assert(cond, message) {
  assertions++;
  if (!cond) {
    failures++;
    if (failures <= 10) console.error(`  ❌ ${message}`);
  }
}

for (let step = 0; step < SAMPLES; step++) {
  const t = step * DT;
  const frame = evaluateSim(t);

  // 1. 物料计数守恒检查
  assert(
    frame.totalSpawned === frame.finished + frame.workpieces.length,
    `t=${t.toFixed(2)}s 计数不守恒: spawned=${frame.totalSpawned}, finished=${frame.finished}, active=${frame.workpieces.length}`
  );

  // 2. 两两最小间距检查（杜绝重叠穿模）
  for (let i = 0; i < frame.workpieces.length; i++) {
    for (let j = i + 1; j < frame.workpieces.length; j++) {
      const a = frame.workpieces[i];
      const b = frame.workpieces[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
      assert(
        dist >= SPEC.minClearance,
        `t=${t.toFixed(2)}s 工件重叠: ${a.id} 与 ${b.id} 间距 ${dist.toFixed(3)}m < ${SPEC.minClearance}m`
      );
    }
  }

  // 3. 连续性与状态单调性检查（杜绝瞬移跳位与工序倒退）
  for (const wp of frame.workpieces) {
    const prev = prevState.get(wp.id);
    if (prev) {
      const move = Math.hypot(wp.x - prev.x, wp.y - prev.y, wp.z - prev.z);
      assert(
        move <= MAX_SPEED * DT + 1e-6,
        `t=${t.toFixed(2)}s 工件跳位: ${wp.id} 单步移动 ${move.toFixed(3)}m`
      );
      assert(
        wp.progress >= prev.progress - 1e-6,
        `t=${t.toFixed(2)}s 状态倒退: ${wp.id} ${prev.progress.toFixed(3)} -> ${wp.progress.toFixed(3)}`
      );
    }
    prevState.set(wp.id, wp);
  }
}

console.log(`\n=== 纯函数仿真验证结果${MUTATE ? ' (变异测试模式)' : ''} ===`);
console.log(`采样时刻: ${SAMPLES} | 总断言数: ${assertions} | 失败数: ${failures}`);

if (failures > 0) {
  console.log(MUTATE ? '✅ 变异测试成功拦下人为注入的缺陷！' : '❌ 验证失败，请先修复纯函数仿真再进入 3D 渲染。');
  process.exit(MUTATE ? 0 : 1);
}
console.log(MUTATE ? '❌ 变异测试未拦截缺陷，请加强断言规则！' : '✅ 全部仿真断言通过！');
process.exit(MUTATE ? 1 : 0);
