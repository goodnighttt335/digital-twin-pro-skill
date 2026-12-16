import {build} from 'esbuild';
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
const read=path=>readFileSync(path,'utf8');
const js=await build({entryPoints:['examples/farm/main.mjs'],write:false,bundle:true,minify:true,format:'iife'});
const html=read('examples/farm/index.html')
  .replace('<style></style>',()=>'<style>'+read('runtime/panel.css')+'</style>')
  .replace('<script></script>',()=>'<!--'+read('node_modules/three/LICENSE')+'--><script>'+js.outputFiles[0].text+'</script>');
mkdirSync('dist',{recursive:true});
writeFileSync('dist/farm.html',html);
