// Altyazı arama alanı profilleri (kare oranı, 0–1). Servis altyazıyı yalnızca bu dikdörtgende arar.
// 'standard' 0.7.0'a kadar kullanılan değerlerin aynısıdır (GTA V/VI ve çoğu oyun: alt orta).
// Node.js 8.12 uyumlu (ES2017); TV'den bağımsız sınanır (tools/test.js).
'use strict';

var PROFILES = {
  standard: { x0: 0.12, x1: 0.88, y0: 0.84, y1: 1.0 },    // alt orta, dar (varsayılan)
  wide:     { x0: 0.04, x1: 0.96, y0: 0.78, y1: 1.0 },    // geniş satırlar, iki satırlık altyazı
  high:     { x0: 0.12, x1: 0.88, y0: 0.66, y1: 0.93 },   // altyazısı daha yukarıda duran oyunlar
  tall:     { x0: 0.08, x1: 0.92, y0: 0.58, y1: 1.0 }     // alt yarının büyük kısmı (daha fazla işlem)
};
var IDS = ['standard', 'wide', 'high', 'tall'];
// "En altta" yerleşiminde kutumuz ekranın alt kenarında durur: arama alanı onun üstünde biter ki kendi çevirimizi okumayalım.
var BOTTOM_LIMIT = 0.945;
var STANDARD_BOTTOM = { x0: 0.12, x1: 0.88, y0: 0.80, y1: 0.945 };   // 0.7.0'daki EN_REGION_BOTTOM

function valid(id) { return IDS.indexOf(id) >= 0; }
function copy(r) { return { x0: r.x0, x1: r.x1, y0: r.y0, y1: r.y1 }; }

// Profil ve yerleşime göre arama alanı. shade: ekrandaki çeviri kutusunun yeri (varsa), "en altta" modunda kutu
// yukarı uzayınca alan kutunun hemen üstünde biter.
function regionFor(id, placement, shade) {
  if (!valid(id)) id = 'standard';
  var r;
  if (placement === 'bottom') {
    r = id === 'standard' ? copy(STANDARD_BOTTOM) : copy(PROFILES[id]);
    r.y1 = Math.min(r.y1, BOTTOM_LIMIT);
    if (shade && shade.y0 < r.y1) r.y1 = Math.max(r.y0 + 0.03, shade.y0 - 0.004);
  } else r = copy(PROFILES[id]);
  return r;
}
function next(id, d) { var i = IDS.indexOf(id); if (i < 0) i = 0; return IDS[(i + (d || 1) + IDS.length) % IDS.length]; }

module.exports = { IDS: IDS, PROFILES: PROFILES, valid: valid, regionFor: regionFor, next: next, BOTTOM_LIMIT: BOTTOM_LIMIT };
