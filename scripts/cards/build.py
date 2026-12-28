# -*- coding: utf-8 -*-
# بطاقات الدروس: ٨ بطاقات متنوعة لكل درس (ورقتان A4) + نموذج الإجابة. المحتوى: hand.json + بيانات أوراق العمل tools/sheet-<id>.html
import json,re,random,math,sys,os,html
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.environ.get('ROOT') or os.path.abspath(HERE+'/../..'); OUT=os.environ.get('OUT') or ROOT+'/cards'
H=json.load(open(HERE+'/hand.json',encoding='utf8'))
CAT={i['id']:i for i in json.load(open(ROOT+'/catalog-v4.json',encoding='utf8'))['items']}
GR={'7':'علوم أول متوسط','8':'علوم ثاني متوسط','9':'علوم ثالث متوسط'}
BADQ=re.compile('ما التفسير|ما هذا المورد|^ما حالة المادة|إلى أي مجموعة ينتمي|ما نمط تغذي|أين يقع هذا|تجربة استهلالية|أضئ|الشكل|ما الأداة|ما نوع المحلول|ما العملية التي|ماذا يحدث لجسمك|ماذا حدث|ما المرض|في المثال|ما سبب اختلاف|ما نوع المذيب|بطاقة الخروج: أي$')
def page(i):
    s=open(f'{ROOT}/tools/sheet-{i}.html',encoding='utf8').read()
    return json.JSONDecoder().raw_decode(s[s.index('window.PAGE=')+12:])[0]
