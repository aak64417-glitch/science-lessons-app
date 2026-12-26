# -*- coding: utf-8 -*-
"""أوراق تطبيق الاستراتيجيات — درس صفائح الأرض المتحركة (نصف صفحة، نسختان في كل A4)."""
import re, asyncio, sys
REPO = '/home/claude/science-lessons-app'
html_l = open(f'{REPO}/lessons/g7-c6-l1.html', encoding='utf-8').read()
FF = ''.join(re.findall(r'@font-face\{font-family:"Readex Pro";[^}]*\}', html_l)).replace('url(../assets/', f'url(file://{REPO}/assets/')

def L(k=1, cls=''):   # أسطر كتابة
    return ''.join(f'<div class="ln {cls}"></div>' for _ in range(k))
def T(head, rows, widths=None, h=11):   # جدول بخلايا للكتابة
    cg = ''.join(f'<col style="width:{w}">' for w in widths) if widths else ''
    th = ''.join(f'<th>{x}</th>' for x in head)
    tr = ''.join('<tr>' + ''.join(f'<td style="height:{h*0.255:.2f}em">{c}</td>' for c in r) + '</tr>' for r in rows)
    return f'<table class="t"><colgroup>{cg}</colgroup><tr>{th}</tr>{tr}</table>'
def Q(no, text, body=''):
    return f'<div class="q"><span class="qn">{no}</span><div class="qb"><div class="qt">{text}</div>{body}</div></div>'
def BANK(words):
    return '<div class="bank">بنك الكلمات: ' + ''.join(f'<span>{w}</span>' for w in words) + '</div>'
def CH(steps):   # سلسلة أحداث
    out = []
    for i, s in enumerate(steps):
        out.append(f'<div class="cb"><b>{"١٢٣٤٥٦"[i]}</b>{s}</div>')
    return '<div class="chain">' + '<span class="ar">⬅</span>'.join(out) + '</div>'
D = '<span class="dots"></span>'   # فراغ داخل السطر

S = []
def sheet(st, title, goal, page, body, tip=''):
    S.append(dict(st=st, title=title, goal=goal, page=page, body=body, tip=tip))

# ١ التهيئة — توقّع، لاحظ، فسّر
sheet('توقّع، لاحظ، فسّر', 'هل هي جبال قديمة أم حديثة؟', 'الهدف ٣', 'ص ١٦٠–١٦١',
 '<div class="row"><div class="col box"><h4>🔮 توقّع (قبل الدرس)</h4><p>ماذا سيحدث لجبال حديثة قممها حادة مغطاة بالثلج بعد ملايين السنين؟ ضع دائرة:</p>'
 '<p class="opts">أ) تزداد ارتفاعًا ووعورة<br>ب) تقل ارتفاعًا وتصبح قممها ملساء<br>ج) لا يحدث لها أي تغيير</p><p>لأن:</p>' + L(2) + '</div>'
 '<div class="col box"><h4>👀 لاحظ (في ورشة صناعة الجبال)</h4><p>عند تحريك منزلق الزمن لاحظت أن الجبال:</p>' + L(2) + '<h4>💡 فسّر</h4><p>كان التوقّع ( صحيحًا / خاطئًا ) لأن:</p>' + L(2) + '</div></div>')

# ٢ التجربة الاستهلالية
sheet('التعلم بالتجريب', 'التجربة الاستهلالية: نموذج لباطن الأرض', 'الهدف ١', 'ص ١٦١',
 '<div class="row"><div class="col box" style="flex:1.1"><h4>✏ ارسم نموذجك بعد قطعه نصفين، واكتب اسم كل طبقة</h4><div class="draw"></div></div>'
 '<div class="col">' + Q('١', 'الكرة الأولى التي صنعناها من الطين تمثّل:', L(1)) + Q('٢', 'الطبقة الرقيقة جدًّا في الخارج تمثّل:', L(1)) +
 Q('٣', 'رتّب الطبقات من المركز إلى الخارج:', '<div class="seq"><span></span>⬅<span></span>⬅<span></span>⬅<span></span></div>') + '</div></div>')

# ٣ دليل التوقع
ANT = ['الطبقة الداخلية الموجودة في مركز الأرض هي لب في الحالة السائلة.', 'يتجزأ الستار إلى صفائح تتحرك فوق الغلاف الصخري اللدن.',
       'يسمى الموقع الذي تلتقي فيه الصفائح المختلفة حدود الصفائح.', 'القشرة القارية أعلى كثافة من القشرة المحيطية.', 'يمكن أن تتكوّن الجبال البركانية في قاع المحيط.']
