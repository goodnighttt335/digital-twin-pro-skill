// Layered DAG layout for small systems. Return lines use the outside gutter.
export function createDiagram(root,graph,select){
 const ranks=new Map(), layers=[],cells=new Map(),paths=new Map();
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 root.append(svg);
 for(const n of graph.order){
   const rank=Math.max(0,...n.incoming.filter(e=>!e.returnLine).map(e=>1+ranks.get(e.start)));
   ranks.set(n.id,rank);(layers[rank]??=[]).push(n);
   const b=document.createElement('button');
   const caption=document.createElement('small'),name=document.createElement('b'),value=document.createElement('span');
   caption.textContent=n.id;name.textContent=n.name;
   b.append(caption,name,value);b.onclick=()=>select(n.id);root.append(b);
   cells.set(n.id,{b,value});
 }
 function layout(){
   const vertical=root.clientWidth<740;
   const length=vertical?root.clientHeight:root.clientWidth;
   const step=length/layers.length;
   root.dataset.vertical=vertical;
   const axis=vertical?'top':'left',cross=vertical?'left':'top';
   layers.forEach((row,i)=>row.forEach((n,j)=>{
     const {b}=cells.get(n.id);
     b.style[axis]=(i+.5)*step+'px';
     // Keep a single-input device on its source lane so bypass lines stay visible.
     const parent=n.incoming.length===1 && cells.get(n.incoming[0].start);
     b.style[cross]=row.length===1 && parent && !n.incoming[0].returnLine
       ? parent.b.style[cross] : 100*(j+.5)/row.length+'%';
   }));
   svg.innerHTML='<defs><marker id="flow-head" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" refX="9" refY="5" orient="auto"><polygon points="0,0 10,5 0,10" fill="var(--accent)"/></marker></defs>';
   const rect=root.getBoundingClientRect();
   for(const e of graph.links){
     const a=cells.get(e.start).b.getBoundingClientRect(),b=cells.get(e.end).b.getBoundingClientRect();
     const x=a.left-rect.left+a.width*(vertical?.5:1),y=a.top-rect.top+a.height*(vertical?1:.5);
     const X=b.left-rect.left+b.width*(vertical?.5:0),Y=b.top-rect.top+b.height*(vertical?0:.5);
     const p=document.createElementNS(svg.namespaceURI,'path');
     const m=e.returnLine?6:(x+X)/2,h=e.returnLine?6:(y+Y)/2;
     p.setAttribute('d','M'+x+' '+y+(e.returnLine?' H6 V'+Y+' H'+X:vertical?' C'+x+' '+h+' '+X+' '+h+' '+X+' '+Y:' C'+m+' '+y+' '+m+' '+Y+' '+X+' '+Y));
     p.setAttribute('marker-end','url(#flow-head)');paths.set(e.id,p);svg.append(p);
   }
 }
 new ResizeObserver(layout).observe(root);
 return function update(id,flows,playing){
   const focus=graph.trace(id);
   root.dataset.playing=playing;
   for(const [key,p] of paths){
     p.classList.toggle('focus',focus.has(key));p.classList.toggle('moving',flows[key]>0);
   }
   for(const n of graph.nodes){
     const {b,value}=cells.get(n.id);
     b.setAttribute('aria-pressed',id===n.id);
     const links=n.sink?n.incoming:n.outgoing;
     value.textContent=Number(links.reduce((sum,e)=>sum+flows[e.id],0).toFixed(2))+' L/min';
   }
 };
}
