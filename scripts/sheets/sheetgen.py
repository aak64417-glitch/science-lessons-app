# -*- coding: utf-8 -*-
"""مولّد أوراق تطبيق الاستراتيجيات لأي درس: إطار نشاط بحسب نوع الاستراتيجية + أسئلة تحقّق المحطة نفسها من الدرس."""
import json, re, sys, glob, os
sys.argv = sys.argv[:1] if __name__ != '__main__' else sys.argv
import build as B
from build import L, T, Q, D, CH, BANK

SKIP = ('eval', 'book', 'chrev', 'contest', 'review', 'rv')
AR = '٠١٢٣٤٥٦٧٨٩'
def ar(i): return ''.join(AR[int(c)] for c in str(i))
LET = 'أبجد'

def mcq(no, q):
    opts = ''.join(f'<span class="op"><b>{LET[i]}</b> {o}</span>' for i, o in enumerate(q['o']))
    return Q(no, q['q'] + ' <small class="hint">(ضع دائرة حول الإجابة الصحيحة)</small>', f'<div class="ops">{opts}</div>')

def boxes(items, h=None):   # صناديق متجاورة بعناوين وأسطر
    return '<div class="row" style="flex:none">' + ''.join(f'<div class="col box"><h4>{t}</h4>{p}{L(k)}</div>' for t, p, k in items) + '</div>'

def listfrom(title):   # «… : أ، ب، ج» → [أ، ب، ج]
    t = title.split(':')[-1] if ':' in title else ''
    parts = [x.strip(' ؟') for x in re.split(r'،| و(?=ال)', t) if x.strip()]
    return parts if 2 <= len(parts) <= 4 else None

