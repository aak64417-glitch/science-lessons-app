#!/usr/bin/env python3
"""يولّد scripts/anim/45-illdata.js من scripts/ill/spec.txt (الصور التوضيحية لبطاقات الشرح). شغّله من جذر المستودع ثم scripts/anim/build.sh
الرموز ثلاثية الأبعاد e:* من Microsoft Fluent Emoji (رخصة MIT) محفوظة في assets/cine/e-*.webp"""
import re,os,glob,json,sys
from PIL import Image
LS={}
def imgs(l):
    if l not in LS:
        s=open(f'lessons/{l}.html',encoding='utf8').read(); m=re.search(r'window\.IMG\s*=\s*(\{.*?\});',s,re.S)
        LS[l]=json.loads(m.group(1)) if m else {}
    return LS[l]
G9='scripts/ill/g9img.json'; g9=json.load(open(G9)) if os.path.exists(G9) else {}
def res(l,t):
    if t[0]=='@' or t.startswith('fold:'): return t
    if t.startswith('e:'): p='assets/cine/e-'+t[2:]+'.webp'
    elif t.startswith('cine:'):
        c=[f for f in glob.glob('assets/cine/'+t[5:]+'*.webp') if re.fullmatch(re.escape(t[5:])+r'(-[0-9a-f]{6})?',os.path.basename(f)[:-5])]; assert len(c)==1,(l,t,c); p=c[0]
    elif t.startswith('9:'): p='assets/'+os.path.basename(g9[t[2:]])
    else:
        a,k=t.split('/') if '/' in t else (l,t); p='assets/'+os.path.basename(imgs(a)[k])
    assert os.path.exists(p),(l,t,p)
    return p[7:]
def fit(p):
    im=Image.open('assets/'+p).convert('RGBA'); w,h=im.size
    if p.startswith('cine/e-'): return 'e'
    px=im.resize((40,40)); e=[px.getpixel((x,y)) for x in range(40) for y in (0,39)]+[px.getpixel((x,y)) for y in range(40) for x in (0,39)]
    lt=sum(1 for q in e if q[3]<60 or min(q[:3])>238)/len(e)
    dk=sum(1 for q in e if q[3]>200 and max(q[:3])<48)/len(e)
    if dk>.6 and not p.startswith('cine/'): return 'c k'
    return '' if (p.startswith('cine/') and lt<.3) else 'c'
out={};l=None;used=set()
for ln in open('scripts/ill/spec.txt',encoding='utf8'):
    ln=ln.strip()
    if not ln: continue
    if ln.startswith('## '): l=ln[3:]; out[l]={}; continue
    if ln[0]=='#': continue
    pos,*its=[x.strip() for x in ln.split(' | ')]
    def tile(s):
        a,_,c=s.strip().partition('::'); cov=a[0]=='!'; a=a.lstrip('!'); r=res(l,a)
        if r[0]=='@' or r.startswith('fold:'): return [r,c]
        used.add(r); return [r,c,'' if cov else fit(r)]
    if l[1]=='9':
        d={}
        for x in its: k,r=x.split(' ',1); d[k]=[tile(q) for q in r.split(' ; ')]
        out[l][pos]=d
    else: out[l][pos]=[tile(x) for x in its]
open('scripts/anim/45-illdata.js','w',encoding='utf8').write('  /* مولَّد من scripts/ill/spec.txt بواسطة scripts/ill/build.py — لا تعدّله يدويًا */\n  var ILLD = '+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
open('scripts/anim/45-illdata.js','a',encoding='utf8').write('  var ILLH = '+open('scripts/ill/heads.json',encoding='utf8').read().replace('\n','')+';\n')
print(sum(len(v) for v in out.values()),'cards',len(used),'images')
