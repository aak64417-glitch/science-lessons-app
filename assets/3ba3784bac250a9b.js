/* محرك «بعثة الأرض» + المساعد الافتراضي «أ. جيو» — الفصل السادس: القوى المشكّلة للأرض */
(function(){
"use strict";
var D=document,AR='٠١٢٣٤٥٦٧٨٩';
var E=window.E={};
var $=E.$=function(s,r){return (r||D).querySelector(s)};
var $$=E.$$=function(s,r){return Array.prototype.slice.call((r||D).querySelectorAll(s))};
var n=E.n=function(x){return String(x).replace(/\d/g,function(d){return AR[d]})};
var h=E.h=function(s){var t=D.createElement('template');t.innerHTML=String(s).trim();return t.content.firstChild};
E.shuffle=function(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a};
E.img=function(k,st,cap){var I=window.IMG||{};return '<figure class="fig" style="margin:0;'+(st||'')+'">'+(I[k]?'<img src="'+I[k]+'" alt="">':'')+(cap?'<figcaption>'+cap+'</figcaption>':'')+'</figure>'};

/* ===== الأصوات ===== */
var AC=null;function tone(f,d,t,v){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();var o=AC.createOscillator(),g=AC.createGain();o.type=t||'sine';o.frequency.value=f;g.gain.value=v||.08;o.connect(g);g.connect(AC.destination);var s=AC.currentTime;g.gain.exponentialRampToValueAtTime(.0001,s+d);o.start(s);o.stop(s+d)}catch(e){}}
E.sfx={pop:function(){tone(660,.08,'triangle')},ok:function(){tone(660,.12,'triangle');setTimeout(function(){tone(990,.18,'triangle')},110)},no:function(){tone(200,.25,'sawtooth',.05)},tick:function(){tone(1200,.03,'square',.03)},win:function(){[523,659,784,1046].forEach(function(f,i){setTimeout(function(){tone(f,.2,'triangle')},i*120)})}};
E.toast=function(m){var t=$('#toast');t.innerHTML=m;t.classList.add('on');clearTimeout(t._t);t._t=setTimeout(function(){t.classList.remove('on')},2300)};

/* ===== كشوف الطلاب الموحّدة (durus-classes) — فصول الصف الأول المتوسط فقط ===== */
var RK='durus-classes';
function rosterAll(){try{var s=JSON.parse(localStorage.getItem(RK)||'null');if(s&&s.classes)return s}catch(e){}return null}
function kz(k){return String(k).replace(/\s/g,'').replace(/\d/g,function(d){return AR[d]})}
E.classes=function(){var R=rosterAll();if(!R)return {};var o={};Object.keys(R.classes).forEach(function(k){var z=kz(k);if(/\/١$/.test(z)&&(R.classes[k]||[]).length)o[k]=R.classes[k]});return o};
var CUR=null;try{CUR=localStorage.getItem('g7c6-cls')}catch(e){}
E.curClass=function(){var C=E.classes(),ks=Object.keys(C).sort(function(a,b){return kz(a)<kz(b)?-1:1});if(CUR&&C[CUR])return CUR;return ks[0]||null};
E.setClass=function(k){CUR=k;try{localStorage.setItem('g7c6-cls',k)}catch(e){}};
var lastPick=[];
E.pick=function(any){var k=E.curClass();if(!k)return null;if(!any&&window.durusFocus){var F=window.durusFocus(k,E.classes()[k]);if(F)return {cls:k,name:F.pick,show:F.show}}var L=E.classes()[k].filter(function(x){return lastPick.indexOf(x)<0});if(!L.length){lastPick=[];L=E.classes()[k]}var s=L[Math.floor(Math.random()*L.length)];lastPick.push(s);return {cls:k,name:s}};
E.star=function(p){if(!p)return;try{var R=rosterAll();if(!R)return;R.stars=R.stars||{};var key=p.cls+'|'+p.name;R.stars[key]=(R.stars[key]||0)+1;localStorage.setItem(RK,JSON.stringify(R))}catch(e){}};
function clsLabel(k){return 'الفصل '+kz(k)}

/* ===== المكوّنات ===== */
/* رأس الشاشة: الهدف، الصفحة، الاستراتيجية، العنوان، سؤال المحطة */
E.head=function(o,s){var g=o.goal?LS.goals.filter(function(x){return x.id===o.goal})[0]:null;
  return '<div class="sh"><div class="shm">'+(g?'<span class="gb">الهدف '+n(g.no)+'</span>':(o.tag?'<span class="gb ex">'+o.tag+'</span>':''))+(o.page?'<span class="pg">'+o.page+'</span>':'')+(o.st?'<button class="stb" data-st>'+o.st.n+'</button>':'')+'</div><h1>'+o.title+'</h1>'+(o.gq?'<p class="gq">'+o.gq+'</p>':'')+'</div>'};
/* سؤال اختيار من متعدد */
E.mcq=function(el,q,cb){var L='أبجد';var c=q.cols||((q.o.join('').length>70)?1:2);
  el.innerHTML='<div class="q"><div class="qt">'+q.q+'</div><div class="qo'+(c===1?' c1':'')+'">'+q.o.map(function(t,i){return '<button class="qb" data-i="'+i+'"><i>'+L[i]+'</i><span>'+t+'</span></button>'}).join('')+'</div><div class="qx"></div></div>';
  var w=$('.q',el);$$('.qb',el).forEach(function(b){b.onclick=function(){var i=+b.dataset.i,ok=i===q.a;if(!ok&&q.hold&&q.hold()){b.classList.add('no');b.disabled=true;E.sfx.no();cb&&cb(false,true);return}b.classList.add(ok?'ok':'no');if(!ok){$$('.qb',el)[q.a].classList.add('ok');E.sfx.no()}else E.sfx.ok();w.classList.add('done');$('.qx',el).innerHTML=(ok?'<b>✔ إجابة صحيحة.</b> ':'<b>الإجابة الصحيحة: '+q.o[q.a]+'.</b> ')+(q.x||'');if(q.goal)E.mark(q.goal,ok);cb&&cb(ok)}})};
/* الفرز: المس البطاقة ثم المس صندوقها */
E.sorter=function(el,o){var sel=null,done=0;
  el.innerHTML='<div class="col" style="height:100%"><div class="chips" data-bank style="justify-content:center">'+E.shuffle(o.items.map(function(x,i){return i})).map(function(i){return '<button class="chip" data-i="'+i+'">'+o.items[i][0]+'</button>'}).join('')+'</div><div class="row grow" style="gap:12px">'+o.bins.map(function(b,i){return '<div class="bin grow" data-b="'+i+'"><h4>'+b+'</h4><div class="in"></div></div>'}).join('')+'</div><p class="res" data-r style="min-height:0;padding:8px 14px;font-size:19px">'+(o.hint||'المس البطاقة، ثم المس الصندوق المناسب لها.')+'</p></div>';
  $$('[data-bank] .chip',el).forEach(function(c){c.onclick=function(){$$('[data-bank] .chip',el).forEach(function(z){z.classList.remove('sel')});sel=c;c.classList.add('sel');E.sfx.pop()}});
  $$('.bin',el).forEach(function(b){b.onclick=function(){if(!sel)return;var it=o.items[+sel.dataset.i],r=$('[data-r]',el);
    if(it[1]===+b.dataset.b){var k=h('<span class="chip ok">'+it[0]+'</span>');$('.in',b).appendChild(k);sel.classList.add('used');sel.classList.remove('sel');E.sfx.ok();done++;r.className='res ok';r.innerHTML='✔ '+(it[2]||'صحيح.');
      if(done===o.items.length){r.innerHTML='🎉 '+(o.done||'أحسنتم! صنّفتم البطاقات كلها تصنيفًا صحيحًا.');E.sfx.win();o.onDone&&o.onDone()}}
    else{sel.classList.add('shake');setTimeout(function(){sel&&sel.classList.remove('shake')},350);E.sfx.no();r.className='res no';r.innerHTML='✗ ليس هنا. '+(it[3]||'فكّر مرة أخرى.')}
    sel=sel&&sel.classList.contains('used')?null:sel}});
};
/* الترتيب: المس العناصر بالترتيب الصحيح */
E.orderer=function(el,o){var seq=[];
  el.innerHTML='<div class="col" style="gap:10px"><div class="chips" data-bank>'+E.shuffle(o.items.map(function(x,i){return i})).map(function(i){return '<button class="chip" data-i="'+i+'">'+o.items[i]+'</button>'}).join('')+'</div><div class="chips" data-seq style="min-height:52px;padding:6px;border:2px dashed var(--line2);border-radius:14px;background:#fffaf0"></div><div class="row"><button class="btn sm w" data-z>↺ من جديد</button></div><p class="res" data-r style="padding:8px 14px;font-size:19px">'+(o.hint||'المس البطاقات بالترتيب الصحيح.')+'</p></div>';
  var bank=$('[data-bank]',el),sq=$('[data-seq]',el),r=$('[data-r]',el);
  $$('.chip',bank).forEach(function(c){c.onclick=function(){var i=+c.dataset.i;if(i!==seq.length){c.classList.add('shake');setTimeout(function(){c.classList.remove('shake')},350);E.sfx.no();r.className='res no';r.innerHTML='✗ ليس هذا دوره. '+(o.why||'');return}seq.push(i);c.classList.add('used');sq.appendChild(h('<span class="chip ok">'+n(seq.length)+') '+o.items[i]+'</span>'));E.sfx.ok();r.className='res ok';r.innerHTML='✔ صحيح.';if(seq.length===o.items.length){r.innerHTML='🎉 '+(o.done||'ترتيب صحيح!');E.sfx.win();o.onDone&&o.onDone()}}});
  $('[data-z]',el).onclick=function(){E.orderer(el,o)}};
/* جدول بخانات تُملأ بالمس (اختيار من بطاقات) */
E.fillTable=function(el,o){var sel=null;
  el.innerHTML='<div class="col" style="height:100%;gap:10px"><table class="tbl"><tr>'+o.head.map(function(x){return '<th>'+x+'</th>'}).join('')+'</tr>'+o.rows.map(function(r,ri){return '<tr><td>'+r[0]+'</td>'+r.slice(1).map(function(c,ci){return '<td><div class="slot" data-k="'+ri+'-'+ci+'"></div></td>'}).join('')+'</tr>'}).join('')+'</table><div class="chips" data-bank style="justify-content:center"></div><p class="res" data-r style="padding:8px 14px;font-size:19px">المس بطاقة، ثم المس خانتها في الجدول.</p></div>';
  var cells=[];o.rows.forEach(function(r,ri){r.slice(1).forEach(function(c,ci){cells.push([ri+'-'+ci,c])})});
  var bank=$('[data-bank]',el),r=$('[data-r]',el),left=cells.length;
  E.shuffle(cells).forEach(function(c){var b=h('<button class="chip">'+c[1]+'</button>');b._k=c[0];bank.appendChild(b);b.onclick=function(){$$('.chip',bank).forEach(function(z){z.classList.remove('sel')});sel=b;b.classList.add('sel');E.sfx.pop()}});
  $$('.slot',el).forEach(function(s){s.onclick=function(){if(!sel||s.classList.contains('ok'))return;
    var right=o.rows[+s.dataset.k.split('-')[0]][+s.dataset.k.split('-')[1]+1];
    if(sel.textContent===right){s.textContent=right;s.classList.add('ok');sel.classList.add('used');sel=null;E.sfx.ok();left--;r.className='res ok';r.innerHTML=left?'✔ صحيح.':'🎉 '+(o.done||'اكتمل الجدول!');if(!left){E.sfx.win();o.onDone&&o.onDone()}}
    else{s.classList.add('no');setTimeout(function(){s.classList.remove('no')},500);E.sfx.no();r.className='res no';r.innerHTML='✗ ليست هذه خانتها.'}}})};
/* بطاقات تُقلب */
E.flips=function(el,items,cols,hgt){el.innerHTML='<div style="display:grid;grid-template-columns:repeat('+(cols||4)+',1fr);gap:12px">'+items.map(function(v){return '<div class="flip" style="height:'+(hgt||120)+'px"><div class="fi"><div class="ff"><b>'+v[0]+'</b>'+(v[2]?'<small style="color:var(--mute);font-size:15px">'+v[2]+'</small>':'')+'</div><div class="fb">'+v[1]+'</div></div></div>'}).join('')+'</div>';
  $$('.flip',el).forEach(function(f){f.onclick=function(){f.classList.toggle('on');E.sfx.pop()}})};
/* عناصر تظهر بالتتابع عبر زر «كشف» */
E.reveal=function(sc){var r=$$('.rv:not(.on)',sc);if(r.length){r[0].classList.add('on');E.sfx.pop();return true}return false};

/* ===== تتبّع تحقق الأهداف ===== */
var GM={};E.mark=function(g,ok){var m=GM[g]=GM[g]||[0,0];m[1]++;if(ok)m[0]++;drawChips()};
E.goalStats=function(){return GM};

/* ===== المساعد الافتراضي «أ. جيو» ===== */
var GEO_SVG=function(id){return '<svg viewBox="0 0 120 120" width="100%" height="100%"><defs><clipPath id="gc'+id+'"><circle cx="60" cy="60" r="60"/></clipPath></defs><g clip-path="url(#gc'+id+')"><rect width="120" height="120" fill="#dbeef4"/>'+
 '<path d="M14 120c4-26 22-36 46-36s42 10 46 36z" fill="#1f6f8b"/><path d="M48 86l12 14 12-14" fill="#fff"/><rect x="52" y="74" width="16" height="14" fill="#e9b48f"/>'+
 '<ellipse cx="60" cy="58" rx="27" ry="30" fill="#f2c39c"/><ellipse cx="33" cy="60" rx="5" ry="8" fill="#e9b48f"/><ellipse cx="87" cy="60" rx="5" ry="8" fill="#e9b48f"/>'+
 '<path d="M30 46c0-20 14-30 30-30s30 10 30 30z" fill="#e2a43a"/><rect x="26" y="42" width="68" height="8" rx="4" fill="#b67f0c"/><circle cx="60" cy="30" r="7" fill="#fff6c9" stroke="#b67f0c" stroke-width="2"/>'+
 '<g class="geo-eyes"><circle cx="49" cy="60" r="4" fill="#231a12"/><circle cx="71" cy="60" r="4" fill="#231a12"/><circle cx="50.5" cy="58.5" r="1.3" fill="#fff"/><circle cx="72.5" cy="58.5" r="1.3" fill="#fff"/></g>'+
 '<path d="M42 52q7-4 13 0M65 52q7-4 13 0" stroke="#7a5230" stroke-width="2.5" fill="none" stroke-linecap="round"/>'+
 '<path class="geo-m" d="M50 74q10 7 20 0" stroke="#7a2a1a" stroke-width="3" fill="#7a2a1a" stroke-linecap="round"/>'+
 '<circle cx="42" cy="70" r="4" fill="#f0a98a" opacity=".6"/><circle cx="78" cy="70" r="4" fill="#f0a98a" opacity=".6"/></g></svg>'};
var MOUTH=['M50 74q10 7 20 0','M50 73q10 12 20 0','M51 72q9 16 18 0','M50 74q10 4 20 0'];
var talkT=null;function mouth(on){clearInterval(talkT);var ms=$$('.geo-m');$('#geoFab').classList.toggle('talk',on);if(!on){ms.forEach(function(m){m.setAttribute('d',MOUTH[0])});return}var i=0;talkT=setInterval(function(){i=(i+1+Math.floor(Math.random()*2))%MOUTH.length;ms.forEach(function(m){m.setAttribute('d',MOUTH[i])})},130)}
setInterval(function(){$$('.geo-eyes').forEach(function(e){e.style.transform='scaleY(.1)';e.style.transformOrigin='60px 60px';setTimeout(function(){e.style.transform=''},140)})},4200);

/* الصوت العربي: صوت معلّم رجالي من أصوات الجهاز (المكتبة الصوتية نفسها في التطبيق)، ويُحفظ الاختيار مشتركًا مع بقية المنصة */
var SS=window.speechSynthesis,VO=null,MUTE=true;/* الصوت الآلي موقوف بطلب المعلّم حتى توفّر صوت فصيح طبيعي؛ يبقى الشرح المكتوب والملفات الصوتية المسجّلة */
var MALE=/(\bmale\b|maged|majed|naayf|naif|hamed|shakir|omar|tarik|tarek|hamdan|fahed|bassel|zayd|ar-xa-x-ard|ar-xa-x-arz|-m\d)/i,FEM=/(female|zariyah|hoda|salma|laila|layla|mona|amina|amira|sana|fatima|noura|hala|mariam|-f\d)/i;
E.isMale=function(v){var t=v.name+' '+(v._f||'');return MALE.test(t)&&!FEM.test(t)};E.isFem=function(v){return FEM.test(v.name+' '+(v._f||''))};
E.arVoices=function(){try{return (SS.getVoices()||[]).filter(function(x){return /^ar/i.test(x.lang)})}catch(e){return []}};
function pickVoice(){if(!SS)return;var ar=E.arVoices(),pref=null;try{pref=localStorage.getItem('kit-voice')}catch(e){}
  var pv=pref&&ar.filter(function(v){return v.name===pref})[0];
  var sc=function(v){var s=0;if(E.isMale(v))s+=10;if(E.isFem(v))s-=10;if(/SA/i.test(v.lang))s+=2;if(v.localService)s+=1;return s};
  VO=pv||ar.slice().sort(function(x,y){return sc(y)-sc(x)})[0]||null;if(E.drawVoices)E.drawVoices()}
if(SS){pickVoice();try{SS.addEventListener('voiceschanged',pickVoice)}catch(e){SS.onvoiceschanged=pickVoice}setTimeout(pickVoice,800);setTimeout(pickVoice,2500)}
E.setVoice=function(name){var v=E.arVoices().filter(function(x){return x.name===name})[0];if(v){VO=v;try{localStorage.setItem('kit-voice',v.name)}catch(e){}}};
E.voice=function(){return VO};
function clean(t){return String(t).replace(/<[^>]+>/g,' ').replace(/\([^)]*[A-Za-z₀-₉][^)]*\)/g,' ').replace(/[←]/g,' ثم ').replace(/[→↺✔✗🎉⭐🔊💡❓🙋📍]/g,' ').replace(/\s+/g,' ').trim()}
/* معجم النطق: تشكيل المصطلحات العلمية ليقرأها المحرّك قراءة فصيحة صحيحة */
var PR={'الوشاح':'الوِشَاح','اللب':'اللُّبّ','القشرة':'القِشْرَة','الصفائح':'الصَّفَائِح','الصفيحة':'الصَّفِيحَة','اللدن':'اللَّدْن','الزلزالية':'الزِّلْزَالِيَّة','الزلازل':'الزَّلازِل','المتباعدة':'المُتَبَاعِدَة','المتقاربة':'المُتَقَارِبَة','المتحاذية':'المُتَحَاذِيَة','التحويلية':'التَّحْوِيلِيَّة','الصدوع':'الصُّدُوع','المطوية':'المَطْوِيَّة','الناهضة':'النَّاهِضَة','المتصدعة':'المُتَصَدِّعَة','البركانية':'البُرْكَانِيَّة','التوازن':'التَّوَازُن','الخسفية':'الخَسْفِيَّة','الانهدام':'الانْهِدَام','زاجروس':'زاجْرُوس','الهملايا':'الهِمَالايَا','البري':'البَرْي','الدبال':'الدُّبَال','الكاولين':'الكاوْلِين','الجليديات':'الجَلِيدِيَّات','الدلتا':'الدِّلْتَا','الكثبان':'الكُثْبَان','الزحف':'الزَّحْف','الأخاديد':'الأَخَادِيد','التأكسد':'التَّأَكْسُد','الكربونيك':'الكَرْبُونِيك','الأشنات':'الأُشْنَات','الحمل':'الحَمْل','المعادن':'المَعَادِن','معادن':'مَعَادِن','المعدن':'المَعْدِن','معدن':'مَعْدِن','معدنا':'مَعْدِنًا','الصخور':'الصُّخُور','صخور':'صُخُور','الصخر':'الصَّخْر','صخر':'صَخْر','صخرا':'صَخْرًا','صخورا':'صُخُورًا','تبريد':'تَبْرِيد','سطح':'سَطْح','الأرض':'الأَرْض','باطن':'بَاطِن','البلورات':'البِلَّوْرات','بلورات':'بِلَّوْرات','البلورة':'البِلَّوْرَة','بلورة':'بِلَّوْرَة','البلوري':'البِلَّوْرِيّ','الانفصام':'الانْفِصَام','انفصام':'انْفِصَام','ينفصم':'يَنْفَصِم','تنفصم':'تَنْفَصِم','المكسر':'المَكْسِر','مكسر':'مَكْسِر','المخدش':'المَخْدِش','مخدش':'مَخْدِش','مخدشه':'مَخْدِشُه','الخدش':'الخَدْش','يخدش':'يَخْدِش','البريق':'البَرِيق','بريق':'بَرِيق','اللمعان':'اللَّمَعَان','القساوة':'القَسَاوَة','قساوة':'قَسَاوَة','قساوته':'قَسَاوَتُه','أقسى':'أَقْسَى','موهس':'مُوهْس','الهاليت':'الهالِيت','البيريت':'البَيْرِيت','الكوارتز':'الكْوارْتْز','الجرانيت':'الجْرانِيت','الجرانيتية':'الجْرانِيتِيَّة','البازلت':'البازَلْت','البازلتية':'البازَلْتِيَّة','الريولايت':'الرَّيُولايْت','الأوبسيديان':'الأُوبْسِيدْيان','الخفاف':'الخِفَاف','الجابرو':'الجابْرُو','الصهارة':'الصُّهَارَة','صهارة':'صُهَارَة','الصهير':'الصَّهِير','صهير':'صَهِير','اللابة':'اللَّابَة','لابة':'لَابَة','المصهورة':'المَصْهُورَة','الرسوبيات':'الرُّسُوبِيَّات','رسوبيات':'رُسُوبِيَّات','الرسوبية':'الرُّسُوبِيَّة','رسوبية':'رُسُوبِيَّة','الرسوبي':'الرُّسُوبِيّ','رسوبي':'رُسُوبِيّ','رسوبيا':'رُسُوبِيًّا','المتحولة':'المُتَحَوِّلَة','متحولة':'مُتَحَوِّلَة','المتحول':'المُتَحَوِّل','متحول':'مُتَحَوِّل','متحولا':'مُتَحَوِّلًا','المتورقة':'المُتَوَرِّقَة','متورقة':'مُتَوَرِّقَة','متورق':'مُتَوَرِّق','الأحفورة':'الأُحْفُورَة','أحفورة':'أُحْفُورَة','الأحافير':'الأَحَافِير','أحافير':'أَحَافِير','الفتاتية':'الفُتَاتِيَّة','فتاتية':'فُتَاتِيَّة','الكيميائية':'الكِيمْيائِيَّة','العضوية':'العُضْوِيَّة','عضوية':'عُضْوِيَّة','التلاحم':'التَّلاحُم','التجوية':'التَّجْوِيَة','التعرية':'التَّعْرِيَة','الجوفية':'الجَوْفِيَّة','جوفية':'جَوْفِيَّة','جوفيا':'جَوْفِيًّا','السطحية':'السَّطْحِيَّة','سطحية':'سَطْحِيَّة','سطحيا':'سَطْحِيًّا','النارية':'النَّارِيَّة','نارية':'نَارِيَّة','الناري':'النَّارِيّ','ناري':'نَارِيّ','ناريا':'نَارِيًّا','التصلب':'التَّصَلُّب','تصلبت':'تَصَلَّبَت','تتصلب':'تَتَصَلَّب','تصلبها':'تَصَلُّبِها','الكالسيت':'الكالْسِيت','المايكا':'المايْكا','الهيماتيت':'الهِيماتِيت','المغنيتيت':'المَغْنِيتِيت','الهورنبلند':'الهُورْنْبْلِنْد','الجالينا':'الجالِينا','الدولوميت':'الدُّولُومِيت','السليكا':'السِّيلِيكا','السليكاتية':'السِّيلِيكاتِيَّة','الكربونات':'الكَرْبُونات','الكونجلوميرات':'الكُونْجْلُومِيرات','الغضار':'الغَضَار','الغرين':'الغِرْيَن','الصلصال':'الصَّلْصَال','الحصى':'الحَصَى','الأردواز':'الأَرْدُواز','الرخام':'الرُّخَام','النيس':'النَّيْس','الشيست':'الشِّيسْت','الفيليت':'الفِيلِيت','الكوارتزيت':'الكْوارْتْزِيت','الباثوليث':'الباثُولِيث','الماموث':'المامُوث','الستار':'السِّتَار','الخام':'الخَام','خاما':'خَامًا','الخامات':'الخَامَات','الألماس':'الأَلْمَاس','الفلوريت':'الفْلُورِيت','الجبس':'الجِبْس','التلك':'التَّلْك','التوباز':'التُّوباز','الكوروندم':'الكُورَنْدُم','الأباتيت':'الأَباتِيت','الفلسبار':'الفِلْسْبار','الجارنت':'الجارْنِت','عقيدات':'عُقَيْدات','المنجنيز':'المَنْجَنِيز','ثوران':'ثَوَرَان','الانسياب':'الانْسِيَاب','القاطع':'القاطِع','التوافقي':'التَّوافُقِيّ','العنق':'العُنُق','الحت':'الحَتّ','الطباشير':'الطَّبَاشِير','الجيري':'الجِيرِيّ','دورة':'دَوْرَة','المغناطيس':'المِغْناطِيس','الحمض':'الحِمْض','المخفف':'المُخَفَّف','فوران':'فَوَرَان','التبخر':'التَّبَخُّر','الترسيب':'التَّرْسِيب','يترسب':'يَتَرَسَّب','تترسب':'تَتَرَسَّب','البيئة':'البِيئَة','جليدية':'جَلِيدِيَّة','منقرض':'مُنْقَرِض','المخلوقات':'المَخْلُوقات','المخلوق':'المَخْلُوق','التعدين':'التَّعْدِين','الفلزات':'الفِلِزَّات','الفلز':'الفِلِزّ','فلزي':'فِلِزِّيّ','لافلزي':'لافِلِزِّيّ','الشوائب':'الشَّوائِب','المنقبين':'المُنَقِّبِين','المغفلين':'المُغَفَّلِين','الطلاب':'الطُّلَّاب','صخرة':'صَخْرَة','جيولوجي':'جِيُولُوجِيّ','الجيولوجي':'الجِيُولُوجِيّ','الجيولوجيون':'الجِيُولُوجِيُّون'};
var PRK=Object.keys(PR).sort(function(a,b){return b.length-a.length});
var PRRE=new RegExp('(^|[^\\u0621-\\u064A])([وفبك]?)('+PRK.join('|')+')(?![\\u0621-\\u064A])','g');
E.speakable=function(t){t=clean(t).replace(/[ً-ْ]/g,'').replace(/أ\. صخر/g,'الأستاذ جيو');return t.replace(PRRE,function(m,a,p,w){return a+p+PR[w]})};
function chunks(t){var out=[];t.replace(/([\.؟\?!:؛])\s+/g,'$1\u0001').split('\u0001').forEach(function(c){c=c.trim();while(c.length>190){var k=c.lastIndexOf('،',190);if(k<60)k=c.lastIndexOf(' ',190);if(k<60)k=190;out.push(c.slice(0,k+1));c=c.slice(k+1).trim()}if(c)out.push(c)});return out}
var Q=[],speaking=false,sayTok=0;
/* التحكم في شرح المعلّم: إيقاف مؤقت، متابعة، الجملة السابقة/التالية، إنهاء */
var CTL=null;
function setCtl(c){CTL=c;E.drawCtl&&E.drawCtl()}
function ctlEnd(tok){if(tok===sayTok){CTL=null;E.drawCtl&&E.drawCtl()}}
E.ctl=function(){return CTL};
E.pause=function(){if(!CTL||CTL.paused)return;CTL.paused=true;mouth(false);try{CTL.pause()}catch(e){}E.drawCtl()};
E.resume=function(){if(!CTL||!CTL.paused)return;CTL.paused=false;try{CTL.resume()}catch(e){}E.drawCtl()};
E.seek=function(d){if(CTL&&CTL.seek){try{CTL.seek(d)}catch(e){}E.drawCtl()}};
E.togglePlay=function(){if(!CTL){E.explain();return}if(CTL.paused)E.resume();else E.pause()};
E.drawCtl=function(){var on=!!CTL,pz=on&&CTL.paused,b=$('#bExp'),g=$('#gExp'),pp=$('#geoBub .pp');
  if(b){b.innerHTML=!on?'💬 أ. جيو يشرح':(pz?'▶ متابعة الشرح':'⏸ إيقاف مؤقت');b.classList.toggle('o',pz);b.classList.toggle('playing',on&&!pz)}
  if(g)g.innerHTML=!on?'💬 اشرح الشاشة':(pz?'▶ متابعة':'⏸ إيقاف مؤقت');
  ['#bExpB','#bExpF','#bExpS'].forEach(function(k){var x=$(k);if(x)x.style.display=on?'':'none'});
  if(pp){pp.textContent=pz?'▶':'⏸';pp.title=pz?'متابعة الشرح':'إيقاف مؤقت';pp.style.display=on?'':'none'}
  var bub=$('#geoBub');if(bub)bub.classList.toggle('pz',pz);var f=$('#geoFab');if(f)f.classList.toggle('pz',pz)};
