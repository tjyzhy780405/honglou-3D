import re,sys
f=open(sys.argv[1]).read()
blocks=re.split(r'\n## ',f)[1:]
tot=0;h3=0;n=0
for b in blocks:
    sid=b.split('\n')[0].strip()
    t=float(re.search(r'\*\*时长\(秒\)\*\*：([\d.]+)',b).group(1))
    dl=re.search(r'\*\*对白\*\*：(.*)',b).group(1)
    # count chinese chars in spoken lines (exclude 字幕, stage directions)
    spoken=0
    for seg in dl.split('<br>'):
        if '字幕' in seg or seg.startswith('（'): continue
        seg=re.sub(r'\[.*?\]','',seg); seg=re.sub(r'〔.*?〕|（.*?）','',seg)
        seg=seg.split('：',1)[-1]
        spoken+=len(re.findall(r'[\u4e00-\u9fff]',seg))
    post = ('不算 H3' in b)
    n+=1; tot+=t; h3+= 0 if post else t
    need=spoken/4.5
    flag='  <<TIGHT' if need>t-0.3 and spoken else ''
    print(f"{sid:10} {t:5} chars={spoken:3} need={need:4.1f} {'POST' if post else ''}{flag}{'  >15' if t>15 else ''}")
print('shots',n,'total',tot,'h3',h3)
