#!/usr/bin/env python3
"""يبني شرح جابر لكل بطاقة في دروس «محرك المراحل» (أول متوسط ف٢، ثاني متوسط، مراجعات ثالث ف٢) ويرتّب طابور التوليد.
   المدخل: ext.json (محتوى LESSON المستخرج بالمتصفح)."""
import json, re, sys, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); os.chdir(R)
ext = json.load(open(sys.argv[1], encoding='utf8'))
def plain(s):
    s = re.sub(r'<(script|style|svg)[^>]*>.*?</\1>', ' ', str(s or ''), flags=re.S); s = re.sub(r'<h[٠-٩\d][^>]*>.*?</h[٠-٩\d]>', ' ', s, count=1, flags=re.S)
    s = re.sub(r'</(p|li|div|td|th|tr)>', '. ', s); return re.sub(r'<[^>]+>', '', s)
def tags(s): return re.sub(r'<[^>]+>', '', str(s or ''))
def say(s):
    s = re.sub(r'[\U0001F000-\U0001FAFF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200d\u25A0-\u25FF]', ' ', tags(s))
    s = re.sub(r'﴿.*?﴾\s*(\[[^\]]*\])?', ' ', s)  # لا تُقرأ الآيات بصوت مولَّد
    s = re.sub(r'\([^)]*(?:ص|الشكل)\s*[٠-٩\d][^)]*\)', ' ', s); s = s.replace('←', '، ثم ').replace('→', '، ثم ').replace('·', '،').replace('«', '').replace('»', '').replace('|', '،')
    s = re.sub(r'\s+', ' ', s); s = re.sub(r'\s+([،.؛:؟!])', r'\1', s); s = re.sub(r'([.؟!:؛،])(?:\s*[.،])+', r'\1', s); s = re.sub(r'([!؟…])\s*\.', r'\1', s); return s.strip(' ،.-')
def cut(s, n=430):
    if len(s) <= n: return s
    c = s[:n]; k = max(c.rfind('. '), c.rfind('؛ '), c.rfind('؟ ')); return c[:k + 1] if k > 150 else c.rsplit(' ', 1)[0]
def key(h):
    s = re.sub(r'[\s\u064b-\u0652\u0640:،.!؟?«»"\'()\-–—]+', '', tags(h))
    if not s: return ''
    x = 5381; b = s.encode('utf-16-le')
    for i in range(0, len(b), 2): x = ((x * 33) ^ (b[i] | b[i + 1] << 8)) & 0xffffffff
    d = ''
    while x: d = '0123456789abcdefghijklmnopqrstuvwxyz'[x % 36] + d; x //= 36
    return 'h' + (d or '0')
def line(b):
    t = b['t']; h = b.get('h'); dot = lambda a: re.sub(r'([!؟…:])\. ', r'\1 ', '. '.join(x for x in (say(y) for y in a) if x))
    if t == 'text': return h, dot([h, b.get('lead'), plain(b.get('html'))] + (b.get('list') or []))
    if t == 'html':
        raw = b.get('html') or b.get('raw') or ''; m = re.search(r'<h[2٢][^>]*>(.*?)</h[2٢]>', raw, re.S)
        if not m or '<svg' in raw: return (m and m.group(1)), (dot([m.group(1)]) + '. تأملوا الرسم جيدًا، وتتبعوا أجزاءه واحدًا واحدًا.') if m else ''
        return m.group(1), dot([m.group(1), plain(raw)])
    if t == 'hero': return h, dot([h, b.get('text')]) + '. ' + say(b.get('q')).rstrip('.') + '.' + ' فكّروا قليلًا قبل أن نكشف الإجابة.'
    if t == 'detective': return h, dot([h, b.get('case')]) + '. ' + say(b.get('q')) 
    if t == 'exp': return h, dot([h]) + '. ' + say(b.get('q')).rstrip('.') + '.' + ' توقّعوا أولًا، ثم نفّذوا التجربة وسجّلوا ما تلاحظونه.'
    if t == 'sim': return h, dot([h, b.get('lead')])
    return None, ''
