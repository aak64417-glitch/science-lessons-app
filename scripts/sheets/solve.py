# -*- coding: utf-8 -*-
"""نماذج حل أوراق الاستراتيجيات: يأخذ الورقة نفسها (sheets/<درس>.html) ويملأ فراغاتها بالإجابات فتطابق ورقة الطالب تمامًا.
   مصادر الإجابات: بيانات الدرس (أسئلة وحلول ص الكتاب وبطاقات)، وملفات sol/*.txt للتجارب والمفردات والأوراق المكتوبة يدويًّا.
   التشغيل: python3 solve.py ext.json [درس…]  ← ينتج sheets/<درس>-sol.html وpdf ويضيف sol إلى index.json"""
import json, re, sys, os, asyncio, html as H
ARGS = sys.argv[1:]; sys.argv = sys.argv[:1]
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import gen_all as A, build as B, shorten, stfill
from gen_all import X, cut, strip, ar
REPO = B.REPO
def rd(f):
    d = {}
    for l in open(f'{HERE}/sol/{f}.txt', encoding='utf-8'):
        if l.strip(): k, *v = l.rstrip('\n').split('|'); d[k] = v
    return d
EXP, SIM, VOC = rd('exp'), rd('sim'), rd('vocab'); HAND = {**rd('hand'), **rd('g9c6')}
B.CSS += '''
.an{color:#0b6b35;font-weight:700;line-height:1.45}.an.sm{font-size:.9em}.hs .body{line-height:1.45}
.op{display:flex;align-items:baseline;gap:1mm}.op b{flex:none}.op.ok{color:#0b6b35;background:#e3f6ea;border-radius:2mm;font-weight:700}.op.ok b{background:#0b6b35!important;color:#fff!important;border-color:#0b6b35!important}
.why{color:#0b6b35;font-size:.86em;font-weight:600}.solb{align-self:stretch;display:grid;place-items:center;background:#0b6b35;color:#fff;font-weight:800;font-size:13pt;padding:0 5mm;min-width:42mm}
.fq{overflow:hidden}.cw .an{font-size:.9em}.cx{display:grid;place-items:center;text-align:center;border-style:solid!important;background:#f0faf4;font-size:.8em;padding:.5mm 1mm}.frayer{min-height:44mm}
.seq span{display:grid;place-items:center;color:#0b6b35;font-weight:700;font-size:.85em;height:auto!important;min-height:2em;padding:0 .5mm;text-align:center;min-width:0}.col .seq{gap:.5mm;font-size:.9em}.col .seq span{line-height:1.2}
.sq{color:#0b6b35;font-weight:800;text-align:center;line-height:6mm;background:#e3f6ea}div.sq{height:auto!important;min-height:8mm;padding:.5mm 1mm;line-height:1.4}.t td .an{display:block}.t th .an{color:#ffe9a8}
'''
SLOT = re.compile(r'(?P<ln>(?:<div class="ln ?[^"]*"></div>)+)|(?P<td><td[^>]*></td>)|(?P<cw><div class="cw"></div>)|(?P<cx><div class="cx x\d"></div>)'
    r'|(?P<dots>(?:<span class="dots"[^>]*></span>)+)|(?P<fq><div class="fq"><h4>[^<]*</h4></div>)|(?P<sq><span class="sq"></span>)|(?P<dsq><div class="sq"[^>]*></div>)'
    r'|(?P<nw><span class="nw">\([^)]*\)</span>)|(?P<venn><div class="venn">.*?<div class="vc b">.*?</div></div>)|(?P<seq>(?<=<div class="seq">)<span></span>|(?<=⬅)<span></span>)')
