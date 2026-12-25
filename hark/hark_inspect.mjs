// 列出网页模型里的节点名、材质、三角形数、包围盒（glTF 坐标）
import {createRequire} from 'module';
const require=createRequire(new URL('../blender/scripts/web/package.json',import.meta.url));
const {NodeIO}=require('@gltf-transform/core');const {ALL_EXTENSIONS}=require('@gltf-transform/extensions');
const {MeshoptDecoder}=require('meshoptimizer');const fs=require('fs');
await MeshoptDecoder.ready;
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({'meshopt.decoder':MeshoptDecoder});
const doc=await io.readBinary(new Uint8Array(fs.readFileSync(process.argv[2])));
const mul=(m,v)=>[m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12],m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13],m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];
for(const n of doc.getRoot().listNodes()){const me=n.getMesh();if(!me)continue;const W=n.getWorldMatrix();let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],tri=0;const mats=new Set();
 for(const p of me.listPrimitives()){mats.add(p.getMaterial()?.getName());const P=p.getAttribute('POSITION');const e=[];for(let i=0;i<P.getCount();i++){const v=mul(W,P.getElement(i,e));for(let k=0;k<3;k++){lo[k]=Math.min(lo[k],v[k]);hi[k]=Math.max(hi[k],v[k]);}}tri+=(p.getIndices()?.getCount()||P.getCount())/3;}
 console.log(n.getName(),'|',[...mats].join(','),'|',tri,'|',lo.map(x=>x.toFixed(1)).join(','),'→',hi.map(x=>x.toFixed(1)).join(','));}
