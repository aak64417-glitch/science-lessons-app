# -*- coding: utf-8 -*-
"""أوراق الاستراتيجيات لجميع الدروس (نصف صفحة، نسختان في A4): لكل محطة واستراتيجيتها ورقة من محتوى المحطة نفسه، دون إجابات.
   المدخل: ext.json وcrawl.json (مستخرجان من الدروس بالمتصفح). التشغيل: python3 gen_all.py ext.json crawl.json [درس…]"""
import json, re, sys, os, random
ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build as B
import sheetgen as G
from build import L, T, Q, D, BANK
from sheetgen import mcq, boxes, frame, ar
REPO = B.REPO
B.CSS += '''
.hd .st b{font-size:15.5pt}.frayer .fq:nth-child(n+4){display:flex;flex-direction:column;justify-content:flex-end}.cols3{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm}
.case{border:1.3px solid #e0b64a;background:#fff8e1;border-radius:2.5mm;padding:1.6mm 2.6mm}
.mt{display:grid;grid-template-columns:1fr 1.5fr;gap:1.2mm 5mm}.mt div{border:1.2px solid #8aa;border-radius:2mm;padding:1mm 2mm}.mt b{color:#6b2a17}
.sq{display:inline-block;width:7mm;height:6mm;border:1.3px solid #6b2a17;border-radius:1.5mm;vertical-align:middle;margin-inline-end:2mm}
'''
# نوع النشاط ← الاستراتيجية: مطابق لأولوية الشريط في tools/s2std.js
ST = [l for l in re.findall(r"\['(\w+)', '([^']+)'\]", open(REPO + '/tools/s2std.js', encoding='utf-8').read())]

def strip(s):
    s = re.sub(r'<br\s*/?>', ' ', str(s or '')); s = re.sub(r'<[^>]+>', '', s)
    s = re.sub(r'[\U0001F000-\U0001FAFF\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200d]', '', s)
    return re.sub(r'\s+', ' ', s).strip(' ·-')
def ard(s): return re.sub(r'\d', lambda m: '٠١٢٣٤٥٦٧٨٩'[int(m.group())], re.sub(r'(?<=\d)\.(?=\d)', '٫', s))
def X(s): return ard(strip(s))
def cut(s, n):
    s = X(s)
    if len(s) <= n: return s
    c = s[:n]; k = max(c.rfind('؛'), c.rfind('. '), c.rfind('،')); return (c[:k] if k > n * .5 else c.rsplit(' ', 1)[0]) + '…'
def shuf(a, seed): a = list(a); random.Random(seed).shuffle(a); return a
def ins(t): return f'<p class="ins"><b>{t}</b></p>'
def qs(items, k, ln=1): return ''.join(Q(ar(i + 1), cut(q, 190), L(ln)) for i, q in enumerate(items[:k]))
def mq(no, q, o): return mcq(no, {'q': cut(q, 210), 'o': [X(x) for x in o[:4]]})

