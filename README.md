<p align="center">
  <a href="docs/img/tos-subs-logo.png"><img src="docs/img/tos-subs-logo.png" width="160" alt="tos-subs logo"></a>
</p>

<p align="center">
  <a href="../../actions/workflows/build.yml"><img src="../../actions/workflows/build.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/tolgakurtuluss/tos-subs" alt="License: AGPL-3.0"></a>
  <a href="../../releases/latest"><img src="https://img.shields.io/github/v/release/tolgakurtuluss/tos-subs" alt="Latest release"></a>
  <a href="../../releases"><img src="https://img.shields.io/github/downloads/tolgakurtuluss/tos-subs/total" alt="Downloads"></a>
</p>

<h1 align="center">tos-subs</h1>
<p align="center"><b>Real-time game subtitle translation for LG webOS TVs.</b><br>English · <a href="README.tr.md">Türkçe</a></p>

> [!NOTE]
> tos-subs is tested on two TVs (webOS 5.6.2 and webOS 26). Other webOS 4 – 25 models are targeted but not yet confirmed. If you try it, please [report your TV](../../issues/new?template=tv-compatibility.yml).

> [!IMPORTANT]
> Installing needs **Developer Mode** on the TV and a free **Google Gemini API key**. The key stays on your TV.

| | | |
|:-:|:-:|:-:|
| [<img src="docs/screenshots/ui-menu.jpg" alt="Menu">](docs/screenshots/ui-menu.jpg)<br>Menu over the game | [<img src="docs/screenshots/ui-search-area.jpg" alt="Search area">](docs/screenshots/ui-search-area.jpg)<br>Choosing the search area | [<img src="docs/screenshots/ui-appearance.jpg" alt="Appearance">](docs/screenshots/ui-appearance.jpg)<br>Text size and colour |
| [<img src="docs/screenshots/ui-welcome.jpg" alt="Welcome">](docs/screenshots/ui-welcome.jpg)<br>Setup wizard | [<img src="docs/screenshots/ui-wizard-language.jpg" alt="Language">](docs/screenshots/ui-wizard-language.jpg)<br>Target language | [<img src="docs/screenshots/ui-wizard-key.jpg" alt="Gemini key">](docs/screenshots/ui-wizard-key.jpg)<br>Key by QR code |
| [<img src="docs/screenshots/ui-wizard-position.jpg" alt="Position">](docs/screenshots/ui-wizard-position.jpg)<br>Subtitle position | [<img src="docs/screenshots/ui-diagnostics.jpg" alt="Diagnostics">](docs/screenshots/ui-diagnostics.jpg)<br>Diagnostics | [<img src="docs/screenshots/gta5-turkce-altyazi-sari.jpg" alt="In game">](docs/screenshots/gta5-turkce-altyazi-sari.jpg)<br>In game (GTA V, Turkish) |

## Motivation

Many console games ship without subtitles in your language. tos-subs reads the subtitles of whatever is plugged into the TV over HDMI (PS5, Xbox, PC), translates them and draws the translation over the picture. It runs entirely on the TV: no PC, capture card or camera.

The project started as a webOS 5 port of TranslateOS by Emrah AYDIN and grew into a separate app with its own interface, setup flow and release process.

## Features

- **Any language to any language:** the subtitle language is detected; translate into one of **24 languages** (Turkish, English, Spanish, French, German, Italian, Portuguese, Dutch, Polish, Romanian, Indonesian, Vietnamese, Russian, Ukrainian, Greek, Arabic, Persian, Hebrew, Hindi, Thai, Japanese, Korean, Chinese Simplified / Traditional). Arabic, Hebrew and Persian are drawn right-to-left.
- **Interface in 7 languages** that follows the TV: English, Turkish, Spanish, German, French, Portuguese, Russian.
- **Setup wizard** driven by the remote: language, HDMI input, Gemini key (scan a QR code with your phone), subtitle position.
- **Three positions:** at the very bottom, above the original, or over it.
- **Search area:** Standard, Wide, Higher or Lower half, with blue corners showing where subtitles are searched.
- **Appearance:** text size and colour, optional status light (green translating, yellow connecting, red needs attention).
- **Translation memory:** repeated lines get the same translation instantly, per language, stored on the TV. Speaker names are kept.
- **Diagnostics screen:** delay (avg / p95), Gemini time, cache share, memory, auto-restarts. See [docs/PERFORMANCE.md](docs/PERFORMANCE.md).
- **Private by design:** no telemetry and no third-party server. Only a small image of the subtitle strip goes to Google, with your own key.

## Supported Hardware

