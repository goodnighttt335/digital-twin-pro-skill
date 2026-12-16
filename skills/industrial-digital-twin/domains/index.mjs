// Composable capability profiles. Selection is advisory, never a claim of physical fidelity.
export const profiles = {
  discrete: [/灌装|装配线|输送|冲压|产线|conveyor|assembly line/i,'工件编号、工位间距、节拍','核对在制、下线与剔除，逐站检查工件交接'],
  continuous: [/水肥|水处理|炼油|石油|钻井|储罐|fertigation|refiner|offshore|tank/i,'介质、容量、流量和单位','核对收支、余量上下界及断供状态'],
  network: [/水肥|灌溉|管网|变电|炼油|钻井|拓扑|network|fertigation|irrigation|substation|refiner|offshore/i,'端口、连接、系统边界','验证连通性、方向、支路、介质与回路'],
  mechanical: [/拆解|装配|机械|部件|钻井|gear|offshore|explod|mechanic/i,'父子装配、枢轴、行程','检查运动范围和复位矩阵，保留上下文'],
  logistics: [/仓储|机场|港口|物流|agv|warehouse|airport|logistics/i,'路径、载具、队列、占用','同一资源不重复分配，任务可追溯'],
  training: [/培训|教学|考核|变电站|training|substation/i,'学习目标、评分规则、反馈','覆盖错误选择、重试和清空进度'],
  reconstruction: [/复盘|事故|还原现场|incident|reconstruction/i,'时间轴、证据、推测标识','事实逐项溯源，未知保持未知，禁止现场控制'],
};
export function route(text, override) {
  const keys=override ?? Object.keys(profiles).filter(k=>profiles[k][0].test(text));
  return [...new Set(keys)].map(key=>{
    if(!Object.hasOwn(profiles,key)) throw Error('unknown domain '+key);
    const [,inputs,check]=profiles[key];
    return {key,inputs,check};
  });
}
