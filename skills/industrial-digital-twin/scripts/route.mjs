import {route} from '../domains/index.mjs';
const plan=route(process.argv.slice(2).join(' '));
console.log(JSON.stringify(plan,null,2));
if(!plan.length) console.warn('未匹配行业，请明确设备关系和验收目标。');