OV = {
 ('g7-c6-l2','climate'): dict(table=(['المناخ', 'سرعة التجوية الكيميائية', 'السبب'], ['حار رطب (استوائي)', 'حار جاف', 'بارد'])),
 ('g7-c6-l2','mass'): dict(table=(['الحركة', 'سرعتها', 'كيف تحدث؟'], ['الزحف', 'السقوط', 'الانزلاق الصخري', 'التدفق الطيني'])),
 ('g7-c6-l2','mech'): dict(cause=['يتجمد الماء في شقوق الصخر', 'تنمو الجذور داخل الشقوق', 'يتكرر التجمد والانصهار']),
 ('g7-c6-l2','icewind'): dict(cause=['تتحرك جليدية في وادٍ على شكل حرف V', 'تنحت الرياح الصخرة بالرمال', 'تتباطأ الرياح']),
 ('g7-c6-l2','bk_icew'): dict(center='التعرية بالجليد والرياح'),
 ('g7-c5-l1','common'): dict(table=(['المجموعة', 'تتكوّن من', 'أهميتها / مثال'], ['المعادن السليكاتية', 'الكربونات'])),
 ('g7-c5-l1','classify'): dict(table=(['العينة', 'هل تنجذب إلى المغناطيس؟', 'هل تفور مع الحمض؟'], ['', '', '', ''])),
 ('g7-c5-l2','igcmp'): dict(venn=('النارية السطحية', 'النارية الجوفية')),
 ('g7-c5-l2','living'): dict(venn=('الأحفورة', 'المخلوق الحي القريب منها')),
 ('g7-c5-l2','meta'): dict(cause=['الضغط الكبير', 'الحرارة المرتفعة (دون الانصهار)', 'ارتفاع الحرارة حتى الانصهار']),
 ('g7-c5-l2','foli'): dict(table=(['الصخور المتورّقة', 'الصخور غير المتورّقة'], None)),
 ('g7-c5-l2','compare'): dict(table=(['وجه المقارنة', 'النارية', 'الرسوبية', 'المتحولة'], ['كيف تتكوّن؟', 'أنواعها', 'أمثلة'])),
 ('g7-c5-l2','rsort'): dict(table=(['رقم العينة', 'نوع الصخر (ناري / رسوبي / متحول)', 'الدليل الذي اعتمدت عليه'], ['١', '٢', '٣', '٤'])),
}
CUR = ['']
def frame(s, ant):
    n = s['st']['n']; gq = s['gq']; title = s['title']; ov = OV.get((CUR[0], s['id']), {})
    if 'table' in ov:
        hd, rows = ov['table']
        rr = [[r] + [''] * (len(hd) - 1) for r in rows] if rows else [[''] * len(hd) for _ in range(4)]
        return f'<p class="ins"><b>{gq}</b></p>' + T(hd, rr, None, 10), 1
    if 'cause' in ov:
        return f'<p class="ins"><b>{gq}</b></p>' + T(['السبب', '⬅', 'النتيجة'], [[c, '⬅', ''] for c in ov['cause']], ['44%', '8%', '48%'], 10), 1
    if 'venn' in ov:
        a, b = ov['venn']
        return f'<p class="ins"><b>{gq}</b></p><div class="venn"><div class="vc a"><b>{a}</b></div><div class="vm">أوجه الشبه</div><div class="vc b"><b>{b}</b></div></div>', 1
    if 'center' in ov:
        return f'<p class="ins"><b>{gq}</b></p><div class="cmap"><div class="cn">' + ov['center'] + '</div>' + ''.join(f'<div class="cx x{i}"></div>' for i in range(6)) + '</div>', 1
    has = lambda *ks: any(k in n for k in ks)
    if has('دليل التوقع') and ant:
        return ('<p class="ins">اكتب (موافق) أو (غير موافق) قبل القراءة، ثم عُد إليها بعد الدرس.</p>' +
                T(['م', 'العبارة', 'قبلها', 'بعدها'], [[ar(i + 1), a, '', ''] for i, a in enumerate(ant[:5])], ['6%', '62%', '16%', '16%'], 8)), 0
    if has('توقّع، لاحظ، فسّر', 'توقع، لاحظ، فسر'):
        return f'<p class="ins"><b>{gq}</b></p>' + boxes([('🔮 أتوقّع', '', 2), ('👀 ألاحظ', '', 2), ('💡 أفسّر', '', 2)]), 1
    if has('أرى، أفكّر، أتساءل'):
        return f'<p class="ins"><b>{gq}</b></p>' + boxes([('👁 ماذا أرى؟', '', 3), ('🧠 بماذا أفكّر؟', '', 3), ('❓ ماذا أتساءل؟', '', 3)]), 1
    if has('فكّر، زاوج، شارك'):
        return f'<p class="ins"><b>{gq}</b></p>' + boxes([('🧠 فكّر (وحدك)', '', 2), ('👥 زاوج (مع زميلك)', '<p>اسم الزميل: ' + D + '</p>', 1), ('📣 شارك (فكرتنا)', '', 2)]), 1
    if has('بطاقة الخروج'):
        return ('<div class="row" style="flex:none"><div class="col box"><h4>٣ أشياء تعلّمتها</h4>' + L(3) + '</div><div class="col box"><h4>٢ معلومتان أثارتا الاهتمام</h4>' + L(2) +
                '<h4>١ سؤال ما زال لديّ</h4>' + L(1) + '</div></div><div class="tl">إشارة المرور: <span class="g">🟢 فهمت جيدًا</span><span class="y">🟡 فهمت بعضه</span><span class="r">🔴 أحتاج مساعدة</span></div>'), 0
    if has('نموذج فراير'):
        c = title.split(':')[0].split('؟')[0]
        return ('<div class="frayer"><div class="fc">' + c + '</div>' + ''.join(f'<div class="fq"><h4>{x}</h4></div>' for x in ['التعريف', 'الخصائص', 'أمثلة', 'ليست أمثلة']) + '</div>'), 1
    if has('شكل فن', 'خريطة المقارنة', 'أوجه الشبه'):
        return (f'<p class="ins"><b>{gq}</b></p><div class="venn"><div class="vc a">الأول: ' + D + '</div><div class="vm">أوجه الشبه</div><div class="vc b">الثاني: ' + D + '</div></div>'), 1
    if has('جيكسو'):
        rows = listfrom(title) or ['المجموعة ١', 'المجموعة ٢', 'المجموعة ٣']
        return ('<div class="row" style="flex:none"><div class="col box" style="flex:.8"><h4>🧑‍🔬 بطاقة الخبير</h4><p>موضوعي: ' + D + '</p><p>أهم ما تعلّمته:</p>' + L(3) + '</div><div class="col">' +
                T(['الموضوع', 'ما سمعته من الخبير'], [[r, ''] for r in rows], ['34%', '66%'], 11) + '</div></div>'), 1
    if has('الجدول المقارن', 'جدول المقارنة', 'المقارنة'):
        cols = listfrom(title) or ['', '']
        return (f'<p class="ins"><b>{gq}</b></p>' + T(['وجه المقارنة'] + cols, [['', ] + [''] * len(cols) for _ in range(3)], None, 11)), 1
    if has('السبب والنتيجة'):
        return f'<p class="ins"><b>{gq}</b></p>' + T(['السبب', '⬅', 'النتيجة'], [['', '⬅', ''] for _ in range(3)], ['46%', '8%', '46%'], 10), 1
    if has('خريطة المفاهيم', 'العصف الذهني'):
        c = title.split(':')[0].split('،')[0].split(' و')[0]
        return (f'<p class="ins"><b>{gq}</b></p><div class="cmap"><div class="cn">{c}</div>' + ''.join(f'<div class="cx x{i}"></div>' for i in range(6)) + '</div>'), 1
    if has('سلسلة', 'المنظّم التخطيطي', 'من المصدر', 'المتسلسل', 'لعب الأدوار', 'القصة'):
        lab = '✍ اكتب القصة بالترتيب' if has('لعب الأدوار', 'القصة') else '🔗 رتّب المراحل بالترتيب'
        return f'<p class="ins"><b>{gq}</b> — {lab}:</p><div class="chain">' + '<span class="ar">⬅</span>'.join(f'<div class="cb"><b>{ar(i)}</b><div class="cw"></div></div>' for i in range(1, 5)) + '</div>', 1
    if has('الصورة تتحدث', 'قراءة الشكل', 'بطاقات الكلمات', 'قراءة الصور'):
        return f'<p class="ins"><b>{gq}</b></p>' + T(['ما أراه في الصورة / الشكل', 'ما أستنتجه'], [['', ''] for _ in range(3)], ['50%', '50%'], 11), 1
    if has('اكتشف الخطأ'):
        return (f'<p class="ins"><b>{gq}</b></p><div class="row" style="flex:none"><div class="col box"><h4>❌ الفكرة الخاطئة الشائعة</h4>' + L(2) +
                '</div><div class="col box"><h4>✔ التصحيح العلمي والدليل</h4>' + L(2) + '</div></div>'), 1
    if has('التشبيه'):
        return f'<p class="ins"><b>{gq}</b></p>' + T(['المشبَّه به (من حياتنا)', 'المشبَّه (في العلم)', 'وجه الشبه'], [['', '', ''] for _ in range(3)], None, 10), 1
    if has('حل المشكلات', 'تحدّي'):
        return (f'<p class="ins"><b>{gq}</b></p><div class="row" style="flex:none"><div class="col box"><h4>📌 المعطيات</h4>' + L(2) + '</div><div class="col box"><h4>🎯 المطلوب</h4>' + L(2) +
                '</div><div class="col box"><h4>🧮 الحل والتبرير</h4>' + L(2) + '</div></div>'), 1
    if has('التصنيف', 'البطاقات المتطابقة', 'التعلم التعاوني'):
        cats = listfrom(title) or ['', '', '']
        return f'<p class="ins"><b>{gq}</b></p>' + T(cats, [[''] * len(cats) for _ in range(3)], None, 10), 1
    # التجريب / الاستقصاء / المختبر / النمذجة / المحاكاة / الاكتشاف / القرار … تقرير مختبر مصغّر
    return ('<p class="ins"><b>سؤال المحطة:</b> ' + gq + '</p><p class="ins"><b>التوقّع:</b> ' + D + D + '</p>' +
            T(['ماذا فعلنا / غيّرنا؟', 'ماذا لاحظنا؟'], [['', ''] for _ in range(3)], ['45%', '55%'], 9) +
            Q('✔', 'الاستنتاج:', L(1))), 1