E.stop=function(){sayTok++;Q=[];var c=CTL;CTL=null;try{if(c&&c.kill)c.kill()}catch(e){}try{if(SS)SS.cancel()}catch(e){}try{if(E._au){E._au.pause();E._au=null}}catch(e){}speaking=false;mouth(false);E.unspot&&E.unspot();E.drawCtl&&E.drawCtl()};
E.say=function(text,opt){opt=opt||{};E.stop();var tok=sayTok;if(!VO)pickVoice();
  var shown=chunks(clean(text)),parts=chunks(E.speakable(text));if(parts.length!==shown.length)shown=parts.map(function(p){return p.replace(/[ً-ْ]/g,'')});
  var bub=$('#geoBub'),pan=$('#geoPan').classList.contains('on');
  var show=function(i){if(opt.onChunk)try{opt.onChunk(i,shown[i]||'',shown.length)}catch(e){}if(!pan&&!opt.silentBubble){bub.querySelector('span').innerHTML=shown[i]||'';bub.classList.add('on')}};
  var i=0,T=0,cc={paused:false},last=parts.length-1;
  var fin=function(){if(tok!==sayTok)return;mouth(false);speaking=false;ctlEnd(tok);opt.end&&opt.end()};
  cc.pos=function(){return [Math.min(i,last),parts.length]};
  if(!SS||!VO||MUTE){
    var nx=function(){if(tok!==sayTok||cc.paused)return;if(i>=parts.length){fin();return}show(i);mouth(true);var d=Math.max(1800,parts[i].length*75);clearTimeout(T);T=setTimeout(function(){if(tok!==sayTok||cc.paused)return;i++;nx()},d)};
    cc.pause=function(){clearTimeout(T)};cc.resume=function(){nx()};cc.kill=function(){clearTimeout(T)};
    cc.seek=function(d){clearTimeout(T);i=Math.max(0,Math.min(last,i+d));if(cc.paused)show(i);else nx()};
    setCtl(cc);nx();
    if(SS&&!VO&&!MUTE&&!E._warned){E._warned=1;E.toast('لا يتوفر صوت عربي على هذا الجهاز؛ سيظهر الشرح مكتوبًا.')}return}
  var started=false,uid=0;
  var sp=function(){if(tok!==sayTok||cc.paused)return;if(i>=parts.length){fin();return}var my=++uid;var u=new SpeechSynthesisUtterance(parts[i]);u.voice=VO;u.lang=VO.lang;u.rate=.9;u.pitch=E.isFem(VO)?1:.9;u.volume=1;show(i);
    u.onstart=function(){if(my!==uid)return;started=true;mouth(true)};
    u.onend=function(){if(my!==uid||tok!==sayTok||cc.paused)return;i++;setTimeout(sp,120)};
    u.onerror=function(ev){if(my!==uid||tok!==sayTok||cc.paused)return;if(ev&&(ev.error==='interrupted'||ev.error==='canceled'))return;i++;sp()};
    speaking=true;try{if(SS.paused)SS.resume();SS.speak(u)}catch(e){i++;sp()}};
  cc.pause=function(){uid++;try{SS.cancel()}catch(e){}};cc.resume=function(){sp()};cc.kill=function(){uid++};
  cc.seek=function(d){uid++;try{SS.cancel()}catch(e){}i=Math.max(0,Math.min(last,i+d));if(cc.paused)show(i);else setTimeout(sp,90)};
  setCtl(cc);sp();
  setTimeout(function(){if(tok===sayTok&&!started&&!E._warn2){E._warn2=1;E.toast('لم يصدر صوت. ارفع مستوى الصوت، أو اختر صوتًا آخر من قائمة الأصوات عند «أ. جيو».')}},4000)};

