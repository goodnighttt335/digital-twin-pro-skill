import {compileGraph} from '../../runtime/topology.mjs';
const port=(dir,medium,x,y,z)=>({dir,medium,offset:[x,y,z]});
const feed=(medium,x,z=0)=>port('out',medium,x,.58,z);
const inlet=(medium,x,z=0)=>port('in',medium,x,.58,z);
const node=(id,name,type,x,z,ports,info,props={})=>({
  id,name,type,position:[x,0,z],ports,info,system:'farm',state:'ready',source:'demo',...props
});
const line=(id,from,to,medium,...via)=>({id,from,to,medium,via:via.map(([x,z])=>[x,.58,z])});
export const spec={
  nodes:[
    node('W01','清水罐','water',-5,-1.55,{out:feed('water',1.28)},'按配比提供清水，液位随分区用量变化。',{origin:true}),
    node('N01','肥液罐','nutrient',-5,1.65,{out:feed('nutrient',1)},'储存示意肥液。配比只用于演示体积变化。',{origin:true}),
    node('F01','过滤单元','filter',-2.15,-1.55,{in:inlet('water',-.65),out:feed('water',.65)},'清水先经过过滤单元，再送往混配站。'),
    node('M01','混配站','mix',-.45,1.05,{water:inlet('water',0,-.85),dose:inlet('nutrient',-.85),out:feed('solution',.85)},'清水和肥液按体积混合，按各区需求分配。'),
    ...['A','B','C'].map((id,i)=>node(id,id+' 区种植床','bed',4,(i-1)*2.55,
      {in:inlet('solution',-2.12)},'调节本区需求，观察输送量、支路和两座罐的余量。',{sink:true})),
  ],
  links:[
    line('WF','W01.out','F01.in','water'),
    line('FM','F01.out','M01.water','water',[-.45,-1.55]),
    line('NM','N01.out','M01.dose','nutrient',[-2.3,1.65],[-2.3,1.05]),
    line('MD','M01.out','D01.in','solution',[1,1.05]),
  ]
};
spec.nodes.push(node('D01','分配歧管','distribution',1,0,{
  in:inlet('solution',0,.35),A:feed('solution',0,-.35),B:feed('solution',.15),C:feed('solution',.15,.25)
},'三个支路可独立调节，入口流量等于各支路之和。'));
spec.links.push(line('DA','D01.A','A.in','solution',[1,-2.55]),
  line('DB','D01.B','B.in','solution'),line('DC','D01.C','C.in','solution',[1.48,.25],[1.48,2.55]));
export const graph=compileGraph(spec);
export const initial=()=>({water:2400,nutrient:120,delivered:0,seconds:0,demand:{A:32,B:24,C:16}});
export function advance(state,dt) {
  const {water,nutrient,demand}=state;
  const zones=graph.nodes.filter(n=>n.sink).map(n=>n.id);
  const values=zones.map(k=>demand[k]);
  if(![water,nutrient,dt,...values].every(x=>Number.isFinite(x)&&x>=0) || values.some(x=>x>60))
    throw Error('invalid volume, timestep or demand');
  const request=values.reduce((a,b)=>a+b,0);
  const dose=.04;
  const litres=Math.min(request*dt/60,water/(1-dose),nutrient/dose);
  const next={...state,water:Math.max(0,water-litres*(1-dose)),nutrient:Math.max(0,nutrient-litres*dose),
    delivered:state.delivered+litres,seconds:state.seconds+dt};
  const total=next.water>1e-8 && next.nutrient>1e-8?request:0;
  const flows={};
  for(const n of [...graph.order].reverse()) {
    const out=n.sink?(total?demand[n.id]:0):n.outgoing.reduce((sum,e)=>sum+flows[e.id],0);
    for(const e of n.incoming) flows[e.id]=out*(n.type==='mix'?(e.medium==='water'?1-dose:dose):1);
  }
  return {next,flows,total};
}
