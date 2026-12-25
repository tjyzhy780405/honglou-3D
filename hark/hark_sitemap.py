# 园子平面草图：地形高度、水面、已有碰撞（建筑、墙）、园路、树；用来挑新建筑的空地
import json,numpy as np,sys
from PIL import Image,ImageDraw
q2=json.load(open('/tmp/q2.json'));q3=json.load(open('/tmp/q3.json'));q1=json.load(open('/tmp/q1.json'))
NX,NZ=305,375;H=np.array(q2['H']).reshape(NZ,NX);B=np.array(q2['B']).reshape(NZ,NX);P=np.array(q3['P']).reshape(NZ,NX)
S=3;im=Image.new('RGB',(NX*S,NZ*S));px=im.load()
for iz in range(NZ):
  for ix in range(NX):
    h=H[iz,ix]
    if h<0.25:c=(90,140,200)
    else:
      g=max(0,min(1,(h-0.5)/14));c=(int(200-90*g),int(210-60*g),int(170-90*g))
      gx=H[iz,min(ix+1,NX-1)]-H[iz,max(ix-1,0)];gz=H[min(iz+1,NZ-1),ix]-H[max(iz-1,0),ix]
      if abs(gx)+abs(gz)>0.6:c=tuple(int(v*0.8) for v in c)
    if P[iz,ix]:c=(160,120,80)
    if B[iz,ix]:c=(200,40,40)
    for a in range(S):
      for b in range(S):px[ix*S+a,iz*S+b]=c
d=ImageDraw.Draw(im)
W=lambda x,z:((x+152)*S,(z+182)*S)
for t in q3['pts']:
  x,y=W(*t);d.ellipse([x-2,y-2,x+2,y+2],fill=(20,100,30))
for x in range(-150,151,10):d.line([W(x,-182),W(x,192)],fill=(255,255,255) if x%50 else (0,0,0),width=1)
for z in range(-180,191,10):d.line([W(-152,z),W(152,z)],fill=(255,255,255) if z%50 else (0,0,0),width=1)
for b in q1['bld']:
  if b[0].endswith('_in'):continue
  x,y=W(b[1],b[3]);d.text((x+3,y),b[0],fill=(0,0,0))
for p in q1['places'][1:]:
  if p[2]:x,y=W(p[2][0],p[2][2]);d.text((x+3,y+10),p[1],fill=(0,0,80))
im.save(sys.argv[1] if len(sys.argv)>1 else 'hark/shots/sitemap.png');print(im.size)