F='file://'+ROOT+'/fonts/'
AR='unicode-range:U+0600-06FF,U+200C-200E,U+FB50-FDFF,U+FE70-FEFC;'
css=''.join(f"@font-face{{font-family:'{a}';src:url('{F}{b}.woff2');font-weight:{w};{r}}}" for a,b,w,r in [('P','ibm-plex-sans-arabic-latin-600-normal',600,''),('P','ibm-plex-sans-arabic-arabic-600-normal',600,AR),('R','readex-pro-latin-700',700,''),('R','readex-pro-arabic-700',700,AR)])+'''
@page{size:A4;margin:0}*{box-sizing:border-box;margin:0;padding:0}
body{font:600 12pt/1.55 P,'DejaVu Sans';color:#14202b;-webkit-print-color-adjust:exact}
.pg{width:210mm;height:297mm;position:relative;display:grid;grid-template:148.5mm 148.5mm/105mm 105mm;page-break-after:always;overflow:hidden}
.pg:before,.pg:after{content:"";position:absolute}.pg:before{top:0;bottom:0;left:50%;border-left:.35mm dashed #8a949c}.pg:after{left:0;right:0;top:50%;border-top:.35mm dashed #8a949c}
.c{margin:6mm;border:.5mm solid var(--d);border-radius:3.5mm;display:flex;flex-direction:column;overflow:hidden;min-width:0;min-height:0}
.h{background:var(--l);border-bottom:.5mm solid var(--d);padding:1.6mm 3mm;display:flex;align-items:center;gap:2.5mm}
.n{width:9mm;height:9mm;border-radius:50%;background:var(--d);color:#fff;font:700 14pt/9mm R;text-align:center;flex:none}
.h b{font:700 14pt/1.6 R}.t{margin-right:auto;background:#fff;border:.35mm solid var(--d);border-radius:2mm;padding:.5mm 2mm;font-size:10pt;white-space:nowrap}
.i{display:flex;gap:3mm;padding:2.5mm 3mm 0;font-size:10.5pt}.i span{display:flex;align-items:flex-end}.i span:first-child{flex:1}.i u{flex:1;min-width:16mm;border-bottom:.35mm dotted #333;text-decoration:none;margin-right:1mm}
.m{flex:1;min-height:0;padding:2mm 3mm;display:flex;flex-direction:column;justify-content:space-between;font-size:var(--f,12pt)}
.ask{font:700 1em/1.5 R;color:var(--d)}
.d{display:inline-block;border-bottom:.4mm dotted #333;text-align:center;line-height:1.35;min-height:1.3em;vertical-align:baseline}
.ln{border-bottom:.4mm dotted #333;min-height:7.6mm;line-height:1.35;padding-top:.8mm}
.f{border-top:.35mm dashed var(--d);padding:1.5mm 3mm;display:flex;justify-content:space-between;align-items:center;gap:3mm;font-size:9pt;line-height:1.35}.f span:first-child{white-space:nowrap}
.bx{display:inline-block;width:3.6mm;height:3.6mm;border:.4mm solid #14202b;border-radius:.6mm;vertical-align:-.5mm;margin-left:1.2mm}
table{width:100%;border-collapse:collapse;font-size:.92em;line-height:1.35;table-layout:fixed}td,th{border:.35mm solid var(--d);text-align:center;height:12.5mm;padding:.6mm 1mm;overflow-wrap:break-word}th{background:var(--l)}
.tall td,.tall th{height:15.5mm}
.a{color:#c1121f}.r{display:flex;gap:2mm;justify-content:space-between}.p{white-space:nowrap}
.bxs{flex:1;margin:1.5mm 0;border:.45mm solid var(--d);border-radius:2mm;min-height:40mm;padding:2mm;background-image:radial-gradient(#c9d1d6 .22mm,transparent .24mm);background-size:4mm 4mm}
.bxs.a{background-image:none;font-size:.95em;color:#c1121f}
.tg{display:flex;flex-wrap:wrap;gap:1.5mm}.tg span{border:.35mm dashed var(--d);border-radius:1.6mm;padding:0 2mm;font-size:.9em}
.sq{display:inline-block;width:10mm;height:8mm;border:.4mm solid var(--d);border-radius:1.4mm;text-align:center;line-height:7.4mm;flex:none}
.rw{display:flex;align-items:center;gap:2.5mm}.w{text-decoration:underline;text-decoration-thickness:.5mm;text-underline-offset:1mm}
.op{display:flex;flex-wrap:wrap;gap:1.5mm 2mm}.op span{border:.4mm solid #9aa5ad;border-radius:1.6mm;padding:.2mm 2.4mm}.op .on{border:.7mm solid #c1121f;border-radius:5mm;color:#c1121f}
.rt{background:var(--d);color:#fff;border-radius:2.5mm;text-align:center;font:700 1em/1.5 R;padding:1.5mm 2mm}
.br{display:flex;align-items:stretch;gap:2mm;border-right:.6mm solid var(--d);padding-right:3mm;position:relative;margin-right:5mm}.br:before{content:"";position:absolute;right:0;top:50%;width:3mm;border-top:.6mm solid var(--d)}
.br>div{border:.4mm solid var(--d);border-radius:2mm;min-height:13mm;flex:1;display:flex;align-items:center;justify-content:center;text-align:center;padding:.6mm 1mm;line-height:1.35}.br>.k{background:var(--l)}
.mq{line-height:1.45}svg{display:block;margin:0 auto;width:52mm;height:52mm}bdi{unicode-bidi:isolate;white-space:nowrap}
'''
COL=[('#0f6b66','#dff3f1'),('#b4530a','#fdeedd'),('#1f4fa3','#e2ebfa'),('#6b2f8f','#f0e4f7')]
DG=str.maketrans('٠١٢٣٤٥٦٧٨٩٫','0123456789.')
def x(s): # تنسيق النص: أرقام موحدة، وعزل المعادلات اللاتينية
    s=str(s).translate(DG)
    s=re.sub('(?:مغنيسيوم|ماغنسيوم|ماغنيسيوم)','ماجنسيوم',s).replace('منغنيز','منجنيز').replace('أرغون','أرجون').replace('غاليوم','جاليوم')
    s=html.escape(s,quote=False)
    iso=lambda m:'<bdi dir=ltr>'+m.group(0)+'</bdi>'
    q=r'[0-9]*[A-Za-z][A-Za-z0-9₀-₉⁰-⁹⁺⁻]*'
    s=re.sub(rf'\b\d+ (?:Al|Fe|I|O|C)(?![A-Za-z₀-₉])|{q}(?:\s*[+→]\s*{q})+|pH\s*=\s*\d+|{q}|(?<=[\s(=])−\d[\d.]*',iso,s) if '&lt;' not in s and '&amp;' not in s and '&gt;' not in s else s
    return s
