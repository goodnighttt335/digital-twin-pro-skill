import {createDiagram} from '../../runtime/diagram.mjs';
import {styles,faces,applyUI} from '../../runtime/styles.mjs';
import {graph,initial,advance} from './model.mjs';
import {createScene} from './scene.mjs';
const $=id=>document.getElementById(id);
const icon=(id,path)=>$(id).innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>';
icon('toggle','M3 4H21V20H3Z M14 4V20');
icon('labels','M3 3H13L22 12L12 22L3 13Z M8 8h1');
icon('resetView','M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15 M10 12h4 M12 10v4');
icon('reset','M3 4V10H9 M3 10A9 9 0 1 1 5 18');
let state=initial(),playing=true,speed=1,id='M01',labels=true;
const view=createScene(document.querySelector('canvas'),select);
const diagram=createDiagram($('diagram'),graph,select);
for(const [key,[name]] of Object.entries(styles)) $('style').add(new Option(name,key));
$('style').onchange=()=>view.style($('style').value);
$('style').onchange();
faces.forEach(([name],i)=>$('ui').add(new Option('U'+(i+1)+' '+name,i)))
$('ui').onchange=()=>applyUI(+$('ui').value)
$('ui').onchange()
for(const n of graph.nodes) $('device').add(new Option(n.name,n.id));
$('device').onchange=()=>select($('device').value);
const zones=Object.keys(state.demand);
zones.forEach((key,i)=>{
 const color=['#13937c','#3c86c2','#d28a2b'][i];
 $('bars').insertAdjacentHTML('beforeend','<i id="bar'+key+'" style="background:'+color+'"></i>');
 $('zones').insertAdjacentHTML('beforeend','<div class="zone" style="--zone:'+color+'"><button id="zone'+key+'">'+key+' 区</button><input id="d'+key+'" type="range" min="0" max="60" aria-label="'+key+' 区需求"><output id="v'+key+'"></output></div>');
 $('zone'+key).onclick=()=>select(key);
 $('d'+key).oninput=e=>{state.demand[key]=+e.target.value;select(key)};
});
function select(key){
 id=key;
 const n=graph.byId.get(key);
 $('device').value=key;$('code').textContent=key;$('info').textContent=n.info;
 $('paths').replaceChildren();
 for(const e of [...n.incoming,...n.outgoing]){
   const target=e.start===id?e.end:e.start;
   const b=document.createElement('button');
   b.textContent=(e.start===id?'流向　':'来自　')+graph.byId.get(target).name;
   const val=document.createElement('span');val.id='path'+e.id;b.append(val);
   b.onclick=()=>select(target);$('paths').append(b);
 }
 for(const k of zones)$('zone'+k).setAttribute('aria-pressed',id===k);
 update(advance(state,0));
}
function update({total,flows}){
 $('status').textContent=!playing?'已暂停':total?'供液中　/　模拟数据':'已停流　/　检查需求和余量';
 diagram(id,flows,playing);
 $('flow').textContent=total;
 for(const key of ['water','nutrient'])$(key).textContent=state[key].toFixed(1)+' L';
 for(const k of zones){
   $('d'+k).style.setProperty('--pct',state.demand[k]/.6+'%');
   $('bar'+k).style.flex=total?state.demand[k]:0;
   $('v'+k).textContent=state.demand[k];
 }
 for(const [k,v] of Object.entries(flows))if($('path'+k)) $('path'+k).textContent=v.toFixed(2)+' L/min';
 document.querySelector('time').textContent=[Math.floor(state.seconds/60),Math.floor(state.seconds%60)].map(x=>String(x).padStart(2,'0')).join(':');
}
function setPlaying(on){
 playing=on;icon('play',on?'M8 5V19 M16 5V19':'M6 4L19 12L6 20Z');
 $('play').setAttribute('aria-label',on?'暂停':'播放');
}
$('play').onclick=()=>setPlaying(!playing);
$('rate').onclick=()=>{speed=({1:5,5:30,30:1})[speed];$('rate').textContent=speed+'×'};
$('labels').onclick=()=>{$('labels').setAttribute('aria-pressed',labels=!labels)};
$('toggle').onclick=()=>document.body.classList.toggle('fold');
$('plus').onclick=()=>view.zoom(1.2);$('minus').onclick=()=>view.zoom(1/1.2);
function setMap(on){
 document.body.classList.toggle('diagram',on);
 $('workspace').hidden=on;$('diagram').hidden=!on;
 $('map').setAttribute('aria-pressed',on);
}
$('map').onclick=()=>{
 setMap(true);
 for(const k of ['home','top'])$(k).setAttribute('aria-pressed',false);
};
function home(top){
 setMap(false);
 view.home(top);$('home').setAttribute('aria-pressed',!top);$('top').setAttribute('aria-pressed',top);
}
$('top').onclick=()=>home(true);
$('home').onclick=$('resetView').onclick=()=>home(false);
$('reset').onclick=()=>{
 state=initial();speed=1;$('rate').textContent='1×';
 for(const k of zones)$('d'+k).value=state.demand[k];
 select('M01');setPlaying(true);
};
$('reset').onclick();
let last=performance.now(),lastUI=0;
function draw(now){
 const rawDt=(now-last)/1000;
 const dt=Math.min(0.1,Math.max(0,rawDt));last=now;
 const frame=advance(state,playing?dt*speed:0);state=frame.next;
 if($('diagram').hidden)view.draw(frame,id,labels);
 if(now-lastUI>100){update(frame);lastUI=now}
 requestAnimationFrame(draw);
}
window.__twin={debug:()=>structuredClone({state,id,playing,flows:advance(state,0).flows,edges:[...graph.trace(id)]})};
requestAnimationFrame(draw);
