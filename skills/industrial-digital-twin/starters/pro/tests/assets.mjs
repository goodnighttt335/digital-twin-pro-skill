import {readdirSync,statSync} from 'node:fs'
import {join} from 'node:path'
import {gzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'

const maxMB = Number(process.env.MAX_ASSET_MB || 16)
const maxJS = Number(process.env.MAX_JS_GZIP_KB || 320)
if (!(maxMB>0 && maxJS>0)) throw Error('Invalid asset budget')
let failed = false
function scan(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
    const path=join(dir,entry.name)
    if(entry.isDirectory()) scan(path)
    if(!entry.isFile()) continue
    const size=statSync(path).size
    const js=/\.m?js$/i.test(path)
    const bytes=js?gzipSync(readFileSync(path)).length:size
    const over=bytes>(js?maxJS*1024:maxMB*1024*1024)
    console.log(over?'OVER':'OK',path,bytes,js?'gzip bytes':'bytes')
    failed ||= over
  }
}
scan('dist')
if(failed) process.exitCode=1