FIX={('g8-c1-l2',0):'كان طول النبات (ج) 10.8 سم في الأسبوع الأول، و15.5 سم في الأسبوع الرابع. كم سنتيمترًا ازداد طوله؟',('g8-c1-l2',1):'كان طول النبات (أ) 10.5 سم في الأسبوع الأول، و5.1 سم في الأسبوع الرابع. كم سنتيمترًا نقص طوله؟',
('g8-c4-l2',0):'ينتج 38٪ من الكهرباء من حرق الفحم، و10٪ من المحطات النووية. كم مرة تساوي الكهرباء الناتجة عن الفحم ما ينتج عن المحطات النووية؟',
('g7s2-c9-l2',0):'في المللتر من الدم 7500 خلية دم بيضاء، وفي جسم الإنسان البالغ نحو 3.5 لترات من الدم. احسب عددها في الجسم (بالمليون).',('g7s2-c9-l2',1):'في المللتر من الدم 250000 صفيحة دموية. ما عددها التقريبي في 3.5 لترات من الدم (بالمليون)؟',
('g7s2-c8-l1',0):'يبعد جرم 2 وف عن الشمس (1 وف = 150 مليون كم). كم مليون كيلومتر يبعد؟',('g7s2-c8-l2',0):'نجم يبعد 2 سنة ضوئية (السنة الضوئية = 9.5 تريليون كم). كم تريليون كيلومتر يبعد؟',
('g9-c2-l2',0):'ارتفاع بركان حرة ثنان 1650 م، وارتفاع بركان حرة البرك 381 م. كم مرة يساوي الأول الثاني؟'}
def cards(i):
    P=page(i)['sheet']; rnd=random.Random(i); hand=[dict(c) for c in H[i]]; A=[]; B=hand[4:]; ap=P.get('apply') or []
    T=[t for t in P.get('terms') or []]
    if len(T)>=3: B.append({'k':'match','i':[(t['t'],t['d']) for t in T[:4]]})
    cl=[a for a in ap if a['type']=='classify']; oth=[a for a in ap if a['type'] in('calc','order','list')]
    if cl: B.append({'k':'class','t':cl[0]['title'],'keys':cl[0]['keys'],'i':cl[0]['items'][:6]})
    o=[a for a in oth if a['type']=='calc'] or oth
    if o: a=dict(o[0]); a['items']=a['items'][1:] if i=='g9s2-c12-l1' else a.get('items'); B.append({'k':{'calc':'calc','order':'O','list':'list'}[a['type']],'t':a['title'],'i':[dict(q,q=FIX.get((i,j),q['q'])) for j,q in enumerate(a['items'])] if a['type']=='calc' else a.get('items'),'q':a.get('q'),'ans':a.get('ans')})
    mc=[m for m in P.get('mcq') or [] if not BADQ.search(m['q'])]
    tf=P.get('tf') or []
    if tf: B.append({'k':'tf','i':[(t[0],t[1],'' if t[1] else t[2]) for t in tf[:4]]})
    if len(B)<4 and mc: B.append({'k':'mcq','i':mc[:3]})
    if len(B)<4 and len(cl)>1: B.append({'k':'class','t':cl[1]['title'],'keys':cl[1]['keys'],'i':cl[1]['items'][:6]})
    think=P.get('think')
    if len(B)<4 and think: B.append({'k':'W','i':[think['q']+' > '+think['a']]})
    return hand[:4],B[:4]