an = lambda t, c='': f'<div class="an {c}">{t}</div>'
FREE = 'تُقبل كل إجابة معلّلة'
def fill(h, vals, lid=''):
    it = iter(vals); n = [0]; tot = [0]
    def f(m):
        k = m.lastgroup; tot[0] += 1
        if k == 'venn':
            v = [next(it, '-') for _ in range(5 if 'dots' in m[0] else 3)]; n[0] += 5
            if len(v) == 3: nm = re.findall(r'<b>(.*?)</b>', m[0]); v = [nm[0], v[0], v[1], v[2], nm[1]]
            return f'<table class="t"><tbody><tr><th>{v[0]}</th><th>أوجه الشبه</th><th>{v[4]}</th></tr><tr>' + ''.join(f'<td style="background:#fff">{an(x)}</td>' for x in v[1:4]) + '</tr></tbody></table>'
        v = next(it, None)
        if v is None: n[0] -= 99; return m[0]
        n[0] += 1
        if v in ('-', ''): return m[0] if k != 'ln' else ''
        if k == 'ln': return an(v)
        if k == 'td':
            if v == '@skip': return ''
            rs = re.match(r'@(\d+):(.*)', v, re.S)
            return f'<td rowspan="{rs[1]}">{an(rs[2])}</td>' if rs else f'<td>{an(v)}</td>'
        if k in ('cw',): return f'<div class="cw">{an(v)}</div>'
        if k == 'cx': return m[0].replace('></div>', f'>{an(v)}</div>')
        if k in ('dots', 'nw'): return f'<span class="an">{v}</span>'
        if k == 'fq': return m[0].replace('</h4></div>', f'</h4>{an(v)}</div>')
        if k == 'seq': return f'<span>{v}</span>'
        return m[0].replace('></', f'>{v}</')
    r = SLOT.sub(f, h); rest = len(list(it))
    if rest or n[0] < 0: print('   ⚠ خانات', lid, 'فراغات', tot[0], 'زائد', rest, 'ناقص' if n[0] < 0 else '')
    return r
nrm = lambda s: re.sub(r'[^\u0621-\u064a0-9٠-٩A-Za-z+\-−]', '', H.unescape(X(s)))
def mark(h, pool, lid=''):
    def one(m):
        qt = re.sub(r'<small.*?</small>', '', m[1]); ops = re.findall(r'<span class="op"><b>.</b> (.*?)</span>', m[2])
        key = nrm(qt); os_ = [nrm(o) for o in ops]
        c = [q for q in pool if [nrm(o) for o in q['o'][:len(ops)]] == os_ and (nrm(q['q'])[:35] == key[:35] or nrm(cut(q['q'], 210)) == key)] or [q for q in pool if [nrm(o) for o in q['o'][:len(ops)]] == os_]
        if not c: print('   ⚠ سؤال بلا إجابة', lid, qt[:60]); return m[0]
        i = [-1]; a = c[0]['a']
        def o(x): i[0] += 1; return x[0].replace('class="op"><b>', 'class="op ok"><b>').replace('</span>', ' ✔</span>') if i[0] == a else x[0]
        w = cut(c[0].get('why') or '', 150); w = '' if len(w.split()) < 4 or nrm(w) in os_[a] else w
        return f'<div class="qt">{qt}</div><div class="ops">' + re.sub(r'<span class="op">.*?</span>', o, m[2]) + '</div>' + (f'<div class="why">التعليل: {w}</div>' if w else '')
    return re.sub(r'<div class="qt">((?:(?!<div).)*?)</div><div class="ops">(.*?)</div>', one, h)

def pick(h, Q):   # «?ورقة|سؤال|خيار» من ملف الدرس
    n = [0]
    def one(m):
        n[0] += 1; a = Q.get(n[0])
        if not a: return m[0]
        k = [0]
        def o(x): k[0] += 1; return x[0].replace('"op"', '"op ok"').replace('</span>', ' ✔</span>') if k[0] == a else x[0]
        return re.sub(r'<span class="op">.*?</span>', o, m[0])
    return re.sub(r'<div class="ops">.*?</div>', one, h)

def pool_of(E):
    P = []; L = E.get('L') or {}
    def add(q, o, a, w=''):
        if q and o and isinstance(a, int): P.append(dict(q=q, o=o, a=a, why=w))
    def walk(x):
        if isinstance(x, dict):
            if x.get('o') and x.get('q'): add(x['q'], x['o'], x.get('a', x.get('c')), x.get('why') or x.get('x') or '')
            for v in x.values(): walk(v)
        elif isinstance(x, list): [walk(v) for v in x]
    walk(L); walk(E.get('G') or {}); walk(E.get('EV') or {}); return P

