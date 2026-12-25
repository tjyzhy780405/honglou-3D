// 常驻无头浏览器：载入游戏一次，然后轮询 /tmp/drv/*.mjs 命令文件（export default async (page)=>result），结果写 *.out
import {chromium} from 'playwright';  // 仓库根目录 npm i playwright
import fs from 'fs';
const url=process.argv[2]||'http://localhost:8765/index.html';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--js-flags=--max-old-space-size=4096']});
const W=+(process.env.VW||960),H=+(process.env.VH||540);const p=await b.newPage({viewport:{width:W,height:H},acceptDownloads:true});
await p.addInitScript(([q,rs])=>{try{localStorage.setItem('dgy-q',q);localStorage.setItem('dgy-rs2',rs);}catch(e){}},[process.env.Q||'0',process.env.RS||'1']);globalThis.LOGS=[];
p.on('console',m=>{const t=m.type();if(t==='error'||t==='warning'||/HARK/.test(m.text()))LOGS.push(t+': '+m.text());});p.on('pageerror',e=>LOGS.push('pageerror: '+e.message));
const t0=Date.now();await p.goto(url,{timeout:0});
fs.writeFileSync('/tmp/drv/status','loading');
for(;;){const s=await p.evaluate(()=>!!window.__DGY_OK).catch(()=>false);if(s)break;await new Promise(r=>setTimeout(r,3000));}
fs.writeFileSync('/tmp/drv/status','ready '+((Date.now()-t0)/1000|0)+'s');
const run=async(fp,code)=>{let out;try{const m=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));out=await m.default(p);}catch(e){out='ERR '+e.stack;}
  fs.writeFileSync(fp.replace(/\.mjs$/,'.out'),typeof out==='string'?out:JSON.stringify(out,null,0));};
for(;;){for(const f of fs.readdirSync('/tmp/drv').filter(f=>f.endsWith('.mjs'))){const fp='/tmp/drv/'+f;const code=fs.readFileSync(fp,'utf8');fs.unlinkSync(fp);run(fp,code);}  // 并发：长截图时也能插入探查命令
 if(fs.existsSync('/tmp/drv/quit'))break;await new Promise(r=>setTimeout(r,500));}
await b.close();
