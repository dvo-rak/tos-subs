## tos-subs v0.8.0 — customization and a new look

**File:** `com.tossubs.app_0.8.0_all.ipk` (no API keys or personal files inside; SHA-256 in `SHA256SUMS.txt`)

```bash
ares-install --device tv com.tossubs.app_0.8.0_all.ipk
ares-launch  --device tv com.tossubs.app
```

Upgrading from 0.6.x / 0.7.x needs nothing special: same app ID, your key and settings stay.

### New
- **Redesigned interface:** new logo, menu, setup wizard, diagnostics and phone page (Inter font and Lucide icons are bundled, so it works offline and on webOS 5).
- **Search area** (menu › Appearance): Standard, Wide, Higher or Lower half. Blue corners show the area while you choose. Try *Wide* or *Higher* if a game's subtitles are not picked up.
- **Text size and colour** for the translation, with a live sample.
- **Status light** in the top-left corner: green translating, yellow connecting, red needs attention. You can turn it off.
- **Safer phone setup page:** a longer one-time code, lock-out after repeated wrong codes, and the page closes 30 s after the key is saved.

### Removed
- Shared server, keyless mode and the anonymous compatibility report inherited from TranslateOS. They were off by default; the TV now only talks to Google Gemini with your own key.

### Fixed
- The start badge still showed the old name; keys 1–4 during the setup wizard updated the wrong step; some texts were not translated.

Full list: [CHANGELOG.md](CHANGELOG.md).
