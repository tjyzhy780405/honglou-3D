// 截图命令生成（整帧版）：平时挡住主循环的渲染（省 CPU），摆好相机等 LOD 切换后，放行 N 帧，
// 抓最后一帧里画到屏幕的那次 render 之后的画面（toDataURL）。用法：node hark/hark_shot3.mjs shots.json > cmd.mjs
import fs from 'fs';const shots=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
console.log(`export default async p=>{const shots=${JSON.stringify(shots)};const res=[];const fs=await import('fs');
 await p.evaluate(()=>{const D=window.__dgy;const R=D.renderer;
  if(!R.__harkOrig){R.__harkOrig=R.render.bind(R);R.render=function(s,c){if(window.__harkHold&&!(window.__harkAllow>0))return;const o=R.__harkOrig(s,c);if(window.__harkAllow===1&&R.getRenderTarget()===null)window.__harkCap=R.domElement.toDataURL('image/png');return o;};}
  window.__harkHold=true;window.__harkAllow=0;if(D.walk.on)D.exitWalk();
  if(!window.__harkTick){window.__harkTick=1;const f=()=>{const P=window.__harkPose;if(P){D.camera.position.copy(P.c);D.controls.target.copy(P.t);D.camera.lookAt(P.t);}if(window.__harkAllow>0)window.__harkAllow--;requestAnimationFrame(f);};requestAnimationFrame(f);}});
 for(const s of shots){const info=await p.evaluate(s=>{const D=window.__dgy;const V=D.THREE.Vector3;let c=new V(...s.cam),t=new V(...s.tgt);if(s.b){const b=D.BLD.find(x=>x.id===s.b);if(!b)return null;b.root.updateMatrixWorld(true);c=b.root.localToWorld(c);t=b.root.localToWorld(t);}
   if(s.hour!=null)D.setHour(s.hour);D.camera.fov=s.fov||55;D.camera.near=0.05;D.camera.updateProjectionMatrix();window.__harkPose={c,t};D.camera.position.copy(c);D.controls.target.copy(t);D.camera.lookAt(t);
   return [c.toArray().map(v=>+v.toFixed(2)),t.toArray().map(v=>+v.toFixed(2))];},s);
  if(!info){res.push([s.out,'no bld']);continue;}await p.waitForTimeout(s.wait||4000);
  const t0=Date.now();await p.evaluate(n=>{window.__harkCap=null;window.__harkAllow=n;},s.frames||2);
  for(;;){const done=await p.evaluate(()=>window.__harkAllow<=0&&!!window.__harkCap);if(done)break;if(Date.now()-t0>600000)break;await p.waitForTimeout(1000);}
  const u=await p.evaluate(()=>window.__harkCap);if(u)fs.writeFileSync(s.out,Buffer.from(u.split(',')[1],'base64'));res.push([s.out,info,Math.round((Date.now()-t0)/1000)+'s']);}
 return res;};`);
