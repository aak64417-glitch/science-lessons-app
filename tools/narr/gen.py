#!/usr/bin/env python3
"""توليد الشرح الصوتي للدروس بأصوات Gemini.

يعمل داخل GitHub Actions فقط، ويقرأ المفتاح من السر GEMINI_API_KEY.
الطلب في tools/narr/request.json، والنتيجة تُكتب في tools/narr/status.json.

أوضاع التشغيل:
  samples : يجرّب نصًا واحدًا بعدة أصوات رجالية ويكتب صفحة استماع للمقارنة.
  lesson  : يولّد شرح شاشات درس كامل (lessons: ["l1"] ...) بالصوت المختار.
  faq     : يولّد إجابات الأسئلة المتوقعة لدرس.
  phrases : يولّد عبارات التفاعل المشتركة.
"""
import base64, json, os, subprocess, sys, time, urllib.request, urllib.error, wave, io

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
NARR = os.path.join(ROOT, 'tools', 'narr')
OUT = os.path.join(ROOT, 'assets', 'narr')
KEY = os.environ.get('GEMINI_API_KEY', '').strip()
API = 'https://generativelanguage.googleapis.com/v1beta'
STYLE = ('اقرأ بالعربية الفصحى السليمة بنطق واضح ومخارج حروف صحيحة، بنبرة معلم علوم '
         'رجل ودود وواثق يشرح لطلاب المرحلة المتوسطة، بسرعة متوسطة ووقفات طبيعية عند علامات الترقيم.')
MODELS = ['gemini-3.8-flash-tts', 'gemini-3.1-flash-tts-preview']

status = {'time': time.strftime('%Y-%m-%d %H:%M:%S UTC', time.gmtime()), 'key_present': bool(KEY),
          'log': [], 'done': [], 'failed': []}


def log(msg):
    print(msg, flush=True)
    status['log'].append(msg)


def save_status():
    with open(os.path.join(NARR, 'status.json'), 'w', encoding='utf-8') as f:
        json.dump(status, f, ensure_ascii=False, indent=1)


def http(method, url, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method,
                                 headers={'x-goog-api-key': KEY, 'Content-Type': 'application/json'})
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            return r.status, json.loads(r.read().decode() or '{}')
    except urllib.error.HTTPError as e:
        txt = e.read().decode(errors='replace')
        try:
            return e.code, json.loads(txt)
        except Exception:
            return e.code, {'error': {'message': txt[:500]}}
    except Exception as e:  # شبكة
        return 0, {'error': {'message': str(e)}}


def err(j):
    e = j.get('error') if isinstance(j, dict) else None
    return (e.get('message') if isinstance(e, dict) else str(e))[:300] if e else str(j)[:300]


def pcm_to_wav(pcm, rate=24000):
    b = io.BytesIO()
    w = wave.open(b, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm); w.close()
    return b.getvalue()


def tts(text, voice, model):
    """يعيد بيانات WAV أو يرفع استثناء برسالة واضحة."""
    if model.startswith('gemini-3.8'):
        body = {'model': model,
                'input': [{'type': 'user_input', 'content': [{'type': 'text', 'text': text,
                           'annotations': [{'type': 'speech_metadata', 'style': STYLE}]}]}],
                'response_format': {'type': 'audio'},
                'generation_config': {'speech_config': [{'voice': voice}]}}
        code, j = http('POST', API + '/interactions', body)
        if code != 200:
            raise RuntimeError('%s HTTP %s: %s' % (model, code, err(j)))
        aud = [c for s in j.get('steps', []) if s.get('type') == 'model_output'
               for c in s.get('content', []) if c.get('type') == 'audio']
        if not aud:
            raise RuntimeError('%s: لا يوجد صوت في الاستجابة' % model)
        raw = base64.b64decode(aud[-1]['data'])
        return raw if raw[:4] == b'RIFF' else pcm_to_wav(raw)
    body = {'contents': [{'parts': [{'text': STYLE + '\n\n' + text}]}],
            'generationConfig': {'responseModalities': ['AUDIO'],
                                 'speechConfig': {'voiceConfig': {'prebuiltVoiceConfig': {'voiceName': voice}}}}}
    code, j = http('POST', '%s/models/%s:generateContent' % (API, model), body)
    if code != 200:
        raise RuntimeError('%s HTTP %s: %s' % (model, code, err(j)))
    try:
        part = j['candidates'][0]['content']['parts'][0]['inlineData']
    except Exception:
        raise RuntimeError('%s: استجابة غير متوقعة' % model)
    raw = base64.b64decode(part['data'])
    return raw if raw[:4] == b'RIFF' else pcm_to_wav(raw)


def tts_any(text, voice, model=None):
    errors = []
    for m in ([model] if model else MODELS):
        for attempt in range(3):
            try:
                return tts(text, voice, m), m
            except RuntimeError as e:
                msg = str(e); errors.append(msg)
                if ' 429' in msg or 'HTTP 5' in msg:
                    time.sleep(25 * (attempt + 1)); continue
                break
    raise RuntimeError(' | '.join(errors[-2:]))