TYPES = {
 'type-mcq': 'اقرؤوا السؤال جيدًا، وفكّروا في كل اختيار، واستبعدوا ما لا يناسب، ثم اختاروا الإجابة الصحيحة.',
 'type-tf': 'اقرؤوا كل عبارة بتمعّن، واحكموا عليها، ثم صحّحوا الخطأ إن وجدتموه.',
 'type-vocab': 'هذه مفردات الدرس. اقرؤوا المفردة، وحاولوا تعريفها بأسلوبكم، ثم اقلبوا البطاقة لتتأكدوا.',
 'type-memory': 'لنستعد ما تعلمناه من قبل. أجيبوا من ذاكرتكم أولًا، ثم اكشفوا الإجابة.',
 'type-fill': 'اقرؤوا الجملة كاملة، ثم اختاروا من بنك الكلمات ما يكمل معناها العلمي.',
 'type-order': 'فكّروا في التسلسل العلمي الصحيح: ما الذي يحدث أولًا؟ وما الذي يليه؟ ثم رتّبوا.',
 'type-sort': 'انظروا إلى خصائص كل بطاقة، ثم ضعوها في المجموعة التي تنتمي إليها، وكونوا مستعدين لتفسير اختياركم.',
 'type-match': 'صِلوا كل عبارة بما يناسبها. ابدؤوا بما تعرفونه جيدًا، ثم استنتجوا الباقي.',
 'type-book': 'هذا سؤال من كتابكم. أجيبوا عنه بأسلوبكم أولًا، ثم قارنوا إجابتكم بالإجابة النموذجية.',
 'type-calc': 'حدّدوا المعطيات والمطلوب، ثم اكتبوا القانون، وعوّضوا بالأرقام، ولا تنسوا وحدة القياس.',
 'type-poe': 'توقّعوا أولًا ماذا سيحدث، ثم لاحظوا النتيجة، ثم فسّروها تفسيرًا علميًا.',
 'type-tps': 'فكّروا وحدكم دقيقة، ثم ناقشوا زميلكم، ثم شاركونا ما توصلتم إليه.',
 'type-map': 'أكملوا خريطة المفاهيم، وانتبهوا إلى العلاقة المكتوبة بين كل مفهوم وآخر.',
 'type-game': 'حان وقت المنافسة! أنصتوا إلى السؤال جيدًا، وتشاوروا مع فريقكم، ثم أجيبوا.',
 'type-goals': 'هذه أهداف درسنا اليوم. اقرؤوها جيدًا، فسوف نتحقق من كل هدف منها قبل نهاية الدرس.',
 'type-exit': 'وصلنا إلى نهاية الدرس. أجيبوا عن سؤال بطاقة الخروج، وفكّروا: ماذا تعلمتم اليوم؟',
 'type-end': 'أحسنتم! أكملتم هذا الجزء بنجاح. راجعوا ما تعلمتموه، واستعدوا للخطوة التالية.',
 'type-read': 'اقرؤوا ما في هذه البطاقة بتمعّن، ثم لخّصوا فكرتها في جملة واحدة.',
}
stages = {}
for n, v in ext.items():
    L = v['L']
    if not L or 'stages' not in L: continue
    g = n.replace('-review', '-rev').replace('-', ''); lines = {}
    for s in L['stages']:
        sk = key(s['title'])
        for b in s['blocks']:
            h, t = line(b)
            t = re.sub(r'([!؟…])\.', r'\1', t)
            if h and t and len(t) > 20: lines[sk + '-' + key(h)] = cut(t)
    stages[g] = lines
    open(f'tools/guide/{g}.js', 'w', encoding='utf8').write('window.GUIDE=' + json.dumps({'name': 'جابر بن حيان', 'prefix': g, 'cards': 1, 'lines': lines}, ensure_ascii=False) + ';\n')
cine = json.loads(re.search(r'window.CINE=(\{.*\});', open('tools/cine/data.js', encoding='utf8').read(), re.S).group(1))
q = json.load(open('tools/narr/queue.json', encoding='utf8')); old = q['jobs']
def job(p, it, style=None):
    it = [[k, t] for k, t in it if not os.path.exists(f'assets/narr/{p}{k}.mp3')]; return [{'prefix': p, 'items': it}] if it else []
s1 = [k for k in cine if not re.match(r'g\ds2|g8', k)]; rest = [k for k in cine if k not in s1]
first = ['g7s2-c7-l2']; ct = lambda ks: [(k, ' '.join(cine[k]['c']) + ' ' + cine[k]['q']) for k in ks]
new = job('phrases/', TYPES.items()) + job('cine/', ct(first + s1)) + job('g7s2c7l2-', stages.pop('g7s2c7l2').items())
keep = [j for j in old if j['prefix'].rstrip('-') not in stages and j['prefix'] not in ('cine/', 'phrases/', 'g7s2c7l2-')]
for j in keep: j.pop('max', None)
cur = [j for j in keep if not re.match(r'g\ds2|vid/', j['prefix'])]; g9s2 = [j for j in keep if j['prefix'].startswith('g9s2')]; other = [j for j in keep if j not in cur and j not in g9s2]
new += cur + job('cine/', ct([k for k in rest if k not in first]))
def ch(p): m = re.match(r'(g\ds?2?)c(\d+)', p); return (int(m[2]), p)
for p in sorted([j['prefix'].rstrip('-') for j in g9s2] + [g for g in stages if 's2' in g and g[1] != '8'], key=ch):
    new += [j for j in g9s2 if j['prefix'] == p + '-'] or job(p + '-', stages[p].items())
for g in sorted([g for g in stages if g[1] == '8'], key=lambda g: ('s2' in g,) + ch(g)): new += job(g + '-', stages[g].items())
new += other
q['jobs'] = new; q.setdefault('lim', 3000)
json.dump(q, open('tools/narr/queue.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('مقاطع', sum(len(j['items']) for j in new), 'حروف', sum(len(t) for j in new for _, t in j['items']), 'بطاقات', sum(map(len, stages.values())))
