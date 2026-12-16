import * as T from 'three';
// label, background, accent, shell, pipe, key light, ambient intensity, key intensity
export const styles={
 studio:['精工白昼','#e6eeed','#006956','#edf3ed','#087d77','#fff5df',1.65,3.2],
 graphite:['石墨微距','#202835','#ffd78b','#c7cdd6','#ed9835','#ffdbad',1,3.2],
 garden:['自然沙盘','#e8ecdb','#386318','#fffcee','#468431','#fff2c4',1.9,3.5],
 night:['工业夜航','#0b1923','#72efdd','#9aa7b3','#54dcca','#ffd4a0',.6,1.9],
 clay:['建筑素模','#eee9e1','#944a26','#f9f6ee','#bd7953','#fff4df',1.5,3],
 blueprint:['工程蓝图','#102943','#90ddff','#87aac2','#67cbff','#def8ff',1.4,2.1],
 holo:['透明全息','#102e31','#80ffd4','#a3e4d6','#38e9aa','#c1f8ff',1.35,2.7],
 archive:['纪录暖灰','#292725','#ffbd88','#c1b7ac','#cc8351','#ffcba0',1,2.65]
};
export function applyStyle(key,{scene,renderer,sky,sun,shell,pipe,root}){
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
 root.style.setProperty('--accent',accent);
 root.style.setProperty('--bg',bg);
 root.dataset.theme=dark?'dark':'light';
}
