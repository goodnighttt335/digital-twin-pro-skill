#!/usr/bin/env node
// Only run against trusted project code. Node 22.18+ supports erasable TypeScript.
import { readFileSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';

export async function loadSim(path) {
  const src = readFileSync(path, 'utf8');
  console.log('Source:', resolve(path), 'SHA256:', createHash('sha256').update(src).digest('hex'));
  if (!path.endsWith('.html')) return import(pathToFileURL(resolve(path)).href);
  const blocks = [...src.matchAll(/\/\/ twin-sim:begin([\s\S]*?)\/\/ twin-sim:end/g)];
  assert.equal(blocks.length, 1, 'Expected exactly one inline twin-sim block');
  const code = blocks[0][1] + '\nexport { SPEC, evaluateSim };';
  return import('data:text/javascript;base64,' + Buffer.from(code).toString('base64'));
}

export function verify({SPEC, evaluateSim}) {
  const { maxSpeed, minClearance } = SPEC;
  assert([maxSpeed, minClearance].every(x => Number.isFinite(x) && x > 0), 'Invalid speed/clearance');
  const dt = 0.05;
  let previous = new Map(), spawned = 0, finished = 0, samples = 0;
  const seen = new Set();
  const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z);
  for (let i=0; i<1200; i++) {
    const t = i * dt;
    const frame = evaluateSim(t);
    const {workpieces, totalSpawned, finished: done} = frame;
    const check = (ok,msg) => assert(ok, 't=' + t + ': ' + msg);
    check(Array.isArray(workpieces), 'missing workpieces');
    check(Number.isSafeInteger(totalSpawned) && totalSpawned >= spawned &&
          Number.isSafeInteger(done) && done >= finished, 'counter regression');
    check(totalSpawned === done + workpieces.length, 'conservation');
    const active = new Map();
    let added = 0;
    for (const w of workpieces) {
      check(typeof w.id === 'string' && w.id.trim() && !active.has(w.id), 'invalid or duplicate ID');
      check([w.x,w.y,w.z,w.progress].every(Number.isFinite) && w.progress >= 0 && w.progress <= 1, 'invalid pose');
      for (const other of active.values()) check(distance(w,other) >= minClearance - 1e-8, 'clearance');
      const prev = previous.get(w.id);
      if (prev) {
        check(distance(w,prev) <= dt * maxSpeed + 1e-6, 'jump ' + w.id);
        check(w.progress >= prev.progress - 1e-8, 'progress regression');
      } else {
        check(!seen.has(w.id), 'reused ID');
        seen.add(w.id);
        added++;
      }
      active.set(w.id, {...w});
      samples++;
    }
    if (i) check(added === totalSpawned-spawned, 'births do not match counters');
    previous = active;
    spawned = totalSpawned;
    finished = done;
  }
  assert(samples > 0, 'empty simulation');
  console.log('1200 samples, observed IDs:', seen.size, 'finished:', finished);
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.length !== 2 || args[0] !== '--entry' || process.env.VERIFY_MUTATE) {
    console.error('Usage: node scripts/verify_sim_template.mjs --entry <project.html|sim.mjs|sim.ts>  (self-tests: npm test)');
    process.exit(2);
  }
  try {
    verify(await loadSim(args[1]));
    console.log('PASS: sampled discrete flow only. Verify rendering and handoffs independently.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
