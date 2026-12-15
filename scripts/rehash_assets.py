#!/usr/bin/env python3
"""يُشغَّل قبل كل رفع: ملفات assets/ تُحفظ على أجهزة المستخدمين نهائيًّا باسمها،
فأي ملف عُدّل محتواه يجب أن يتغيّر اسمه وإلا لن يصل التعديل. يعيد التسمية ويحدّث الروابط."""
import hashlib, os, re, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(root)
ren = {}
while True:                       # التكرار لأن ملفًا قد يشير إلى ملف آخر أعيدت تسميته
    step = {}
    for f in sorted(os.listdir('assets')):
        m = re.fullmatch(r'([0-9a-f]{16})\.(js|css)', f)
        if not m: continue
        b = open('assets/' + f, 'rb').read()
        if any(hashlib.new(a, b).hexdigest()[:16] == m[1] for a in ('sha1', 'sha256')): continue
        n = hashlib.sha1(b).hexdigest()[:16]; os.rename('assets/' + f, f'assets/{n}.{m[2]}'); step[m[1]] = n
    if not step: break
    ren.update(step); pat = re.compile('|'.join(step))
    fs = subprocess.run(['grep', '-rlE', '--include=*.html', '--include=*.js', '--include=*.css', '--include=*.json', '--exclude-dir=.git', '|'.join(step), '.'], capture_output=True, text=True).stdout.split('\n')
    for f in filter(None, fs):
        s = open(f, encoding='utf8').read(); open(f, 'w', encoding='utf8').write(pat.sub(lambda x: step[x[0]], s))
print(len(ren), 'renamed'); [print(a, '->', b) for a, b in ren.items()]