def body(c,key,seed):
    k=c['k'];t=x(c.get('t') or '');I=c['i'];rnd=random.Random(seed+k)
    A=lambda v,mn=0:f'<span class="d a" style="min-width:{max(mn,min(60,8+len(v)*2.3)):.0f}mm">{x(v) if key else "&#8203;"}</span>'
    L=lambda v='':f'<div class="ln a">{x(v) if key else ""}</div>'
    ask=lambda s:f'<div class=ask>{s}</div>'
    fill=lambda s:''.join(A(p[1:-1]) if p[:1]=='{' else x(p) for p in re.split(r'(\{.+?\})',s))
    N=lambda j:f'{j}. '
    if k=='F': return 'أكمل الفراغ',ask('أكمل الفراغات بما يناسبها:')+''.join(f'<p>{N(j)}{fill(s)}</p>' for j,s in enumerate(I,1))
    if k=='N':
        s='<svg viewBox="-100 -100 200 200">'+''.join(f'<circle r={r} fill=none stroke="#5b6670" stroke-width=1.3 />' for r in (43,68,93))+'<circle r=24 fill="#fdeedd" stroke="#b4530a" stroke-width=1.6 /><text text-anchor=middle y=-1 style="font:700 14px R">Na</text><text text-anchor=middle y=14 direction=ltr style="font:600 12px P">11</text>'
        if key: s+=''.join(f'<circle cx={r*math.cos(2*math.pi*q/n-math.pi/2):.1f} cy={r*math.sin(2*math.pi*q/n-math.pi/2):.1f} r=4.6 fill="#c1121f"/>' for r,n in ((43,2),(68,8),(93,1)) for q in range(n))
        return 'ارسم ووزّع',ask(t)+s+f'</svg><p>التوزيع الإلكتروني: {A("2")} ، {A("8")} ، {A("1")}</p><p class=r><span class=p>رقم الدورة: {A("3",12)}</span><span class=p>رقم المجموعة: {A("1",12)}</span></p>'
    if k=='C':
        R=[r.split('|') for r in I]; h='<tr>'+''.join(f'<th>{x(v)}</th>' for v in R[0])+'</tr>'
        b=''.join('<tr>'+f'<th>{x(r[0])}</th>'+''.join(f'<td class=a>{x(v) if key else ""}</td>' for v in r[1:])+'</tr>' for r in R[1:])
        return ('قارن' if t.startswith('قارن') else 'حلّل' if t.startswith('حلّل') else 'أكمل الجدول'),ask(t)+f'<table class="{"tall" if len(R)<5 else ""}">{h}{b}</table><div></div>'
    if k=='D':
        g={l[0]:l[2:] for l in I}
        return 'ارسم وسمِّ',ask(t)+'<div class=tg>'+''.join(f'<span>{x(v)}</span>' for v in g['L'].split('/'))+'</div>'+(f'<div class="bxs a">يُراعى في الرسم: {x(g["K"])}</div>' if key else '<div class=bxs></div>')+f'<p>{fill(g["F"])}</p>'
    if k=='X':
        o=''
        for j,l in enumerate(I,1):
            a,w=l.split(' > '); a=a.split('/'); rnd.shuffle(a)
            o+=f'<div><div class=op>{N(j)}'+''.join(f'<span class="{"on" if key and v[0]=="*" else ""}">{x(v.strip("*"))}</span>' for v in a)+f'</div><p style="margin-top:2mm">السبب:</p>{L(w)}{"" if key else L()}</div>'
        return 'المختلف',ask('ضع دائرة حول الكلمة المختلفة، واكتب السبب:')+o
    if k=='W':
        o=''
        for j,l in enumerate(I,1):
            q,a=l.split(' > ',1); o+=f'<div><p>{N(j) if len(I)>1 else ""}{x(q)}</p>'+(L(a) if key else L()*(3 if len(I)>1 else 6))+'</div>'
        return 'فكّر وفسّر',ask('أجب بعبارة علمية واضحة:')+o
    if k=='E':
        o=''
        for j,l in enumerate(I,1):
            m=re.match(r'(.*?)\[(.+?)>(.+?)\](.*)',l); o+=f'<div><p>{N(j)}{x(m[1])}<span class=w>{x(m[2])}</span>{x(m[4])}</p>{L(m[3])}</div>'
        return 'صحّح الخطأ',ask('صحّح ما تحته خط:')+o+'<div></div>'
    if k=='O':
        S=list(range(len(I)))
        while S==sorted(S): rnd.shuffle(S)
        t2=re.sub(r'\s*بكتابة الرقم.*','',t).rstrip(':')
        return 'رتّب',ask(t2+f' (اكتب الأرقام <span class=p>1–{len(I)}</span>):')+''.join(f'<div class=rw><span class="sq a">{q+1 if key else ""}</span><span>{x(I[q])}</span></div>' for q in S)+'<div></div>'
    if k=='M':
        o=''
        for l in I:
            if ': ' in l: b,v=l.split(': ',1);v=v.split('/')
            else: b,v=None,[l]
            cell=lambda s:f'<div class="{"a" if s[0]=="{" else ""}">'+(x(s[1:-1]) if key and s[0]=='{' else '' if s[0]=='{' else x(re.sub(r"[{}]","",s)))+'</div>' if s[0]=='{' or '{' not in s else f'<div><span>{fill(s)}</span></div>'
            o+='<div class=br>'+((f'<div class=k>{fill(b)}</div>') if b else '')+''.join(cell(s) for s in v)+'</div>'
        return 'خريطة المفاهيم',f'<div class=rt>{t.rstrip(":")}</div>'+o+'<div></div>'
    if k=='H':
        o=''
        for j,l in enumerate(I,1): q,a=l.split(' > '); o+=f'<div><p>{N(j)}{x(q)}</p><p style="padding-right:4mm">أنا: {A(a,45)}</p></div>'
        return 'من أنا؟',ask('اقرأ الوصف، ثم اكتب من أنا:')+o
    if k=='match':
        n=len(I); S=list(range(n))
        while S==sorted(S): rnd.shuffle(S)
        lt='أبجد'
        return 'صِل',ask('اكتب حرف المصطلح أمام تعريفه:')+'<div class=tg>'+''.join(f'<span style="border-style:solid">{lt[j]}. {x(I[j][0])}</span>' for j in range(n))+'</div>'+''.join(f'<div class=rw><span class="sq a">{lt[q] if key else ""}</span><span class=mq>{x(I[q][1])}</span></div>' for q in S)
    if k=='class':
        K=c['keys']; tt=re.sub(r'\s*\(.*?الشكل.*?\)','',re.sub(r'^(صنّف: صنّف|الجدول \d+: صنّف)','صنّف',t)); tt=tt if tt[-1] in ':؟' else tt+':'
        S=list(range(len(I))); rnd.shuffle(S)
        short=lambda s:x(s)
        return 'صنّف',ask(tt)+'<div class=tg>'+''.join(f'<span>{x(v)}</span>' for v in K)+'</div><table><colgroup><col style="width:56%"><col></colgroup>'+''.join(f'<tr><td style="background:var(--l);height:11mm">{x(re.sub(r" ?[(]الشكل.*?[)]","",I[q][0]))}</td><td class=a style="height:11mm">{x(K[I[q][1]]) if key else ""}</td></tr>' for q in S)+'</table>'
    if k=='calc':
        calc=not re.search('علّل|معادلة|بانيت|السلسلة',t); o=''
        for j,q in enumerate(I[:2],1):
            o+=f'<div><p>{N(j) if len(I)>1 else ""}{x(q["q"])}</p>'+(L(q['a']) if key else ('<p>القانون:</p>'+L()+'<p>الحل:</p>'+L()*2 if calc and (re.search('القانون|=',t) or re.search(r'^[^0-9=]*=[^0-9=]*[÷×]',q['a'].translate(DG))) else '<p>الحل:</p>'+L()*3 if calc else L()*3))+'</div>'
        tt='علّل' if 'علّل' in t else 'طبّق' if not calc else 'احسب'
        return tt,ask((re.sub(r'المعطيات ← القانون ← الحل','اكتب القانون ثم الحل',t).rstrip(':.')+':'))+o
    if k=='list': return 'اذكر',ask(x(c['q']))+''.join(f'<div class=rw><span class=sq>{j}</span><div style="flex:1">{L(c["ans"][j-1])}</div></div>' for j in (1,2,3))+(f'<p class=a>(تُقبل أيضًا: {x("، ".join(c["ans"][3:]))})</p>' if key and len(c['ans'])>3 else '<div></div>')
    if k in('tf','T'):
        if k=='T': I=[(lambda q,v,w:(q,v=='صح',w))(*[z.strip() for z in l.split('|')]) for l in I]
        return 'صح أم خطأ؟',ask('اكتب (صح) أو (خطأ)، ثم صحّح العبارة الخاطئة على السطر:')+''.join(f'<div><div class=r><span>{N(j)}{x(q)}</span><span class=p>( <span class=a style="display:inline-block;width:11mm;text-align:center">{("صح" if v else "خطأ") if key else ""}</span> )</span></div>{L(w)}</div>' for j,(q,v,w) in enumerate(I,1))
    if k=='mcq':
        o=''
        for j,m in enumerate(I,1): o+=f'<div><p>{N(j)}{x(re.sub("^(بطاقة الخروج|توقّع): ","",m["q"]))}</p><div class=op style="margin-top:1mm">'+''.join(f'<span class="{"on" if key and q==m["a"] else ""}">{x(v)}</span>' for q,v in enumerate(m['o']))+'</div></div>'
        return 'اختر الإجابة',ask('ضع دائرة حول الإجابة الصحيحة:')+o
