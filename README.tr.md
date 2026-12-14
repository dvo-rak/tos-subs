<p align="center">
  <a href="docs/img/tos-subs-logo.png"><img src="docs/img/tos-subs-logo.png" width="160" alt="tos-subs logosu"></a>
</p>

<p align="center">
  <a href="../../actions/workflows/build.yml"><img src="../../actions/workflows/build.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/tolgakurtuluss/tos-subs" alt="Lisans: AGPL-3.0"></a>
  <a href="../../releases/latest"><img src="https://img.shields.io/github/v/release/tolgakurtuluss/tos-subs" alt="Son sürüm"></a>
  <a href="../../releases"><img src="https://img.shields.io/github/downloads/tolgakurtuluss/tos-subs/total" alt="İndirme"></a>
</p>

<h1 align="center">tos-subs</h1>
<p align="center"><b>LG webOS TV'lerde oyun altyazılarını anında çevirir.</b><br><a href="README.md">English</a> · Türkçe</p>

> [!NOTE]
> İki TV'de denendi (webOS 5.6.2 ve webOS 26). Diğer webOS 4 – 25 modelleri hedefleniyor ama henüz doğrulanmadı. Denersen lütfen [TV'ni bildir](../../issues/new?template=tv-compatibility.yml).

> [!IMPORTANT]
> Kurulum için TV'de **Geliştirici Modu** ve ücretsiz bir **Google Gemini API anahtarı** gerekir. Anahtar yalnızca TV'nde saklanır.

| | | |
|:-:|:-:|:-:|
| [<img src="docs/screenshots/ui-menu.jpg" alt="Menü">](docs/screenshots/ui-menu.jpg)<br>Oyun üstünde menü | [<img src="docs/screenshots/ui-search-area.jpg" alt="Arama alanı">](docs/screenshots/ui-search-area.jpg)<br>Arama alanı seçimi | [<img src="docs/screenshots/ui-appearance.jpg" alt="Görünüm">](docs/screenshots/ui-appearance.jpg)<br>Yazı boyutu ve rengi |
| [<img src="docs/screenshots/ui-welcome.jpg" alt="Karşılama">](docs/screenshots/ui-welcome.jpg)<br>Kurulum sihirbazı | [<img src="docs/screenshots/ui-wizard-language.jpg" alt="Dil">](docs/screenshots/ui-wizard-language.jpg)<br>Çeviri dili | [<img src="docs/screenshots/ui-wizard-key.jpg" alt="Gemini anahtarı">](docs/screenshots/ui-wizard-key.jpg)<br>QR ile anahtar |
| [<img src="docs/screenshots/ui-wizard-position.jpg" alt="Konum">](docs/screenshots/ui-wizard-position.jpg)<br>Altyazı yeri | [<img src="docs/screenshots/ui-diagnostics.jpg" alt="Tanılama">](docs/screenshots/ui-diagnostics.jpg)<br>Tanılama | [<img src="docs/screenshots/gta5-turkce-altyazi-sari.jpg" alt="Oyunda">](docs/screenshots/gta5-turkce-altyazi-sari.jpg)<br>Oyunda (GTA V, Türkçe) |

## Neden

Birçok konsol oyununda senin dilinde altyazı yok. tos-subs, TV'ye HDMI ile bağlı cihazın (PS5, Xbox, PC) altyazılarını ekrandan okur, çevirir ve görüntünün üstüne yazar. Her şey TV'nin içinde çalışır: bilgisayar, yakalama kartı ya da kamera gerekmez.

Proje, Emrah AYDIN'ın TranslateOS'unun webOS 5 uyarlaması olarak başladı; kendi arayüzü, kurulum akışı ve yayın süreci olan ayrı bir uygulamaya dönüştü.

## Özellikler