def facts(les, n):   # معلومات بارزة من شرح الدرس لبطاقة الخروج
    out = []
    for s in les['stages']:
        for b in s['blocks']:
            if b['t'] == 'text':
                c = [X(x) for x in b.get('list') or [] if 'class="hl"' in x or '<b>' in x]; c = [x for x in c if 25 < len(x) < 110 and '؟' not in x]
                if c: out.append(c[0]); break
    return [out[round(i * (len(out) - 1) / max(1, n - 1))] for i in range(n)] if len(out) >= n else out

def answers(t, bl, h, key, les):
    """قائمة ما يُكتب في فراغات الورقة h بالترتيب."""
    b = bl[0]; rows = lambda: len(re.findall(r'<tr>', h)) - 1
    if t == 'hero': return [FREE, X(b.get('cap')) or X(b['h']), X(b['a'])]
    if t == 'detective': k = rows(); return [f'@{k}:الأدلة مجتمعة: ' + X(b['why'])] + ['@skip'] * (k - 1)
    if t == 'poe':
        o = b.get('opts') or []; return [('التوقع الصحيح: ' + X(o[b['a']])) if o and isinstance(b.get('a'), int) else FREE, X(b['observe']), X(b['explain'])]
    if t == 'tps': return ['أفكار أولية يكتبها الطالب وحده.', '-', 'يقارن الزميلان إجابتيهما ويكملان الناقص.', X(b['a'])]
    if t == 'exp':
        *o, c = EXP[key]; k = rows(); return ['أي فرضية قابلة للاختبار، مثل: ' + c.split('؛')[0].split('؛')[0]] + o[:k] + [c]
    if t == 'sim':
        *o, c = SIM[key]; r = [x for p in o for x in p.split('>')]; return ['توقع الطالب قبل التجريب (' + FREE + ').'] + r + [c]
    if t == 'vocab':
        it = bl[-1]['items'] or [i for x in bl for i in x['items']]; return [X(it[0]['def'])] + VOC[key]
    if t == 'match':
        r = re.findall(r'<span class="sq"></span>([^<]*)</div>', h); p = [nrm(cut(x[1], 90)) for x in b['pairs']]; return [ar(p.index(nrm(x)) + 1) for x in r]
    if t in ('memory', 'mystery'): return [X(i['a']) for i in b['items'][:h.count('class="qn"')]]
    if t == 'tf':
        it = b['items'][:rows()]; o = []
        for x in it: o += ['رأي الطالب', 'موافق' if x['ans'] else 'غير موافق']
        return o + [' • '.join(X(x.get('fix') or x.get('why') or '') for x in it if not x['ans'] and (x.get('fix') or x.get('why'))) or 'العبارات كلها صحيحة.']
    if t == 'goals': return ['تقييم الطالب', 'تقييم الطالب', 'يذكر مثالًا أو يحل سؤالًا من الدرس يحقق الهدف.'] * rows()
    if t == 'calc':
        q = X(b['q']); s = [x.strip() for x in re.split(r'(?<=[.؟:])\s+|،\s*(?=فما|فكم|ما |كم |احسب)', q) if x.strip()]
        ask = [x for x in s if re.search(r'؟|احسب|أوجد|اكتب|حوّل|قدّر', x)] or s[-1:]; giv = [x for x in s if re.search(r'[٠-٩]', x) and x not in ask] or [x for x in s if x not in ask] or s[:1]
        v = b['a']; v = ('%g' % round(v, 4)) if isinstance(v, float) else str(v)
        if giv == ask: giv = ['القيم الواردة في السؤال: ' + '، '.join(dict.fromkeys(re.findall(r'[٠-٩][٠-٩٫]*', q)))] if re.search('[٠-٩]', q) else ['من نص السؤال أو الشكل.']
        return [' '.join(giv), ' '.join(ask), X(b['steps']), A.ard(v)]
    if t == 'cmap': return [X(c['t']) for col in b['cols'][:4] for c in col if c.get('blank')]
    if t == 'order':
        it = [nrm(cut(x, 120)) for x in b['items']]; s = [it.index(nrm(x)) for x in re.findall(r'<span class="sq"></span>([^<]*)</p>', h)]
        return [ar(sorted(s).index(x) + 1) for x in s] + ['لأن كل خطوة تعتمد على التي قبلها وتؤدي إلى التي بعدها. ' + X(b.get('why'))]
    if t == 'sort':
        sh = [nrm(x) for x in re.findall(r'<span>([^<]*)</span>', re.search(r'class="bank">(.*?)</div>', h, re.S)[1])]; C = [[] for _ in b['cats']]
        for i in b['items']:
            if nrm(cut(i['t'], 60)) in sh: C[i['c']].append(cut(i['t'], 60))
        k = rows(); cell = lambda c, r: (c[r] if r < k - 1 else ' • '.join(c[r:])) if r < len(c) else '-'
        return [cell(c, r) for r in range(k) for c in C]
    if t == 'uno': return [y for c in b['cards'][:rows()] for y in (X(c['a']), ar(c['p']) if c.get('p') else '-')]
    if t == 'exit': f = facts(les, 5); return [' • '.join(f[:3]), ' • '.join(f[3:5]) or 'إجابة الطالب الخاصة.', 'يُقبل أي سؤال مرتبط بالدرس.']
    if t == 'fill': return [X(a) for a in b['answers'][:h.count('class="qn"')]]
    if t == 'book': return [X(x['a']) for x in bl[:h.count('class="qn"')]]
    return []

