import test from 'node:test';
import assert from 'node:assert/strict';
import {compileGraph} from '../runtime/topology.mjs';
import {route} from '../domains/index.mjs';
import {spec,graph,initial,advance} from '../examples/farm/model.mjs';

test('route blends capabilities, respects override',()=>{
  assert.deepEqual(route('变电站培训').map(x=>x.key),['network','training']);
  assert.equal(route('海上钻井平台').length,3);
  assert.equal(route('炼油厂',['mechanical'])[0].key,'mechanical');
  assert.equal(route('unknown').length,0);
});
test('endpoint anchored routing excludes sibling branches',()=>{
  assert.deepEqual([...graph.trace('A')].sort(),['DA','FM','MD','NM','WF']);
  assert.deepEqual(graph.links.at(-1).path.at(-1),[4-2.12,.58,2.55]);
  for(const [change,error] of [
    [g=>g.links[0].from='X.out',/endpoint/],
    [g=>g.links[0].to='N01.out',/direction/],
    [g=>g.links[0].medium='cooling',/medium/],
    [g=>g.links.pop(),/open port/],
    [g=>g.nodes[0].origin=false,/unreachable/],
    [g=>g.links[1].id='W01',/duplicate/],
    [g=>g.links[0].to='M01.water',/occupied/],
    [g=>g.nodes[0].system='other',/boundary/],
  ]){const g=structuredClone(spec);change(g);assert.throws(()=>compileGraph(g),error)}
});
test('cycle requires explicit return line',()=>{
  const g=structuredClone(spec);
  g.nodes[0].ports.in={dir:'in',medium:'water',offset:[0,3,0]};
  g.nodes[2].ports.back={dir:'out',medium:'water',offset:[0,2,0]};
  g.links.push({id:'return',from:'F01.back',to:'W01.in',medium:'water'});
  assert.throws(()=>compileGraph(g),/cycle/);
  g.links.at(-1).returnLine=true;
  assert.ok(compileGraph(g).trace('W01').has('return'));
});
test('volume balance, branch isolation and empty source',()=>{
  let s=initial();
  s.demand.B=0;
  for(let i=0;i<3200;i++){
    const {next,flows,total}=advance(s,1);
    assert.equal(flows.DB,0);
    assert.equal(flows.DA+flows.DC,total);
    assert.ok(Math.abs(next.water+next.nutrient+next.delivered-2520)<1e-7);
    s=next;
  }
  assert.equal(advance(s,1).total,0);
  s.demand.A=-1;
  assert.throws(()=>advance(s,1));
});