/* قاعدة المعرفة والبحث */
function nrm(s){return String(s).replace(/<[^>]+>/g,' ').replace(/[ً-ْـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^ء-يa-z0-9\s]/gi,' ').replace(/\s+/g,' ').trim()}
var STOP=' ما ماذا من في على عن الى او ثم مع هذا هذه ذلك تلك التي الذي الذين هو هي هل لو يا ان انه كل بعض اي ايش وش شو اشرح اشرحلي عرف وضح يعني معني لي لنا انا انت استاذ لو سمحت ممكن قل لي قول تكون يكون كان عند حتي ليش كم متي اين لماذا كيف ماهو ماهي وما شنو '.split(' ').reduce(function(o,w){if(w)o[w]=1;return o},{});
function stem(w){if(w.length>4)w=w.replace(/^(وال|بال|كال|فال|لل)/,'');if(w.length>3)w=w.replace(/^ال/,'');if(w.length>4)w=w.replace(/^[وفبل]/,'');if(w.length>4)w=w.replace(/(ات|ون|ين|ها|هم|يه)$/,'');if(w.length>3)w=w.replace(/[هي]$/,'');return w}
function toks(s){return nrm(s).split(' ').filter(function(w){return w&&!STOP[w]}).map(stem).filter(function(w){return w.length>1})}
var KB=[],DF={};
E.buildKB=function(){KB=[];var add=function(q,a,sid,extra){KB.push({q:q,a:a,sid:sid,t:toks(q+' '+(extra||''))})};
  LS.screens.forEach(function(s,i){(s.faq||[]).forEach(function(f){add(f[0],f[1],i,f[2])})});
  LS.screens.forEach(function(s,i){(s.checks||[]).forEach(function(c){add(c.q.replace(/<[^>]+>/g,''),'الإجابة: '+c.o[c.a]+'. '+(c.x||''),i)})});
  (LS.vocab||[]).forEach(function(v){add('ما '+v[0]+'؟',v[0]+': '+v[1],null,v[0]+' '+v[0]+' تعريف مفهوم')});
  DF={};KB.forEach(function(k){var u={};k.t.forEach(function(w){u[w]=1});Object.keys(u).forEach(function(w){DF[w]=(DF[w]||0)+1})})};
