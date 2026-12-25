import {chromium} from 'playwright';  // 仓库根目录 npm i playwright
import fs from 'fs';
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:640,height:360}});await p.addInitScript(()=>{try{localStorage.setItem('dgy-q','0');localStorage.setItem('dgy-rs2','0.5');}catch(e){}});
await p.goto(process.argv[2],{timeout:0});
for(;;){const ok=await p.evaluate(()=>!!(window.__dgy&&window.__DGY_OK)).catch(()=>false);if(ok)break;await new Promise(r=>setTimeout(r,3000));}
const d=await p.evaluate(()=>{const D=window.__dgy;const o={};for(const k in D.TREES)o[k]=D.TREES[k].map(t=>[+t.x.toFixed(2),+t.z.toFixed(2),+t.y.toFixed(2)]);return o;});
fs.writeFileSync(process.argv[3],JSON.stringify(d));await b.close();console.log('done');