- **Her dilden her dile:** altyazının dili algılanır; **24 dilden** birine çevrilir. Arapça, İbranice ve Farsça sağdan sola yazılır.
- **7 dilde arayüz**, TV'nin dilini izler: İngilizce, Türkçe, İspanyolca, Almanca, Fransızca, Portekizce, Rusça.
- **Kumandayla kurulum sihirbazı:** dil, HDMI girişi, Gemini anahtarı (telefonla QR okut), altyazı yeri.
- **Üç konum:** en altta, orijinalin üstünde ya da üzerine.
- **Arama alanı:** Standart, Geniş, Yüksek ya da Alt yarı; mavi köşeler altyazının nerede arandığını gösterir.
- **Görünüm:** yazı boyutu ve rengi, isteğe bağlı durum ışığı (yeşil çeviriyor, sarı bağlanıyor, kırmızı sorun var).
- **Çeviri hafızası:** tekrar eden cümleler anında aynı çeviriyle gelir (dil başına, TV'de saklanır). Konuşmacı adları korunur.
- **Tanılama ekranı:** gecikme (ort. / p95), Gemini süresi, önbellek payı, bellek, otomatik yeniden başlatmalar. Bkz. [docs/PERFORMANCE.md](docs/PERFORMANCE.md).
- **Gizlilik:** telemetri ve üçüncü taraf sunucu yok. Google'a yalnızca altyazı şeridinin küçük bir görüntüsü, senin anahtarınla gider.

## Desteklenen TV'ler

| TV | Durum |
|---|---|
| LG 55QNED7EB3C, webOS 26 (11.2.0) | Çalışıyor |
| LG 50UN73006LA, webOS 5 (5.6.2) | Çalışıyor |
| Diğer LG webOS TV'ler, 4.x – 25 | Hedefleniyor, rapor bekleniyor |

## Kurulum

### Gerekenler

- **Geliştirici Modu** ve **Key Server** açık bir LG webOS TV
- Node.js ve [webOS CLI](https://www.npmjs.com/package/@webos-tools/cli) kurulu bir bilgisayar (yalnızca kurulum için)
- [aistudio.google.com/apikey](https://aistudio.google.com/apikey) adresinden ücretsiz Gemini anahtarı

### Hızlı başlangıç

1. [Son sürümden](../../releases/latest) `com.tossubs.app_<sürüm>_all.ipk` dosyasını indir.
2. Kur:
   ```bash
   npm install -g @webos-tools/cli
   ares-setup-device --add tv --info "{'host':'TV_IP_ADRESI','port':'9922','username':'prisoner'}"
   ares-novacom --device tv --getkey
   ares-install --device tv com.tossubs.app_<sürüm>_all.ipk
   ares-launch  --device tv com.tossubs.app
   ```
3. TV'deki sihirbazı izle. Ayrıntılı rehber: [docs/KURULUM.md](docs/KURULUM.md).

Güncellemede anahtar ve ayarlar korunur. TranslateOS'tan (≤ 0.5.x) geliyorsan ayarlar ilk açılışta aktarılır: [docs/MIGRATION.md](docs/MIGRATION.md).

### Kumanda

| Tuş | İşlev |
|---|---|
| **OK** / Yeşil | Menü |
| ◀ ▶ ▲ ▼ | Gezin / değiştir |
| **Sarı** | Altyazı yerini değiştir |
| **Mavi** | Gemini anahtarı |
| **1–4** | HDMI girişi |
| **Geri** | Önceki adım / menüyü kapat / çık |

### Kaynaktan derleme

```bash
git clone https://github.com/tolgakurtuluss/tos-subs.git
cd tos-subs
npm install
npm run check && npm test
sh tools/build-release.sh        # → dist/release/com.tossubs.app_<sürüm>_all.ipk
```

Derleme kişisel ve geliştirme dosyalarını dışarıda bırakır; pakette API anahtarı bulursa durur.

## Katkı

Hata, TV raporu ve fikirler için [issue aç](../../issues). Kod için: [CONTRIBUTING.tr.md](CONTRIBUTING.tr.md).

- **Arayüz dili:** `app/i18n.js` içinde bir bloğu çevir; `npm run check` eksik anahtarları listeler.
- **TV raporu:** *TV compatibility* şablonunu kullan, mümkünse Tanılama ekranındaki sayıları ekle.

## Geliştirme

- `app/` TV uygulamasıdır (webOS 5'te Chromium 68: `oklch`, flex `gap`, `:is()` yok; `npm run check` bunu denetler).
- `service/` Node.js servisidir (webOS 5'te **Node.js 8.12**: yalnızca ES2017). `index.js` yakala → algıla → çevir döngüsü, `regions.js` arama alanları, `setup-server.js` telefon anahtar sayfası, `perf.js` ölçümler ve yeniden deneme beklemeleri.
- `npm test` TV olmadan çalışır (112 kontrol); CI bunu Node.js 20 ve 8.12'de çalıştırır.
- Simgeler: `tools/gen-icons.js` içine ad ekle, `npm run icons`. Logo kaynağı: `docs/img/tos-subs-logo.svg`.
- TV'de hata ayıklama: servis günlüğü `/tmp/tos-subs.log`.

## Yayın süreci

1. `app/appinfo.json`, `package.json` ve `service/package.json` içindeki `version` değerini artır.
2. `CHANGELOG.md` (`## <sürüm>`) ve `RELEASE_NOTES.md` (`v<sürüm>`) içine yaz; yoksa `npm run check` hata verir.
3. `main`'e birleştir. CI `.ipk`'yi derler, `v<sürüm>` etiketini oluşturur ve sürümü `SHA256SUMS.txt` ile yayınlar. Sürüm artırılmadan yapılan birleştirme yalnızca derleme çıktısı üretir.

## Teşekkürler

- tos-subs'ın temel aldığı TranslateOS, Emrah AYDIN.
- [Inter](https://rsms.me/inter/) yazı tipi (SIL OFL 1.1, `app/fonts/OFL.txt`) ve [Lucide](https://lucide.dev) simgeleri (ISC).
- [jpeg-js](https://github.com/jpeg-js/jpeg-js) (BSD-3-Clause), [ws](https://github.com/websockets/ws) (MIT), [aiowebostv](https://github.com/home-assistant-libs/aiowebostv) (Apache-2.0, eşleşme bildirimi), Google Gemini API.

## Sorumluluk reddi

tos-subs bağımsız bir projedir; LG Electronics, Google, Sony Interactive Entertainment, Microsoft, Rockstar Games ya da Take-Two ile bağlantısı yoktur. Tüm markalar sahiplerine aittir. Çeviri kalitesi Gemini'ye bağlıdır; küfürler orijinaldeki şiddetiyle çevrilir.

## Lisans

[GNU AGPL v3.0](LICENSE). tos-subs, Emrah AYDIN'ın TranslateOS'unun (Telif © 2026) AGPL-3.0 ile yayınlanmış değiştirilmiş bir sürümüdür; telif bildirimi lisansın gerektirdiği gibi korunur. Değiştirilmiş bir sürümü dağıtan ya da hizmet olarak sunan herkes kaynak kodunu aynı lisansla yayınlamalıdır.