def doc(ids,keys):
    o=''
    for i in ids:
        c=CAT[i]; two=cards(i)
        for key in keys:
            n=0
            for pg in two:
                o+='<div class=pg>'
                for cd in pg:
                    ti,b=body(cd,key,i); d,l=COL[n%4]; n+=1
                    o+=f'<div class=c data-i="{i}#{n}" style="--d:{d};--l:{l}"><div class=h><div class=n>{n}</div><b>{ti}</b><div class=t>{"نموذج الإجابة" if key else "الزمن: 5 دقائق"}</div></div><div class=i><span>الاسم / المجموعة:<u></u></span><span>الفصل:<u></u></span></div><div class=m>{b}</div><div class=f><span><i class=bx></i>أتقن &nbsp;<i class=bx></i>لم يتقن</span><span>{GR[c["grade"]]} | {x(c["title"])}</span></div></div>'
                o+='</div>'
    return f'<!doctype html><html lang=ar dir=rtl><meta charset=utf-8><title>بطاقات {CAT[ids[0]]["title"] if len(ids)==1 else "الدروس"}</title><style>{css}</style>{o}'
FIT='''async()=>{await document.fonts.ready;const w=[];for(const m of document.querySelectorAll('.m')){let f=12;const over=()=>m.scrollHeight>m.clientHeight+1||m.scrollWidth>m.clientWidth+1||[...m.children].some((e,i,a)=>i&&e.getBoundingClientRect().top<a[i-1].getBoundingClientRect().bottom-1);while(over()&&f>9){f-=.25;m.style.setProperty('--f',f+'pt')}if(f<10.5||over())w.push(m.parentNode.dataset.i+':'+f+(over()?'!':''))}return w}'''
def scoped(): # نمط العرض داخل المنصة
    o=''
    for m in re.finditer(r'(@[^{]+\{[^}]*\})|([^{}@]+)\{([^}]*)\}',css):
        if m[1]: o+=m[1].replace(F,'fonts/')
        else: o+=','.join('#shOv .shdoc.lc'+('' if q.strip()=='body' else ' '+q.strip()) for q in m[2].split(','))+'{'+m[3]+'}'
    return o+'#shOv .shdoc.lc .pg{margin:0 auto 18px}'
