# -*- coding: utf-8 -*-
"""إجابات أوراق الدروس التي تُكتب بحسب المحطة: sol/st/<درس>.txt
   «من-إلى|الجواب|حقيقة|حقيقة…» يملأ كل أوراق المحطة بحسب نوع الاستراتيجية، و«#رقم|…» إجابة خاصة بورقة واحدة (و س>ج لخلايا الصف الواحد).
   «?رقم|رقم السؤال|رقم الخيار» يحدد الخيار الصحيح إن لم يوجد في بيانات الدرس."""
import re, os, glob
HERE = os.path.dirname(os.path.abspath(__file__))
CODE = [('H', 'الرقم في المجموعة'), ('P', 'أتوقّع</h4>'), ('M', 'فكّر (وحدك)'), ('LAB', 'ماذا فعلنا / غيّرنا'), ('TEAM', 'عضو المجموعة'), ('GAME', 'سؤال الفريق'), ('MAP', 'class="cx'), ('CH', 'class="cw"'), ('FR', 'class="fq"'),
  ('GOAL', 'أتقنته'), ('DISC', '🔍 الأدلة'), ('TALK', 'رأي الطالب'), ('KWL', 'ماذا أعرف'), ('EXIT', 'أشياء تعلّمتها'), ('PROB', 'المعطيات'), ('CLASS', 'المجموعة: '), ('VENN', 'class="venn"'), ('SEE', 'ما أراه'), ('ERR', 'الفكرة الخاطئة'), ('ANAL', 'المشبَّه به'), ('JIG', 'بطاقة الخبير')]
NEED = {'H': 1, 'P': 3, 'M': 2, 'LAB': 7, 'TEAM': 3, 'GAME': 6, 'MAP': 6, 'CH': 4, 'FR': 4, 'GOAL': 3, 'DISC': 2, 'TALK': 2, 'KWL': 3, 'EXIT': 5, 'PROB': 3, 'CLASS': 3, 'VENN': 5, 'SEE': 6, 'ERR': 2, 'ANAL': 9}
def code(b):
    for k, v in CODE:
        if v in b: return k
    return 'X'
def load(lid):
    f = f'{HERE}/sol/st/{lid}.txt'; S, O, Q = {}, {}, {}
    if not os.path.exists(f): return None
    for l in open(f, encoding='utf-8'):
        l = l.strip()
        if not l: continue
        k, *v = [x.strip() for x in l.split('|')]
        if k[0] == '#': O[int(k[1:])] = [y.strip() for x in v for y in x.split('>')]
        elif k[0] == '?': Q[(int(k[1:]), int(v[0]))] = int(v[1])
        else:
            a, _, b = k.partition('-')
            for i in range(int(a), int(b or a) + 1): S[i] = v
    return S, O, Q
C = 'A-Za-z0-9₀-₉₋₊⁰¹²³⁴-⁹⁺⁻'
RUN = re.compile(f'(?<![{C}])[{C}][{C}()]*(?:\\s*[+→–=−×÷]\\s*[{C}][{C}()]*)*')
def iso(t):   # الصيغ والمعادلات تُقرأ من اليسار إلى اليمين
    return RUN.sub(lambda m: '\u2066' + m[0] + '\u2069' if re.search('[A-Za-z]', m[0]) and len(m[0]) > 1 else m[0], t.replace('\u200f', ''))
def slots(i, b, D):
    v, w = _slots(i, b, D); return [iso(x) for x in v], w
def _slots(i, b, D):
    """(قائمة الفراغات، ملاحظة نقص)"""
    S, O, _ = D; k = code(b); o = O.get(i); s = S.get(i); w = ''
    if o is None and s is None: return [], f'{i} بلا إجابة ({k})'
    A, F = (s[0], s[1:]) if s else ('', [])
    j = lambda x: ' • '.join(x) or '-'
    if o and k == 'LAB': o = (o + ['-'] * 6)[:6] + [o[6] if len(o) > 6 else A]; return ['يُقبل أي توقّع معلّل'] + o, '' if o[5] != '-' and o[6] else f'{i} مختبر ناقص'
    if o and k == 'GAME': r = [y for a, q in zip(o[::2], o[1::2]) for y in (a, q, '١٠')]; return (r + ['-'] * 9)[:9], '' if len(o) in (6,) else f'{i} مسابقة {len(o)}'
    if o:
        if k == 'X' or len(o) == NEED.get(k, len(o)) or k in ('CLASS', 'JIG', 'TEAM'): 
            if k == 'M': o = [o[0], '-', 'مقارنة الإجابتين وإكمال الناقص', o[1]]
            if k == 'H': o = ['-', o[0], '-']
            if k == 'TALK': o = ['يكتبه الطالب', 'يكتبه الزميل', o[1]]
            if k == 'TEAM' and len(o) == 4: o = [x for q, f in enumerate(o[:3]) for x in ('العضو ' + '١٢٣'[q], f, f'@3:{o[3]}' if q == 0 else '@skip')]
            if k == 'GOAL': o = [x for f in o for x in (f, 'يضع ✔', 'يضع ✔')]
            if k == 'EXIT': o = [j(o[:3]), j(o[3:]), 'يُقبل أي سؤال مرتبط بالدرس']
            return o, ''
        w = f'{i} {k} عدد {len(o)} بدل {NEED[k]}'; return o, w
    n = len(F)
    def need(m):
        nonlocal w
        if n < m: w = f'{i} {k} يحتاج {m} حقائق لديه {n}'
        return (F + ['-'] * m)[:m]
    if k == 'H': return ['-', A, F[0] if F else '-'], w
    if k == 'P': return ['يُقبل أي توقّع معلّل', need(1)[0], A], w
    if k == 'M': return ['يكتب الطالب فكرته أولًا', '-', 'مقارنة الإجابتين وإكمال الناقص', A + (' • ' + F[0] if F else '')], w
    if k == 'TEAM': return [x for q, f in enumerate(need(3)) for x in ('العضو ' + '١٢٣'[q], f, f'@3:{A}' if q == 0 else '@skip')], w
    if k == 'MAP': return need(6), w
    if k == 'CH': return need(4), w
    if k == 'GOAL': return [x for f in need(3) for x in (f, 'يضع ✔', 'يضع ✔')], w
    if k == 'DISC': return [j(need(2)[:3] + F[2:3]), A], w
    if k == 'TALK': return ['يكتبه الطالب', 'يكتبه الزميل', A], w
    if k == 'EXIT': f = need(5); return [j(f[:3]), j(f[3:5]), 'يُقبل أي سؤال مرتبط بالدرس'], w
    if k == 'KWL': return ['ما يعرفه الطالب، مثل: ' + need(1)[0], 'يُقبل أي سؤال مرتبط بالدرس', A], w
    return [], f'{i} {k} يحتاج سطرًا خاصًّا'