function sim(a,b){if(a===b)return 1;if(a.length>=4&&b.length>=4&&(a.indexOf(b)===0||b.indexOf(a)===0))return .7;return 0}
E.answer=function(q){q=String(q).replace(/(يا\s*)?(ال)?(أ\.|أستاذ|استاذ|الأستاذ|الاستاذ)\s*جيو/g,' ');var qt=toks(q);if(!qt.length)return null;var N=KB.length,best=null,bs=0,second=[];
  KB.forEach(function(k){var s=0,cov=0;qt.forEach(function(w){var m=0,mw=null;k.t.forEach(function(x){var v=sim(w,x);if(v>m){m=v;mw=x}});if(m){s+=m*Math.log(1+N/(DF[mw]||1));cov+=m}});cov=cov/qt.length;s=s/Math.sqrt(k.t.length+2);if(cov<(qt.length>1?.6:.99))s*=.3;if(k.sid===IDX)s*=1.15;k._s=s;if(s>bs){bs=s;best=k}});
  var ranked=KB.slice().sort(function(a,b){return b._s-a._s});
  return {best:bs>0.9?best:null,score:bs,alts:ranked.slice(0,4).filter(function(k){return k._s>0.3})}};

function addMsg(who,html,opts){var l=$('#geoLog'),m=h('<div class="msg '+(who==='g'?'g':'u')+'"><span class="who">'+(who==='g'?'أ. جيو':'الطالب')+'</span><div>'+html+'</div></div>');l.appendChild(m);l.scrollTop=l.scrollHeight;return m}
function ask(text){text=String(text||'').trim();if(!text)return;addMsg('u',E.esc(text));var r=E.answer(text);
  if(r&&r.best){addMsg('g',r.best.a+(r.best.sid!=null&&r.best.sid!==IDX?'<br><small style="color:var(--mute)">📍 تجد هذا في: '+LS.screens[r.best.sid].title+'</small>':''));E.say(r.best.a)}
  else{var al=(r&&r.alts||[]).slice(0,3);var m=addMsg('g','سؤال جميل! لم أجد إجابته في درسنا اليوم، فلن أخمّن. اسأل معلمك عنه، أو جرّب أحد هذه الأسئلة:'+(al.length?'<div class="opts">'+al.map(function(k,i){return '<button data-i="'+i+'">'+k.q+'</button>'}).join('')+'</div>':''));
    $$('.opts button',m).forEach(function(b){b.onclick=function(){ask(al[+b.dataset.i].q)}});E.say('سؤال جميل! لم أجد إجابته في درسنا اليوم، فلن أخمّن. اسأل معلمك عنه.')}}
E.esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
/* أ. جيو يسأل طالبًا */
function geoAsk(){var s=LS.screens[IDX],pool=(s.checks||[]).slice();if(!pool.length)for(var bi=IDX-1;bi>=0&&!pool.length;bi--)pool=(LS.screens[bi].checks||[]).slice();   /* لا أسئلة لهذه الشاشة: من آخر محطة شُرحت، لا من محطات لم تُشرح */
  if(!pool.length){addMsg('g','لم نشرح محتوى بعد. نبدأ الأسئلة بعد أول محطة.');return}var q=pool[Math.floor(Math.random()*pool.length)];
  var p=E.pick();var who=p?('يا '+p.name.split(' ')[0]+' ('+clsLabel(p.cls)+')، '):'';
  var m=addMsg('g','<b>'+(p?'🙋 '+p.name+'<br>':'')+'</b>'+q.q+'<div class="opts">'+q.o.map(function(t,i){return '<button data-i="'+i+'">'+'أبجد'[i]+') '+t+'</button>'}).join('')+'</div>');
  E.say(who+clean(q.q)+' '+q.o.map(function(t,i){return ['أ','ب','ج','د'][i]+'، '+clean(t)}).join('. '));
  $$('.opts button',m).forEach(function(b){b.onclick=function(){if(m._d)return;m._d=1;var i=+b.dataset.i,ok=i===q.a;b.classList.add(ok?'ok':'no');$$('.opts button',m)[q.a].classList.add('ok');if(q.goal)E.mark(q.goal,ok);
    var fb=ok?((p?'أحسنت يا '+p.name.split(' ')[0]+'! ':'أحسنت! ')+'إجابة صحيحة. '):('الإجابة الصحيحة: '+q.o[q.a]+'. ');if(ok){E.sfx.ok();E.star(p)}else E.sfx.no();
    addMsg('g',fb+(q.x||''));E.say(fb+(q.x||''))}})}
E.openGeo=function(on){var p=$('#geoPan');p.classList.toggle('on',on==null?!p.classList.contains('on'):on);$('#geoBub').classList.remove('on');if(p.classList.contains('on'))drawSug()};
function drawSug(){var s=LS.screens[IDX],qs=(s.faq||[]).map(function(f){return f[0]}).slice(0,6);$('#geoSug').innerHTML=qs.map(function(q){return '<button>'+q+'</button>'}).join('');$$('#geoSug button').forEach(function(b){b.onclick=function(){ask(b.textContent)}})}
/* تزامن الصوت مع العرض: كل جملة يقولها المعلّم تُضيء العنصر الذي تتحدث عنه في الشاشة، وتكشف المخفي منه */
E.unspot=function(){$$('.spot').forEach(function(x){x.classList.remove('spot')})};
function spotFor(text){var sc=SC[IDX];if(!sc)return;if(API[IDX].speak&&API[IDX].speak(text))return;var qt=toks(text);if(qt.length<2)return;var best=null,bs=0;
  $$('.card,.def,.lab,.res,.bin,.fig,.flip,.chip,.qb,.tbl tr,.row>.btn',sc).forEach(function(el){if(!el.offsetParent)return;var r=el.getBoundingClientRect();if(r.width<40||r.height<20)return;
    var et=toks(el.textContent||'');if(!et.length&&!el.classList.contains('lab'))return;var m=0;qt.forEach(function(w){if(et.some(function(x){return sim(w,x)>0}))m++});var s=m/qt.length+(el.classList.contains('card')||el.classList.contains('def')?.05:0)-(r.width*r.height>600000?.15:0);if(s>bs){bs=s;best=el}});
  if(best&&bs>=.34){E.unspot();var rv=best.classList.contains('rv')?best:best.querySelector('.rv:not(.on)');if(rv)rv.classList.add('on');var p=best.closest('.rv');if(p)p.classList.add('on');best.classList.add('spot')}}
/* شرح مسجّل بصوت المعلّم أو مستورد لكل شاشة (يُحفظ على الجهاز) */
var IDB=null;function db(){return new Promise(function(res,rej){if(IDB)return res(IDB);var r=indexedDB.open('durus-narr',1);r.onupgradeneeded=function(){r.result.createObjectStore('a')};r.onsuccess=function(){IDB=r.result;res(IDB)};r.onerror=function(){rej(r.error)}})}
function akey(){return LS.id+'|'+LS.screens[IDX].id}
E.getAudio=function(k){return db().then(function(d){return new Promise(function(res){var t=d.transaction('a').objectStore('a').get(k);t.onsuccess=function(){res(t.result||null)};t.onerror=function(){res(null)}})}).catch(function(){return null})};
E.putAudio=function(k,blob){return db().then(function(d){return new Promise(function(res,rej){var t=d.transaction('a','readwrite');t.objectStore('a').put(blob,k);t.oncomplete=function(){res()};t.onerror=function(){rej(t.error)}})})};
E.delAudio=function(k){return db().then(function(d){return new Promise(function(res){var t=d.transaction('a','readwrite');t.objectStore('a').delete(k);t.oncomplete=function(){res()}})})};
function playRecorded(blob,s,end,fail){E.stop();var tok=sayTok,isUrl=typeof blob==='string',url=isUrl?blob:URL.createObjectURL(blob),au=(isUrl&&PRE[url])||new Audio(url);if(isUrl&&PRE[url]){au.onerror=null;try{au.currentTime=0}catch(e){}}E._au=au;var parts=chunks(clean(s.say)),tot=parts.join('').length||1,cum=[],c=0;parts.forEach(function(p){cum.push(c/tot);c+=p.length});var cur=-1;var cc={paused:false,pause:function(){au.pause()},resume:function(){au.play().catch(function(){})},kill:function(){},seek:function(d){if(!au.duration)return;var j=Math.max(0,Math.min(cum.length-1,Math.max(0,cur)+d));cur=-1;au.currentTime=cum[j]*au.duration+.05},pos:function(){return [Math.max(0,cur),parts.length]}};setCtl(cc);
  au.ontimeupdate=function(){if(tok!==sayTok||!au.duration)return;var f=au.currentTime/au.duration,i=0;while(i+1<cum.length&&cum[i+1]<=f)i++;if(i!==cur){cur=i;spotFor(parts[i]);if(!$('#geoPan').classList.contains('on')){$('#geoBub span').innerHTML=parts[i];$('#geoBub').classList.add('on')}}};
  au.onplay=function(){mouth(true)};au.onpause=function(){mouth(false)};au.onended=function(){mouth(false);if(!isUrl)URL.revokeObjectURL(url);ctlEnd(tok);if(tok===sayTok)end&&end()};au.onerror=function(){mouth(false);ctlEnd(tok);if(fail&&tok===sayTok){fail();return}E.toast('تعذّر تشغيل الملف الصوتي.')};au.play().catch(function(er){if(er&&er.name==='NotAllowedError')E.toast('اضغط مرة أخرى لتشغيل الصوت.')})}