| TV | Status |
|---|---|
| LG 55QNED7EB3C, webOS 26 (11.2.0) | Working |
| LG 50UN73006LA, webOS 5 (5.6.2) | Working |
| Other LG webOS TVs, 4.x – 25 | Targeted, awaiting reports |

## Installation

### Requirements

- An LG webOS TV with **Developer Mode** and **Key Server** turned on
- A computer with Node.js and the [webOS CLI](https://www.npmjs.com/package/@webos-tools/cli) (only for installing)
- A free Gemini API key from [aistudio.google.com/apikey](https://aistudio.google.com/apikey)

### Quick Start

1. Download `com.tossubs.app_<version>_all.ipk` from the [latest release](../../releases/latest).
2. Install it:
   ```bash
   npm install -g @webos-tools/cli
   ares-setup-device --add tv --info "{'host':'TV_IP_ADDRESS','port':'9922','username':'prisoner'}"
   ares-novacom --device tv --getkey
   ares-install --device tv com.tossubs.app_<version>_all.ipk
   ares-launch  --device tv com.tossubs.app
   ```
3. Follow the wizard on the TV. Full guide: [docs/INSTALL.md](docs/INSTALL.md).

Upgrading keeps your key and settings. Coming from TranslateOS (≤ 0.5.x)? Settings are imported on first launch: [docs/MIGRATION.md](docs/MIGRATION.md).

### Remote control

| Key | Action |
|---|---|
| **OK** / Green | Menu |
| ◀ ▶ ▲ ▼ | Navigate / change |
| **Yellow** | Cycle subtitle position |
| **Blue** | Gemini key |
| **1–4** | HDMI input |
| **Back** | Previous step / close menu / exit |

### Building from Source

```bash
git clone https://github.com/tolgakurtuluss/tos-subs.git
cd tos-subs
npm install
npm run check && npm test
sh tools/build-release.sh        # → dist/release/com.tossubs.app_<version>_all.ipk
```

The build leaves personal and development files out and aborts if an API key is found in the package.

## Contributing

Bugs, TV reports and ideas: [open an issue](../../issues). Code: see [CONTRIBUTING.md](CONTRIBUTING.md).

- **Interface language:** translate one block in `app/i18n.js`; `npm run check` lists missing keys.
- **TV report:** use the *TV compatibility* template and include the Diagnostics numbers if you can.

## Development

- `app/` is the TV app (Chromium 68 on webOS 5: no `oklch`, no flex `gap`, no `:is()`; `npm run check` enforces this).
- `service/` is the Node.js service (**Node.js 8.12** on webOS 5: ES2017 only). `index.js` runs the capture → detect → translate pipeline, `regions.js` holds the search areas, `setup-server.js` the phone key page, `perf.js` metrics and retry pauses.
- `npm test` runs without a TV (112 checks); CI runs it on Node.js 20 and 8.12.
- Icons: add a name in `tools/gen-icons.js`, then `npm run icons`. Logo source: `docs/img/tos-subs-logo.svg`.
- Debugging on the TV: the service log is `/tmp/tos-subs.log`.

## Release Process

1. Bump `version` in `app/appinfo.json`, `package.json` and `service/package.json`.
2. Describe it in `CHANGELOG.md` (`## <version>`) and `RELEASE_NOTES.md` (`v<version>`); `npm run check` fails otherwise.
3. Merge to `main`. CI builds the `.ipk`, creates the tag `v<version>` and publishes the release with `SHA256SUMS.txt`. A merge without a version bump only produces a build artifact.

## Acknowledgements

- TranslateOS by Emrah AYDIN, the project tos-subs is based on.
- [Inter](https://rsms.me/inter/) font (SIL OFL 1.1, `app/fonts/OFL.txt`) and [Lucide](https://lucide.dev) icons (ISC).
- [jpeg-js](https://github.com/jpeg-js/jpeg-js) (BSD-3-Clause), [ws](https://github.com/websockets/ws) (MIT), [aiowebostv](https://github.com/home-assistant-libs/aiowebostv) (Apache-2.0, pairing notice), Google Gemini API.

## Disclaimer

tos-subs is an independent project and is not affiliated with LG Electronics, Google, Sony Interactive Entertainment, Microsoft, Rockstar Games or Take-Two. All trademarks belong to their owners. Translation quality depends on Gemini; profanity is translated with the same strength as the original.

## License

[GNU AGPL v3.0](LICENSE). tos-subs is a modified version of TranslateOS by Emrah AYDIN (Copyright © 2026), released under AGPL-3.0; the copyright notice is kept as the license requires. Anyone who distributes a modified version or offers it as a service must publish its source under the same license.
