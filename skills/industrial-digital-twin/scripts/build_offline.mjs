import { build } from 'esbuild';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const source = process.argv[2] ?? 'templates/singlefile-starter.html';
const html = readFileSync(source, 'utf8');
const moduleRE = /<script type="module">([\s\S]*?)<\/script>/;
const script = html.match(moduleRE);
if (!script) throw Error('Expected an inline module in starter format');
const result = await build({
  stdin: {contents:script[1], resolveDir:resolve('.')}, bundle:true,
  format:'iife', minify:true, write:false, platform:'browser',
});
const license = readFileSync('node_modules/three/LICENSE', 'utf8');
const out = html.replace(/<script type="importmap">[\s\S]*?<\/script>/,'')
  .replace(moduleRE, () => '<!--\n'+license+'\n-->\n<script>'+result.outputFiles[0].text+'</script>');
mkdirSync('dist',{recursive:true});
writeFileSync('dist/twin.html',out);
console.log('Built dist/twin.html');