/* بعد الشرح: يطرح المعلّم سؤال التحقّق بصوته فيتفاعل الطلاب */
function afterExplain(){var s=LS.screens[IDX];E.unspot();if(!(s.checks&&s.checks.length))return;$('#chk').classList.add('pulse');setTimeout(function(){if(!$('#mod').classList.contains('on'))E.say('بعد أن تنتهوا من نشاط الشاشة، اضغطوا «✔ تحقّق من فهمك».')},600)}
function askCheck(){var cur=IDX;$('#chk').classList.remove('pulse');E.stop();E.phrase(['q_intro'],'والآن، سؤال لكم يا أبطال!',{end:function(){if(cur===IDX&&!$('#mod').classList.contains('on'))checkModal(true)}})}
E.explain=function(){var s=LS.screens[IDX],ap=API[IDX];if(ap&&ap.explain){ap.explain();return}if(!s.say)return;if($('#geoPan').classList.contains('on'))addMsg('g',s.say);
  var tts=function(){NOFILE[s.id]=1;E.say(s.say,{onChunk:function(i,t){spotFor(t)},end:afterExplain})};
  E.getAudio(akey()).then(function(b){if(b)playRecorded(b,s,afterExplain);else if(!NOFILE[s.id]&&location.protocol!=='file:')playRecorded('../assets/narr/'+LS.id+'-'+s.id+'.mp3',s,afterExplain,tts);else tts()})};
/* ملاءمة الشاشة دون تمرير: تصغير شارة الاستراتيجية ثم جدول الخطة عند الحاجة */
function fitScr(el){var k=0;while(el.scrollHeight>el.clientHeight+2&&k<12){k++;var st=$('.shm .stb',el),pl=$('.plan',el);if(st){var f=parseFloat(getComputedStyle(st).fontSize);if(f>21.5){st.style.setProperty('font-size',(f-1.5)+'px','important');continue}}if(pl&&!pl.dataset.fit){pl.dataset.fit=1;pl.style.borderSpacing='0 2px';$$('.stb',pl).forEach(function(t){t.style.setProperty('padding','0 8px','important');t.style.lineHeight='1.25'});$$('td,th',pl).forEach(function(c){c.style.paddingTop=c.style.paddingBottom='1px';c.style.lineHeight='1.25'});continue}if(pl){var cs=$$('td,th,td *',pl),ch=false;cs.forEach(function(c){var f2=parseFloat(getComputedStyle(c).fontSize);if(f2>11.5){c.style.setProperty('font-size',(f2-.5)+'px','important');ch=true}if(c.tagName==='TD'||c.tagName==='TH')c.style.paddingTop=c.style.paddingBottom='2px'});if(ch)continue}break}}
/* عبارات التفاعل بصوت المعلم المسجّل (assets/narr/phrases)، ويظهر النص الكامل في الفقاعة */
var PHR=['q_intro','pick','ok1','ok2','ok3','no1','no2','next'];
function prePhr(){if(location.protocol==='file:'||E._phr)return;E._phr=1;PHR.forEach(function(id){var u='../assets/narr/phrases/'+id+'.mp3',a=new Audio();a.preload='auto';a.onerror=function(){if(PRE[u]===a){delete PRE[u];NOFILE['ph_'+id]=1}};a.src=u;PRE[u]=a})}
E.phrase=function(ids,text,opt){opt=opt||{};ids=ids.filter(function(x){return !NOFILE['ph_'+x]});if(!ids.length||location.protocol==='file:'){E.say(text,opt);return}
  /* المقطع المولَّد وحده يُسمَع: لا يُشغَّل صوت الجهاز معه (كان يتكرر الكلام مرتين) */
  var id=ids[Math.floor(Math.random()*ids.length)],u='../assets/narr/phrases/'+id+'.mp3';
  E.stop();var tok=sayTok,a=PRE[u]||new Audio(u);PRE[u]=a;a.onerror=null;try{a.currentTime=0}catch(e){}
  if(!opt.silentBubble&&!$('#geoPan').classList.contains('on')){$('#geoBub span').innerHTML=clean(text);$('#geoBub').classList.add('on')}
  if(id==='pick')try{window.durusPickSaid&&window.durusPickSaid()}catch(e){}
  var fb=function(){if(tok===sayTok){E._au=null;E.say(text,opt)}};
  a.onplay=function(){if(tok===sayTok)mouth(true)};
  a.onended=function(){if(tok===sayTok){mouth(false);E._au=null;opt.end&&opt.end()}};
  a.onerror=function(){NOFILE['ph_'+id]=1;fb()};
  E._au=a;var p=a.play();if(p&&p.catch)p.catch(fb)};
var NOFILE={},PRE={};/* تحميل صوت الشاشة الحالية والتالية مسبقًا ليبدأ الشرح فورًا */
function preNarr(i){var s=LS&&LS.screens[i];if(!s||!s.say||NOFILE[s.id]||location.protocol==='file:')return;var u='../assets/narr/'+LS.id+'-'+s.id+'.mp3';if(PRE[u])return;var a=new Audio();a.preload='auto';a.onerror=function(){if(PRE[u]===a){delete PRE[u];NOFILE[s.id]=1}};a.src=u;PRE[u]=a}
/* لوحة تسجيل الشرح */
var REC=null;
E.recPanel=function(){var k=akey(),s=LS.screens[IDX];E.getAudio(k).then(function(has){var b=modal('<h2>🎙 شرح هذه الشاشة بصوتك</h2><p style="font-size:20px;line-height:1.7;margin:0">الشاشة: <b>'+s.title.replace(/<[^>]+>/g,'')+'</b><br>سجّل شرحك بصوتك، أو استورد ملفًا صوتيًّا (من Canva أو غيره). سيُشغَّل بدل الصوت الآلي، وتُضاء عناصر الشاشة مع الشرح.</p><details style="font-size:18px"><summary style="cursor:pointer;color:var(--tq);font-weight:700">📜 النص المقترح للقراءة</summary><div class="def" style="font-size:19px;margin-top:6px;max-height:220px;overflow:auto">'+s.say+'</div></details><div class="res" id="rcS">'+(has?'✔ يوجد شرح محفوظ لهذه الشاشة.':'لا يوجد شرح محفوظ بعد.')+'</div><div class="mf" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn o" id="rcR">⏺ ابدأ التسجيل</button><button class="btn w" id="rcF">📁 استيراد ملف</button><input type="file" accept="audio/*" id="rcIn" hidden><button class="btn w" id="rcP"'+(has?'':' disabled')+'>▶ استماع</button><button class="btn w" id="rcD"'+(has?'':' disabled')+'>🗑 حذف</button><span class="sp" style="flex:1"></span><button class="btn sm" data-close>إغلاق</button></div>');
  var st=$('#rcS',b);function done(msg){st.className='res ok';st.textContent=msg;$('#rcP',b).disabled=false;$('#rcD',b).disabled=false}
  $('#rcF',b).onclick=function(){$('#rcIn',b).click()};$('#rcIn',b).onchange=function(){var f=this.files[0];if(!f)return;E.putAudio(k,f).then(function(){done('✔ حُفظ الملف شرحًا لهذه الشاشة.')})};
  $('#rcP',b).onclick=function(){E.getAudio(k).then(function(x){if(x){E.close();playRecorded(x,s,afterExplain)}})};
  $('#rcD',b).onclick=function(){E.delAudio(k).then(function(){st.className='res';st.textContent='حُذف الشرح المسجّل؛ سيعود الصوت الآلي.';$('#rcP',b).disabled=true;$('#rcD',b).disabled=true})};
  $('#rcR',b).onclick=function(){var btn=this;if(REC){REC.stop();return}
    if(!navigator.mediaDevices||!window.MediaRecorder){st.className='res no';st.textContent='التسجيل غير مدعوم هنا؛ حدّث التطبيق أو استورد ملفًا صوتيًّا.';return}
    navigator.mediaDevices.getUserMedia({audio:true}).then(function(ms){var ch=[];REC=new MediaRecorder(ms);REC.ondataavailable=function(ev){if(ev.data.size)ch.push(ev.data)};
      REC.onstop=function(){ms.getTracks().forEach(function(t){t.stop()});var bl=new Blob(ch,{type:REC.mimeType||'audio/webm'});REC=null;btn.textContent='⏺ ابدأ التسجيل';btn.classList.remove('rec');E.putAudio(k,bl).then(function(){done('✔ حُفظ تسجيلك لهذه الشاشة.')})};
      REC.start();btn.textContent='⏹ إيقاف وحفظ';st.className='res';st.textContent='🔴 جارٍ التسجيل… اقرأ الشرح بصوتك ثم اضغط «إيقاف وحفظ».'}).catch(function(){st.className='res no';st.textContent='لم يُسمح باستخدام الميكروفون.'})}})};