sheet('دليل التوقع (موافق / غير موافق)', 'توجيه القراءة: قبل القراءة وبعدها', 'أهداف الدرس', 'ص ١٦١',
 '<p class="ins">اكتب (موافق) أو (غير موافق) قبل قراءة الدرس، ثم عُد إليها بعد الدرس وصحّح العبارة الخاطئة.</p>' +
 T(['م', 'العبارة', 'قبل القراءة', 'بعد القراءة'], [[f'{"١٢٣٤٥"[i]}', a, '<span class=nw>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</span>', '<span class=nw>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</span>'] for i, a in enumerate(ANT)], ['6%', '58%', '18%', '18%'], 9) +
 '<p class="ins" style="margin-top:2mm">تصحيح عبارة خاطئة:</p>' + L(1))

# ٤ التعلم التعاوني
sheet('التعلم التعاوني (توزيع الأدوار)', 'بطاقة أدوار مجموعة البعثة', '—', 'ص ١٦٢',
 '<p class="ins">رقم المجموعة: ' + D + ' &nbsp;&nbsp; اسم المجموعة (اسم علمي): ' + D + '</p>' +
 T(['الدور', 'المهمة', 'اسم الطالب', 'التزم بدوره'], [
   ['القائد', 'يدير النقاش ويوزّع الوقت', '', '<span class=nw>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</span>'], ['المقرّر', 'يكتب إجابات المجموعة', '', '<span class=nw>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</span>'],
   ['الملخّص', 'يلخّص ما توصلت إليه المجموعة', '', '<span class=nw>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</span>'], ['الباحث ١', 'يبحث في الكتاب عن الدليل', '', '<span class=nw>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</span>'],
   ['الباحث ٢', 'يبحث في الكتاب عن الدليل', '', '<span class=nw>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</span>'], ['الباحث ٣', 'يبحث في الكتاب عن الدليل', '', '<span class=nw>(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</span>']],
   ['16%', '40%', '30%', '14%'], 9))

# ٥ التشبيه: الهدية المغلقة
sheet('التشبيه (المماثلة): الهدية المغلقة', 'دلائل على تكوين باطن الأرض', 'الهدف ١', 'ص ١٦٤–١٦٥',
 T(['ماذا فعلنا بالهدية المغلقة؟', 'ماذا استنتجنا؟', 'ما يقابلها عند الجيولوجيين'],
   [['🤲 حملناها', '', ''], ['🫨 رججناها', '', ''], ['⚖ وزنّاها', '', '']], ['28%', '36%', '36%'], 13) +
 Q('١', 'ما المقصود بالملاحظات غير المباشرة؟', L(1)) + Q('٢', 'لماذا لا يستطيع العلماء الحفر إلى مركز الأرض؟', L(1)))

# ٦ مختبر الموجات الزلزالية
sheet('الاستقصاء الموجّه', 'مختبر الموجات الزلزالية', 'الهدف ١', 'ص ١٦٤–١٦٥',
 '<p class="ins"><b>سؤال الاستقصاء:</b> هل تعبر الموجات الزلزالية كلها باطن الأرض؟ &nbsp; <b>التوقّع:</b> ' + D + '</p>' +
 T(['الموجة', 'سرعتها (الأسرع / متوسطة / الأبطأ)', 'أين تنتقل؟', 'هل عبرت اللب الخارجي؟'],
   [['الأولية', '', '', ''], ['الثانوية', '', '', ''], ['السطحية', '', '', '']], ['16%', '28%', '32%', '24%'], 11) +
 Q('✔', 'الاستنتاج: توقف الموجات الثانوية عند اللب الخارجي دليل على أنه', L(1)))

# ٧ جيكسو
sheet('جيكسو (مجموعات الخبراء)', 'طبقات الأرض', 'الهدف ١', 'ص ١٦٥–١٦٦',
 '<div class="row"><div class="col box" style="flex:.8"><h4>🧑‍🔬 بطاقة الخبير</h4><p>طبقتي: ' + D + '</p><p>حالتها: ' + D + '</p><p>أهم خاصية:</p>' + L(2) + '<p>تقابلها في ثمرة الخوخ:</p>' + L(1) + '</div>'
 '<div class="col">' + T(['الطبقة', 'ما سمعته من الخبير'], [['القشرة', ''], ['الستار', ''], ['اللب الخارجي', ''], ['اللب الداخلي', '']], ['38%', '62%'], 10) + '</div></div>')

