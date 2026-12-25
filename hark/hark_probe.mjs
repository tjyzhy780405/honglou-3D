// 无头浏览器载入游戏，等待就绪，截总览图
import {chromium} from 'playwright';  // 仓库根目录 npm i playwright
const url=process.argv[2]||'http://localhost:8765/index.html';const out=process.argv[3]||'/tmp/probe.png';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:1280,height:720}});const logs=[];
p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')logs.push(m.type()+': '+m.text());});p.on('pageerror',e=>logs.push('pageerror: '+e.message));
const t0=Date.now();await p.goto(url);
for(let i=0;i<170;i++){const s=await p.evaluate(()=>window.__DGY_STARTUP+'|'+(!!window.__dgy)).catch(()=>'?');if(i%10==0)console.log((Date.now()-t0)/1000|0,'s',s);if(s.startsWith('ready'))break;await p.waitForTimeout(3000);}
await p.screenshot({path:out});console.log('logs:\n'+logs.slice(0,40).join('\n'));await b.close();
