# -*- coding: utf-8 -*-
"""صياغة أوراق الاستراتيجيات وحلولها:
   labels(h): عناوين لا تُقرأ كخطاب للأنثى («توقّعي» ← «ما توقّعك؟»، «تفسيري» ← «التفسير»…).
   short(h): يستبدل كل إجابة طويلة بصياغتها المختصرة من sol/short.json، ويضع كل عنصر في سطر.
   التشغيل على الأوراق الموجودة: python3 scripts/sheets/shorten.py [درس…]  ← يعيد كتابة html ويولّد pdf من جديد."""
import json, re, os, sys, glob, html as H, asyncio
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HERE))
S = json.load(open(HERE + '/sol/short.json', encoding='utf-8'))
LAB = [('توقّعي ولماذا؟', 'ما توقّعك؟ ولماذا؟'), ('توقعي قبل التجريب:', 'التوقّع قبل التجريب:'), ('كان توقعي', 'كان التوقّع'), ('توقعي:', 'التوقّع:'),
  ('💡 تفسيري', '💡 التفسير'), ('🧠 تفسيري', '🧠 التفسير'), ('فرضيتي:', 'الفرضية:'), ('إجابتي مع الدليل:', 'الإجابة مع الدليل:'), ('من إجابتي', 'من الإجابة'),
  ('إجابة مجموعتي بعد النقاش:', 'إجابة المجموعة بعد النقاش:'), ('رقمي في المجموعة:', 'الرقم في المجموعة:'), ('تقييمي لنفسي:', 'التقييم الذاتي:'),
  ('👂 رأي زميلي', '👂 رأي الزميل'), ('💬 رأيي', '💬 رأي الطالب'), ('اسم زميلي:', 'اسم الزميل:'), ('زميلي:', 'الزميل:'),
  ('دليلي على تحققه', 'الدليل على تحققه'), ('التعريف بأسلوبي', 'التعريف بأسلوبك'), ('أثارتا اهتمامي', 'أثارتا الاهتمام')]
TIT = json.load(open(HERE + '/sol/titles.json', encoding='utf-8'))   # عناوين التصق فيها وسم الشريحة بالعنوان
TIT = sorted(TIT.items(), key=lambda x: -len(x[0]))
def labels(h):
    for a, b in LAB + TIT: h = h.replace(a, b)
    return h
GEN = {'رأي الطالب': 'يكتبه الطالب', 'توقع الطالب قبل التجريب (تُقبل كل إجابة معلّلة).': 'يُقبل أي توقّع معلّل', 'يذكر مثالًا أو يحل سؤالًا من الدرس يحقق الهدف.': 'مثال أو سؤال محلول من الدرس',
  'يقارن الزميلان إجابتيهما ويكملان الناقص.': 'مقارنة الإجابتين وإكمال الناقص', 'لأن كل خطوة تعتمد على التي قبلها وتؤدي إلى التي بعدها.': 'لأن كل خطوة تمهّد لما بعدها.'}
PRE = [('أي فرضية قابلة للاختبار، مثل: ', 'مثال: '), ('الأدلة مجتمعة: ', ''), ('التوقع الصحيح: ', '')]
def one(p):
    if p in GEN: return GEN[p]
    if p in S: return S[p]
    for a, b in PRE:
        if p.startswith(a):
            q = p[len(a):]; r = S.get(q) or next((v for k, v in S.items() if len(q) > 25 and k.startswith(q)), q); return b + r
    return p
def short(h):
    def an(m):
        raw = m[3]
        if '<' in raw: return m[0]
        ps = [one(H.unescape(x).strip()) for x in raw.split(' • ')]; e = lambda t: H.escape(t, quote=False)
        if m[1] == 'div':
            t = '<br>'.join('• ' + e(p).replace(' · ', '، ') for p in ps) if len(ps) > 1 else (e(ps[0]) if ps[0].count(' · ') > 3 else e(ps[0]).replace(' · ', '<br>'))   # أكثر من ٤ عناصر: سطر متصل حتى لا يصغر الخط
        else: t = ' • '.join(map(e, ps))
        return f'<{m[1]} class="an{m[2]}">{t}</{m[1]}>'
    h = re.sub(r'<(div|span) class="an( ?[^"]*)">(.*?)</\1>', an, h, flags=re.S)
    return re.sub(r'<div class="why">التعليل: ([^<]*)</div>', lambda m: '<div class="why">التعليل: ' + H.escape(one(H.unescape(m[1]).strip()), quote=False).replace(' · ', '، ') + '</div>', h)
FIT = """(M)=>{const out=[];const bad=b=>b.scrollHeight>b.clientHeight+1||b.scrollWidth>b.clientWidth+1||[...b.querySelectorAll('.fq,.cx')].some(x=>x.scrollHeight>x.clientHeight+2);
  document.querySelectorAll('.body').forEach((b,i)=>{let f=M;b.style.fontSize=f+'pt';while(f>6.5&&bad(b)){f-=.25;b.style.fontSize=f+'pt'}if(f<9||bad(b))out.push([i,f,bad(b)])});return out}"""
EMO = "(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())n.data=n.data.replace(/✔/gu,'√').replace(/[\\u{1F000}-\\u{1FAFF}\\u2600-\\u26FF\\u2702-\\u27BF\\uFE0F\\u200D]/gu,'')})()"
async def main(only):
    from playwright.async_api import async_playwright
    fs = sorted(glob.glob(REPO + '/sheets/*.html')); fs = [f for f in fs if not only or os.path.basename(f)[:-5].replace('-sol', '') in only]
    tmp = REPO + '/_sheet_tmp.html'; sem = asyncio.Semaphore(2)
    async with async_playwright() as p:
        b = await p.chromium.launch()
        async def do(f):
            async with sem:
                sol = f.endswith('-sol.html'); t = open(f, encoding='utf-8').read(); st, bd = t.split('</style>', 1); n = labels(bd); n = short(n) if sol else n
                if n == bd: return
                tmp = REPO + '/_tmp_' + os.path.basename(f)
                open(tmp, 'w', encoding='utf-8').write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>body{margin:0}</style></head><body><div id="shOv">' + st + '</style>' + n + '</div></body></html>')
                g = await b.new_page(); await g.goto('file://' + tmp); await g.evaluate('document.fonts.ready'); await g.wait_for_timeout(250); os.remove(tmp)
                if sol: r = await g.evaluate(FIT, 15)
                else: r = await g.evaluate("[...document.querySelectorAll('.body')].map((b,i)=>{let f=parseFloat(b.style.fontSize)||10.5;while(f>8&&b.scrollHeight>b.clientHeight+1){f-=.25;b.style.fontSize=f+'pt'}return [i,b.scrollHeight-b.clientHeight]}).filter(x=>x[1]>1)")
                bd2 = await g.evaluate("document.querySelector('#shOv .shdoc').outerHTML"); open(f, 'w', encoding='utf-8').write(st + '</style>' + bd2)
                await g.evaluate(EMO); await g.pdf(path=f[:-5] + '.pdf', width='210mm', height='297mm', print_background=True); await g.close()
                print(os.path.basename(f), r or '', flush=True)
        await asyncio.gather(*map(do, fs)); await b.close()
if __name__ == '__main__': asyncio.run(main(sys.argv[1:]))
