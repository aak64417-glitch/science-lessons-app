# -*- coding: utf-8 -*-
"""أوراق «طريقة البناء الذري» لدرس اتحاد الذرات (g9s2-c7-l1): تسع أوراق نصف صفحة بعد ورقة الأهداف، مع نماذج حلها.
   التشغيل: python3 scripts/sheets/atombuild.py  (يُعيد البناء دون تكرار)"""
import re, os, math, json, asyncio, html
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = os.path.dirname(os.path.dirname(HERE)); LID = 'g9s2-c7-l1'
from shorten import FIT, EMO
AR = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩'); ar = lambda x: str(x).translate(AR)
def angs(n, first):
    if not n: return []
    if first and n <= 2: return [-90, 90][:n]
    if n > 8: return [-70 + 360 * k / n for k in range(n)]
    return [[-90, 0, 90, 180][k % 4] + ((-12 if k < 4 else 12) if k % 4 < n - 4 else 0) for k in range(n)]
def atom(lv=(), rings=3, nuc='', w='34mm', marks=None, col='#111'):
    R = [46, 72, 98][:rings]; S = 2 * (R[-1] + 12); c = S / 2; s = f'<svg viewBox="0 0 {S} {S}" style="width:{w};height:auto;display:block;margin:auto;direction:ltr">'
    for i, r in enumerate(R): s += f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#333" stroke-width="1.6"/>'
    s += f'<circle cx="{c}" cy="{c}" r="25" fill="#fff" stroke="#111" stroke-width="2.4"/><text x="{c}" y="{c+6}" text-anchor="middle" font-size="16" font-weight="700" fill="#111" font-family="Readex Pro">{nuc}</text>'
    for i, n in enumerate(lv):
        for a in angs(n, i == 0): s += f'<circle cx="{c + R[i]*math.cos(math.radians(a)):.1f}" cy="{c + R[i]*math.sin(math.radians(a)):.1f}" r="6" fill="{col}"/>'
    return s + '</svg>'