/* ===== بناء الواجهة ===== */
var LS,IDX=0,SC=[],API=[];
E.boot=function(L){LS=L;L.goals.forEach(function(g,i){g.no=i+1});
  D.body.innerHTML='<div id="vp"><div id="stage">'+
  '<header id="top"><div class="logo">'+L.logo+'</div><div class="tt"><b>'+L.title+'</b><small>'+L.sub+'</small></div><div id="gchips">'+L.goals.map(function(g){return '<span class="gc" data-g="'+g.id+'" title="'+g.t+'">الهدف '+n(g.no)+'</span>'}).join('')+'</div><span id="prog" class="num"></span></header>'+
  '<main id="main"></main>'+
  '<footer id="bot"><button class="btn w sm" id="bMenu">☰ القائمة</button><button class="ib" id="bFs" title="ملء الشاشة">⛶</button><button class="ib" id="bStu" title="اختيار طالب">🎲</button><span class="sp"></span>'+
  '<button class="btn sm w" id="bAuto" style="display:none">🔁 شرح تلقائي</button><button class="btn sm" id="bExp">💬 أ. جيو يشرح</button><button class="ib ctl" id="bExpB" title="الجملة السابقة" style="display:none">⏩</button><button class="ib ctl" id="bExpF" title="الجملة التالية" style="display:none">⏪</button><button class="ib ctl" id="bExpS" title="إنهاء الشرح" style="display:none">⏹</button><button class="btn sm g" id="chk">✔ تحقّق من فهمك</button><button class="btn sm o" id="bRev">💡 كشف</button><span class="sp"></span><button class="btn w" id="bPrev">→ السابق</button><button class="btn" id="bNext">التالي ←</button></footer>'+
  '<button id="geoFab" title="أ. جيو">'+GEO_SVG('f')+'<span class="nm">أ. جيو</span></button>'+
  '<div id="geoBub"><button class="x">✕</button><button class="pp" title="إيقاف مؤقت">⏸</button><span></span></div>'+
  '<aside id="geoPan"><div class="gph"><div class="av">'+GEO_SVG('p')+'</div><div><b>أ. جيو</b><small>مساعدك في درس '+L.short+' · يشرح ويسأل ويجيب</small></div><button class="x" id="geoX">✕</button></div>'+
  '<div class="gpa"><button class="btn sm" id="gExp">💬 اشرح الشاشة</button><button class="btn sm g" id="gAsk">🙋 أ. جيو يسأل</button><button class="btn sm w" id="gMute" style="display:none">🔈 صامت</button></div>'+'<div class="gpv"><b>🎙 الشرح بصوتك</b><select id="gVoice" style="display:none"></select><button class="btn sm w" id="gTry" style="display:none">▶ تجربة</button><button class="btn sm o" id="gRec">🎙 شرحي</button></div>'+
  '<div class="gpl" id="geoLog"></div><div class="gps" id="geoSug"></div>'+
  '<div class="gpi"><input id="geoIn" placeholder="اكتب سؤالك عن الدرس…"><button class="ib" id="geoMic" title="اسأل بصوتك">🎤</button><button class="ib" id="geoGo">➤</button></div></aside>'+
  '<div class="mod" id="mod"><div class="mbox"></div></div><div class="toast" id="toast"></div>'+
  '</div></div>';
  var M=$('#main');
  L.screens.forEach(function(s,i){var el=h('<section class="scr" data-i="'+i+'"></section>');M.appendChild(el);SC.push(el);
    (s.checks||[]).forEach(function(c){if(!c.goal)c.goal=s.goal});
    if(s.full)el.classList.add('full');el.innerHTML=s.full?'':E.head(s);var b=h('<div class="body"></div>');el.appendChild(b);API[i]=s.build(b,el,s)||{};
    var sb=$('[data-st]',el);if(sb)sb.onclick=function(){stModal(s.st)}});
  E.buildKB();
  /* تكبير الخط لضعاف النظر: لا نص في الدرس أصغر من الحد الأدنى */
  E.minFont=function(root,min){$$('*',root).forEach(function(el){if(el.closest('svg'))return;var z=el.closest('[data-min]'),m=z?+z.dataset.min:min;var fs=parseFloat(getComputedStyle(el).fontSize);if(fs&&fs<m)el.style.fontSize=m+'px'})};
  SC.forEach(function(sc){E.minFont(sc,LS.minFont||23)});E.minFont($('#bot'),20);
  function mv(d){var a=API[IDX];if(a&&a.next){if(E._au||E.ctl&&E.ctl()){E.stop();$('#geoBub').classList.remove('on')}if(a.next(d))return}go(IDX+d)}$('#bNext').onclick=function(){mv(1)};$('#bPrev').onclick=function(){mv(-1)};
  $('#bRev').onclick=function(){var a=API[IDX];if(a.reveal&&a.reveal())return;if(E.reveal(SC[IDX]))return;E.toast('لا يوجد ما يُكشف في هذه الشاشة.')};
  $('#chk').onclick=askCheck;$('#bMenu').onclick=menu;$('#bStu').onclick=stuModal;
  $('#bExp').onclick=E.togglePlay;$('#gExp').onclick=E.togglePlay;$('#bExpB').onclick=function(){E.seek(-1)};$('#bExpF').onclick=function(){E.seek(1)};$('#bExpS').onclick=function(){E.stop();$('#geoBub').classList.remove('on')};$('#geoBub .pp').onclick=function(e){e.stopPropagation();E.togglePlay()};$('#geoBub span').onclick=function(){if(E.ctl())E.togglePlay()};E.drawCtl();$('#gAsk').onclick=geoAsk;
  $('#geoFab').onclick=function(){E.openGeo()};$('#geoX').onclick=function(){E.openGeo(false)};
  $('#geoBub .x').onclick=function(){E.stop();$('#geoBub').classList.remove('on')};
  $('#gMute').onclick=function(){MUTE=!MUTE;this.textContent=MUTE?'🔊 تشغيل الصوت':'🔈 صامت';if(MUTE&&SS)SS.cancel()};
  var inp=$('#geoIn');$('#geoGo').onclick=function(){ask(inp.value);inp.value=''};inp.onkeydown=function(e){if(e.key==='Enter'){ask(inp.value);inp.value=''}};
  var SR=window.SpeechRecognition||window.webkitSpeechRecognition,mic=$('#geoMic'),AS=window.AndroidSTT;
  window.__stt=function(t){mic.classList.remove('rec');if(t){inp.value=t;ask(t);inp.value=''}};
  window.__sttErr=function(m){mic.classList.remove('rec');E.toast(m||'تعذّر سماع السؤال؛ اكتبه بدلًا من ذلك.')};
  if(!SR&&!AS)mic.style.display='none';else mic.onclick=function(){E.stop();mic.classList.add('rec');
    if(AS){try{AS.start('ar-SA')}catch(e){window.__sttErr()}return}
    var r=new SR();r.lang='ar-SA';r.interimResults=false;r.onresult=function(e){window.__stt(e.results[0][0].transcript)};r.onend=function(){mic.classList.remove('rec')};r.onerror=function(){window.__sttErr()};try{r.start()}catch(e){mic.classList.remove('rec')}};
  E.drawVoices=function(){var s=$('#gVoice');if(!s)return;var ar=E.arVoices(),cur=E.voice();s.innerHTML=ar.length?ar.map(function(v){var g=E.isMale(v)?' · رجالي':E.isFem(v)?' · نسائي':'';return '<option value="'+E.esc(v.name)+'"'+(cur&&cur.name===v.name?' selected':'')+'>'+E.esc(v.name.replace(/^ar-xa-x-/,'صوت ').replace(/-(local|network)$/,''))+g+(v.localService?'':' · إنترنت')+'</option>'}).join(''):'<option>لا يوجد صوت عربي مثبّت</option>'};
  $('#gVoice').onchange=function(){E.setVoice(this.value);E.say('أهلًا بكم، أنا الأستاذ جيو، معلّمكم في درس '+L.short+'.')};
  $('#gRec').onclick=E.recPanel;$('#gTry').onclick=function(){E.say('أهلًا بكم، أنا الأستاذ جيو، معلّمكم في درس '+L.short+'.')};E.drawVoices();
  var AUTO=false;
  function drawAuto(){}
  $('#bAuto').onclick=function(){AUTO=!AUTO;try{localStorage.setItem('g7c6-auto',AUTO?'1':'0')}catch(e){}drawAuto();if(AUTO)E.explain();else E.stop()};drawAuto();
  E.autoOn=function(){return AUTO};
  $('#bFs').onclick=function(){var d=D.documentElement;if(!D.fullscreenElement&&!D.webkitFullscreenElement){(d.requestFullscreen||d.webkitRequestFullscreen||function(){}).call(d)}else{(D.exitFullscreen||D.webkitExitFullscreen||function(){}).call(D)}};
  D.addEventListener('keydown',function(e){if(e.target.tagName==='INPUT')return;if(e.key==='ArrowLeft')mv(1);if(e.key==='ArrowRight')mv(-1)});
  window.addEventListener('resize',fit);window.addEventListener('orientationchange',function(){setTimeout(fit,300)});if(window.ResizeObserver)new ResizeObserver(fit).observe(D.documentElement);fit();[100,400,1000,2000].forEach(function(t){setTimeout(fit,t)});
  addMsg('g','مرحبًا! أنا <b>أ. جيو</b>، مرشدكم في '+L.short+'. أستطيع أن <b>أشرح</b> كل شاشة، وأن <b>أسألكم</b> بأسمائكم، وأن <b>أجيب</b> عن أسئلتكم من محتوى الدرس. اكتب سؤالك أو اضغط 🎤.');
  var st=0;try{st=+(location.hash.match(/s(\d+)/)||[])[1]||0}catch(e){}go(st,true)};
function fit(){var s=$('#stage');if(!s)return;var W=D.documentElement.clientWidth||innerWidth,H=D.documentElement.clientHeight||innerHeight;if(!W||!H)return;var k=Math.min(W/1600,H/900);s.style.transform='scale('+k+')'}
function go(i,first){if(i<0||i>=SC.length)return;E.stop();$('#geoBub').classList.remove('on');var pa=API[IDX];if(!first&&pa&&pa.leave)pa.leave();
  SC.forEach(function(s,j){s.classList.toggle('on',j===i)});IDX=i;try{slogV(i)}catch(e){}var a=API[i];if(a.enter)a.enter();preNarr(i);preNarr(i+1);prePhr();fitScr(SC[i]);setTimeout(function(){if(IDX===i)fitScr(SC[i])},600);
  $('#prog').textContent=n(i+1)+' / '+n(SC.length);$('#bPrev').disabled=i===0;$('#bNext').disabled=i===SC.length-1;
  var s=LS.screens[i];$('#chk').classList.remove('pulse');$('#chk').style.display=(s.checks&&s.checks.length)?'':'none';
  drawChips();if($('#geoPan').classList.contains('on'))drawSug();if(!first&&E.autoOn&&E.autoOn()){clearTimeout(E._at);E._at=setTimeout(E.explain,600)}try{history.replaceState(null,'','#s'+i)}catch(e){}}
function drawChips(){if(!LS)return;var g=LS.screens[IDX]&&LS.screens[IDX].goal;$$('.gc').forEach(function(c){c.classList.toggle('on',c.dataset.g===g);var m=GM[c.dataset.g];c.classList.toggle('done',!!(m&&m[0]>0))})}
E.go=go;
function modal(html,wide){var m=$('#mod'),b=$('.mbox',m);b.style.width=(wide||1000)+'px';b.innerHTML=html;m.classList.add('on');m.onclick=function(e){if(e.target===m)close()};$$('[data-close]',b).forEach(function(x){x.onclick=close});return b}
function close(){$('#mod').classList.remove('on')}
E.modal=modal;E.close=close;
/* شريط «من يجيب؟» داخل السؤال: يُختار الطالب مع ظهور السؤال، ثم يُقرأ السؤال باسمه */
E.stuStrip=function(el,after){var C=E.classes(),ks=Object.keys(C).sort(function(a,b){return kz(a)<kz(b)?-1:1});var cur=null;
  if(!ks.length){el.innerHTML='';after&&after(null);return {get:function(){return null},spin:function(cb){cb&&cb(null)}}}
  el.innerHTML='<div class="stus"><span class="stul">🎲 من يجيب؟</span><select class="stuc">'+ks.map(function(k){return '<option value="'+E.esc(k)+'"'+(k===E.curClass()?' selected':'')+'>'+clsLabel(k)+'</option>'}).join('')+'</select><b class="stun">—</b><button class="btn sm w stur">🎲 طالب آخر</button></div>';
  var nm=$('.stun',el);
  function spin(cb){/* لا يُختار أحد لشاشة لم تُعرض بعد (تُبنى الشاشات كلها عند فتح الدرس) حتى لا يضيع دوره */var sc=el.closest('.scr');if((sc&&!sc.classList.contains('on'))||(!sc&&!el.closest('#mod')))return;if(nm.classList.contains('spin'))return;var nx=E.pick(),L=nx&&nx.show||C[E.curClass()]||[],t=0;nm.classList.add('spin');var iv=setInterval(function(){nm.textContent=L[Math.floor(Math.random()*L.length)]||'—';E.sfx.tick();if(++t>12){clearInterval(iv);cur=nx;nm.textContent=cur?cur.name:'—';nm.classList.remove('spin');E.sfx.ok();cb&&cb(cur)}},65)}
  $('.stuc',el).onchange=function(){E.setClass(this.value);spin(after)};$('.stur',el).onclick=function(){spin(after)};
  return {get:function(){return cur},spin:spin}};
