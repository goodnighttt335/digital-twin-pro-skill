import {readFileSync,mkdirSync,copyFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const [starter,destination]=process.argv.slice(2);
if(!['farm','line','pro'].includes(starter)||!destination){
  console.error('node scripts/init-project.mjs <farm|line|pro> <new-directory>');
  process.exit(2);
}
const target=resolve(destination);
// Refuse all existing destinations. Only copy explicit files, never nearby project assets.
mkdirSync(target);
if (starter === 'pro') {
  const manifest = [
    'index.html','package.json','package-lock.json','tsconfig.json','vite.config.ts',
    'src/main.tsx','src/store.ts','src/viewer.module.css','src/devices/index.ts',
    'src/layouts.ts','src/layouts.css','tests/assets.mjs','src/presets.d.mts','src/engine/finish.ts','src/engine/scale.ts','src/engine/motion.ts','src/engine/device.ts','src/engine/viewer.ts','tests/core.test.ts','tests/browser.mjs'
  ];
  for (const file of manifest) {
    mkdirSync(dirname(join(target,file)),{recursive:true});
    copyFileSync(join(root,'starters/pro',file),join(target,file));
  }
  for (const name of ['surfaces','brushedCladding']) {
    copyFileSync(join(root,'templates',name+'.ts'),join(target,'src/engine',name+'.ts'));
  }
  copyFileSync(join(root,'runtime/presets.mjs'),join(target,'src/presets.mjs'));
  copyFileSync(join(root,'references/13-quality.md'),join(target,'QUALITY.md'));
  copyFileSync(join(root,'templates/simClock.ts'),join(target,'src/clock.ts'));
  copyFileSync(join(root,'references/12-pro.md'),join(target,'README.md'));
  copyFileSync(join(root,'LICENSE'),join(target,'LICENSE'));
  writeFileSync(join(target,'.gitignore'),'node_modules/\ndist/\n.env*\n');
  console.log('Created',target,'Run npm ci && npm run dev');
  process.exit(0);
}
const files=['package-lock.json','scripts/audit_twin.mjs','scripts/route.mjs','domains/index.mjs',
  'scripts/record_virtual_clock.mjs','scripts/verify_sim_template.mjs','templates/simClock.ts'];
const pkg=JSON.parse(readFileSync(join(root,'package.json'),'utf8'));
if(starter==='farm'){
  files.push('runtime/diagram.mjs','runtime/styles.mjs','runtime/presets.mjs','runtime/panel.css','runtime/topology.mjs',
    'examples/farm/index.html','examples/farm/main.mjs','examples/farm/scene.mjs','examples/farm/model.mjs',
    'tests/network.test.mjs','scripts/farm.mjs');
  pkg.scripts={build:pkg.scripts.farm,test:'node --test tests/network.test.mjs'};
}else{
  files.push('scripts/build_offline.mjs','templates/singlefile-starter.html','tests/browser.mjs','tests/core.test.mjs');
  pkg.scripts={build:pkg.scripts.offline,test:'node --test tests/core.test.mjs',browser:'npm run build && node tests/browser.mjs'};
}
for(const name of files){
  mkdirSync(dirname(join(target,name)),{recursive:true});
  copyFileSync(join(root,name),join(target,name));
}
copyFileSync(join(root,'LICENSE'),join(target,'LICENSE'));
writeFileSync(join(target,'package.json'),JSON.stringify(pkg,null,2)+'\n');
writeFileSync(join(target,'.gitignore'),'node_modules/\ndist/\n.twin_frames_tmp-*/\n');
console.log('Created',target,'\nRun npm ci, npm test, npm run build. Output:',starter==='farm'?'dist/farm.html':'dist/twin.html');