def body(t, bl, k, page):
    """k مستوى الاختصار: ٠ كامل، ١ و٢ أقصر (إذا فاضت الورقة)."""
    b = bl[0]
    if t == 'hero': return f'<div class="case">{cut(b.get("text"), 330 - 110 * k)}</div>' + ins('؟ ' + cut(b['q'], 160)) + boxes([('🔮 أتوقّع', '', 2), ('👀 ألاحظ', '', 2), ('💡 أفسّر', '', 2)])
    if t == 'detective': return f'<div class="case">{cut(b.get("case"), 260 - 70 * k)}</div>' + T(['الدليل', 'ماذا يدل؟'], [[cut(c, 80), ''] for c in b['clues'][:3]], ['50%', '50%'], 8) + mq('؟', b['q'], b['o'])
    if t == 'poe': return ins(cut(b['q'], 230 - 50 * k)) + ('<div class="ops">' + ''.join(f'<span class="op"><b>{G.LET[i]}</b> {X(o)}</span>' for i, o in enumerate((b.get('opts') or [])[:4])) + '</div>') + boxes([('🔮 ما توقّعك؟ ولماذا؟', '', 2), ('👀 ماذا لاحظت؟', '', 2), ('💡 التفسير', '', 2)])
    if t == 'tps': return ins(cut(b['q'], 260 - 60 * k)) + boxes([('🧠 فكّر (وحدك)', '', 3), ('👥 زاوج (مع زميلك)', '<p>الزميل: ' + D + '</p>', 2), ('📣 شارك (فكرتنا)', '', 3)])
    if t == 'exp':
        st = [cut(s, 90) for s in (b.get('steps') or [])][:3 - k]
        return f'<p class="ins"><b>{X(b.get("h"))}</b></p>' + ins('سؤال الاستقصاء: ' + cut(b.get('q') or b.get('h'), 170)) + '<p class="ins"><b>الفرضية:</b></p>' + L(1) + T(['ماذا فعلنا؟', 'ماذا لاحظنا؟'], [[s, ''] for s in st] or [['', '']] * 3, ['52%', '48%'], 9) + Q('✔', 'الاستنتاج:', L(1))
    if t == 'sim': return f'<p class="ins"><b>{X(b.get("h"))}</b></p>' + ins(cut(b.get('lead') or '', 170)) + '<p class="ins"><b>التوقّع قبل التجريب:</b></p>' + L(1) + T(['ماذا غيّرت في المختبر؟', 'ماذا لاحظت؟'], [['', '']] * 3, ['45%', '55%'], 11) + Q('✔', 'ماذا أستنتج؟', L(1))
    if t == 'vocab':
        it = [i for x in bl for i in x['items']]; new = [i for x in bl[-1:] for i in x['items']] or it
        oth = [X(i['term']) for i in it if i is not new[0]][:6]
        return (f'<div class="frayer"><div class="fc">{X(new[0]["term"])}</div>' + ''.join(f'<div class="fq"><h4>{x}</h4></div>' for x in ['التعريف بأسلوبك', 'الخصائص', 'أمثلة', 'ليست أمثلة']) + '</div>') + (BANK(oth).replace('بنك الكلمات', 'طبّق النموذج في دفترك على مفردة أخرى') if oth else '')
    if t == 'match':
        p = b['pairs'][:6 - k]; r = shuf(range(len(p)), str(p[0]))
        return ins('اكتب رقم البطاقة المناسبة داخل المربع:') + '<div class="mt">' + ''.join(f'<div><b>{ar(i + 1)}.</b> {X(p[i][0])}</div><div><span class="sq"></span>{cut(p[j][1], 90)}</div>' for i, j in enumerate(r)) + '</div>'
    if t == 'memory': return ins('أجب من ذاكرتك قبل أن نكشف البطاقات:') + qs([i['q'] for i in b['items']], 5 - k)
    if t == 'tf':
        it = b['items'][:5 - k]; return ins('اكتب (موافق) أو (غير موافق) قبل الدرس، ثم عُد إليها بعده وصحّح الخطأ:') + T(['م', 'العبارة', 'قبل', 'بعد'], [[ar(i + 1), re.sub(r'^[٠-٩]+[.\-)]\s*', '', cut(x['s'], 130)), '', ''] for i, x in enumerate(it)], ['6%', '62%', '16%', '16%'], 8) + '<p class="ins">تصحيح عبارة خاطئة:</p>' + L(1)
    if t == 'goals': return ins('حدّد مستواك في كل هدف قبل الدرس وبعده:') + T(['الهدف', 'قبل', 'بعد', 'الدليل على تحققه'], [[cut(x, 90), '', '', ''] for x in b['list'][:6 - k]], ['50%', '11%', '11%', '28%'], 8)
    if t == 'calc': return ins(cut(b['q'], 300 - 60 * k)) + '<div class="row" style="flex:none"><div class="col box"><h4>📌 المعطيات</h4>' + L(3) + '</div><div class="col box"><h4>🎯 المطلوب والقانون</h4>' + L(3) + '</div></div><div class="box"><h4>🧮 الحل</h4>' + L(2) + '<p>الناتج: ' + D + ' ' + X(b.get('unit')) + '</p></div>'
    if t == 'cmap':
        cells = [c for col in b['cols'] for c in col]; bank = shuf([X(c['t']) for c in cells if c.get('blank')] + [X(x) for x in b.get('extra', [])], X(b['root']))
        cols = ''.join('<div class="col box">' + ''.join(('<p style="text-align:center;color:#6b2a17;font-size:.85em">' + X(c['link']) + ' ⬇</p>' if c.get('link') else '') + ('<div class="sq" style="width:100%;height:8mm;margin:0"></div>' if c.get('blank') else f'<p style="text-align:center;font-weight:700">{cut(c["t"], 60)}</p>') for c in col) + '</div>' for col in b['cols'][:4])
        return BANK(bank) + f'<div class="law">{X(b["root"])}</div><div class="row" style="flex:none">{cols}</div>'
    if t == 'order':
        it = shuf(b['items'], str(b['items'][0])); return ins(cut(b.get('h') or b.get('lead') or 'رتّب ما يأتي', 130) + ' — اكتب رقم الترتيب في المربع:') + ''.join(f'<p><span class="sq"></span>{cut(x, 120)}</p>' for x in it[:8 - k]) + Q('✔', 'لماذا هذا الترتيب؟', L(1))
    if t == 'sort':
        it = shuf(b['items'], str(b['items'][0]))[:10 - 2 * k]; return ins(cut(b.get('h') or 'صنّف', 130)) + BANK([cut(i['t'], 60) for i in it]) + T([X(c) for c in b['cats']], [[''] * len(b['cats'])] * 4, None, 9)
    if t == 'uno': return ins('مسابقة البطاقات — أجب مع فريقك، ولكل إجابة صحيحة نقاطها:') + T(['السؤال', 'إجابة الفريق', 'النقاط'], [[cut(c['q'], 110), '', ''] for c in b['cards'][:5 - k]], ['50%', '38%', '12%'], 9)
    if t == 'challenge': return ins('تحدي السرعة — ضع دائرة حول الإجابة الصحيحة:') + ''.join(mq(ar(i + 1), x['q'], x['o']) for i, x in enumerate(b['qs'][:4 - k]))
    if t == 'mystery': return ins(cut(b.get('lead') or 'افتح الصندوق وأجب', 130)) + qs([i['q'] for i in b['items']], 5 - k)
    if t == 'exit': return mq('١', b['q'], b['o']) + '<div class="row" style="flex:none"><div class="col box"><h4>٣ أشياء تعلّمتها</h4>' + L(3) + '</div><div class="col box"><h4>٢ معلومتان أثارتا الاهتمام</h4>' + L(1) + '<h4>١ سؤال ما زال لديّ</h4>' + L(1) + '</div></div><div class="tl">إشارة المرور: <span>🟢 فهمت جيدًا</span><span>🟡 فهمت بعضه</span><span>🔴 أحتاج مساعدة</span></div>'
    if t == 'mcq': return ''.join(mq(ar(i + 1), x['q'], x['o']) for i, x in enumerate(bl[:4 - k]))
    if t == 'fill':
        items = b['items'][:6 - k]; return BANK(shuf([X(x) for x in b['answers'][:len(b['items'])] + b.get('extra', [])], str(b['answers'][0]))) + ''.join(Q(ar(i + 1), X(x).replace('___', D), '') for i, x in enumerate(items))
    if t == 'book': return ins('اقرأ الفقرة، ثم أجب بأسلوبك:') + qs([x['q'] for x in bl], 4 - k)
    return None

