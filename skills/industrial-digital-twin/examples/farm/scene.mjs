import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {applyStyle} from '../../runtime/styles.mjs';
import {graph} from './model.mjs';

export function createScene(canvas,select){
 const renderer=new T.WebGLRenderer({canvas,antialias:true});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
 renderer.shadowMap.enabled=true;
 renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-10,10,6,-6,.1,120);
 const controls=new OrbitControls(camera,canvas);
 controls.enableDamping=true;controls.enablePan=false;
 controls.minZoom=.65;controls.maxZoom=2.6;controls.maxPolarAngle=1.45;
 const env=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
 scene.environment=env.fromScene(room,.04).texture;
 scene.environmentIntensity=.6;room.dispose();env.dispose();
 const sky=new T.HemisphereLight(0xffffff,0xaab8b6),sun=new T.DirectionalLight();
 sun.position.set(-6,13,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
 Object.assign(sun.shadow.camera,{left:-11,right:11,top:11,bottom:-11});
 sun.shadow.normalBias=.015;scene.add(sky,sun);
 const mat=(color,metalness=.12,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const shell=mat('#fff'),pipe=mat('#097367',.35),steel=mat('#9daeb4',.87,.3),ink=mat('#263842',.56),floor=mat('#abb8b7'),gold=mat('#f6a732'),soil=mat('#49382c'),mint=mat('#2b9584');
 const nodes=[],edges=[],levels=[],greens=[mat('#577d36'),mat('#8faf43'),mat('#3a6834')];
 const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(1,1,1,36),leaf=new T.SphereGeometry(1,7,5);
 let g=scene;
 function mesh(geo,m,x,y,z,w=1,h=1,d=1){
   const a=new T.Mesh(geo,m);a.position.set(x,y,z);a.scale.set(w,h,d);a.castShadow=a.receiveShadow=true;g.add(a);return a;
 }
 const box=(...a)=>mesh(cube,...a);
 const cyl=(m,x,y,z,r,h)=>mesh(drum,m,x,y,z,r,h,r);
 const grid=new T.GridHelper(120,120,0x71968d,0x71968d);
 grid.material.transparent=true;grid.material.opacity=.16;grid.position.y=-.49;scene.add(grid);
 const ground=mesh(new T.PlaneGeometry(120,120),new T.ShadowMaterial({opacity:.19}),0,-.5,0);
 ground.rotation.x=-Math.PI/2;ground.castShadow=false;
 box(ink,0,-.28,0,14,.4,8.6);
 box(floor,0,-.05,0,13.98,.1,8.58);
 for(let i=-6;i<=6;i++)box(steel,i,.002,0,.014,.004,8.5);
 for(let j=-4;j<=4;j++)box(steel,0,.002,j,13.9,.004,.014);
 for(let i=-6;i<=6;i++)box(i%3?steel:gold,i,-.27,4.31,.6,.08,.025);
 const labels=[];
 for(const n of graph.nodes){
   g=new T.Group();nodes.push(g);g.position.fromArray(n.position);g.userData.id=n.id;scene.add(g);
   let height;
   if(n.origin){
     const r=n.type==='water'?1.28:1,h=r*2.45;
     height=h+.45;
     cyl(ink,0,.12,0,r+.12,.24);
     cyl(shell,0,h/2+.19,0,r,h);
     for(const y of [.3,h*.55,h+.12])cyl(steel,0,y,0,r+.025,.07);
     cyl(n.type==='water'?pipe:gold,0,h-.25,0,r+.012,.23);
     cyl(shell,0,h+.21,0,r*.95,.15);
     cyl(steel,0,h+.33,0,r*.37,.13);cyl(ink,0,h+.41,0,r*.29,.08);
     for(let i=0;i<10;i++)cyl(ink,.41*r*Math.cos(i*.628),h+.32,.41*r*Math.sin(i*.628),.036,.08);
     box(ink,0,h*.5+.15,r,.23,h*.78,.09);
     levels.push([n.type,box(n.type==='water'?mint:gold,0,1,r+.05,.13,1,.04),h]);
     for(let i=0;i<=8;i++)box(steel,.14,h*(.11+i*.0975)+.15,r,.08,.022,.03);
     for(const z of [-.2,.2])cyl(steel,-r-.13,h*.53,z,.029,h+.17);
     for(let i=.18;i<h+.12;i+=.27)box(steel,-r-.13,i,0,.055,.043,.42);
   }else if(n.sink){
     height=1.05;
     box(ink,0,.22,0,4.25,.42,2.06);box(shell,0,.46,0,4.28,.28,2.1);
     box(soil,0,.62,0,4.09,.05,1.93);
     for(let j=-1;j<=1;j++){
       box(ink,0,.66,j*.62,4,.045,.052);
       for(let i=0;i<8;i++)for(let l=0;l<6;l++){
         const a=l*1.047+i*2.4+j;
         const v=mesh(leaf,greens[(i+l+j+3)%3],i*.49-1.73+.105*Math.sin(a),.79,j*.62+.105*Math.cos(a),.08,.036,.17);
         v.rotation.order='YXZ';v.rotation.y=a;v.rotation.x=-.38-.24*Math.sin(i+j+l);
       }
     }
   }else if(n.type==='distribution'){
     height=1.25;cyl(ink,0,.42,0,.2,.84);cyl(gold,0,.88,0,.24,.1);
   }else{
     height=2.14;box(ink,0,.11,0,1.84,.22,1.56);
     for(const x of [-.73,.73])for(const z of [-.62,.62])box(steel,x,1,z,.07,1.88,.07);
     if(n.type==='filter'){
       for(const x of [-.48,0,.48]){
         cyl(shell,x,1,0,.21,1.51);
         for(const y of [.4,1.58,1.76])cyl(steel,x,y,0,.234,.09);
         cyl(pipe,x,1.82,0,.11,.13);
       }
       box(pipe,0,.58,0,1.38,.14,.18);
     }else{
       cyl(steel,0,.98,0,.71,1.42);cyl(shell,0,1.07,0,.727,.82);
       cyl(ink,0,1.74,0,.62,.14);cyl(pipe,0,1.99,0,.27,.46);
       for(let i=0;i<12;i++)box(ink,.27*Math.cos(i*.524),1.98,.27*Math.sin(i*.524),.045,.33,.045);
       box(pipe,0,.58,0,1.7,.14,.14);box(pipe,0,.58,-.5,.14,.14,1.02);
     }
     box(shell,0,1.18,.72,.82,.66,.22);
     box(ink,0,1.24,.842,.64,.38,.04);
     for(let i=0;i<3;i++)box(i===1?gold:mint,-.17+i*.17,1.22,.87,.086,.15+i*.04,.012);
   }
   const label=document.createElement('button');
   label.className='tag';label.textContent=n.sink?n.id:n.name;label.onclick=()=>select(n.id);
   label.setAttribute('aria-label',n.name);document.querySelector('#tags').append(label);
   labels.push({label,n,point:g.position.clone().add(new T.Vector3(0,height+.35,0))});
 }
 g=scene;
 // Batch repeated foliage by material, retaining the bed as pick target.
 for(const bed of nodes.filter(x=>graph.byId.get(x.userData.id).sink)) for(const m of greens){
   const parts=bed.children.filter(x=>x.material===m);
   const batch=new T.InstancedMesh(leaf,m,parts.length);
   parts.forEach((v,i)=>{v.updateMatrix();batch.setMatrixAt(i,v.matrix);bed.remove(v)});
   batch.castShadow=batch.receiveShadow=true;bed.add(batch);
 }

 for(const e of graph.links){
   const path=new T.CurvePath();
   const pts=e.path.map(v=>new T.Vector3(...v));
   pts.slice(1).forEach((p,i)=>path.add(new T.LineCurve3(pts[i],p)));
   const tube=mesh(new T.TubeGeometry(path,64,.083,12),pipe,0,0,0);
   for(const p of pts.slice(1,-1))mesh(new T.SphereGeometry(.104,12,8),pipe,...p.toArray());
   for(const t of [.1,.9]){
     const collar=cyl(steel,...path.getPoint(t).toArray(),.128,.08);
     collar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),path.getTangent(t));
   }
   const dots=Array.from({length:Math.ceil(path.getLength()/.62)},()=>mesh(leaf,gold,0,0,0,.106,.106,.106));
   edges.push({e,path,tube,dots});
 }
 const ring=mesh(new T.RingGeometry(.93,1,64),new T.MeshBasicMaterial({color:0xffb229,side:T.DoubleSide}),0,.04,0);
 ring.rotation.x=-Math.PI/2;
 function fit(){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   renderer.setSize(w,h,false);
   const width=Math.max(18.6,12.6*w/h);
   Object.assign(camera,{left:-width/2,right:width/2,top:width*h/w/2,bottom:-width*h/w/2});
   camera.updateProjectionMatrix();
 }
 new ResizeObserver(fit).observe(canvas);
 function home(top=false){
   camera.position.set(...(top?[0,26,.001]:[9,14,21]));
   controls.target.set(0,.84,0);camera.zoom=1;controls.update();fit();
 }
 home();
 const ray=new T.Raycaster();
 let down;
 canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY]});
 canvas.addEventListener('pointerup',e=>{
   if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
   const r=canvas.getBoundingClientRect();
   ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),camera);
   let hit=ray.intersectObjects(nodes,true)[0]?.object;
   while(hit&&!hit.userData.id)hit=hit.parent;
   if(hit)select(hit.userData.id);
 });
 return {home,zoom(f){camera.zoom=T.MathUtils.clamp(camera.zoom*f,.65,2.6);camera.updateProjectionMatrix()},
 style:key=>applyStyle(key,{scene,renderer,sky,sun,shell,pipe,root:document.body}),
 draw({next,flows},id,visible){
   controls.update();
   const n=graph.byId.get(id),selected=graph.trace(id);
   for(const [key,v,h] of levels){
     v.scale.y=h*.78*next[key]/(key==='water'?2400:120);
     v.position.y=h*.11+.15+v.scale.y/2;
   }
   ring.position.set(n.position[0],.035,n.position[2]);
   ring.scale.set(n.sink?2.32:n.origin?1.54:n.type==='distribution'?.42:1.32,n.sink?1.24:n.origin?1.54:n.type==='distribution'?.42:1.32,1);
   for(const {e,path,tube,dots} of edges){
     tube.material=selected.has(e.id)?pipe:ink;
     dots.forEach((dot,i)=>{
       dot.visible=flows[e.id]>0 && selected.has(e.id);
       if(dot.visible) dot.position.copy(path.getPoint((i/dots.length+next.seconds*.18)%1));
     });
   }
   renderer.render(scene,camera);
   const occupied=[];
   for(const {label,n,point} of labels.toSorted((a,b)=>Number(b.n.id===id)-Number(a.n.id===id))){
     const v=point.clone().project(camera);
     const x=(1+v.x)*canvas.clientWidth/2,y=(1-v.y)*canvas.clientHeight/2;
     const w=n.sink?16:canvas.clientWidth<520?33:43;
     label.hidden=!visible || x<w || x>canvas.clientWidth-w || y<22 || y>canvas.clientHeight-30 ||
        occupied.some(([a,b,r])=>Math.abs(a-x)<w+r&&Math.abs(b-y)<32);
     if(label.hidden)continue;
     occupied.push([x,y,w]);label.style.left=x+'px';label.style.top=y+'px';label.dataset.on=n.id===id;
   }
 }};
}
