/* realmap.js — يكسو رسوم مختبرات المحرك K (canvas وSVG) بخامات realtex حسب ألوانها */
(function () {
  if (!window.RX) return;
  var S = document.createElement('style');
  S.textContent = '.rxs text{paint-order:stroke;stroke:rgba(255,255,255,.88);stroke-width:4px;stroke-linejoin:round}.rxs text[fill="#fff"],.rxs text[fill="#ffffff"]{stroke:rgba(25,14,6,.75)}';
  document.head.appendChild(S);
  var M = {
    '#e0f2fe': ['sky', 1], '#cfe8f5': ['sky', 1],
    '#b07a43': ['rock', .45], '#d6a46b': ['sand', .35], '#c08a52': ['rock', .45], '#8f6230': ['rock', .3],
    '#a3c76d': ['grass', .22], '#6aa84f': ['grass', .22], '#bbf7d0': ['grass', .22],
    '#a16207': ['soil', .3], '#7c4a1e': ['lump', .4], '#292524': ['lump', .25], '#57534e': ['lump', .4], '#78716c': ['lump', .4], '#a8a29e': ['lump', .4], '#92400e': ['lump', .35], '#7c2d12': ['lump', .35], '#9a3412': ['lump', .35], '#7f1d1d': ['lump', .35],
    '#f97316': ['lump', .25], '#ea580c': ['lump', .3], '#fed7aa': ['lump', .5], '#1e3a8a': ['lump', .4],
    '#3b82f6': ['water', .4], '#60a5fa': ['water', .35], '#bae6fd': ['water', .4], '#bfdbfe': ['water', .4], '#dbeafe': ['water', .4], '#7cc4e4': ['water', .35],
    '#fde68a': ['sand', .35], '#c8a35a': ['sand', .3], '#d9b26a': ['sand', .3], '#f4d9a0': ['sand', .35], '#c9a66b': ['sand', .3], '#7d4f2e': ['rock', .3], '#6b4226': ['rock', .3], '#8b8f94': ['lump', .2]
  };
  /* ألوان مشتركة مع أشياء غير صخرية خارج فصل تغيرات الأرض (أطباق بكتيريا، أكواب) */
  if (!/g9-c2/.test(location.pathname)) ['#fde68a', '#60a5fa', '#bae6fd', '#3b82f6', '#1e3a8a', '#fed7aa', '#f97316'].forEach(function (k) { delete M[k]; });
  RX.svg(M);
  RX.canvas({
    '#8fbf6a': ['grass', .2], '#4a5a62': ['granite', .18], '#c9d6dc': ['lime', .25], '#cfe8f5': ['sky', 1], '#eaf3f6': ['sky', 1], '#eef5f8': ['sky', 1],
    '#c9a66b': ['sand', .3], '#c79a63': ['rock', .4], '#a87a45': ['rock', .4], '#8b6b4a': ['rock', .4], '#e8a33d': ['rock', .3], '#c97c06': ['rock', .25],
    '#9aa5ab': ['granite', .2], '#b9c4c9': ['granite', .2], '#d4a017': ['lump', .1]
  });
})();