# ٨ المسبار
sheet('المحاكاة (رحلة افتراضية)', 'مسبار باطن الأرض', 'الهدف ١', 'ص ١٦٥–١٦٦',
 T(['الطبقة التي دخلها المسبار', 'حالتها', 'ملاحظة: الكثافة والحرارة والضغط'],
   [['القشرة', '', ''], ['الستار', '', ''], ['اللب الخارجي', '', ''], ['اللب الداخلي', '', '']], ['28%', '20%', '52%'], 10) +
 Q('✔', 'رتّب الطبقات من الأكثر كثافة إلى الأقل كثافة:', '<div class="seq"><span></span>⬅<span></span>⬅<span></span>⬅<span></span></div>'))

# ٩ قراءة التمثيل البياني
sheet('قراءة التمثيلات البيانية', 'بنية الأرض: توزيع كتلة الأرض (الشكل ٣)', 'الهدف ١', 'ص ١٦٦',
 '<div class="row"><div class="col">' + T(['الطبقة', 'نسبتها من كتلة الأرض'], [['الستار', ''], ['اللب الخارجي', ''], ['اللب الداخلي', ''], ['القشرة', '']], ['50%', '50%'], 9) + '</div>'
 '<div class="col">' + Q('١', 'أكبر الطبقات كتلةً:', L(1)) + Q('٢', 'أصغرها كتلةً:', L(1)) +
 Q('٣', 'أين تكون الكثافة والحرارة والضغط أكبر ما يمكن؟', L(1)) + Q('٤', 'يتكوّن الغلاف الصخري من:', L(1)) + '</div></div>')

# ١٠ اقرأ، توقّف، فكّر
sheet('اقرأ، توقّف، فكّر (ماذا قرأت؟)', 'صفائح الأرض', 'الهدف ٢', 'ص ١٦٧',
 '<p class="ins">اقرأ كل فقرة قراءة صامتة، ثم توقّف وأجب قبل أن تنتقل إلى التالية.</p>' +
 Q('١', 'ماذا قرأت؟ ما أجزاء الأرض التي تكوّن الغلاف الصخري؟', L(1)) +
 Q('٢', 'إلى كم قطعة يتجزأ الغلاف الصخري؟ وفوق أي طبقة تتحرك الصفائح؟', L(1)) +
 Q('٣', 'سمِّ صفيحة تقع عليها المملكة العربية السعودية:', L(1)) +
 Q('٤', 'بماذا يقيس العلماء حركة الصفائح الصغيرة؟', L(1)))

# ١١ حل المشكلات
sheet('حل المشكلات (التطبيق الرياضي)', 'حاسبة حركة الصفائح', 'الهدف ٢', 'ص ١٦٧',
 '<div class="law">المسافة = السرعة × الزمن &nbsp;&nbsp;|&nbsp;&nbsp; ١ م = ١٠٠ سم &nbsp;&nbsp;|&nbsp;&nbsp; ١ كم = ١٠٠٠ م</div>' +
 Q('١', 'صفيحة تتحرك بمعدل ٢ سم في السنة. ما المسافة التي تقطعها في ١٠٠٠ سنة؟ (بالأمتار)', '<div class="work">المعطيات: ' + D + '</div><div class="work">الحل: ' + D + '</div>') +
 Q('٢', 'ما المسافة التي تقطعها الصفيحة نفسها في ١٠ ملايين سنة؟ (بالكيلومترات)', '<div class="work">الحل: ' + D + '</div>') +
 Q('٣', 'تحقّقت من الإجابة بالحاسبة في الدرس: (&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)', ''))

# ١٢ سلسلة الأحداث
sheet('المنظّم التخطيطي (سلسلة الأحداث)', 'الصفائح المتباعدة: تكوّن الوادي الخسفي (الشكل ٦)', 'الهدف ٢', 'ص ١٦٨–١٦٩',
 '<p class="ins">اكتب مراحل تكوّن الوادي الخسفي بالترتيب مستعينًا ببنك الكلمات:</p>' +
 BANK(['تتشقق القشرة', 'نطاق انهدام', 'بحر ضيق أو بحيرة', 'حوض محيط وظهر محيط']) +
 '<div class="chain">' + '<span class="ar">⬅</span>'.join(f'<div class="cb"><b>{x}</b><div class="cw"></div></div>' for x in '١٢٣٤') + '</div>' +
 Q('✔', 'ما القوة التي تسبب تباعد الصفائح؟ وما مثالها في منطقتنا؟', L(1)))