GET="[...document.querySelectorAll('.pg')].map(p=>p.outerHTML).join('')"
def main():
    from playwright.sync_api import sync_playwright
    os.makedirs(OUT,exist_ok=True); ids=sys.argv[1:] or list(H)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); g=b.new_page(viewport={'width':794,'height':1123}); warn=[]
        def mk(ids,keys,name):
            f=OUT+'/_t.html'; open(f,'w',encoding='utf8').write(doc(ids,keys)); g.goto('file://'+f); r=g.evaluate(FIT); frag=g.evaluate(GET); g.pdf(path=f'{OUT}/{name}.pdf',prefer_css_page_size=True,print_background=True); os.remove(f)
            if len(ids)==1: open(f'{OUT}/{name}.html','w',encoding='utf8').write('<style>'+scoped()+'</style><div class="shdoc lc" dir=rtl>'+frag+'</div>')
            return r
        for i in ids:
            for key,s in ((0,''),(1,'-sol')): warn+=[('K ' if key else 'S ')+w for w in mk([i],[key],i+s)]
        print(len(ids),'lessons; tight:',len(warn)); print('\n'.join(warn))
        json.dump({i:{'file':f'cards/{i}.pdf','sol':f'cards/{i}-sol.pdf'} for i in H},open(OUT+'/index.json','w'))
        if os.environ.get('BUNDLE'):
            import itertools
            for g_,te in itertools.product('789','12'):
                L=sorted([i for i in H if CAT[i]['grade']==g_ and str(CAT[i].get('term') or ('2' if 's2' in i else '1'))==te],key=lambda i:[int(z) for z in re.findall(r'-c(\d+)-l(\d)',i)[0]])
                if L: mk(L,[0],f'_g{g_}t{te}'); print(g_,te,len(L))
            mk(sorted(H,key=lambda i:(CAT[i]['grade'],'s2' in i,[int(z) for z in re.findall(r'-c(\d+)-l(\d)',i)[0]])),[1],'_sol')
        b.close()
if __name__=='__main__': main()