def stage_keys(les):   # بالترتيب نفسه في gen_all.stage_sheets
    out = []
    for s in les['stages']:
        by = {}
        for b in s['blocks']: by.setdefault(b['t'], []).append(b)
        pick = [(t, n) for t, n in A.ST if t in by][:2]
        for t, n in pick:
            if t != 'achieve': out.append((t, by[t], strip(n)))
        if not pick:
            tx = [b for b in s['blocks'] if b['t'] == 'text' and b.get('h')]
            if tx: out.append(('talk', tx, 'المناقشة الموجّهة'))
    return out

def solve(lid, E, nk=0):
    src = open(f'{REPO}/sheets/{lid}.html', encoding='utf-8').read().split('<div class="pg">')[1:]
    src = [p for p in src if 'data-ab' not in p]   # أوراق atombuild.py لها حلولها: شغّله بعد هذا الملف
    les = E.get('L') if E.get('L') and 'stages' in E['L'] else None; ks = stage_keys(les) if les else None; P = pool_of(E); out = []
    ST = None if ks else stfill.load(lid)   # إجابات مكتوبة بحسب المحطات
    if ks and len(ks) != len(src): sys.exit(f'{lid}: عدد الأوراق لا يطابق {len(ks)} {len(src)}')
    for i, p in enumerate(src):
        hs = p.split('<div class="cut">')[0]; a, r = re.split(r'(?=<div class="body")', hs, maxsplit=1); bd, ft = r.split('<div class="ft">', 1)
        bd = re.sub(r'^<div class="body"[^>]*>', '<div class="body">', bd); key = f'{lid}:{i}'
        if ks:
            t, bl, nm = ks[i]
            if nm not in a: sys.exit(f'{key}: الاستراتيجية لا تطابق {nm}')
            if t == 'talk': k = len(re.findall('<tr>', bd)) - 1; v = [cut(' • '.join(X(x) for x in (b.get('list') or [b.get('html') or ''])[:3]), 260) for b in bl[:k]] + ['يُقبل أي سؤال مرتبط بالموضوع.']
            else: v = answers(t, bl, bd, key, les)
        elif ST:
            v, w = stfill.slots(i, bd, ST)
            if w: print('   ⚠', lid, w)
        else: v = HAND[key]
        if ks and t == 'poe':
            n = [-1]
            def op(m): n[0] += 1; return m[0].replace('"op"', '"op ok"').replace('</span>', ' ✔</span>') if n[0] == bl[0].get('a') else m[0]
            bd = re.sub(r'<span class="op">.*?</span>', op, bd)
        bd = fill(bd, [x or '-' for x in v], key); bd = mark(bd, P, key)
        if ST: bd = pick(bd, {q: a for (j, q), a in ST[2].items() if j == i})
        bd = re.sub(r'<div class="box" style="flex: ?1[^"]*"><h4>✏ ارسم أو[^<]*</h4></div>', '<p class="why">✏ الرسم: يُقبل كل رسم صحيح عليه أسماء الأجزاء.</p>', bd).replace('<div class="draw"></div>', an('دوائر متداخلة من المركز: اللب الداخلي، ثم اللب الخارجي، ثم الستار، ثم القشرة.'))
        bd = bd.replace('font-size: 15pt;', '')
        a = re.sub(r'<div class="who">.*?</div>(?=</div>$)', '<div class="solb">✅ نموذج الحل</div>', a, flags=re.S)
        ft = re.sub(r'<span class="sa">.*', '<span><b>نموذج إجابة للمعلم</b></span></div></div>', ft, flags=re.S)
        out.append(shorten.labels(a + shorten.short(bd) + '<div class="ft">' + ft))   # الصياغة المختصرة من sol/short.json
    return out

