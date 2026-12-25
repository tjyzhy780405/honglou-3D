# 联系表：python3 hark/hark_sheet.py exterior|interior  → hark/shots/sheet_<kind>.jpg
import json,os,sys
from PIL import Image,ImageDraw,ImageFont
H=os.path.dirname(os.path.abspath(__file__));S=H+'/shots/'
import os
FONT=os.environ.get('NOTO_OTF','NotoSerifSC-Bold.otf')   # Noto Serif SC（与仓库 fonts/noto-serif-sc 同字体，woff2 子集 PIL 读不了）
P=json.load(open(H+'/shots_plan.json'));cn={p[0]:p[1] for p in P['out']}
ROOM={'shufang':'书房','woshi':'卧室','guanen':'顾恩思义殿','zhuijin':'缀锦阁','hanfang':'含芳阁','xiaocui':'晓翠堂','tanchun':'探春屋','fodian':'佛殿','chantang':'东禅堂'}
kind=sys.argv[1];items=[]
if kind=='exterior':
  for pid,n,_ in P['out']:items.append((S+pid+'_out.png',n))
  items.append((S+'aerial.png','全园鸟瞰'))
else:
  for e in P['in']:
    pid=e[0];sfx=e[3] if len(e)>3 else '';n=cn[pid]+(' · '+ROOM.get(sfx,sfx) if sfx else '')
    if pid=='xiaoxiang' and sfx=='woshi':n='潇湘馆 · 东间卧室'
    if pid=='xiaoxiang' and sfx=='shufang':n='潇湘馆 · 明间书房'
    if pid=='zilingzhou' and sfx=='woshi':n='紫菱洲 · 缀锦楼卧房'
    if pid=='zilingzhou' and sfx=='shufang':n='紫菱洲 · 东厢书房'
    items.append((S+pid+'_in'+('_'+sfx if sfx else '')+'.png',n))
cols=4;tw=587;th=330;lab=46;pad=10;W=cols*tw+(cols+1)*pad;rows=(len(items)+cols-1)//cols
img=Image.new('RGB',(W,rows*(th+lab+pad)+pad+60),(28,26,24));d=ImageDraw.Draw(img)
f=ImageFont.truetype(FONT,32);ft=ImageFont.truetype(FONT,36)
d.text((pad,12),'大观园 · '+('外景（含匾额）' if kind=='exterior' else '室内'),font=ft,fill=(240,225,190))
for i,(fp,n) in enumerate(items):
  x=pad+(i%cols)*(tw+pad);y=60+pad+(i//cols)*(th+lab+pad)
  if os.path.exists(fp):im=Image.open(fp).convert('RGB').resize((tw,th),Image.LANCZOS);img.paste(im,(x,y))
  else:d.rectangle([x,y,x+tw,y+th],fill=(80,30,30));d.text((x+20,y+th//2-20),'缺图',font=f,fill=(255,200,200))
  d.text((x+6,y+th+4),n,font=f,fill=(245,235,210))
out=S+'sheet_'+kind+'.jpg';q=85
while True:
  img.save(out,quality=q,optimize=True)
  if os.path.getsize(out)<2.5e6 or q<50:break
  q-=7
print(out,img.size,os.path.getsize(out),q)