function checkModal(auto){var s=LS.screens[IDX],qs=s.checks||[];if(!qs.length)return;var k=0;
  function show(){var q=qs[k];var g=LS.goals.filter(function(x){return x.id===q.goal})[0];var b=modal('<h2>✔ تحقّق من فهمك'+(g?' <span class="gb">الهدف '+n(g.no)+'</span>':'')+'<span style="margin-inline-start:auto;font-size:20px;color:var(--mute)">'+n(k+1)+' / '+n(qs.length)+'</span></h2><div id="cqStu"></div><div id="cq" style="opacity:.25;pointer-events:none;transition:opacity .3s"></div><div class="mf"><button class="btn w sm" id="cqS" style="display:none">🔊 أ. جيو يقرأ</button><button class="btn w sm" data-close>إغلاق</button><button class="btn sm" id="cqA" style="display:none;background:#15803d;color:#fff;border-color:#15803d"></button><button class="btn sm" id="cqX" style="display:none;background:#b91c1c;color:#fff;border-color:#b91c1c">✗ لم يُجب</button><button class="btn sm" id="cqN" style="display:none">'+(k<qs.length-1?'السؤال التالي ←':'إنهاء ✔')+'</button></div>');
    var cq=$('#cq',b),p=null,tries=0;$('#cqStu',b).setAttribute('data-prt-off','');
    var rd=function(){var who=p?'يا '+p.name.split(' ')[0]+'، ':'';E.say(who+clean(q.q)+' '+q.o.map(function(t,i){return ['أ','ب','ج','د'][i]+'، '+clean(t)}).join('. '),{silentBubble:true})};
    var pk=function(x){p=x;cq.style.opacity=1;cq.style.pointerEvents='';var qo=$('.qo',cq);if(qo)qo.style.opacity='';rd()};
    /* الإجابة الخاطئة الأولى لا تكشف الحل: تُحسب «محاولة» للطالب، ويُختار زميل ليجيب عن السؤال نفسه */
    var q2={};for(var kq in q)q2[kq]=q[kq];q2.hold=function(){var L=p&&E.classes()[p.cls];return tries===0&&!!L&&L.length>1};
    E.mcq(cq,q2,function(ok,held){var nm=p?p.name.split(' ')[0]:'';slogA(s,q,p,ok);
      if(ok&&p){/* لا تُرصد الدرجة إلا بعد اعتماد المعلم */var A=$('#cqA',b),X=$('#cqX',b),pp=p;A.style.display='';X.style.display='';X.onclick=function(){if(X.disabled)return;X.disabled=true;A.style.display='none';try{window.durusAttempt&&window.durusAttempt(pp.name)}catch(e){}X.innerHTML='سُجّلت محاولة دون درجة';X.style.opacity=.75};try{window.durusDest&&window.durusDest(A,pp.name)}catch(e){}A.disabled=false;A.innerHTML='✔ اعتماد الدرجة لـ'+E.esc(pp.name.split(' ').slice(0,2).join(' '));A.onclick=function(){if(A.disabled)return;A.disabled=true;X.style.display='none';E.star(pp);try{window.durusPart&&window.durusPart(pp.name)}catch(e){}A.innerHTML='✔ رُصدت الدرجة';A.style.opacity=.75;try{E.sfx.pop()}catch(e){}}}else if(p){try{window.durusAttempt&&window.durusAttempt(p.name)}catch(e){}}
      if(held){tries++;cq.style.pointerEvents='none';$('.qo',cq).style.opacity=.4;$('.qx',cq).style.display='block';$('.qx',cq).innerHTML='<b style="color:var(--tc)">✖ محاولة لـ'+E.esc(p.name)+'</b> — 🎲 فرصة لزميل يجيب عن السؤال نفسه…';
        E.phrase(['no1'],'لا بأس'+(nm?' يا '+nm:'')+'، فرصة لزميل.',{silentBubble:true,end:function(){if(!b.isConnected||$('#cqStu',b)==null)return;st.spin(pk)}});return}
      $('#cqN',b).style.display='';
      E.phrase(ok?['ok1','ok2','ok3']:['no1','no2'],(ok?(nm?'أحسنت يا '+nm+'! ':'أحسنتم! ')+(p?'نجمة لك. ':'')+'إجابة صحيحة. ':'لا بأس'+(nm?' يا '+nm:'')+'، الإجابة الصحيحة: '+clean(q.o[q.a])+'. ')+clean(q.x||''),{silentBubble:true})});
    var st=E.stuStrip($('#cqStu',b),pk);
    /* يُقال «لنرَ من سيجيب» أولًا، وبعد انتهائه فقط يدور الاسم ويظهر */
    E.phrase(['pick'],'لنرَ من سيجيب هذه المرة.',{silentBubble:true,end:function(){if(!b.isConnected||$('#cqStu',b)==null)return;st.spin(pk)}});
    $('#cqN',b).onclick=function(){E.stop();k++;if(k<qs.length)show();else{close();if(auto)E.phrase(['next'],'أحسنتم! لننتقل إلى الشاشة التالية.')}};
    $('#cqS',b).onclick=function(){rd()}}
  show()}