def stage_sheets(les):
    out = []
    for s in les['stages']:
        by = {}
        for b in s['blocks']: by.setdefault(b['t'], []).append(b)
        pick = [(t, n) for t, n in ST if t in by][:2]
        for t, n in pick:
            if t == 'achieve': continue
            out.append((strip(n), s['title'], s.get('page'), lambda k, t=t, b=by[t]: body(t, b, k, 0)))
        if not pick:
            tx = [b for b in s['blocks'] if b['t'] == 'text' and b.get('h')]
            if tx:
                hs = [X(b['h']) for b in tx][:4]
                out.append(('المناقشة الموجّهة', s['title'], s.get('page'), lambda k, hs=hs: T(['محور النقاش', 'ما توصّلنا إليه'], [[h, ''] for h in hs[:4 - k]], ['36%', '64%'], 13) + Q('؟', 'سؤال أضيفه إلى النقاش:', L(1))))
    return out

def norm(s): return re.sub(r'[\s\u064b-\u0652\u0640:،.!؟?«»"\'()\-–—]+', '', strip(s))
def deck_sheets(n, ext, crawl, n_key=''):
    E = ext[n]; qs_ = (E['G'] or {}).get('qs') or []; smap = E.get('ST') or E.get('SL') or {}
    bk = (E['G'] or {}).get('banks') or []; m = re.search(r'#l1?(\d)$', n_key)
    if bk and m and int(m[1]) <= len(bk): qs_ = bk[int(m[1]) - 1]['qs']
    qs_ = [q for q in qs_ if q.get('o') and isinstance(q.get('a'), int)]; byk = {}
    for q, v in smap.items(): byk.setdefault(norm(v), []).append(q)
    qd = {strip(q['q']): q for q in qs_}; seen = {}; out = []
    for x in crawl[n]['s']:
        h = re.split(r'🎯|\n', x['h'])[0].strip(); key = x['key']
        if not h or re.search(r'خطة الدرس|مبارك|التقويم الختامي|مهامك', h): continue
        e = seen.setdefault(key, dict(h=h, st=[], goal='', t=''))
        e['t'] += ' \n ' + x['t']
        for q in x['st']:
            if q not in e['st'] and not re.search('مؤشر تحقق|الأدوات الصفية', q): e['st'].append(q)
        m = re.search(r'🎯 (?:هدف|هدفا|أهداف) (?:المحطة|الشريحة)[^:]*: ?(.+?)(?:\.|🧠|•|\n|$)', x['t'])
        if m and not e['goal']: e['goal'] = m.group(1).strip()
    tk = lambda t: {re.sub(r'^(وال|بال|لل|ال)', '', w) for w in re.findall(r'[\u0621-\u064a]{4,}', re.sub(r'[\u064b-\u0652\u0640]', '', strip(t)))}
    for key, e in seen.items():
        near = [qd[strip(q)] for k in byk if k and (k == norm(key.replace('st-', '')) or k.startswith(norm(e['h'])) or norm(e['h']).startswith(k)) for q in byk[k] if strip(q) in qd]
        T0 = tk(e['t']); sc = []
        for q in qd.values():   # لا يُؤخذ سؤال إلا إذا كانت مفاهيمه وإجابته واردة في شرح المحطة نفسها
            w = tk(q['q'] + ' ' + q['o'][q['a']]); v = len(w & T0) / max(3, len(w))
            if v >= .7 and tk(q['o'][q['a']]) <= T0 | {''} and q not in near: sc.append((-v, q['q'], q))
        cand = near + [x[2] for x in sorted(sc, key=lambda x: x[:2])]
        if re.search(r'الأهداف|المفردات|المصطلحات|توجيه القراءة|المطويات|تهيئة|ستتعلم|مراجعة المفردات', e['h']): cand = []
        ask = ''
        for m in re.finditer(r'([^\n.!؟:🎯💡•]{14,150}؟)', e['t']):
            z = strip(m.group(1))
            if re.search(r'الأهداف|المفردات|المصطلحات|توجيه القراءة|ستتعلم', e['h']): break
            if not re.search(r'من يجيب|توقّعك|أسلوب|اضغط|تصدّق ما|^\d', z) and len(z.split()) > 3 and re.search(r'(^|\s)[وف]?(ما|ماذا|لماذا|كيف|هل|أين|متى|كم|أيّ?|أيهما|من|ممّ?|بم|لمَ)(\s|$)', z): ask = z; break
        for j, s in enumerate(e['st'][:2]):
            nm = strip(s); mine = cand[j * 2:j * 2 + 2]
            def f(k, e=e, nm=nm, cand=mine, ask=ask):
                d = {'id': key, 'title': X(e['h']), 'st': {'n': nm}, 'gq': X(ask or e['goal'] or e['h'])}
                G.CUR[0] = n; h, want = fr(d)
                m = cand[:max(0, (2 if want else 0) - k)]
                draw = '' if m or k > 1 or re.search('class="(frayer|cmap|venn|chain)', h) else '<div class="box" style="flex:1;min-height:22mm"><h4>✏ ارسم أو اكتب ما يوضح فكرتك</h4></div>'
                return h + ''.join(mq(ar(i + 1), q['q'], q['o']) for i, q in enumerate(m)) + draw
            f.meta = dict(key=key, e=e, nm=nm, cand=mine, ask=ask, gq=X(ask or e['goal'] or e['h']))
            out.append((nm, e['h'], None, f))
    return out
