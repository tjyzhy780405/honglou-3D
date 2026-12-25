// 截图命令生成（手动渲染版）：主循环照常更新（LOD、室内层、灯光），只把它的 renderer.render 挡掉；
// 每张：摆相机 → 等几秒让 LOD 切换 → 自己 render 一次 → toDataURL 存 PNG。
// 用法：node hark/hark_shot2.mjs shots.json > cmd.mjs ；shots：[{out,b,cam,tgt,hour,fov,wait,far,shadow}]
import fs from 'fs';const shots=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
console.log(`export default async p=>{const shots=${JSON.stringify(shots)};const res=[];const fs=await import('fs');
 await p.evaluate(()=>{const D=window.__dgy;const R=D.renderer;if(!R.__harkOrig){R.__harkOrig=R.render.bind(R);R.render=function(s,c){if(window.__harkHold&&!window.__harkMine)return;return R.__harkOrig(s,c);};}window.__harkHold=true;
  if(D.walk.on)D.exitWalk();window.__harkPose=null;if(!window.__harkTick){window.__harkTick=1;const f=()=>{const P=window.__harkPose;if(P){D.camera.position.copy(P.c);D.controls.target.copy(P.t);D.camera.lookAt(P.t);}requestAnimationFrame(f);};f();}});
 const pose=s=>p.evaluate(s=>{const D=window.__dgy;const V=D.THREE.Vector3;let c=new V(...s.cam),t=new V(...s.tgt);if(s.b){const b=D.BLD.find(x=>x.id===s.b);if(!b)return null;b.root.updateMatrixWorld(true);c=b.root.localToWorld(c);t=b.root.localToWorld(t);}
   if(s.hour!=null)D.setHour(s.hour);D.camera.fov=s.fov||55;D.camera.near=0.05;D.camera.far=s.far||400;D.camera.updateProjectionMatrix();window.__harkPose={c,t};D.camera.position.copy(c);D.controls.target.copy(t);D.camera.lookAt(t);
   return [c.toArray().map(v=>+v.toFixed(2)),t.toArray().map(v=>+v.toFixed(2))];},s);
 for(const s of shots){const info=await pose(s);if(!info){res.push([s.out,'no bld']);continue;}await p.waitForTimeout(s.wait||5000);
  const img=await p.evaluate(s=>{const D=window.__dgy,R=D.renderer;const P=window.__harkPose;D.camera.position.copy(P.c);D.camera.lookAt(P.t);D.camera.updateMatrixWorld(true);
   R.shadowMap.enabled=s.shadow!==false;window.__harkMine=true;const t0=performance.now();R.render(D.scene,D.camera);const u=R.domElement.toDataURL('image/png');window.__harkMine=false;return [Math.round(performance.now()-t0),u];},s);
  fs.writeFileSync(s.out,Buffer.from(img[1].split(',')[1],'base64'));res.push([s.out,info,img[0]]);}
 return res;};`);