async def render(jobs):
    from playwright.async_api import async_playwright
    ix = json.load(open(REPO + '/sheets/index.json')); bad = 0
    async with async_playwright() as p:
        b = await p.chromium.launch()
        for lid, hs in jobs:
            pages = ''.join('<div class="pg">' + hs[i] + '<div class="cut"></div>' + (hs[i + 1] if i + 1 < len(hs) else '') + '</div>' for i in range(0, len(hs), 2))
            open('/home/claude/sheets/sol.html', 'w', encoding='utf-8').write(f'<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{B.CSS}</style></head><body>{pages}</body></html>')
            g = await b.new_page(); await g.goto('file:///home/claude/sheets/sol.html'); await g.wait_for_timeout(500)
            small = await g.evaluate("""(()=>{const out=[];const bad=b=>b.scrollHeight>b.clientHeight+1||[...b.querySelectorAll('.fq,.cx')].some(x=>x.scrollHeight>x.clientHeight+2);
              document.querySelectorAll('.body').forEach((b,i)=>{let f=15;b.style.fontSize=f+'pt';while(f>6.5&&bad(b)){f-=.25;b.style.fontSize=f+'pt'}if(f<8.5||bad(b))out.push([i,f,bad(b)])});return out})()""")
            if small: bad += 1
            fr = await g.evaluate('document.body.innerHTML'); open(f'{REPO}/sheets/{lid}-sol.html', 'w', encoding='utf-8').write('<style>' + B.scope_css(B.CSS) + '</style><div class="shdoc">' + fr + '</div>')
            await g.evaluate("(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())n.data=n.data.replace(/✔/gu,'√').replace(/[\\u{1F000}-\\u{1FAFF}\\u2600-\\u26FF\\u2702-\\u27BF\\uFE0F\\u200D]/gu,'')})()")
            await g.pdf(path=f'{REPO}/sheets/{lid}-sol.pdf', width='210mm', height='297mm', print_background=True); await g.close()
            ix[lid]['sol'] = f'sheets/{lid}-sol.pdf'; print('✔', lid, len(hs), 'خط صغير/فيض:', small, flush=True)
        await b.close()
    json.dump(ix, open(REPO + '/sheets/index.json', 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    ext = json.load(open(ARGS[0])); only = ARGS[1:]; jobs = []; done = {k.split(':')[0] for k in HAND} | {f[:-4] for f in os.listdir(HERE + '/sol/st')}
    for it in json.load(open(REPO + '/catalog-v4.json'))['items']:
        f = it.get('file', ''); lid = it['id']
        if not f.startswith('lessons/') or (only and lid not in only) or not os.path.exists(f'{REPO}/sheets/{lid}.html'): continue
        E = ext.get(f[8:].split('.html')[0]) or {}
        if not (E.get('L') and 'stages' in E['L']) and lid not in done: continue
        jobs.append((lid, solve(lid, E)))
    print(len(jobs), 'درسًا', sum(len(h) for _, h in jobs), 'ورقة')
    if not os.environ.get('DRY'): asyncio.run(render(jobs))
