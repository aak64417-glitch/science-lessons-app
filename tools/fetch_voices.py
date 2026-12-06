# ينزّل أصوات المعلم الجاهزة التي لم تُضَف بعد إلى www/audio
import json, os, urllib.request
BASE = 'https://aak64417-glitch.github.io/science-lessons-app/assets/narr/kids/'
vm = json.load(open('www/voices.json', encoding='utf-8'))
os.makedirs('www/audio', exist_ok=True); new = 0
for k in sorted(set(vm.values())):
    p = 'www/audio/%s.mp3' % k
    if os.path.exists(p): continue
    try:
        with urllib.request.urlopen(BASE + k + '.mp3', timeout=20) as r:
            data = r.read()
        if len(data) > 1000: open(p, 'wb').write(data); new += 1
    except Exception: pass
print('أصوات جديدة:', new, '— المجموع:', len(os.listdir('www/audio')), 'من', len(set(vm.values())))
