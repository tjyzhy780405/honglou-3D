# 草图：python3 hark/hark_view.py <id> <out.png> [top|front|side] [x0 x1 z0 z1 | 'auto'] [ymax] [scale]
# top: 俯视（x→右，z→下），按高度从低到高画；front: 从 +z 看（x→右，y→上）；ymax 以上的三角形不画（剖掉屋顶看平面）
import sys,json,numpy as np
from PIL import Image,ImageDraw
id_,out=sys.argv[1],sys.argv[2];mode=sys.argv[3] if len(sys.argv)>3 else 'top'
a=np.fromfile(f'/tmp/dump_{id_}.bin',dtype=np.float32).reshape(-1,10);mats=json.load(open(f'/tmp/dump_{id_}.json'))
P=a[:,:9].reshape(-1,3,3);mi=a[:,9].astype(int)
ymax=float(sys.argv[8]) if len(sys.argv)>8 else 1e9
import os
keep=P[:,:,1].mean(1)<ymax
if os.environ.get('CLIP'):
  q=list(map(float,os.environ['CLIP'].split(',')));cc=P.mean(1);keep&=(cc[:,0]>q[0])&(cc[:,0]<q[1])&(cc[:,1]>q[2])&(cc[:,1]<q[3])&(cc[:,2]>q[4])&(cc[:,2]<q[5])
P=P[keep];mi=mi[keep]
if len(sys.argv)>7 and sys.argv[4]!='auto':x0,x1,z0,z1=map(float,sys.argv[4:8])
else:
  x0,x1=P[:,:,0].min(),P[:,:,0].max();z0,z1=P[:,:,2].min(),P[:,:,2].max()
  if mode=='front':z0,z1=P[:,:,1].min(),P[:,:,1].max()
S=float(sys.argv[9]) if len(sys.argv)>9 else 20
W,H=int((x1-x0)*S)+1,int((z1-z0)*S)+1
im=Image.new('RGB',(W,H),(255,255,255));d=ImageDraw.Draw(im)
if mode=='top':order=np.argsort(P[:,:,1].max(1));proj=lambda t:[((v[0]-x0)*S,(v[2]-z0)*S) for v in t]
elif mode=='front':order=np.argsort(P[:,:,2].max(1));proj=lambda t:[((v[0]-x0)*S,(z1-v[1])*S) for v in t]
else:order=np.argsort(-P[:,:,0].min(1));proj=lambda t:[((v[2]-x0)*S,(z1-v[1])*S) for v in t]
for i in order:
  t=P[i];c=mats[mi[i]]['c'];e1=t[1]-t[0];e2=t[2]-t[0];n=np.cross(e1,e2);l=np.linalg.norm(n)+1e-9;n=n/l
  sh=0.55+0.45*abs(n[1] if mode=='top' else n[2] if mode=='front' else n[0])
  col=tuple(int(255*min(1,(max(0,c[k])**(1/2.2))*sh)) for k in range(3))
  d.polygon(proj(t),fill=col)
# 网格线：每 1 m 浅灰，每 5 m 深灰
for gx in range(int(np.floor(x0)),int(np.ceil(x1))+1):
  X=(gx-x0)*S;d.line([(X,0),(X,H)],fill=(200,0,0) if gx==0 else ((120,120,255) if gx%5==0 else (225,225,240)),width=1)
for gz in range(int(np.floor(z0)),int(np.ceil(z1))+1):
  Y=(gz-z0)*S if mode=='top' else (z1-gz)*S;d.line([(0,Y),(W,Y)],fill=(200,0,0) if gz==0 else ((120,120,255) if gz%5==0 else (225,225,240)),width=1)
im.save(out);print(out,W,H,'x',x0,x1,'z/y',z0,z1)
