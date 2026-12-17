/* namefix.js — تصحيح كتابة أسماء الطلاب في الكشف المشترك ‹durus-classes›:
   الياء في آخر الكلمة تُكتب أحيانًا ألفًا مقصورة (على ← علي، العطافى ← العطافي).
   تُستثنى الأسماء التي آخرها ألف مقصورة فعلًا (مصطفى، موسى، عيسى، يحيى، مرتضى…). يُصحَّح الكشف عند الفتح وعند كل حفظ. */
(function () {
  if (window.__nameFix) return; window.__nameFix = 1;
  var KEY = 'durus-classes', LS = window.localStorage; if (!LS) return;
  var KEEP = ' مصطفى موسى عيسى يحيى مرتضى مجتبى مرتجى مثنى مولى اعلى أعلى هدى ضحى منى ليلى سلمى نجوى رضوى بشرى لبنى يسرى ذكرى نهى سلوى علا ';
  function fixWord(w) {
    /* ياء وكاف لوحة المفاتيح الفارسية ورموز الاتجاه المخفية: تبدو متطابقة على الشاشة لكنها تمنع مطابقة الاسم مع السجل */
    w = w.replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\u06a9/g, 'ك').replace(/\u06cc(?=.)/g, 'ي').replace(/\u06cc$/, 'ى');
    if (!/ى$/.test(w)) return w;
    var bare = w.replace(/^(ال|آل)/, '');
    if (KEEP.indexOf(' ' + w + ' ') >= 0 || KEEP.indexOf(' ' + bare + ' ') >= 0) return w;
    return w.slice(0, -1) + 'ي';
  }
  function fixName(n) { return String(n).split(/(\s+)/).map(function (p) { return /\s/.test(p) ? p : fixWord(p); }).join(''); }
  window.durusFixName = fixName;
  function fixObj(o) {
    var ch = false; if (!o || !o.classes) return false;
    Object.keys(o.classes).forEach(function (k) {
      var L = o.classes[k]; if (!Array.isArray(L)) return;
      o.classes[k] = L.map(function (n) { var f = fixName(n); if (f !== n) ch = true; return f; });
    });
    return ch;
  }
  var get = Storage.prototype.getItem, set = Storage.prototype.setItem;
  try { var o = JSON.parse(get.call(LS, KEY) || 'null'); if (fixObj(o)) set.call(LS, KEY, JSON.stringify(o)); } catch (e) { }
  Storage.prototype.setItem = function (k, v) {
    if (k === KEY && this === LS) { try { var o2 = JSON.parse(v); if (fixObj(o2)) v = JSON.stringify(o2); } catch (e) { } }
    return set.call(this, k, v);
  };
})();

/* إلغاء نافذة «انتهى الوقت المقترح لهذه المحطة / متابعة هنا» في جميع الدروس بطلب المعلم */
(function () { try { var st = document.createElement('style'); st.textContent = '#nudge{display:none!important}'; (document.head || document.documentElement).appendChild(st); } catch (e) {} })();