def fr(d):
    n = d['st']['n']; gq = d['gq']
    if 'فراير' in n and re.search('المفردات|المصطلحات|الأهداف', d['title']): d['title'] = 'المفردة: ..................'
    if 'KWL' in n or 'استدعاء الخبرات' in n: return boxes([('ماذا أعرف؟', '', 4), ('ماذا أريد أن أعرف؟', '', 4), ('ماذا تعلّمت؟', '', 4)]), 1
    if 'خريطة الأهداف' in n or 'التقويم الذاتي' in n: return ins(gq) + T(['ما تعلّمته في هذه المحطة', 'أتقنته', 'أحتاج مراجعة'], [['', '', '']] * 3, ['64%', '18%', '18%'], 11), 1
    if 'اللغز' in n or 'من أنا' in n or 'الاكتشاف' in n: return ins(gq) + boxes([('🔍 الأدلة', '', 4), ('🧠 التفسير', '', 4)]), 1
    if 'مسابقات' in n or 'باللعب' in n or 'تحدي' in n: return ins(gq) + T(['سؤال الفريق', 'الإجابة', 'النقاط'], [['', '', '']] * 3, ['44%', '42%', '14%'], 11), 1
    if 'الرؤوس' in n or 'أعواد' in n or 'الملوّنة' in n: return ins(gq) + '<p class="ins">الرقم في المجموعة: ' + D + '</p><p class="ins"><b>الإجابة مع الدليل:</b></p>' + L(2) + '<p class="ins"><b>إجابة المجموعة بعد النقاش:</b></p>' + L(1), 1
    if 'الترتيب' in n or 'الزمن' in n: d['st']['n'] = 'سلسلة'
    if 'المناقشة' in n: return ins(gq) + boxes([('💬 رأي الطالب', '', 2), ('👂 رأي الزميل', '', 2), ('✔ ما اتفقنا عليه', '', 2)]), 1
    if 'التعاوني' in n: return ins(gq) + T(['عضو المجموعة', 'فكرته', 'ما اتفقنا عليه'], [['', '', '']] * 3, ['26%', '37%', '37%'], 11), 1
    if 'التصنيف' in n or 'المتطابقة' in n: return ins(gq) + T(['المجموعة: ' + D] * 3, [['', '', '']] * 4, None, 10).replace('class="dots"', 'class="dots" style="min-width:18mm;border-color:#fff"'), 1
    return frame(d, None)

