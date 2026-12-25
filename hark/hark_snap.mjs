// 截图：摆相机 → 等游戏跑 N 帧（LOD/懒加载室内） → 在游戏 frame() 里 composer.render 之后那次 gl.flush() 时（同一帧，画布未清）toDataURL → 存盘。
// （按 K 不行：开始菜单 startEl 显示时 game.js 在捕获阶段吞掉所有按键。）
// 用法：node hark/hark_snap.mjs shots.json > /tmp/x.mjs && hark/drv.sh /tmp/x.mjs 900
// shots: [{out, cam:[x,y,z], tgt:[x,y,z], b?:建筑id(坐标为其局部), hour?, fov?, frames?(默认3), wait?(ms)}]
import fs from 'fs';const shots=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
console.log(`export default async p=>{const shots=${JSON.stringify(shots)};const res=[];
 await p.evaluate(()=>{const D=window.__dgy;if(D.walk.on)D.exitWalk();if(!window.__fcI){window.__fcI=1;window.__fc=0;const f=()=>{window.__fc++;const P=window.__harkPose;if(P){D.camera.position.copy(P.c);D.controls.target.copy(P.t);D.camera.lookAt(P.t);}requestAnimationFrame(f);};requestAnimationFrame(f);}
  document.body.classList.add('ui-hide');D.controls.maxPolarAngle=Math.PI-0.02;/* 游戏限制 88°（相机不能低于目标），仰拍时 OrbitControls 会把相机抬上去 → 截图专用放开 */
  const R=D.renderer,gl=R.getContext();if(!gl.__harkF){gl.__harkF=gl.flush.bind(gl);const o=R.render.bind(R);R.render=function(a,b){const r=o(a,b);window.__harkLastScreen=R.getRenderTarget()===null;return r;};
   gl.flush=function(){if(window.__harkWant&&window.__harkLastScreen){window.__harkWant=0;window.__harkCap=R.domElement.toDataURL('image/png');}return gl.__harkF();};}});
 for(const s of shots){const t0=Date.now();
  const info=await p.evaluate(s=>{const D=window.__dgy;const V=D.THREE.Vector3;let c,t;if(s.room){/* 室内：站在门里 0.5 m、眼高 1.55 m，看对面墙 */const it=D.INTER.find(i=>i.root.name===s.room[0]||D.BLD.find(b=>b.id===s.room[0]&&b.root===i.root));if(!it)return null;const r=it.rooms[s.room[1]||0];const east=r[6]==='e',ex=Array.isArray(r[6]);
    const dl=ex?new V(r[6][0],r[4],r[6][1]):new V(east?r[2]:(r[0]+r[2])/2,r[4],east?(r[1]+r[3])/2:r[3]);const cl=new V((r[0]+r[2])/2,r[4],(r[1]+r[3])/2);const dir=cl.clone().sub(dl).setY(0).normalize();
    const far=cl.clone().addScaledVector(dir,Math.abs(dir.x)>0.5?(r[2]-r[0])/2:(r[3]-r[1])/2);c=dl.clone().addScaledVector(dir,s.back??0.5);c.y=r[4]+(s.eye??1.55);t=far.clone();t.y=r[4]+(s.look??1.05);
    if(s.side){const sd=new V(-dir.z,0,dir.x);c.addScaledVector(sd,s.side);}it.root.updateMatrixWorld(true);c=it.root.localToWorld(c);t=it.root.localToWorld(t);}
   else{c=new V(...s.cam);t=new V(...s.tgt);}if(s.b){const b=D.BLD.find(x=>x.id===s.b);if(!b)return null;b.root.updateMatrixWorld(true);c=b.root.localToWorld(c);t=b.root.localToWorld(t);}
   if(s.hour!=null)D.setHour(s.hour);D.camera.fov=s.fov||55;D.camera.updateProjectionMatrix();D.controls.minDistance=0.5;window.__harkPose={c,t};D.camera.position.copy(c);D.controls.target.copy(t);D.camera.lookAt(t);
   return [c.toArray().map(v=>+v.toFixed(2)),t.toArray().map(v=>+v.toFixed(2))];},s);
  if(!info){res.push([s.out,'no bld']);continue;}
  if(s.wait)await p.waitForTimeout(s.wait);
  const f0=await p.evaluate(()=>window.__fc);const need=s.frames||3;
  await p.evaluate(o=>window.__harkSnap=o,{out:s.out,stage:'frames',f0});
  for(;;){const f=await p.evaluate(()=>window.__fc);if(f-f0>=need)break;if(Date.now()-t0>900000)break;await p.waitForTimeout(500);}
  await p.evaluate(()=>{window.__harkSnap.stage='cap';window.__harkCap=null;window.__harkWant=1;});
  let u=null;for(let i=0;i<600&&!u;i++){u=await p.evaluate(()=>window.__harkCap);if(!u)await p.waitForTimeout(500);}
  if(u){(await import('fs')).writeFileSync(s.out,Buffer.from(u.split(',')[1],'base64'));res.push([s.out,info,Math.round((Date.now()-t0)/1000)+'s']);}else res.push([s.out,'ERR no capture']);}
 return res;};`);