# ١٣ جدول المقارنة
sheet('جدول المقارنة', 'الصفائح المتقاربة وغوص الصفائح والمتحاذية', 'الهدف ٢', 'ص ١٧٠–١٧١',
 T(['نوع الالتقاء', 'ماذا يحدث؟', 'ماذا يتكوّن؟'],
   [['محيطي – محيطي', '', ''], ['محيطي – قاري', '', ''], ['قاري – قاري', '', ''], ['صفيحتان متحاذيتان', '', '']], ['24%', '44%', '32%'], 11) +
 Q('✔', 'لماذا لا تستمر القشرة الأرضية في النمو؟', L(1)))

# ١٤ فكّر، زاوج، شارك
sheet('فكّر، زاوج، شارك', 'مختبر حدود الصفائح وتجربة الحلوى', 'الهدف ٥', 'ص ١٦٨–١٧١',
 '<div class="row"><div class="col box" style="flex:.7"><h4>🧠 فكّر (وحدك)</h4><p>عند شدّ قطعة الحلوى أتوقع:</p>' + L(1) + '<p>عند ضغطها أتوقع:</p>' + L(1) +
 '<h4>👥 زاوج (مع زميلك)</h4><p>اسم الزميل: ' + D + '</p></div><div class="col">' +
 T(['الحدود', 'القوة', 'النتيجة', 'مثال'], [['متباعدة', '', '', ''], ['متقاربة', '', '', ''], ['متحاذية', '', '', '']], ['22%', '20%', '34%', '24%'], 12) +
 '<h4 style="margin-top:1.5mm">📣 شارك: تفسيرنا</h4>' + L(1) + '</div></div>')

# ١٥ تيارات الحمل
sheet('التجريب الموجّه (نموذج الوعاء)', 'مختبر تيارات الحمل: لماذا تتحرك الصفائح؟', 'الهدف ٢', 'ص ١٧١',
 T(['الحالة', 'حركة السائل', 'حركة القطع الطافية'], [['دون تسخين', '', ''], ['مع التسخين من أسفل', '', '']], ['26%', '37%', '37%'], 13) +
 Q('١', 'ماذا تفعل المادة الساخنة؟ وماذا تفعل المادة الباردة؟', L(1)) +
 Q('٢', 'تتولد تيارات الحمل في الستار نتيجة:', L(1)) +
 Q('٣', 'أين تكون قوة الدفع؟ وأين تكون قوة السحب؟', L(1)))

# ١٦ قراءة الصور والمقارنة
sheet('قراءة الصور والمقارنة', 'تكوّن الجبال: حديثة أم قديمة؟', 'الهدف ٣', 'ص ١٧٢–١٧٣',
 T(['وجه المقارنة', 'الجبال الحديثة', 'الجبال القديمة'],
   [['شكل القمم', '', ''], ['ماذا يكسوها؟', '', ''], ['عملية التكوّن', '', ''], ['مثال', '', '']], ['26%', '37%', '37%'], 10) +
 Q('✔', 'ما القوة التي تكوّن جبال الكتل المتصدعة؟ وما مثالها؟', L(1)))

# ١٧ البطاقات المتطابقة
sheet('البطاقات المتطابقة (التصنيف)', 'الجبال المطوية والناهضة والبركانية', 'الهدف ٤', 'ص ١٧٣–١٧٥',
 BANK(['طي طبقات الصخور بقوى الضغط', 'قوة من باطن الأرض تدفع القشرة إلى أعلى', 'تراكم طبقات اللابة', 'زاجروس', 'الروكي', 'الجبل الأبيض بخيبر']) +
 T(['نوع الجبل', 'طريقة تكوّنه', 'مثال'], [['المطوية', '', ''], ['الناهضة', '', ''], ['البركانية', '', '']], ['20%', '52%', '28%'], 11) +
 Q('✔', 'أجزاء البركان: ' + D + ' ، ' + D + ' ، ' + D + ' ، ' + D, ''))