G = '#0b6b35'
def dist(a): return '<bdi dir="ltr">' + ' ، '.join(map(ar, a)) + '</bdi>'
def sheets(sol):
    A = lambda t, blank='<span class="dots" style="min-width:16mm"></span>': f'<span class="an">{t}</span>' if sol else blank
    td = lambda t: f'<td style="text-align:center">{"<div class=an>%s</div>" % t if sol else ""}</td>'
    line = lambda t: f'<div class="an">{t}</div>' if sol else '<div class="ln"></div>'
    out = []
    # ١ الجسيمات
    c = 110; pic = ('<svg viewBox="0 0 330 220" style="width:74mm;height:auto;direction:ltr;flex:none"><g transform="translate(0,0)">' + ''.join(f'<circle cx="{c}" cy="{c}" r="{r}" fill="none" stroke="#333" stroke-width="1.6"/>' for r in (62, 96)) +
      f'<circle cx="{c}" cy="{c}" r="36" fill="#fff" stroke="#111" stroke-width="2.2"/>' + ''.join(f'<circle cx="{c+x}" cy="{c+y}" r="10" fill="{"#fff" if t else "#bbb"}" stroke="#111" stroke-width="1.6"/>' + (f'<text x="{c+x}" y="{c+y+6}" text-anchor="middle" font-size="17" font-weight="700">+</text>' if t else '') for x, y, t in ((0,-20,1),(19,-6,0),(12,16,1),(-12,16,0),(-19,-6,1),(0,2,0))) +
      ''.join(f'<circle cx="{x}" cy="{y}" r="10" fill="#111"/><rect x="{x-5}" y="{y-1.4}" width="10" height="2.8" fill="#fff"/>' for x, y in ((c,48),(c,172),(206,c))) +
      f'<path d="M{c} 90 L232 34 M129 104 L232 80 M216 {c} L232 126" stroke="#111" stroke-width="1.4" fill="none"/>' + ''.join(f'<circle cx="246" cy="{y}" r="13" fill="#111"/><text x="246" y="{y+6}" text-anchor="middle" font-size="16" font-weight="700" fill="#fff">{ar(n)}</text>' for n, y in ((1,34),(2,80),(3,126))) + '</g></svg>')
    out.append(('التعلم بالنمذجة', 'جسيمات الذرة الثلاثة', f'<p class="ins"><b>تأمّل نموذج الذرة، ثم أكمل الجدول:</b></p><div class="row" style="flex:none;align-items:center;gap:3mm"><div style="flex:1"><table class="t"><tbody><tr><th style="width:12%">رقمه</th><th>اسم الجسيم</th><th>شحنته</th><th>مكانه</th></tr>' +
      ''.join(f'<tr><td style="text-align:center;height:2.3em">{ar(i)}</td>{td(a)}{td(b)}{td(d)}</tr>' for i, (a, b, d) in enumerate((('بروتون', 'موجبة', 'النواة'), ('نيوترون', 'متعادلة', 'النواة'), ('إلكترون', 'سالبة', 'المستويات')), 1)) + f'</tbody></table></div>{pic}</div>'
      f'<p><b>أكمل:</b> في الذرة المتعادلة: عدد البروتونات = عدد {A("الإلكترونات")} = العدد {A("الذري")}</p><p>عدد النيوترونات = العدد {A("الكتلي")} − العدد {A("الذري")}</p>'))
    # ٢ ترتيب الخطوات
    st = [('ضع البروتونات والنيوترونات في النواة.', 3), ('اقرأ العدد الذري والعدد الكتلي من مفتاح العنصر.', 1), ('وزّع الإلكترونات من المستوى الأقرب إلى الأبعد.', 4), ('احسب عدد البروتونات والإلكترونات والنيوترونات.', 2)]
    out.append(('الترتيب والتسلسل', 'خطوات بناء الذرة وتوزيع إلكتروناتها', '<p class="ins"><b>رتّب خطوات بناء الذرة بكتابة الرقم (١–٤) في المربع:</b></p>' + ''.join(f'<p><span class="sq">{ar(n) if sol else ""}</span> {t}</p>' for t, n in st) +
      '<p class="ins"><b>أكمل سعة كل مستوى (أقصى عدد من الإلكترونات = <bdi dir="ltr">٢ن²</bdi>):</b></p><table class="t"><tbody><tr><th>المستوى</th><th>الأول (الأقرب)</th><th>الثاني</th><th>الثالث</th></tr><tr><td style="height:2.2em"><b>سعته</b></td>' + ''.join(td(ar(x)) for x in (2, 8, 18)) + '</tr></tbody></table>'
      f'<p><b>القاعدة:</b> لا ننتقل إلى مستوى جديد حتى {A("يمتلئ المستوى الذي قبله", "<span class=dots style=min-width:60mm></span>")}</p>'))
    # ٣ مثال محلول ثم تطبيق
    def ex(t, z, m, lv, show):
        f = lambda v: f'<b>{ar(v)}</b>' if show == 1 else (f'<span class="an">{ar(v)}</span>' if sol else '<span class="dots" style="min-width:9mm"></span>'); on = show == 1 or sol
        return f'<div class="col box"><h4>{t}</h4><div>الذري: {ar(z)} &nbsp; الكتلي: {ar(m)}</div><div class="row" style="flex:none;align-items:center"><div style="flex:1;line-height:1.85;white-space:nowrap">البروتونات: {f(z)}<br>الإلكترونات: {f(z)}<br>النيوترونات: {"<bdi dir=ltr>" + ar(m) + " − " + ar(z) + "</bdi> = " if show == 1 else ""}{f(m - z)}<br>المستوى الأول: {f(lv[0])}<br>المستوى الثاني: {f(lv[1])}</div><div>{atom(lv if on else (), 2, "", "31mm", col="#111" if show == 1 else G)}</div></div></div>'
    out.append(('التعلم بالنمذجة', 'خطوات بناء الذرة وتوزيع إلكتروناتها', '<p class="ins"><b>ادرس المثال المحلول، ثم ابنِ ذرة الأكسجين بالطريقة نفسها:</b></p><div class="row" style="flex:none">' + ex('مثال محلول: الكربون', 6, 12, (2, 4), 1) + ex('دورك: الأكسجين', 8, 16, (2, 6), 0) + f'</div><p><b>التوزيع الإلكتروني:</b> الكربون: {dist((2, 4))} &nbsp;&nbsp; الأكسجين: {A(dist((2, 6)), "<span class=dots style=min-width:26mm></span>")}</p>'))
    # أربعة مستويات فأكثر، ثم الموقع من التوزيع، ثم العناصر الانتقالية
    R4 = [('بوتاسيوم K', 19, (2, 8, 8, 1)), ('كالسيوم Ca', 20, (2, 8, 8, 2)), ('بروم Br', 35, (2, 8, 18, 7)), ('كريبتون Kr', 36, (2, 8, 18, 8))]
    out.append(('الترتيب والتسلسل', 'خطوات التوزيع على 4 مستويات فأكثر', f'<p class="ins"><b>أكمل القاعدة:</b></p><p>نضع في المستوى الأول {A("٢")}، ثم ننظر إلى الباقي في كل مستوى:</p><p>• إن كان الباقي {A("٨")} أو أقل وضعناه كله، وهذا هو المستوى {A("الأخير")}.</p><p>• إن كان أكثر من ٨ وضعنا أكبر عدد ممكن من ٨ أو {A("١٨")} أو ٣٢، حسب السعة.</p>'
      '<p class="ins"><b>طبّق القاعدة على العناصر الآتية:</b></p><table class="t"><colgroup><col style="width:26%"></colgroup><tbody><tr><th>العنصر</th><th>إلكتروناته</th><th>المستوى ١</th><th>المستوى ٢</th><th>المستوى ٣</th><th>المستوى ٤</th></tr>' + ''.join(f'<tr><td style="height:2.2em"><b>{n}</b></td><td style="text-align:center">{ar(z)}</td>' + ''.join(td(ar(x)) for x in lv) + '</tr>' for n, z, lv in R4) + '</tbody></table>'))
    L4 = [((2, 8, 5), 3, 5, 15), ((2, 8, 8, 1), 4, 1, 1), ((2, 8, 18, 7), 4, 7, 17), ((2, 8, 18, 8, 2), 5, 2, 2)]
    out.append(('حل المشكلات', 'حدّد موقع العنصر من توزيعه', f'<p class="ins"><b>أكمل:</b> رقم الدورة = عدد {A("المستويات")}. &nbsp; ورقم المجموعة من إلكترونات المستوى {A("الأخير")}: (١ أو ٢) كما هو، و(٣ إلى ٨) نضيف إليه {A("١٠")}.</p>'
      '<p class="ins"><b>اكتشف موقع كل عنصر ممثل من توزيعه:</b></p><table class="t"><tbody><tr><th>التوزيع</th><th>عدد المستويات</th><th>رقم الدورة</th><th>إلكترونات الأخير</th><th>رقم المجموعة</th></tr>' + ''.join(f'<tr><td style="text-align:center;height:2.3em"><b>{dist(d)}</b></td>{td(ar(p))}{td(ar(p))}{td(ar(e))}{td(ar(g))}</tr>' for d, p, e, g in L4) + '</tbody></table>'
      f'<p><b>من أنا؟</b> عنصر ممثل في الدورة ٤ والمجموعة ١٦. توزيعي: {A(dist((2, 8, 18, 6)), "<span class=dots style=min-width:34mm></span>")}</p>'))
    T4 = [('تيتانيوم Ti', 22, 4, 2, 2, (2, 8, 10, 2), 4), ('منجنيز Mn', 25, 7, 2, 5, (2, 8, 13, 2), 7), ('زنك Zn', 30, 12, 2, 10, (2, 8, 18, 2), 12), ('نحاس Cu *', 29, 11, 1, 10, (2, 8, 18, 1), 11)]
    out.append(('الترتيب والتسلسل', 'خطوات توزيع العناصر الانتقالية', f'<p class="ins"><b>مثال محلول: الحديد (٢٦):</b> أول ١٨ مثل الأرجون {dist((2, 8, 8))}، والباقي ٨. نضع ٢ في الرابع، ونضيف ٦ إلى الثالث: ٨ + ٦ = ١٤. التوزيع: {dist((2, 8, 14, 2))}، والمجموعة: ٢ + ٦ = ٨.</p>'
      '<p class="ins"><b>أكمل الجدول بالطريقة نفسها:</b></p><table class="t"><colgroup><col style="width:23%"><col style="width:13%"><col style="width:12%"><col style="width:14%"><col style="width:24%"><col style="width:14%"></colgroup><tbody><tr><th>العنصر</th><th>الباقي بعد ١٨</th><th>في الرابع</th><th>يضاف إلى الثالث</th><th>التوزيع</th><th>المجموعة</th></tr>' + ''.join(f'<tr><td style="height:2.3em"><b>{n}</b> ({ar(z)})</td>{td(ar(b))}{td(ar(s))}{td(ar(x))}{td(dist(d))}{td(ar(g))}</tr>' for n, z, b, s, x, d, g in T4) + '</tbody></table>'
      f'<p><b>أكمل:</b> تُضاف إلكترونات العناصر الانتقالية إلى المستوى {A("قبل الأخير", "<span class=dots style=min-width:34mm></span>")}. &nbsp; (* حالة خاصة: ١ في الرابع)</p>'))
    # ٤ جدول المختبر
    E = [('نيتروجين N', 7, 14, (2, 5, 0)), ('فلور F', 9, 19, (2, 7, 0)), ('صوديوم Na', 11, 23, (2, 8, 1)), ('ألومنيوم Al', 13, 27, (2, 8, 3)), ('كلور Cl', 17, 35, (2, 8, 7))]
    out.append(('التعلم بالتجريب (المختبر الافتراضي)', 'مختبر البناء الذري: ابنِ الذرة بيدك', '<style>#shOv .ab5 th{font-size:.7em!important;padding:1mm .5mm!important}</style><p class="ins"><b>ابنِ كل ذرة في المختبر أو على الورق، ثم سجّل النتائج:</b></p><table class="t ab5"><colgroup><col style="width:20%"></colgroup><tbody><tr><th>العنصر</th><th>العدد الذري</th><th>العدد الكتلي</th><th>بروتونات</th><th>نيوترونات</th><th>إلكترونات</th><th>المستوى<br>١</th><th>المستوى<br>٢</th><th>المستوى<br>٣</th></tr>' +
      ''.join(f'<tr><td style="height:2.25em"><b>{n}</b></td><td style="text-align:center">{ar(z)}</td><td style="text-align:center">{ar(m)}</td>' + ''.join(td(ar(x)) for x in (z, m - z, z) + lv) + '</tr>' for n, z, m, lv in E) + f'</tbody></table><div class="q"><span class="qn">؟</span><div class="qb"><div class="qt">ماذا أستنتج عن طريقة ملء المستويات؟</div>{line("نملأ الأقرب إلى النواة أولًا، ثم ننتقل إلى الأبعد.")}</div></div>'))
    # ٥ ارسم الإلكترونات
    D = [('ليثيوم Li', 3, (2, 1)), ('نيون Ne', 10, (2, 8)), ('ماجنسيوم Mg', 12, (2, 8, 2)), ('كبريت S', 16, (2, 8, 6))]
    out.append(('التعلم بالنمذجة', 'مختبر البناء الذري: ابنِ الذرة بيدك', '<p class="ins"><b>ارسم إلكترونات كل ذرة (●) على مستوياتها، ثم اكتب التوزيع:</b></p><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:2mm">' +
      ''.join(f'<div class="box" style="text-align:center"><h4 style="text-align:center">{n}</h4><div>الإلكترونات: {ar(z)}</div>{atom(lv if sol else (), 3, "\u202d+" + ar(z) + "\u202c", "41mm", col=G)}<div>التوزيع: {A(dist(lv), "<span class=dots style=min-width:20mm></span>")}</div></div>' for n, z, lv in D) + '</div><p class="ins">تذكّر: الأول ٢، ثم الثاني ٨، ثم الباقي في الثالث.</p>'))
    # ٦ اكتشف الخطأ
    X = [('ليثيوم: ٣ إلكترونات', (3,), 'خطأ', 'الأول لا يتسع لأكثر من ٢'), ('أكسجين: ٨ إلكترونات', (2, 6), 'صحيح', 'امتلأ الأول، والباقي في الثاني'), ('صوديوم: ١١ إلكترونًا', (2, 9), 'خطأ', 'الثاني لا يتسع لأكثر من ٨')]
    out.append(('التعلم باللعب (المسابقات)', 'تحدّي النماذج: أيّها صحيح؟', '<p class="ins"><b>اكتب (صحيح) أو (خطأ) تحت كل نموذج، ثم اذكر السبب:</b></p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:2.5mm">' +
      ''.join(f'<div class="box" style="text-align:center"><h4 style="text-align:center">{t}</h4>{atom(lv, 2, "", "31mm")}<div>( {A(v, "<span class=dots style=min-width:22mm></span>")} )</div><div style="text-align:right">السبب:{line(w)}</div></div>' for t, lv, v, w in X) + '</div>'
      f'<p><b>من أنا؟</b> توزيعي {dist((2, 8, 7))} وعدد إلكتروناتي {A("١٧")} فأنا عنصر {A("الكلور", "<span class=dots style=min-width:26mm></span>")}</p>'))
    return out
