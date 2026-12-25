# 收官·对白人称统一：NEV 对白里指女性/物的“他”改“她/它”（原著抄本里“他”兼指男女；本作字幕用现代简体）。
# 只改 剧本/nev_*.js 的 lines，原 GEV 不动；verify_yz 比对时 她/他 统一，不影响“原文/补写”判定。
import sys
FIX=[
 ('nev_qingwen.js','把好的给他，剩下的才给我','把好的给她，剩下的才给我'),
 ('nev_zijuan.js','有他送你的，叫你都打点出来还他。他也将你送他的','有她送你的，叫你都打点出来还她。她也将你送她的'),
 ('nev_zijuan.js','偏生他又和我极好','偏生她又和我极好'),
 ('nev_zijuan.js','他倘或要去了，我必要跟了他去的','她倘或要去了，我必要跟了她去的'),
 ('nev_yinger.js','我正要和他要些','我正要和她要些'),
 ('nev_xiangling.js','千万叫他亲自送来才好','千万叫她亲自送来才好'),
 ('nev_xiangling.js','我就听见他起来了','我就听见她起来了'),
 ('nev_xiangling.js','可惜他这么个人竟俗了','可惜她这么个人竟俗了'),
 ('nev_xiangling.js','你能够象他这苦心','你能够象她这苦心'),
 ('nev_xiangling.js','我和他算帐去','我和她算帐去'),
 ('nev_pinger.js','他自然也实供','她自然也实供'),
 ('nev_pinger.js','你叫他说也是芳官给他的就完了','你叫她说也是芳官给她的就完了'),
 ('nev_pinger.js','我可怜的是他，不肯为打老鼠','我可怜的是她，不肯为打老鼠'),
 ('nev_pinger.js','问准了他方好','问准了她们方好'),
 ('nev_pinger.js','况且又是他的好日子','况且又是她的好日子'),
 ('nev_pinger.js','难道他还短钱使','难道她还短钱使'),
 ('nev_pinger.js','他的公费月例又使','她的公费月例又使'),
 ('nev_pinger.js','只他这梯己利钱','只她这梯己利钱'),
 ('nev_tanchun.js','看他倒象要来绞的样儿','看它倒象要来绞的样儿'),
 ('nev_tanchun.js','让他三个绞在一处','让它们三个绞在一处'),
 ('nev_tanchun.js','你不知道，他心里自然又有个','你不知道，她心里自然又有个'),
 ('nev_tanchun.js','他那想头自然是有的','她那想头自然是有的'),
 ('nev_tanchun.js','他只管这么想，我只管','她只管这么想，我只管'),
 ('nev_tanchun.js','叫我开了例，他做好人','叫我开了例，她做好人'),
 ('nev_tanchun.js','你告诉他，我不敢添减','你告诉她，我不敢添减'),
 ('nev_xichun.js','他就会画。等明儿叫他画一张','她就会画。等明儿叫她画一张'),
 ('nev_xichun.js','快带了他去','快带了她去'),
 ('nev_xichun.js','同他作姑子去','同她作姑子去'),
 ('nev_xichun.js','叫我在这里等他呢','叫我在这里等她呢'),
 ('nev_xichun.js','他师父一来','她师父一来'),
 ('nev_xichun.js','和他师父咕唧','和她师父咕唧'),
 ('nev_xichun.js','都是他姊妹们做的','都是她们姊妹做的'),
]
miss=[]
for f,o,n in FIX:
    s=open(f,encoding='utf-8').read()
    c=s.count(o)
    if c==0:
        if s.count(n): continue   # 已改过（断点续跑）
        miss.append((f,o)); continue
    s=s.replace(o,n); open(f,'w',encoding='utf-8').write(s)
    print(f,c,o,'→',n)
print('MISS',miss)