EXTRA_CSS = r"""
.ops{display:grid;grid-template-columns:1fr 1fr;gap:.6mm 3mm;margin-top:.6mm}.op b{display:inline-grid;place-items:center;width:1.35em;height:1.35em;border:1.2px solid #6b2a17;border-radius:50%;font-size:.85em;color:#6b2a17;margin-inline-end:1mm}
.hint{font-size:.72em;color:#777;font-weight:500}
.tl{display:flex;gap:3mm;align-items:center;font-weight:700}.tl span{border:1.2px solid #bbb;border-radius:2mm;padding:.6mm 2.5mm}
.frayer{position:relative;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;gap:1.6mm;flex:1;min-height:52mm}.fq{border:1.3px solid #1f5f78;border-radius:2.5mm;padding:1.5mm 2.5mm}
.fc{position:absolute;inset:0;margin:auto;width:46mm;height:13mm;display:grid;place-items:center;background:#6b2a17;color:#fff;border-radius:7mm;font-weight:700;font-size:.95em;text-align:center;z-index:2;padding:0 2mm}
.venn{position:relative;flex:1;min-height:48mm;display:flex;justify-content:center}.vc{position:absolute;top:0;bottom:0;width:58%;border:1.6px solid #1f5f78;border-radius:50%;padding:3mm 6mm;font-size:.85em}.vc input{display:none}
.vc.a{right:2%}.vc.b{left:2%;text-align:left}.vm{position:absolute;top:44%;font-weight:700;color:#6b2a17;font-size:.85em}
.cmap{position:relative;flex:1;min-height:46mm}.cn{position:absolute;inset:0;margin:auto;width:48mm;height:fit-content;min-height:12mm;padding:1.5mm 2mm;display:grid;place-items:center;border-radius:6mm;background:#1f5f78;color:#fff;font-weight:700;text-align:center;font-size:.9em}
.cx{position:absolute;width:30%;height:28%;border:1.3px dashed #6b2a17;border-radius:3mm}.x0{right:0;top:0}.x1{left:35%;top:0}.x2{left:0;top:0}.x3{right:0;bottom:0}.x4{left:35%;bottom:0}.x5{left:0;bottom:0}
"""
B.CSS += EXTRA_CSS

