#!/usr/bin/env python3
"""يضيف إلى كل درس في الفهرس: الخط العريض (bold.css)، وزر طباعة الاستراتيجية، والمقدمة المتحركة، وشريط الاستراتيجية حيث لا يوجد، وشرح جابر. آمن للتكرار."""
import json, os, re
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
cine = set(re.findall(r'^"([^"]+)":', open('tools/cine/data.js', encoding='utf8').read(), re.M))
files = sorted({i['file'].split('?')[0].split('#')[0] for i in json.load(open('catalog-v4.json'))['items'] if i.get('file', '').startswith('lessons/')})
for f in files:
    n = f[8:-5]; b = re.sub(r'-(r|v)\d+$', '', n); s = open(f, encoding='utf8').read()
    s = re.sub(r'\n?<!--plus-->.*?<!--/plus-->', '', s, flags=re.S)
    p = ['<link rel="stylesheet" href="../tools/bold.css">']
    has = lambda x: x in s
    if has('window.LESSON') and 'stages' in s and not has('tools/s2std.js'):
        if not has('stratbanner.css'): p.append('<link rel="stylesheet" href="../tools/stratbanner.css">')
        p.append('<script>window.S2BANNER=1;</script><script src="../tools/s2std.js"></script>')
    if b == 'g9-c3' and not has('tools/autostrat.js'):
        p.append('<link rel="stylesheet" href="../tools/stratbanner.css"><script>window.AUTOSTRAT={slide:"#screens > .scr.on",head:"h1,h2"};</script><script src="../tools/autostrat.js"></script>')
    g = n.replace('-review', '-rev'); g = re.sub(r'-', '', g)
    if not has('tools/guide.js') and os.path.exists(f'tools/guide/{g}.js'): p.append(f'<script src="../tools/guide/{g}.js"></script><script src="../tools/guide.js"></script>')
    if b in cine or any(c.startswith(b + '-l') for c in cine): p.append('<script src="../tools/cine/data.js"></script><script src="../tools/cine/scenes.js"></script><script src="../tools/cine.js"></script>')
    p.append('<script src="../tools/lessonplus.js"></script>')
    if re.match(r'g\ds2-', n):   # الفصل الدراسي الثاني: رأس مختصر وخط أكبر، وصور متحركة
        if n[1] == '8' and not has('tools/autozoom.js'): p.append("<script>window.AUTOZOOM={target:'#stage .wrap',box:'#stage',max:1.45};</script><script src=\"../tools/autozoom.js\"></script>")
        p.append('<link rel="stylesheet" href="../tools/s2fit.css">')
        if n[1] == '9' and 'review' not in n: p.append('<script src="../tools/anim.js"></script>')
    i = s.rfind('</body>'); i = len(s) if i < 0 else i
    s = s[:i].rstrip('\n') + '\n<!--plus-->' + ''.join(p) + '<!--/plus-->\n' + s[i:]
    open(f, 'w', encoding='utf8').write(s)
print(len(files), 'lessons')