# ١٨ ورشة صناعة الجبال
sheet('التعلم باللعب (ورشة النمذجة)', 'ورشة صناعة الجبال: أربع قوى… أربعة أنواع', 'الهدف ٤', 'ص ١٧٢–١٧٥',
 T(['القوة التي اخترناها', 'نوع الجبل', 'مثال'], [['الشد', '', ''], ['الضغط', '', ''], ['قوة من باطن الأرض', '', ''], ['تدفق اللابة', '', '']], ['34%', '36%', '30%'], 9) +
 Q('✔', 'رتّب من الأحدث إلى الأقدم: (الأبلاش – روكي – الهملايا)', '<div class="seq"><span></span>⬅<span></span>⬅<span></span></div>') +
 '<p class="ins">عُد إلى توقعك في بداية الدرس: كان التوقّع (&nbsp;&nbsp;&nbsp;صحيحًا&nbsp;&nbsp;&nbsp;/&nbsp;&nbsp;&nbsp;خاطئًا&nbsp;&nbsp;&nbsp;)</p>')

# ١٩ التشبيه: الخشب الطافي
sheet('التشبيه (المماثلة): الخشب الطافي', 'الجبال الجليدية والتوازن', 'الهدف ٣', 'ص ١٧٥–١٧٦',
 T(['في الماء (المشبَّه به)', 'في الأرض (المشبَّه)'],
   [['قطعة خشب سميكة', ''], ['الماء الذي تطفو فيه', ''], ['الجبل الجليدي ينصهر فيرتفع', '']], ['50%', '50%'], 12) +
 Q('١', 'لماذا تطفو قطعة الخشب السميكة أعلى من الرقيقة؟', L(1)) +
 Q('٢', 'ماذا يحدث للقشرة الأرضية عندما تُحتّ الجبال فوقها؟ ولماذا؟', L(1)))

# ٢٠ اختبار الفرضية
sheet('الاستقصاء العلمي (اختبار الفرضية)', 'استقصاء: توازن القشرة الأرضية', 'الهدف ٣', 'ص ١٧٥–١٧٦',
 '<p class="ins"><b>الفرضية:</b> إذا زادت الكتلة فإن الجزء المغمور ' + D + '</p>' +
 T(['الحالة', 'الجزء المغمور (يزيد / يقل)', 'الجزء الطافي (يزيد / يقل)'],
   [['زيادة الكتلة', '', ''], ['إنقاص الكتلة', '', ''], ['جليد ثم انصهاره', '', '']], ['30%', '35%', '35%'], 10) +
 Q('١', 'هل أقبل الفرضية أم أرفضها؟ ولماذا؟', L(1)) + Q('٢', 'ماذا يحدث لقشرة الأرض عند انصهار جليديات ضخمة فوقها؟', L(1)))