/* ===== سجل تنفيذ الاستراتيجيات: يُسجَّل تلقائيًّا فتح كل محطة لها استراتيجية، وكل إجابة في «تحقّق من فهمك» ===== */
var SLK='durus-strat-log-v1';
function sday(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function sload(){try{var o=JSON.parse(localStorage.getItem(SLK)||'null');if(o&&o.e)return o}catch(e){}return {e:[]}}
function ssave(o){try{var cut=Date.now()-150*864e5;o.e=o.e.filter(function(x){return x.t>cut}).slice(-6000);localStorage.setItem(SLK,JSON.stringify(o))}catch(e){}}
function slogV(i){var s=LS.screens[i];if(!s||!s.st)return;var c=E.curClass()||'',d=sday(),o=sload();
  if(o.e.some(function(x){return x.k==='v'&&x.d===d&&x.L===LS.id&&x.s===s.id&&x.c===c}))return;o.e.push({k:'v',d:d,t:Date.now(),L:LS.id,s:s.id,c:c});ssave(o)}
function slogA(s,q,p,ok){var o=sload();o.e.push({k:'a',d:sday(),t:Date.now(),L:LS.id,s:s.id,g:q.goal||s.goal||'',c:p?p.cls:(E.curClass()||''),n:p?p.name:'',ok:ok?1:0});ssave(o)}
function hijri(d){try{return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric'}).format(new Date(d+'T12:00:00'))}catch(e){return ''}}
function dlab(d){try{return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-arab',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date(d+'T12:00:00'))}catch(e){return d}}
function sdata(d,c){var o=sload(),E2=o.e.filter(function(x){return x.L===LS.id&&x.d===d&&(x.c===c||(!x.c&&x.k==='v'))});
  var rows=[],stu={},gl={};LS.screens.forEach(function(s,i){if(!s.st)return;var vis=E2.some(function(x){return x.k==='v'&&x.s===s.id}),A=E2.filter(function(x){return x.k==='a'&&x.s===s.id});if(!vis&&!A.length)return;
    var ppl={};A.forEach(function(x){if(x.n)ppl[x.n]=1});var okn=A.filter(function(x){return x.ok}).length;
    rows.push({i:i,s:s,ppl:Object.keys(ppl).length,a:A.length,ok:okn})});
  E2.forEach(function(x){if(x.k!=='a')return;if(x.n){var u=stu[x.n]||(stu[x.n]={ok:0,a:0});u.a++;if(x.ok)u.ok++}var g=x.g||'';if(g){var z=gl[g]||(gl[g]={ok:0,a:0});z.a++;if(x.ok)z.ok++}});
  return {rows:rows,stu:stu,gl:gl}}
function pct(a,b){return b?Math.round(a/b*100):0}
function repHTML(d,c){var D2=sdata(d,c),rows=D2.rows,stu=D2.stu,names=Object.keys(stu).sort(),ta=0,tok=0;rows.forEach(function(r){ta+=r.a;tok+=r.ok});
  var gname=function(id){var g=LS.goals.filter(function(x){return x.id===id})[0];return g?'الهدف '+n(g.no):'—'};
  var h='<div class="rp"><div class="rh"><div><b>المملكة العربية السعودية</b><br>وزارة التعليم<br>الإدارة العامة للتعليم بمحافظة الأحساء<br>مدرسة أبي الدرداء المتوسطة</div><div class="rt">تقرير تنفيذ الاستراتيجيات التدريسية<small>توثيق آلي من الدرس التفاعلي</small></div><div style="text-align:left">المادة: العلوم<br>الصف: الأول المتوسط<br>'+(c?clsLabel(c):'')+'</div></div>'+
   '<table class="inf"><tr><th>الدرس</th><td>'+LS.title+'</td><th>التاريخ</th><td>'+dlab(d)+'<br><small>'+hijri(d)+'</small></td></tr><tr><th>المعلم</th><td>علي طاهر البقاشي</td><th>الفصل</th><td>'+(c?kz(c):'—')+'</td></tr></table>'+
   '<div class="kp"><div><b>'+n(rows.length)+'</b>استراتيجية منفذة</div><div><b>'+n(names.length)+'</b>طالبًا أجابوا</div><div><b>'+n(tok)+' / '+n(ta)+'</b>إجابات صحيحة / محاولات</div><div><b>'+n(pct(tok,ta))+'٪</b>نسبة الإتقان</div></div>'+
   '<h3>أولًا: الاستراتيجيات المنفذة وأثرها</h3><table class="tb"><thead><tr><th>م</th><th>المحطة</th><th>الاستراتيجية المطبقة</th><th>الهدف</th><th>مهارة التفكير</th><th>أداة التقويم</th><th>المجيبون</th><th>صحيحة / محاولات</th><th>الإتقان</th></tr></thead><tbody>'+
   (rows.length?rows.map(function(r,k){return '<tr><td>'+n(k+1)+'</td><td>'+r.s.title.replace(/<[^>]+>/g,'')+'</td><td><b>'+r.s.st.n+'</b></td><td>'+gname(r.s.goal)+'</td><td>'+(r.s.st.skill||'')+'</td><td>'+(r.s.st.tool||'')+'</td><td>'+(r.a?n(r.ppl):'—')+'</td><td>'+(r.a?n(r.ok)+' / '+n(r.a):'—')+'</td><td>'+(r.a?n(pct(r.ok,r.a))+'٪':'—')+'</td></tr>'}).join(''):'<tr><td colspan="9">لا توجد محطات مسجلة لهذا الفصل في هذا اليوم.</td></tr>')+'</tbody></table>'+
   '<h3>ثانيًا: تحقق أهداف الدرس</h3><table class="tb"><thead><tr><th>الهدف</th><th>نصه</th><th>صحيحة / محاولات</th><th>نسبة التحقق</th></tr></thead><tbody>'+LS.goals.map(function(g){var z=D2.gl[g.id];return '<tr><td>الهدف '+n(g.no)+'</td><td>'+g.t+'</td><td>'+(z?n(z.ok)+' / '+n(z.a):'—')+'</td><td>'+(z?n(pct(z.ok,z.a))+'٪':'لم يُقَس')+'</td></tr>'}).join('')+'</tbody></table>'+
   '<h3>ثالثًا: مشاركات الطلاب (تُحتسب المشاركة بالإجابة الصحيحة)</h3>'+(names.length?'<div class="sg">'+names.map(function(x){var u=stu[x];return '<div><span>'+E.esc(x)+'</span><b>'+n(u.ok)+'</b>'+(u.a-u.ok?'<i>محاولة '+n(u.a-u.ok)+'</i>':'')+'</div>'}).join('')+'</div>':'<p>لا توجد إجابات مسجلة.</p>')+
   '<div class="sig"><div>المعلم: علي طاهر البقاشي<br>التوقيع: ..........................</div><div>مدير المدرسة: فوزي محمد الهلال<br>التوقيع: ..........................</div></div></div>';
  return h}
var REPCSS='.rp{direction:rtl;font-family:"Readex Pro",Tahoma,sans-serif;color:#1f2937;font-weight:500}.rh{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:3px solid #8f3a20;padding-bottom:8px;font-size:13px;line-height:1.6}.rt{text-align:center;font-size:22px;font-weight:700;color:#8f3a20}.rt small{display:block;font-size:12px;color:#64748b;font-weight:500}'+
 '.inf{width:100%;border-collapse:collapse;margin:10px 0;font-size:14px}.inf th,.inf td{border:1px solid #cbd5e1;padding:6px 8px}.inf th{background:#f5efe4;width:12%}'+
 '.kp{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}.kp div{border:2px solid #e7d8c3;border-radius:10px;padding:6px;text-align:center;font-size:12px;background:#fffaf2}.kp b{display:block;font-size:20px;color:#1f6f8b}'+
 '.rp h3{font-size:16px;color:#8f3a20;margin:12px 0 6px}.tb{width:100%;border-collapse:collapse;font-size:12.5px}.tb th{background:#1f6f8b;color:#fff;padding:6px 4px}.tb td{border:1px solid #cbd5e1;padding:5px 6px;vertical-align:top}.tb tr:nth-child(even) td{background:#f8fafc}'+
 '.sg{display:grid;grid-template-columns:repeat(3,1fr);gap:5px;font-size:12.5px}.sg div{display:flex;gap:6px;align-items:center;border:1px solid #e2e8f0;border-radius:8px;padding:4px 8px}.sg span{flex:1}.sg b{background:#16a34a;color:#fff;border-radius:99px;padding:0 8px}.sg i{font-style:normal;background:#fee2e2;color:#991b1b;border-radius:6px;padding:0 5px;font-size:11px}'+
 '.sig{display:flex;justify-content:space-between;margin-top:22px;font-size:14px;line-height:2}';
function printRep(html){var f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0;left:0;top:0';document.body.appendChild(f);
  var ff='';$$('style').forEach(function(x){var t=x.textContent;if(t.indexOf('@font-face')>=0)ff+=t.match(/@font-face\{[^}]*\}/g).join('')});
  var doc=f.contentWindow.document;doc.open();doc.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><base href="'+location.href+'"><title>تقرير تنفيذ الاستراتيجيات</title><style>'+ff+'@page{size:A4;margin:12mm}body{margin:0}'+REPCSS+'</style></head><body>'+html+'</body></html>');doc.close();
  var go2=function(){try{f.contentWindow.focus();f.contentWindow.print()}catch(e){E.toast('تعذّرت الطباعة على هذا الجهاز.')}setTimeout(function(){f.remove()},60000)};
  try{(doc.fonts&&doc.fonts.ready?doc.fonts.ready:Promise.resolve()).then(function(){setTimeout(go2,300)})}catch(e){setTimeout(go2,800)}}
function stratReport(){var o=sload(),ds={};o.e.forEach(function(x){if(x.L===LS.id)ds[x.d]=1});var days=Object.keys(ds).sort().reverse();
  if(!days.length){modal('<h2>📋 تقرير تنفيذ الاستراتيجيات</h2><p style="font-size:22px;line-height:1.8">لم يُسجَّل تنفيذ لهذا الدرس بعد. يُسجَّل التنفيذ تلقائيًّا عند فتح المحطات أثناء الحصة، ومع كل إجابة في «✔ تحقّق من فهمك».</p><div class="mf"><button class="btn sm" data-close>حسنًا</button></div>');return}
  var d=days[0],cs=function(dd){var m={};o.e.forEach(function(x){if(x.L===LS.id&&x.d===dd&&x.c)m[x.c]=1});return Object.keys(m).sort(function(a,b){return kz(a)<kz(b)?-1:1})},c=cs(d)[0]||'';
  var b=modal('<h2>📋 تقرير تنفيذ الاستراتيجيات</h2><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><select class="stuc" data-dd>'+days.map(function(x){return '<option value="'+x+'">'+dlab(x)+'</option>'}).join('')+'</select><select class="stuc" data-cc></select><span style="font-size:17px;color:var(--mute)">يُسجَّل آليًّا أثناء الحصة، وتُحتسب المشاركة بالإجابة الصحيحة.</span></div><div data-rv style="max-height:58vh;overflow:auto;background:#fff;border-radius:14px;padding:14px;margin-top:10px"></div><div class="mf"><button class="btn w sm" data-close>إغلاق</button><button class="btn sm" data-pr>🖨 طباعة / حفظ PDF</button></div>',1300);
  var st=document.createElement('style');st.textContent=REPCSS;b.appendChild(st);
  function fillC(){var L=cs(d);if(L.indexOf(c)<0)c=L[0]||'';$('[data-cc]',b).innerHTML=L.length?L.map(function(x){return '<option value="'+x+'"'+(x===c?' selected':'')+'>'+clsLabel(x)+'</option>'}).join(''):'<option value="">—</option>'}
  function draw(){$('[data-rv]',b).innerHTML=repHTML(d,c)}
  $('[data-dd]',b).onchange=function(){d=this.value;fillC();draw()};$('[data-cc]',b).onchange=function(){c=this.value;draw()};
  $('[data-pr]',b).onclick=function(){printRep(repHTML(d,c))};fillC();draw()}
E.stratReport=stratReport;
function menu(){var b=modal('<h2>☰ شاشات الدرس</h2><div class="menu-g">'+LS.screens.map(function(s,i){var g=s.goal?LS.goals.filter(function(x){return x.id===s.goal})[0]:null;return '<button data-i="'+i+'" class="'+(i===IDX?'cur':'')+'"><span class="n">'+n(i+1)+'</span><span>'+s.title.replace(/<[^>]+>/g,'')+(g?' <small style="color:var(--tc)">· هـ'+n(g.no)+'</small>':'')+'</span></button>'}).join('')+'</div><div class="mf"><button class="btn sm" data-rep style="margin-inline-end:auto">📋 تقرير تنفيذ الاستراتيجيات</button><button class="btn w sm" data-close>إغلاق</button></div>',1300);
  $$('.menu-g button',b).forEach(function(x){x.onclick=function(){close();go(+x.dataset.i)}});$('[data-rep]',b).onclick=function(){stratReport()}}
function stModal(st){modal('<h2>🎯 الاستراتيجية: '+st.n+'</h2><div class="card k"><h3>خطوات التنفيذ</h3><ol style="margin:0;padding-inline-start:26px">'+st.steps.map(function(x){return '<li style="font-size:21px;line-height:1.7">'+x+'</li>'}).join('')+'</ol></div><div class="row"><div class="card grow"><h3>مهارة التفكير</h3><p>'+st.skill+'</p></div><div class="card grow"><h3>أداة التقويم</h3><p>'+st.tool+'</p></div></div><div class="mf"><button class="btn sm" data-close>حسنًا</button></div>')}
E.stModal=stModal;
function stuModal(){var C=E.classes(),ks=Object.keys(C).sort(function(a,b){return kz(a)<kz(b)?-1:1});
  if(!ks.length){modal('<h2>🎲 اختيار طالب</h2><p style="font-size:22px;line-height:1.7">لا توجد كشوف طلاب محفوظة على هذا الجهاز. افتح منصة الدروس وحمّل كشوف الفصول من «كشف الطلاب الموحّد»، ثم عُد إلى الدرس.</p><div class="mf"><button class="btn sm" data-close>حسنًا</button></div>');return}
  var b=modal('<h2>🎲 من يجيب؟</h2><div class="cls">'+ks.map(function(k){return '<button class="chip'+(k===E.curClass()?' sel':'')+'" data-k="'+k+'">'+clsLabel(k)+'</button>'}).join('')+'</div><div class="stu" id="stuN">—</div><div class="mf"><button class="btn w sm" data-close>إغلاق</button><button class="btn sm o" id="stuS">⭐ نجمة</button><button class="btn g" id="stuGo">🎲 اختر طالبًا</button></div>');
  var cur=null;$$('.cls .chip',b).forEach(function(c){c.onclick=function(){E.setClass(c.dataset.k);$$('.cls .chip',b).forEach(function(z){z.classList.toggle('sel',z===c)})}});
  $('#stuGo',b).onclick=function(){var t=0,el=$('#stuN',b),nx=E.pick(),L=nx.show||C[E.curClass()];var iv=setInterval(function(){el.textContent=L[Math.floor(Math.random()*L.length)];E.sfx.tick();if(++t>14){clearInterval(iv);cur=nx;el.textContent=cur.name;E.sfx.ok()}},70)};
  $('#stuS',b).onclick=function(){if(cur){E.star(cur);E.toast('⭐ نجمة لـ'+cur.name)}}}
})();

;(function(){var st=document.createElement('style');st.textContent='#chk.pulse{animation:chkp 1.1s ease-in-out infinite}@keyframes chkp{50%{transform:scale(1.1);box-shadow:0 0 0 10px rgba(224,168,32,.45)}}';document.head.appendChild(st)})();