def hs(st, tt, body, k, sol):
    who = '<div class="solb">✅ نموذج الحل</div>' if sol else '<div class="who">الاسم: <span></span><br>الفصل: <span class="sm"></span> &nbsp; المجموعة: <span class="sm"></span></div>'
    ft = '<span><b>نموذج إجابة للمعلم</b></span>' if sol else '<span class="sa">التقييم الذاتي: <span>أتقنت ✔</span><span>أحتاج مساعدة ✋</span></span>'
    return f'<div class="hs" data-ab="1"><div class="hd"><div class="st"><small>الاستراتيجية المطبقة</small><b>{st}</b></div><div class="mid"><div class="tt">{tt}</div><div class="ss">علوم الثالث المتوسط · ورقة تطبيق الاستراتيجية · أثناء الدرس · ورقة {ar(k)}</div></div>{who}</div><div class="body">{body}</div><div class="ft"><span>درس اتحاد الذرات · مدرسة أبي الدرداء المتوسطة · المعلم: علي طاهر البقاشي</span>{ft}</div></div>'
async def main():
    from playwright.async_api import async_playwright
    F = f'{REPO}/sheets/{LID}'; st, bd = open(F + '.html', encoding='utf-8').read().split('</style>', 1); solst = open(f'{REPO}/sheets/g7s2-c7-l1-sol.html', encoding='utf-8').read().split('</style>', 1)[0]
    pgs = [p for p in re.split(r'(?=<div class="pg">)', re.sub(r'</div>\s*$', '', bd))[1:] if 'data-ab' not in p]; cut = '<div class="cut"></div>'
    S = sheets(0); new = ['<div class="pg">' + hs(*s, i + 2, 0) + cut + hs(*s, i + 2, 0) + '</div>' for i, s in enumerate(S)]
    old = [re.sub(r'· ورقة [٠-٩]+</div>', f'· ورقة {ar(k)}</div>', p) for k, p in zip([1] + list(range(len(S) + 2, len(S) + 2 + len(pgs))), pgs)]
    Z = [hs(*s, i + 2, 1) for i, s in enumerate(sheets(1))]
    # حلول بقية أوراق الدرس (من solve.py) تبقى، وتدخل بينها حلول الأوراق الست بالترقيم نفسه
    solst, sb = open(F + '-sol.html', encoding='utf-8').read().split('</style>', 1); END = 'نموذج إجابة للمعلم</b></span></div></div>'
    os_ = [x.split(END)[0] + END for x in sb.split('<div class="hs"')[1:] if not x.startswith(' data-ab')]; os_ = ['<div class="hs"' + re.sub(r'· ورقة [٠-٩]+</div>', f'· ورقة {ar(k)}</div>', x, count=1) for k, x in zip([1] + list(range(len(S) + 2, len(S) + 2 + len(os_))), os_)]
    if len(os_) != len(pgs): sys.exit(f'عدد الحلول {len(os_)} لا يطابق الأوراق {len(pgs)}')
    Z = os_[:1] + Z + os_[1:] + ['']
    docs = [(F, st, ''.join(old[:1] + new + old[1:]), 0), (F + '-sol', solst, ''.join('<div class="pg">' + Z[i] + cut + Z[i + 1] + '</div>' for i in range(0, len(Z) - 1, 2)), 1)]
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for f, s, d, sol in docs:
            tmp = REPO + '/_tmp_ab.html'; open(tmp, 'w', encoding='utf-8').write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>body{margin:0}</style></head><body><div id="shOv">' + s + '</style><div class="shdoc">' + d + '</div></div></body></html>')
            g = await b.new_page(); await g.goto('file://' + tmp); await g.evaluate('document.fonts.ready'); await g.wait_for_timeout(300); os.remove(tmp)
            r = await g.evaluate(FIT.replace("querySelectorAll('.body')", "querySelectorAll('[data-ab] .body')"), 15); print(os.path.basename(f), 'فيض/خط صغير:', r, await g.evaluate("[...document.querySelectorAll('[data-ab] .body')].map(b=>b.style.fontSize).join(' ')"))
            open(f + '.html', 'w', encoding='utf-8').write(s + '</style>' + await g.evaluate("document.querySelector('#shOv .shdoc').outerHTML"))
            await g.evaluate(EMO); await g.pdf(path=f + '.pdf', width='210mm', height='297mm', print_background=True); await g.close()
        await b.close()
    ix = json.load(open(REPO + '/sheets/index.json')); ix[LID] = {'file': f'sheets/{LID}.pdf', 'n': len(old) + len(S), 'sol': f'sheets/{LID}-sol.pdf'}; json.dump(ix, open(REPO + '/sheets/index.json', 'w'), ensure_ascii=False, indent=1)
if __name__ == '__main__': asyncio.run(main())
