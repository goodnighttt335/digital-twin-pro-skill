import * as T from 'three';
// label, background, accent, shell, pipe, key light, ambient intensity, key intensity
export const styles={
 studio:['精工白昼','#e6eeed','#006956','#b1c0c8','#087d77','#fff5df',1.65,2.35],
 graphite:['石墨微距','#202835','#ffd78b','#798696','#ed9835','#ffdbad',1,3.2],
 garden:['自然沙盘','#e8ecdb','#386318','#fffcee','#468431','#fff2c4',1.9,3.5],
 night:['工业夜航','#0b1923','#72efdd','#9aa7b3','#54dcca','#ffd4a0',.6,1.9],
 clay:['建筑素模','#eee9e1','#944a26','#f9f6ee','#bd7953','#fff4df',1.5,3],
 blueprint:['工程蓝图','#102943','#90ddff','#87aac2','#67cbff','#def8ff',1.4,2.1],
 holo:['透明全息','#102e31','#80ffd4','#a3e4d6','#38e9aa','#c1f8ff',1.35,2.7],
 archive:['纪录暖灰','#292725','#ffbd88','#bb8568','#cc8351','#ffcba0',1,2.65]
};
export function applyModel(key,{scene,renderer,sky,sun,shell,pipe}){
 const [,bg,accent,color,flow,light,ambient,power]=styles[key];
 const dark=new T.Color(bg).getHSL({}).l<.5;
 scene.background=new T.Color(bg);
 renderer.toneMapping=T.NeutralToneMapping;
 sky.intensity=ambient;sky.color.set(dark?'#b8dafa':'#ffffff');
 sun.color.set(light);sun.intensity=power;
 shell.color.set(color);pipe.color.set(flow);
 shell.wireframe=key==='blueprint';
 shell.transparent=key==='holo';shell.opacity=shell.transparent?.48:1;
 shell.depthWrite=!shell.transparent;shell.needsUpdate=true;
 pipe.emissive.set(flow).multiplyScalar(dark?.4:.04);

 const spec=models.find(row=>row[0]===key)
 shell.metalness=spec[5];shell.roughness=spec[6];
 pipe.metalness=.43;pipe.roughness=.31
}
export const applyStyle=applyModel
export const faces=[
['深海双翼','Ocean telemetry','#081e31','#61f1de','#edf9ff','#a5c4d5','半透明双翼 · 细线趋势','Glass rails · line plots',8],
['曜石仪表','Obsidian gauges','#17191e','#ffbd63','#fff9ed','#cdc6b9','圆弧仪表 · 琥珀刻度','Arc gauges · amber ticks',18],
['白瓷精控','Porcelain lab','#f7fafc','#0064ae','#122337','#536779','白底窄栏 · 蓝色游标','Thin white cards · blue cursor',12],
['极光战术','Aurora HUD','#0b1235','#8adaff','#ecf6ff','#adbfe9','折角瞄框 · 冰蓝扫描','Cut corners · ice scanner',0],
['松墨调度','Jade dispatch','#092924','#9deb92','#e7fff3','#a2cbbd','紧凑表格 · 荧绿色阶','Dense tables · lime scales',3],
['钛银图纸','Titanium plan','#eeeae1','#903915','#2c2724','#655a53','细线分格 · 工程编号','Ruled grid · indexed labels',0]]
export const models=[
['studio','拉丝不锈钢','Brushed steel','暖白天光 · 银灰护皮 · 青漆管','White skylight · satin steel · teal enamel',.82,.32],
['graphite','枪灰机加工','Gunmetal','暖边光 · 喷砂铝 · 橙色涂装','Warm rim · blasted alloy · orange enamel',.77,.43],
['garden','象牙微缩','Ivory miniature','漫射日光 · 奶白烤漆 · 草绿管','Diffuse noon · ivory lacquer · grass green',.12,.49],
['night','夜航锌钢','Dock at night','冷环境 · 深锌钢 · 发光管线','Cool fill · galvanized steel · luminous pipes',.7,.29],
['clay','砂岩素模','Sandstone clay','柔光 · 石膏漫反射 · 陶土流线','Softbox · plaster · terracotta runs',.02,.88],
['blueprint','工程线框','Blueprint','蓝底 · 壳体线框 · 实体管路','Blue ground · wire shells · solid lines',.15,.55],
['holo','翡翠透视','Jade cutaway','青玻璃壳 · 内部结构 · 透明叠层','Tinted shells · visible internals · alpha layers',.25,.17],
['archive','铜褐纪实','Aged copper','暖灰侧光 · 氧化铜 · 暗铜管','Warm grey fill · patina · dark copper',.73,.46]]
models.forEach(([key,name])=>styles[key][0]=name)
export function applyUI(id,root=document.body){
 const [,,panel,accent,fg,sub,,,radius]=faces[id]
 root.dataset.ui='U'+(id+1)
 root.dataset.theme=id===2||id===5?'light':'dark'
 for(const [name,value] of Object.entries({panel,accent,fg,sub,bg:panel,wash:'color-mix(in srgb,var(--accent) 9%,var(--panel))',line:'color-mix(in srgb,var(--sub) 28%,var(--panel))',radius:radius+'px'}))
 root.style.setProperty('--'+name,value)
}