GR = {'7': 'علوم الأول المتوسط', '8': 'علوم الثاني المتوسط', '9': 'علوم الثالث المتوسط'}
def make(lid, title, src):
    B.GRADE = GR[lid[1]]; B.LESSON = title; lev = [0] * len(src); over = []
    for rnd in range(4):
        S = [dict(st=n, title=ard(re.sub(r'\s+', ' ', strip(t)))[:95], goal='ورقة تطبيق الاستراتيجية', page=('ص ' + ar(p)) if p else 'أثناء الدرس', body=f(lev[i])) for i, (n, t, p, f) in enumerate(src)]
        over = B.render(S, f'{REPO}/sheets/{lid}.pdf')
        bad = {i // 2 for i, _, _ in over}
        if not bad or rnd == 3: break
        for i in bad: lev[i] = min(2, lev[i] + 1)
    B.save_frag(f'{REPO}/sheets/{lid}.html')
    return len(S), over

if __name__ == '__main__':
    ext = json.load(open(ARGS[0])); crawl = json.load(open(ARGS[1])); only = ARGS[2:]
    cat = json.load(open(REPO + '/catalog-v4.json'))['items']; ix = json.load(open(REPO + '/sheets/index.json'))
    for it in cat:
        f = it.get('file', '')
        if not f.startswith('lessons/') or it['id'] in ('g7-c5-l1', 'g7-c5-l2', 'g7-c6-l1', 'g7-c6-l2'): continue
        n = f[8:].split('.html')[0]; lid = it['id']
        if only and lid not in only: continue
        key = n + ('#' + f.split('#')[1] if '#' in f else ''); ext[n] = ext.get(key) or ext[n]; les = ext[n]['L']
        src = stage_sheets(les) if les and 'stages' in les else deck_sheets(n, ext, {n: crawl.get(key) or crawl.get(n) or {'s': []}}, key)
        if not src: print('—', lid); continue
        c, o = make(lid, it['title'], src); ix[lid] = {'file': f'sheets/{lid}.pdf', 'n': c}
        print('✔', lid, c, 'فيض:', o, flush=True)
        json.dump(ix, open(REPO + '/sheets/index.json', 'w'), ensure_ascii=False, indent=1)
