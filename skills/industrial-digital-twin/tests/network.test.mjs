import test from 'node:test';
import assert from 'node:assert/strict';
import {compileGraph} from '../runtime/topology.mjs';
import {route} from '../domains/index.mjs';
// Minimal fork for topology tests, independent of demo assets.
const node=(id,x,inputs,outputs)=>({
  id,type:'unit',system:'test',state:'ready',source:'mock',position:[x,0,0],
  origin:!inputs.length,sink:!outputs.length,
  ports:Object.fromEntries([...inputs,...outputs].map(key=>[key,{
    dir:inputs.includes(key)?'in':'out',medium:'water',offset:[0,0,0]
  }]))
});
const spec={
  nodes:[node('S',0,[],['out']),node('D',1,['in'],['a','b']),
    node('A',2,['in'],[]),node('B',3,['in'],[])],
  links:[['SD','S.out','D.in'],['DA','D.a','A.in'],['DB','D.b','B.in']]
    .map(([id,from,to])=>({id,from,to,medium:'water'}))
};
const graph=compileGraph(spec);

test('route blends capabilities, respects override',()=>{
  assert.deepEqual(route('变电站培训').map(x=>x.key),['network','training']);
  assert.equal(route('海上钻井平台').length,3);
  assert.equal(route('炼油厂',['mechanical'])[0].key,'mechanical');
  assert.equal(route('unknown').length,0);
});
test('endpoint anchored routing excludes sibling branches',()=>{
  assert.deepEqual([...graph.trace('A')].sort(),['DA','SD']);
  assert.deepEqual(graph.links.at(-1).path.at(-1),[3,0,0]);
  for(const [change,error] of [
    [g=>g.links[0].from='X.out',/endpoint/],
    [g=>g.links[0].to='D.a',/direction/],
    [g=>g.links[0].medium='cooling',/medium/],
    [g=>g.links.pop(),/open port/],
    [g=>g.nodes[0].origin=false,/unreachable/],
    [g=>g.links[1].id='S',/duplicate/],
    [g=>g.links[0].to='A.in',/occupied/],
    [g=>g.nodes[0].system='other',/boundary/],
  ]){const g=structuredClone(spec);change(g);assert.throws(()=>compileGraph(g),error)}
});
test('cycle requires explicit return line',()=>{
  const g=structuredClone(spec);
  g.nodes[0].ports.in={dir:'in',medium:'water',offset:[0,3,0]};
  g.nodes[1].ports.back={dir:'out',medium:'water',offset:[0,2,0]};
  g.links.push({id:'return',from:'D.back',to:'S.in',medium:'water'});
  assert.throws(()=>compileGraph(g),/cycle/);
  g.links.at(-1).returnLine=true;
  assert.ok(compileGraph(g).trace('S').has('return'));
});