def to_mp3(wav, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.wav'
    open(tmp, 'wb').write(wav)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af',
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,'
                    'silenceremove=start_periods=1:start_threshold=-45dB,areverse,apad=pad_dur=0.25',
                    '-ac', '1', '-b:a', '64k', path], check=True)
    os.remove(tmp)


def list_voices():
    voices, tok = [], ''
    for _ in range(20):
        code, j = http('GET', API + '/voices?pageSize=200' + ('&pageToken=' + tok if tok else ''))
        if code != 200:
            log('تعذّر جلب قائمة الأصوات: HTTP %s %s' % (code, err(j))); break
        for v in j.get('voices', []):
            voices.append({k: v.get(k) for k in ('id', 'name', 'display_name', 'displayName', 'language_code',
                                                  'languageCode', 'gender', 'accent', 'description', 'type')})
        tok = j.get('next_page_token') or j.get('nextPageToken') or ''
        if not tok:
            break
    with open(os.path.join(NARR, 'voices.json'), 'w', encoding='utf-8') as f:
        json.dump(voices, f, ensure_ascii=False, indent=1)
    log('عدد الأصوات المتاحة: %d' % len(voices))
    return voices


def vid(v):
    return v.get('id') or v.get('name') or v.get('display_name') or v.get('displayName')


def samples(req):
    voices = list_voices()
    text = req.get('text') or json.load(open(os.path.join(NARR, 'l1.json'), encoding='utf-8'))['screens'][0]['text']
    wanted = list(req.get('voices') or [])
    names = {(v.get('display_name') or v.get('displayName') or '').lower(): vid(v) for v in voices}
    # أصوات المعلم الخاصة (المستنسخة) أولًا، ثم الصوت المطلوب بالاسم
    for v in voices:
        if (v.get('type') or '').lower() in ('replicated', 'custom') and vid(v) not in wanted:
            wanted.insert(0, vid(v))
    resolved = [names.get(w.lower(), w) for w in wanted]
    items = []
    for w, v in zip(wanted, resolved):
        try:
            wav, m = tts_any(text, v)
            fn = 'samples/%s.mp3' % ''.join(ch if ch.isalnum() else '_' for ch in w)
            to_mp3(wav, os.path.join(OUT, fn))
            items.append({'voice': w, 'id': v, 'model': m, 'file': fn}); status['done'].append(w)
            log('✔ %s (%s)' % (w, m))
        except Exception as e:
            status['failed'].append({'voice': w, 'error': str(e)}); log('✘ %s: %s' % (w, e))
        time.sleep(3)
    rows = ''.join('<div class="v"><b>%s</b><audio controls preload="none" src="../../assets/narr/%s?t=%d"></audio></div>'
                   % (i['voice'], i['file'], int(time.time())) for i in items)
    html = ('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            '<title>مقارنة الأصوات</title><style>body{font:600 22px system-ui,sans-serif;background:#f6efe2;color:#2b2118;padding:20px;max-width:800px;margin:auto}'
            '.v{background:#fff;border-radius:14px;padding:14px 18px;margin:12px 0;display:flex;align-items:center;gap:16px;flex-wrap:wrap}'
            'b{min-width:140px}audio{flex:1;min-width:260px}p{line-height:1.7}</style>'
            '<h1>مقارنة الأصوات</h1><p>النص: %s</p>%s<p>أخبر Claude باسم الصوت الذي أعجبك.</p></html>') % (text, rows or '<p>لم يُولَّد أي صوت؛ راجع status.json.</p>')
    open(os.path.join(ROOT, 'tools', 'narr', 'samples.html'), 'w', encoding='utf-8').write(html)


def gen_list(items, voice, model, prefix):
    for key, text in items:
        path = os.path.join(OUT, prefix + key + '.mp3')
        try:
            wav, m = tts_any(text, voice, model)
            to_mp3(wav, path); status['done'].append(prefix + key); log('✔ ' + prefix + key)
        except Exception as e:
            status['failed'].append({'item': prefix + key, 'error': str(e)}); log('✘ %s%s: %s' % (prefix, key, e))
        save_status()
        time.sleep(3)


def main():
    req = json.load(open(os.path.join(NARR, 'request.json'), encoding='utf-8'))
    status['request'] = req
    if not KEY:
        log('السر GEMINI_API_KEY غير موجود في إعدادات المستودع.'); save_status(); return
    mode = req.get('mode', 'samples')
    if mode == 'samples':
        samples(req)
    else:
        voice, model = req['voice'], req.get('model')
        for les in req.get('lessons', []):
            d = json.load(open(os.path.join(NARR, les + '.json'), encoding='utf-8'))
            only = set(req.get('only') or [])
            if mode == 'lesson':
                gen_list([(s['id'], s['text']) for s in d['screens'] if not only or s['id'] in only],
                         voice, model, d['lesson'] + '-')
            elif mode == 'faq':
                gen_list([('%s-%d' % (q['screen'], q['n']), q['text']) for q in d['faq']], voice, model,
                         'faq/' + d['lesson'] + '-')
        if mode == 'phrases':
            ph = json.load(open(os.path.join(NARR, 'phrases.json'), encoding='utf-8'))
            gen_list([(p['id'], p['text']) for p in ph], voice, model, 'phrases/')
    save_status()


if __name__ == '__main__':
    main()