def antof(lid):
    h = open(f'{B.REPO}/lessons/{lid}.html', encoding='utf-8').read()
    for a in re.findall(r'assets/([0-9a-f]{16})\.js', h):
        t = open(f'{B.REPO}/assets/{a}.js', encoding='utf-8').read()
        m = re.search(r'ANT=\[(.*?)\];', t, re.S)
        if m: return re.findall(r"\['([^']+)',(?:true|false|!0|!1)", m.group(1))
    return None

def sheets_for(d, lid, nchk=2):
    ant = antof(lid); out = []; CUR[0] = lid
    for s in d['screens']:
        if not s.get('st') or s['id'] in SKIP: continue
        body, k = frame(s, ant)
        chks = s.get('checks') or []
        nk = min(nchk if k else 0, len(chks))
        body += ''.join(mcq(ar(i + 1), q) for i, q in enumerate(chks[:nk]))
        g = [x for x in d['goals'] if x['id'] == s.get('goal')]
        out.append(dict(st=s['st']['n'], title=s['title'], goal=('الهدف ' + ar(g[0]['no'])) if g else 'أهداف الدرس', page=s.get('page') or '', body=body, sid=s['id']))
    return out

if __name__ == '__main__':
    lid, outp, grade = sys.argv[1], sys.argv[2], sys.argv[3]
    d = json.load(open(f'/home/claude/sheets/data/{lid}.json'))
    B.GRADE = grade; B.LESSON = d['title']
    S2 = sheets_for(d, lid, 2)
    over = B.render(S2, outp)
    if over:   # ورقة مزدحمة: نقلل أسئلة التحقق فيها
        bad = {i // 2 for i, _, _ in over}
        for i in bad:
            s = [x for x in d['screens'] if x['id'] == S2[i]['sid']][0]
            S2[i] = sheets_for(dict(d, screens=[s]), lid, 1)[0]
        over = B.render(S2, outp)
    B.save_frag(outp.replace('.pdf', '.html'))
    print(lid, len(S2), 'sheets; overflow:', over)
