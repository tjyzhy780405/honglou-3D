// 生成给常驻浏览器的截图命令：node hark/hark_shot.mjs shots.json > /tmp/drv/xxx.mjs
// shots.json：[{out, b:建筑id（局部坐标）或省略（世界坐标）, cam:[x,y,z], tgt:[x,y,z], hour, fov, wait}]
import fs from 'fs';const shots=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
console.log(`export default async p=>{const shots=${JSON.stringify(shots)};const res=[];
 await p.addStyleTag({content:'body.harkshot *{visibility:hidden!important} body.harkshot canvas{visibility:visible!important}'});
 for(const s of shots){const info=await p.evaluate(s=>{const D=window.__dgy;document.body.classList.add('harkshot');if(D.walk.on)D.exitWalk();
   const V=D.THREE.Vector3;let c=new V(...s.cam),t=new V(...s.tgt);if(s.b){const b=D.BLD.find(x=>x.id===s.b);if(!b)return 'no bld '+s.b;b.root.updateMatrixWorld(true);c=b.root.localToWorld(c);t=b.root.localToWorld(t);}
   if(s.hour!=null)D.setHour(s.hour);D.controls.enabled=true;D.camera.position.copy(c);D.controls.target.copy(t);D.camera.near=0.05;D.camera.fov=s.fov||55;D.camera.updateProjectionMatrix();D.controls.update();
   return [c.toArray().map(v=>+v.toFixed(2)),t.toArray().map(v=>+v.toFixed(2))];},s);
  await p.waitForTimeout(s.wait||6000);
  await p.evaluate(s=>{const D=window.__dgy,V=D.THREE.Vector3;let c=new V(...s.cam),t=new V(...s.tgt);if(s.b){const b=D.BLD.find(x=>x.id===s.b);c=b.root.localToWorld(c);t=b.root.localToWorld(t);}D.camera.position.copy(c);D.controls.target.copy(t);D.controls.update();},s);
  await p.waitForTimeout(1500);await p.screenshot({path:s.out});res.push([s.out,info]);}
 await p.evaluate(()=>document.body.classList.remove('harkshot'));return res;};`);
