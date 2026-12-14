// Telefon kurulum sayfası: QR ile açılan küçük HTTP sunucusu, Gemini anahtarını telefondan TV'ye alır.
// index.js'ten ayrıldı (0.8.0) ki TV olmadan sınanabilsin (tools/test.js). Node.js 8.12 uyumlu (ES2017).
'use strict';
var fs = require('fs');
var path = require('path');
var https = require('https');

var PHONE_I18N = {
  en: { title: 'setup', s1: 'Sign in with your Google account at', s2: 'Create a free key with <b>Create API key</b> and copy it.', s3: 'Paste it below and save.', ph: 'Gemini API key', btn: 'Save to TV', note: 'The key is only stored on this TV.',
    badCode: 'Invalid code. Scan the QR code on the TV again.', short: 'The key looks too short.', saved: 'Key saved. You can go back to the TV, translation has started.', failed: 'The key did not work (error {0}). Make sure you copied it correctly.', net: 'The TV could not reach the internet.' },
  tr: { title: 'kurulum', s1: 'Şu adreste Google hesabınla giriş yap:', s2: '<b>Create API key</b> ile ücretsiz anahtar oluştur ve kopyala.', s3: 'Aşağıya yapıştır ve kaydet.', ph: 'Gemini API anahtarı', btn: 'TV\'ye kaydet', note: 'Anahtar sadece bu TV\'de saklanır.',
    badCode: 'Kod geçersiz. TV ekranındaki QR kodu tekrar okut.', short: 'Anahtar çok kısa görünüyor.', saved: 'Anahtar kaydedildi. TV\'ye dönebilirsin, çeviri başladı.', failed: 'Anahtar çalışmadı (hata {0}). Doğru kopyaladığından emin ol.', net: 'TV internete bağlanamadı.' },
  es: { title: 'configuración', s1: 'Inicia sesión con tu cuenta de Google en', s2: 'Crea una clave gratuita con <b>Create API key</b> y cópiala.', s3: 'Pégala abajo y guarda.', ph: 'Clave de API de Gemini', btn: 'Guardar en la TV', note: 'La clave solo se guarda en esta TV.',
    badCode: 'Código no válido. Escanea de nuevo el código QR de la TV.', short: 'La clave parece demasiado corta.', saved: 'Clave guardada. Puedes volver a la TV, la traducción ha empezado.', failed: 'La clave no funcionó (error {0}). Comprueba que la copiaste bien.', net: 'La TV no pudo conectarse a internet.' },
  de: { title: 'Einrichtung', s1: 'Melde dich mit deinem Google-Konto an unter', s2: 'Erstelle mit <b>Create API key</b> einen kostenlosen Schlüssel und kopiere ihn.', s3: 'Füge ihn unten ein und speichere.', ph: 'Gemini-API-Schlüssel', btn: 'Auf dem TV speichern', note: 'Der Schlüssel wird nur auf diesem TV gespeichert.',
    badCode: 'Ungültiger Code. Scanne den QR-Code auf dem TV erneut.', short: 'Der Schlüssel wirkt zu kurz.', saved: 'Schlüssel gespeichert. Du kannst zum TV zurückkehren, die Übersetzung läuft.', failed: 'Der Schlüssel hat nicht funktioniert (Fehler {0}). Prüfe, ob du ihn richtig kopiert hast.', net: 'Der TV hat keine Internetverbindung.' },
  fr: { title: 'configuration', s1: 'Connecte-toi avec ton compte Google sur', s2: 'Crée une clé gratuite avec <b>Create API key</b> et copie-la.', s3: 'Colle-la ci-dessous et enregistre.', ph: 'Clé API Gemini', btn: 'Enregistrer sur la TV', note: 'La clé est stockée uniquement sur cette TV.',
    badCode: 'Code invalide. Scanne à nouveau le QR code sur la TV.', short: 'La clé semble trop courte.', saved: 'Clé enregistrée. Tu peux retourner à la TV, la traduction a commencé.', failed: 'La clé n\'a pas fonctionné (erreur {0}). Vérifie que tu l\'as bien copiée.', net: 'La TV n\'a pas pu se connecter à internet.' },
  pt: { title: 'configuração', s1: 'Entre com a sua conta Google em', s2: 'Crie uma chave gratuita com <b>Create API key</b> e copie-a.', s3: 'Cole abaixo e salve.', ph: 'Chave de API do Gemini', btn: 'Salvar na TV', note: 'A chave fica guardada apenas nesta TV.',
    badCode: 'Código inválido. Leia novamente o QR code na TV.', short: 'A chave parece curta demais.', saved: 'Chave salva. Pode voltar à TV, a tradução começou.', failed: 'A chave não funcionou (erro {0}). Confira se copiou corretamente.', net: 'A TV não conseguiu acessar a internet.' },
  ru: { title: 'настройка', s1: 'Войдите в аккаунт Google на странице', s2: 'Создайте бесплатный ключ кнопкой <b>Create API key</b> и скопируйте его.', s3: 'Вставьте его ниже и сохраните.', ph: 'Ключ API Gemini', btn: 'Сохранить на ТВ', note: 'Ключ хранится только на этом ТВ.',
    badCode: 'Неверный код. Отсканируйте QR-код на ТВ ещё раз.', short: 'Ключ слишком короткий.', saved: 'Ключ сохранён. Вернитесь к ТВ, перевод начался.', failed: 'Ключ не сработал (ошибка {0}). Проверьте, что скопировали его правильно.', net: 'ТВ не смог подключиться к интернету.' }
};
function phoneStrings(req) {
  var al = String((req && req.headers && req.headers['accept-language']) || '').toLowerCase().split(',');
  for (var i = 0; i < al.length; i++) { var c = al[i].trim().slice(0, 2); if (PHONE_I18N[c]) return Object.assign({ code: c }, PHONE_I18N[c]); }
  return Object.assign({ code: 'en' }, PHONE_I18N.en);
}
// Telefon kurulum sayfası güvenliği: tahmin edilemez kod (crypto), yanlış kod denemelerine sınır, anahtar kaydedilince sunucu kapanır.
function newSetupCode() { return require('crypto').randomBytes(9).toString('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 12) || String(Date.now()); }
var SETUP_PORT = 8891, setupCode = newSetupCode(), setupServer = null, setupFails = [], setupCloseTimer = null;
// index.js tarafından verilir: log, verifyKey(key, cb(status|0)), onKey(key)
var deps = { log: function () {}, verifyKey: null, onKey: function () {} };
function setupLocked() { var now = Date.now(); setupFails = setupFails.filter(function (x) { return now - x < 10 * 60000; }); return setupFails.length >= 20; }
function stopSetupServer() {
  clearTimeout(setupCloseTimer);
  if (!setupServer) return;
  try { setupServer.close(); } catch (e) {}
  setupServer = null; setupCode = newSetupCode(); setupFails = [];
  deps.log('setup server closed');
}
// Telefon sayfası teması: TV arayüzüyle aynı (shadcn preset bKsFBxgG: luma · stone · blue)
var SETUP_HEAD = function (L) { return '<!doctype html><html lang="' + L.code + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark">' +
  '<title>tos-subs ' + L.title + '</title><style>' +
  ':root{--bg:#0c0a09;--card:#1c1917;--muted:#292524;--mf:#a8a29e;--fg:#fafaf9;--bd:rgba(255,255,255,.1);--p:#3b82f6;--ring:#60a5fa}' +
  '*{box-sizing:border-box}body{margin:0;min-height:100vh;font-family:Inter,ui-sans-serif,-apple-system,"Segoe UI",Roboto,sans-serif;background:var(--bg);color:var(--fg);padding:20px;display:flex;justify-content:center;align-items:flex-start}' +
  '.c{width:100%;max-width:460px;margin-top:4vh;background:var(--card);border:1px solid var(--bd);border-radius:28px;padding:26px 22px;box-shadow:0 24px 64px rgba(0,0,0,.5)}' +
  'h1{font-size:22px;font-weight:700;letter-spacing:-.02em;display:flex;align-items:center;margin:0 0 18px}h1 img{width:44px;height:44px;border-radius:12px;margin-right:12px}h1 b{color:var(--ring)}h1 small{display:block;font-size:14px;font-weight:500;color:var(--mf);letter-spacing:0}' +
  'ol{list-style:none;counter-reset:s;padding:0;margin:0 0 18px}li{counter-increment:s;position:relative;padding:3px 0 12px 42px;color:#e7e5e4;line-height:1.5;font-size:15px}' +
  'li:before{content:counter(s);position:absolute;left:0;top:0;width:28px;height:28px;border-radius:14px;background:rgba(59,130,246,.16);color:var(--ring);font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center}' +
  'input{width:100%;font-size:16px;padding:14px 16px;border-radius:14px;border:1px solid var(--bd);background:var(--bg);color:var(--fg);outline:none;font-family:ui-monospace,monospace}input:focus{border-color:var(--ring);box-shadow:0 0 0 4px rgba(96,165,250,.25)}' +
  'button{font-family:inherit;margin-top:12px;width:100%;font-size:16px;font-weight:600;padding:14px;border:0;border-radius:999px;background:var(--p);color:#fff}button:active{background:#2563eb}' +
  '.ok,.err{padding:12px 14px;border-radius:14px;margin:0 0 16px;font-size:15px;line-height:1.45}.ok{background:rgba(34,197,94,.12);color:#86efac;border:1px solid rgba(34,197,94,.3)}.err{background:rgba(239,68,68,.12);color:#fca5a5;border:1px solid rgba(239,68,68,.3)}' +
  'a{color:var(--ring)}.n{font-size:13px;color:var(--mf);margin:14px 0 0;text-align:center}</style></head><body><div class="c">' +
  '<h1><img src="/logo.png" alt=""><span>tos<b>-subs</b><small>' + L.title + '</small></span></h1>'; };
var SETUP_HTML = function (L, msg, done) { return SETUP_HEAD(L) + (msg || '') + (done ? '' :
  '<ol><li>' + L.s1 + ' <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener noreferrer">aistudio.google.com/apikey</a></li>' +
  '<li>' + L.s2 + '</li><li>' + L.s3 + '</li></ol>' +
  '<form method="POST" action="/key"><input type="hidden" name="code" value="' + setupCode + '"><input name="key" placeholder="' + L.ph + '" autocomplete="off" autocapitalize="off" spellcheck="false" required>' +
  '<button>' + L.btn + '</button></form>') + '<p class="n">' + L.note + '</p>' +
  '</div></body></html>'; };
function startSetupServer() {
  clearTimeout(setupCloseTimer); setupCloseTimer = setTimeout(stopSetupServer, 30 * 60000);   // en geç 30 dk sonra kapanır; sihirbaz yeniden açınca tekrar başlar
  if (setupServer) return;
  setupServer = require('http').createServer(function (req, res) {
    var url = require('url').parse(req.url, true), L = phoneStrings(req);
    function send(code, html) { res.writeHead(code, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer', 'X-Frame-Options': 'DENY', 'X-Content-Type-Options': 'nosniff' }); res.end(html); }
    function badCode() { setupFails.push(Date.now()); return send(403, SETUP_HTML(L, '<p class="err">' + L.badCode + '</p>', true)); }
    if (setupLocked() && url.pathname !== '/logo.png') return send(429, SETUP_HTML(L, '<p class="err">' + L.badCode + '</p>', true));
    if (req.method === 'GET' && url.pathname === '/logo.png') {
      // Servis TV'de kendi korumalı alanında çalışır; logo servisin kendi klasöründe durur
      return fs.readFile(path.join(__dirname, 'logo.png'), function (e, b) {
        if (e) { res.writeHead(404); return res.end(); }
        res.writeHead(200, { 'Content-Type': 'image/png', 'Cache-Control': 'max-age=86400' }); res.end(b);
      });
    }
    if (req.method === 'GET' && url.pathname === '/') {
      if (url.query.c !== setupCode) return badCode();
      return send(200, SETUP_HTML(L, ''));
    }
    if (req.method === 'POST' && url.pathname === '/key') {
      var body = '';
      req.on('data', function (c) { body += c; if (body.length > 4000) req.destroy(); });
      req.on('end', function () {
        var q = require('querystring').parse(body), key = String(q.key || '').trim();
        if (q.code !== setupCode) return badCode();
        if (key.length < 20) return send(400, SETUP_HTML(L, '<p class="err">' + L.short + '</p>'));
        // Anahtarı denemeden kaydetme: küçük bir istek at
        deps.verifyKey(key, function (status) {
          if (status === 200) {
            deps.onKey(key);
            send(200, SETUP_HTML(L, '<p class="ok">' + L.saved + '</p>', true));
            clearTimeout(setupCloseTimer); setupCloseTimer = setTimeout(stopSetupServer, 30000);   // iş bitti: LAN'da açık port kalmasın
          } else if (status) send(400, SETUP_HTML(L, '<p class="err">' + L.failed.replace('{0}', status) + '</p>'));
          else send(500, SETUP_HTML(L, '<p class="err">' + L.net + '</p>'));
        });
      });
      return;
    }
    send(404, 'not found');
  });
  setupServer.on('error', function (e) { deps.log('setup server could not start: ' + e.message); setupServer = null; });
  setupServer.listen(SETUP_PORT, '0.0.0.0');
}

// Varsayılan anahtar denetimi: Google'a küçük bir model bilgisi isteği (kota harcamaz)
function googleVerify(model) {
  return function (key, cb) {
    var t = https.request({ host: 'generativelanguage.googleapis.com', path: '/v1beta/models/' + model, method: 'GET', headers: { 'x-goog-api-key': key } }, function (r) { r.resume(); cb(r.statusCode); });
    t.on('error', function () { cb(0); });
    t.setTimeout(15000, function () { t.destroy(); });
    t.end();
  };
}
module.exports = {
  configure: function (o) { Object.keys(o || {}).forEach(function (k) { deps[k] = o[k]; }); },
  start: startSetupServer, stop: stopSetupServer, googleVerify: googleVerify,
  port: function () { return SETUP_PORT; }, code: function () { return setupCode; }, running: function () { return !!setupServer; },
  _setPort: function (p) { SETUP_PORT = p; }
};
