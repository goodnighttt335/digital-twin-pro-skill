// Port anchors are offsets in world axes (metres). One physical link per port.
const validPoint = p => Array.isArray(p) && p.length === 3 && p.every(Number.isFinite);
const requireThat = (ok, reason) => { if (!ok) throw new Error(reason); };
const validId = s => typeof s === 'string' && /^[\w-]+$/.test(s);

export function compileGraph(input) {
  const {nodes, links} = structuredClone(input);
  const byId = new Map(), ports = new Map(), used = new Set(), ids = new Set();
  const addId = id => {
    requireThat(validId(id) && !ids.has(id), 'invalid or duplicate id '+id);
    ids.add(id);
  };
  for (const n of nodes) {
    addId(n.id);
    requireThat(validPoint(n.position) && ['type','system','state','source'].every(k =>
      typeof n[k] === 'string' && n[k].trim()), 'incomplete node '+n.id);
    byId.set(n.id,n);
    n.incoming = []; n.outgoing = [];
    for (const [key,p] of Object.entries(n.ports)) {
      requireThat(validId(key) && validPoint(p.offset) && ['in','out'].includes(p.dir)
        && typeof p.medium === 'string' && p.medium.trim(), 'invalid port '+n.id+'.'+key);
      ports.set(n.id+'.'+key,{...p,node:n,point:p.offset.map((x,i)=>x+n.position[i])});
    }
  }
  for (const edge of links) {
    addId(edge.id);
    const a = ports.get(edge.from), b = ports.get(edge.to);
    requireThat(a && b, 'unknown endpoint '+edge.id);
    requireThat(a.dir==='out' && b.dir==='in', 'direction '+edge.id);
    requireThat(a.medium===b.medium && a.medium===edge.medium,'medium '+edge.id);
    requireThat(a.node.system===b.node.system || edge.bridge===true,'system boundary '+edge.id);
    requireThat(!used.has(edge.from) && !used.has(edge.to), 'occupied port '+edge.id);
    used.add(edge.from); used.add(edge.to);
    edge.start=a.node.id; edge.end=b.node.id;
    edge.path=[a.point,...(edge.via??[]),b.point];
    requireThat(edge.path.every((p,i)=>validPoint(p) && (!i || p.some((v,j)=>v!==edge.path[i-1][j]))),'geometry '+edge.id);
    a.node.outgoing.push(edge); b.node.incoming.push(edge);
  }
  for(const [id,p] of ports) requireThat(p.optional || used.has(id),'open port '+id);
  function trace(id, direction='both') {
    requireThat(byId.has(id) && ['both','up','down'].includes(direction),'invalid trace '+id);
    const result=new Set();
    for (const up of [true,false]) {
      if (direction===(up?'down':'up')) continue;
      const queue=[id], visited=new Set(queue);
      for(const key of queue) for(const e of byId.get(key)[up?'incoming':'outgoing']) {
        result.add(e.id);
        const next=up?e.start:e.end;
        if(!visited.has(next)){ visited.add(next); queue.push(next); }
      }
    }
    return result;
  }
  // Removing explicitly declared return lines must yield a DAG.
  const degrees=new Map(nodes.map(n=>[n.id,n.incoming.filter(e=>!e.returnLine).length]));
  const order=nodes.filter(n=>!degrees.get(n.id));
  for(const n of order) for(const e of n.outgoing) if(!e.returnLine) {
    degrees.set(e.end,degrees.get(e.end)-1);
    if(!degrees.get(e.end)) order.push(byId.get(e.end));
  }
  requireThat(order.length===nodes.length,'undeclared cycle');
  const reachable = new Set(nodes.filter(n=>n.origin===true).map(n=>n.id));
  for(const key of reachable) for(const e of byId.get(key).outgoing) reachable.add(e.end);
  requireThat(nodes.length,'empty graph');
  for(const n of nodes) {
    requireThat(n.incoming.length+n.outgoing.length && reachable.has(n.id),'unreachable '+n.id);
    requireThat(n.sink===true || n.outgoing.some(e=>!e.returnLine),'missing sink '+n.id);
  }
  return {nodes,links,byId,trace,order};
}
