# Phone numeral display preferences — v1006129 (2026-11-30)

## Release

**Signed APK:** `Kittens-Phone-1.6.1-Numeral-Settings-v1006129.apk`
- Android package `com.nuclearunicorn.kittensgame`, `versionName 1.6.1`, `versionCode 1006129`.
- SHA-256: `a7936e780044245088949d911e8b077320532f0be53647e65d983c6355a8f27a`.
- Same original private-key signing identity as v1006127; signer certificate SHA-256 `cee878525f494d32a8652178f37697e1e34be015f23b14f67c7db77ecefb76d5`. Android APK Signature Scheme v2 and v3 verify successfully. ZIP integrity and zipalign verified.
- Saved in ChatGPT Library under `/Kittens Game/Kittens-Phone-1.6.1-Numeral-Settings-v1006129.apk`. Direct-in-place update; no uninstall or data reset.

**In-place rollback:** `Kittens-Phone-ROLLBACK-PreNumeralSettings-v1006130.apk`, SHA-256 `1b3696f6a0e7eb62283c6bc6a5ad50d78e1572f3f4936ddf73969db325ca6555`. Restores **all v1006127 game code/assets and original DEX files byte-for-byte**, with **only** Android versionCode increased to 1006130 and regenerated APK signatures. Same certificate, validated. Also stored in `/Kittens Game/` Library. Future in-place update versionCode must exceed **1006130**.

**Source checkpoint:** `checkpoint-phone-v1006127-before-numeral-preferences`.

## Two independent settings (Options → Interface)

- **Number base:** Decimal (base 10) or Duodecimal (base 12).
- **Numeral style:** Arabic numerals (0–9 in both bases, A/B representing ten/eleven in base 12) or the original **Draft A PUA custom glyphs**.
- Four combinations supported. Defaults preserved: **base 12 + custom glyphs**, matching previous v1006127 behavior.
- Changes are **display-only and per-device**, persisted using separate localStorage entries; do not modify save objects, resources, numeric arithmetic, technology prices, sync protocol, Cloudflare canonical state, or numeral interpretation of numeric input.
- Six-digit Watch Live Sync pairing code and pairing status remain **decimal Arabic 0–9**, with the established `data-dozenal-skip` exclusion. Numeral Options labels use the same skip marker to avoid changing example digits.
- Android OS notification chip remains system-rendered decimal; this change affects the **in-game phone UI**. Watch UI/complications are not changed.
- Custom Draft A font stylesheet is installed/removed as the style changes. Native game's original decimal formatter functions are retained and used in base 10. Base-12 conversion retains the original game's custom dozenal formatting and suffix tiers. No game arithmetic is changed.
- `MutationObserver` now tracks original text with a `WeakMap` so switching any combination restores and re-renders text nodes; the observer distinguishes its own pending writes from external React changes, even when the replacement text matches the previous rendered value, so new React DOM edits remain authoritative. A previous double-interpretation risk in base-10 custom glyphs was fixed: game methods emit ordinary decimal, while DOM glyph styling converts them **once**. The additional SI-suffix rule covers native `24K`, `3.2M`, etc. as well as plain numeric text.

## Source / build

- `phone/duodecimal-phone.js`: complete, current display implementation. This was previously present only inside the APK; now tracked as source.
- `phone/patch-numeral-preferences.py`: idempotent installer. Replaces `assets/public/phone/duodecimal-phone.js`, inserts `WNumeralDisplayOpt` in `assets/public/mobile/jsx/popups/options.jsx.js`; verifies both HTML entry points still load `phone/duodecimal-phone.js`.
- `phone/test-numeral-settings.cjs`: tests default behavior, full four-mode switching, source-text restoration, React updates, skip markers, unchanged native decimal, base-12 A/B, local persistence and font style.
- `phone/test-options-ui.cjs`: checks component structure, four selector choices, state callbacks and installer insertion.
- `.github/workflows/export-plan-a-phone-assets.yml`: runs numeral tests/syntax and exports new sources with previous phone integration scripts.
- Built from verified signed baseline `Kittens-Phone-1.6.1-Probabilistic-Resource-ETA-v1006127.apk` (SHA-256 `6ac1f716033e752b3a81db007c69ae219d63b4fcb1e1adfc458d3cfbea698814`) with `apktool d -s`, preserving the three native DEX files.
- Only `assets/public/phone/duodecimal-phone.js`, `assets/public/mobile/jsx/popups/options.jsx.js`, and manifest versionCode changed from the baseline. `assets/public/game.js`, `js/calendar.js`, science tracker, event-ETA, background queue, Live Sync, native DEX resources, glyph font etc. are byte-for-byte identical. APK re-packed via apktool, zipaligned and signed with the **existing** private PKCS12 keystore. Keystore and password are **not** included in repository.

## Checks and unknowns

- Local JavaScript syntax for numeral renderer and Options JSX passed.
- 11 unit tests of four display modes, numeric formatting, persistence, pairing exclusions, source restoration, font switch, native call behavior passed.
- Options component test passed, and Python installer proved idempotent against decoded v1006127 and produced the exact expected Options UI.
- APK ZIP integrity, aligned entries, v2/v3 certificate and unchanged DEX/game assets verified.
- **No physical-device UI test yet on Fairphone 6.** Observe selector navigation, re-rendering cached labels after base changes, decimal SI suffixes, UI labels and pairing code. If the state appears stale for one tick, force a UI refresh or reopen Options, but do not change save data.
- This update intentionally does not alter system status-bar Live Update numeral formatting or Wear OS complication fonts. These are separate native user interfaces.

As with previous releases, do not commit keys, passwords or private saves. The [canonical handoff](../PROJECT_HANDOFF.md) is required to remain current.