CSS = FF + '@font-face{font-family:"Aref Ruqaa";font-weight:700;src:url(file:///home/claude/sheets/aref-ruqaa-arabic-700-normal.woff2) format("woff2")}@font-face{font-family:"Aref Ruqaa";font-weight:400;src:url(file:///home/claude/sheets/aref-ruqaa-arabic-400-normal.woff2) format("woff2")}' + r"""
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;font-family:"Readex Pro",sans-serif;font-weight:600;color:#1b1b1b;direction:rtl}
.pg{width:210mm;height:297mm;page-break-after:always;display:flex;flex-direction:column}
.hs{height:148.5mm;padding:6mm 8mm 5mm;display:flex;flex-direction:column;gap:2mm;overflow:hidden;position:relative}
.cut{height:0;border-top:1.2px dashed #999;position:relative}.cut::after{content:"✂";position:absolute;left:6mm;top:-3.2mm;font-size:11pt;color:#777;background:#fff;padding:0 1mm}
.hd{display:flex;align-items:stretch;gap:3mm;border:1.6px solid #6b2a17;border-radius:3mm;overflow:hidden}
.hd .st{background:#6b2a17;color:#fff;padding:1.5mm 3mm;display:flex;flex-direction:column;justify-content:center;min-width:48mm;max-width:66mm}
.hd .st small{font-size:7.5pt;font-weight:500;opacity:.9}.hd .st b{font-family:"Aref Ruqaa",serif;font-weight:700;font-size:17.5pt;line-height:1.2;color:#ffe9a8}
.hd .mid{flex:1;padding:1.2mm 0;display:flex;flex-direction:column;justify-content:center}
.hd .mid .tt{font-size:12.5pt;font-weight:700;color:#6b2a17;line-height:1.35}.hd .mid .ss{font-size:8pt;font-weight:500;color:#555}
.hd .who{padding:1.5mm 3mm;font-size:9pt;line-height:1.9;border-inline-start:1.2px solid #e2cdb5;min-width:58mm}
.who span{display:inline-block;border-bottom:1px dotted #555;min-width:38mm}.who .sm{min-width:14mm}
.body{flex:1;display:flex;flex-direction:column;gap:1.6mm;font-size:10.5pt;line-height:1.55;min-height:0}
.row{display:flex;gap:3mm;flex:1;min-height:0}.col{flex:1;display:flex;flex-direction:column;gap:1.4mm;min-width:0}
.box{border:1.2px solid #d8c3a8;border-radius:2.5mm;padding:2mm 2.5mm;background:#fffaf3}
h4{margin:0;font-size:1em;color:#1f5f78;font-weight:700}p{margin:0}
.ln{border-bottom:1px solid #9a9a9a;height:2.05em}
.dots{display:inline-block;min-width:34mm;border-bottom:1px dotted #333;height:5mm;vertical-align:bottom}
.t{width:100%;border-collapse:collapse;font-size:.94em;table-layout:fixed}.t th{background:#1f5f78;color:#fff;font-weight:700;padding:1.2mm 1.5mm;font-size:.92em}
.t td{border:1px solid #8aa;padding:1mm 1.8mm;vertical-align:middle;line-height:1.35}.t td:first-child{font-weight:700;background:#f3f8fa}
.q{display:flex;gap:2mm;align-items:flex-start}.qn{flex:none;width:6mm;height:6mm;border-radius:50%;background:#6b2a17;color:#fff;display:grid;place-items:center;font-size:8.5pt;margin-top:.6mm}
.qb{flex:1;min-width:0}.qt{font-weight:600}
.ins{font-size:.95em;color:#333}.opts{line-height:1.8}
.draw{flex:1;border:1.4px dashed #b9a17f;border-radius:3mm;min-height:52mm;background:radial-gradient(circle at 50% 55%,transparent 0 21mm,#f6efe4 21mm 21.4mm,transparent 21.4mm)}
.seq{display:flex;align-items:center;gap:1.5mm;margin-top:1.4mm;color:#6b2a17}.seq span{flex:1;height:2.2em;border:1.2px solid #8aa;border-radius:2mm}
.bank{border:1.3px dashed #1f5f78;border-radius:2.5mm;padding:1.2mm 2.5mm;font-size:.9em;line-height:2;background:#f2f8fa}.bank span{display:inline-block;background:#fff;border:1px solid #9cc;border-radius:2mm;padding:0 2mm;margin:0 .8mm;line-height:1.6}
.chain{display:flex;align-items:stretch;gap:1mm;flex:1;min-height:30mm}.cb{flex:1;border:1.4px solid #1f5f78;border-radius:3mm;padding:1.5mm;display:flex;flex-direction:column;gap:1mm}.cb b{width:6mm;height:6mm;border-radius:50%;background:#1f5f78;color:#fff;display:grid;place-items:center;font-size:8.5pt}.cw{flex:1}
.ar{align-self:center;color:#6b2a17;font-size:13pt}
.law{background:#fff4d6;border:1.3px solid #e0b64a;border-radius:2.5mm;padding:1.5mm;text-align:center;font-weight:700;font-size:1em}
.work{border-bottom:1px solid #9a9a9a;min-height:2.3em;padding-top:.3em}
.ft{display:flex;justify-content:space-between;align-items:center;font-size:8.3pt;color:#444;border-top:1px solid #e2cdb5;padding-top:1.2mm}
.nw{white-space:nowrap}.ft .sa span{display:inline-block;border:1px solid #888;border-radius:1.5mm;padding:0 2mm;margin-inline-start:1.5mm}
"""

