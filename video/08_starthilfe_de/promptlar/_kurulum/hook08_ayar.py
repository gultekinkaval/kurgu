# 08 hook: plan_kur sonrasi zamanlari elle oturtur (Flow'lar tam boy, bolunmez)
import json,sys
p='uretim/plan.json'; d=json.load(open(p,encoding='utf-8'))
h=[b for b in d['bolumler'] if b['tur']=='hook'][0]
SON=19.88
Z=[(0,4.0),(4.0,11.92),(11.92,14.56),(14.56,SON)]
for x,(a,b) in zip(h['planlar'],Z): x['bas'],x['bit']=a,b
h['bit']=SON
for k in h['katmanlar']:
    if k['tip']=='abone': k['bas']=SON-k['sure']
json.dump(d,open(p,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
for x in h['planlar']: print(x['bas'],x['bit'],x.get('klip') or x.get('gorsel'))
print([ (k['tip'],round(k['bas'],2),round(k['sure'],2)) for k in h['katmanlar']])
