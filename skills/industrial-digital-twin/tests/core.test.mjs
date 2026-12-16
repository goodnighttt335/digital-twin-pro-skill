import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, writeFileSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {SimClock, LiveWsAdapter} from '../templates/simClock.ts';
import {loadSim, verify} from '../scripts/verify_sim_template.mjs';

const entry = 'templates/singlefile-starter.html';
const sim = await loadSim(entry);
const cli = (...args) => spawnSync(process.execPath, args, {encoding:'utf8'});
const dir = mkdtempSync(join(tmpdir(),'twin-tests-'));
test.after(()=>rmSync(dir,{recursive:true, force:true}));

test('missing entry fails, broken HTML cannot pass on a fallback demo',()=>{
  const cmd = 'scripts/verify_sim_template.mjs';
  assert.equal(cli(cmd).status,2);
  const broken = join(dir,'broken.html');
  writeFileSync(broken,readFileSync(entry,'utf8').replace('x: (progress - 0.5) * LINE_LEN','x: 0'));
  assert.match(cli(cmd,'--entry',broken).stderr,/clearance/);
});

test('starter conservation and transfer over 1200 samples',()=>{
  verify(sim);
  assert.equal(sim.evaluateSim(12).finished,0);
  assert.equal(sim.evaluateSim(15).finished,1);
  for(let i=0;i<600;i++) {
    const {workpieces,strokes}=sim.evaluateSim(i/10);
    strokes.forEach((stroke,j)=>{
      if(stroke>1e-9) assert.ok(workpieces.some(w=>Math.abs(w.x-(j-1.5)*5.5)<1e-7));
    });
  }
  assert.deepEqual(sim.evaluateSim(12.45).strokes.map(v=>v>0.5),[true,true,true,true]);
});

test('invalid states fail',()=>{
  for(const [change,reason] of [
    [f=>f.finished++,/conservation/],
    [f=>f.workpieces[0].x=NaN,/pose/],
    [f=>f.workpieces[0].x+=30,/jump/],
    [f=>f.workpieces[1].id=f.workpieces[0].id,/duplicate/],
    [f=>f.workpieces[1].progress=0,/regression/],
  ]) assert.throws(()=>verify({...sim,evaluateSim(t){
    const f=sim.evaluateSim(t);
    if(t===4) change(f);
    return f;
  }}),reason);
});

test('alarm cannot override ESTOP, reset after stop resumes smoothly',()=>{
  const clock=new SimClock();
  clock.triggerEstop();
  clock.resetAndRampUp();
  for(let i=0;i<10;i++) clock.tick(0.1);
  clock.triggerAlarmSlow();
  assert.equal(clock.tick(0.1).effectiveRate,0);
  clock.resetAndRampUp();
  assert.ok(clock.tick(.1).effectiveRate<.01);
  for(let i=0;i<26;i++) clock.tick(.1);
  assert.equal(clock.snapshot().lineState,'RUNNING');
});

test('reject malformed, reordered and stale telemetry, clear on disconnect',t=>{
  let socket;
  const now=t.mock.method(Date,'now',()=>10000);
  t.mock.method(globalThis,'WebSocket',function(){socket={close(){}};return socket});
  const live=new LiveWsAdapter('ws://localhost');
  live.connect();
  const send=(fields)=>socket.onmessage({data:JSON.stringify({timestamp:9999,oee:90,
    goodCount:1,ngCount:0,stationStatuses:{a:'RUNNING'},...fields})});
  send({oee:110});
  assert.equal(live.getLatest(),null);
  send({});
  send({timestamp:9998,goodCount:0});
  assert.equal(live.getLatest().goodCount,1);
  now.mock.mockImplementation(()=>16000);
  assert.equal(live.getLatest(),null);
  send({timestamp:16000});
  live.disconnect();
  assert.equal(live.getLatest(),null);
});

test('audit checks comments, aliases, unrelated Math.max, and real template',()=>{
  const file=join(dir,'fixture.js');
  const cmd='scripts/audit_twin.mjs';
  writeFileSync(file,'// Avoid ACESFilmicToneMapping');
  assert.match(cli(cmd,file).stdout,/ERROR: 0 \| WARN: 0/);
  writeFileSync(file,'requestAnimationFrame(tick);\nconst n=Math.max(0,1);\nconst fake=Math.random();\nconst oee=fake;');
  const result=cli(cmd,file);
  assert.equal(result.status,1);
  assert.match(result.stdout,/NO_RANDOM_KPI/);
  assert.match(result.stdout,/MISSING_DT_CLAMP/);
  assert.equal(cli(cmd,entry).status,0);
});