GRADE='علوم الأول المتوسط'; LESSON='صفائح الأرض المتحركة'
def half(d, no):
    return (f'<div class="hs"><div class="hd"><div class="st"><small>الاستراتيجية المطبقة</small><b>{d["st"]}</b></div>'
            f'<div class="mid"><div class="tt">{d["title"]}</div><div class="ss">{GRADE} · {d["goal"]} · {d["page"]} · ورقة {no}</div></div>'
            f'<div class="who">الاسم: <span></span><br>الفصل: <span class="sm"></span> &nbsp; المجموعة: <span class="sm"></span></div></div>'
            f'<div class="body">{d["body"]}</div>'
            f'<div class="ft"><span>درس {LESSON} · مدرسة أبي الدرداء المتوسطة · المعلم: علي طاهر البقاشي</span>'
            f'<span class="sa">التقييم الذاتي: <span>أتقنت ✔</span><span>أحتاج مساعدة ✋</span></span></div></div>')

AR = '٠١٢٣٤٥٦٧٨٩'
def ar(i): return ''.join(AR[int(c)] for c in str(i))
FRAG=['']
def render(S, out, fitmin=10.5):
  pages = ''.join(f'<div class="pg">{half(d, ar(i + 1))}<div class="cut"></div>{half(d, ar(i + 1))}</div>' for i, d in enumerate(S))
  doc = f'<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><style>{CSS}</style></head><body>{pages}</body></html>'
  open('/home/claude/sheets/sheets.html', 'w', encoding='utf-8').write(doc)

  async def main():
      from playwright.async_api import async_playwright
      async with async_playwright() as p:
          b = await p.chromium.launch(); pg = await b.new_page()
          await pg.goto('file:///home/claude/sheets/sheets.html'); await pg.wait_for_timeout(800)
          await pg.evaluate("""document.querySelectorAll('.body').forEach(b=>{let f=10.5;b.style.fontSize=f+'pt';while(f<15){b.style.fontSize=(f+.25)+'pt';if(b.scrollHeight>b.clientHeight+1){b.style.fontSize=f+'pt';break}f+=.25}})""")
          print(await pg.evaluate("[...document.querySelectorAll('.body')].filter((b,i)=>i%2==0).map(b=>b.style.fontSize).join(' ')"))
          over = await pg.evaluate("""[...document.querySelectorAll('.hs')].map((h,i)=>{const b=h.querySelector('.body');return [i,b.scrollHeight-b.clientHeight,h.scrollHeight-h.clientHeight]}).filter(x=>x[1]>1||x[2]>1)""")
          print('overflow', over)
          FRAG[0] = await pg.evaluate("document.body.innerHTML")
          # الرموز التعبيرية تضخّم ملف PDF كثيرًا: تبقى في نسخة المنصة وتُحذف من PDF
          await pg.evaluate("(()=>{const w=document.createTreeWalker(document.body,4);let n;while(n=w.nextNode())n.data=n.data.replace(/[\\u{1F000}-\\u{1FAFF}\\u2600-\\u26FF\\u2702-\\u27BF\\uFE0F\\u200D]/gu,'')})()")
          await pg.pdf(path=out, width='210mm', height='297mm', print_background=True)
          await b.close()
          return over
  return asyncio.run(main())



def scope_css(css, pre='#shOv '):
    """يحصر أنماط الأوراق داخل نافذة العرض في المنصة، ويجعل روابط الخطوط نسبية إلى مجلد assets."""
    css = re.sub(r'url\(file://[^)]*/assets/', 'url(assets/', css)
    css = css.replace('url(file:///home/claude/sheets/aref-ruqaa-arabic-700-normal.woff2)', 'url(assets/aref-ruqaa-700.woff2)').replace('url(file:///home/claude/sheets/aref-ruqaa-arabic-400-normal.woff2)', 'url(assets/aref-ruqaa-400.woff2)')
    out = []
    for rule in re.findall(r'[^{}]+\{[^{}]*\}', css):
        sel, body = rule.split('{', 1); sel = sel.strip()
        if sel.startswith('@font-face'): out.append(rule.strip()); continue
        if sel.startswith('@page'): continue
        sels = []
        for x in sel.split(','):
            x = x.strip()
            if x == 'body': x = '.shdoc'
            if x == '*': sels.append(pre + '.shdoc *'); continue
            sels.append(pre + x)
        out.append(','.join(sels) + '{' + body)
    return '\n'.join(out)

def save_frag(path):
    open(path, 'w', encoding='utf-8').write('<style>' + scope_css(CSS) + '</style><div class="shdoc">' + FRAG[0] + '</div>')

if __name__=='__main__':
  render(S, sys.argv[1]); save_frag(sys.argv[1].replace('.pdf','.html')); print(len(S),'sheets')
